const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const moment = require('moment');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Database setup
const db = new sqlite3.Database('./retail_billing.db');

// Initialize database tables
db.serialize(() => {
  // Customers table
  db.run(`CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Products table
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Invoices table
  db.run(`CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    invoice_number TEXT UNIQUE NOT NULL,
    invoice_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    due_date DATETIME,
    subtotal REAL NOT NULL,
    tax_rate REAL DEFAULT 0,
    tax_amount REAL DEFAULT 0,
    total REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    notes TEXT,
    FOREIGN KEY (customer_id) REFERENCES customers (id)
  )`);

  // Invoice items table
  db.run(`CREATE TABLE IF NOT EXISTS invoice_items (
    id TEXT PRIMARY KEY,
    invoice_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    total_price REAL NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices (id),
    FOREIGN KEY (product_id) REFERENCES products (id)
  )`);

  // Payments table
  db.run(`CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    invoice_id TEXT NOT NULL,
    amount REAL NOT NULL,
    payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    payment_method TEXT,
    reference_number TEXT,
    notes TEXT,
    FOREIGN KEY (invoice_id) REFERENCES invoices (id)
  )`);
});

// API Routes

// Customers
app.get('/api/customers', (req, res) => {
  db.all('SELECT * FROM customers ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/customers', (req, res) => {
  const { name, email, phone, address } = req.body;
  const id = uuidv4();
  
  db.run(
    'INSERT INTO customers (id, name, email, phone, address) VALUES (?, ?, ?, ?, ?)',
    [id, name, email, phone, address],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id, name, email, phone, address });
    }
  );
});

app.put('/api/customers/:id', (req, res) => {
  const { name, email, phone, address } = req.body;
  const { id } = req.params;
  
  db.run(
    'UPDATE customers SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?',
    [name, email, phone, address, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id, name, email, phone, address });
    }
  );
});

app.delete('/api/customers/:id', (req, res) => {
  const { id } = req.params;
  
  db.run('DELETE FROM customers WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Customer deleted successfully' });
  });
});

// Products
app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.post('/api/products', (req, res) => {
  const { name, description, price, stock, category } = req.body;
  const id = uuidv4();
  
  db.run(
    'INSERT INTO products (id, name, description, price, stock, category) VALUES (?, ?, ?, ?, ?, ?)',
    [id, name, description, price, stock, category],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id, name, description, price, stock, category });
    }
  );
});

app.put('/api/products/:id', (req, res) => {
  const { name, description, price, stock, category } = req.body;
  const { id } = req.params;
  
  db.run(
    'UPDATE products SET name = ?, description = ?, price = ?, stock = ?, category = ? WHERE id = ?',
    [name, description, price, stock, category, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id, name, description, price, stock, category });
    }
  );
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;
  
  db.run('DELETE FROM products WHERE id = ?', [id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Product deleted successfully' });
  });
});

// Invoices
app.get('/api/invoices', (req, res) => {
  const query = `
    SELECT i.*, c.name as customer_name, c.email as customer_email
    FROM invoices i
    JOIN customers c ON i.customer_id = c.id
    ORDER BY i.invoice_date DESC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.get('/api/invoices/:id', (req, res) => {
  const { id } = req.params;
  
  // Get invoice details
  db.get(
    `SELECT i.*, c.name as customer_name, c.email as customer_email, c.phone, c.address
     FROM invoices i
     JOIN customers c ON i.customer_id = c.id
     WHERE i.id = ?`,
    [id],
    (err, invoice) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!invoice) {
        res.status(404).json({ error: 'Invoice not found' });
        return;
      }
      
      // Get invoice items
      db.all(
        `SELECT ii.*, p.name as product_name, p.description
         FROM invoice_items ii
         JOIN products p ON ii.product_id = p.id
         WHERE ii.invoice_id = ?`,
        [id],
        (err, items) => {
          if (err) {
            res.status(500).json({ error: err.message });
            return;
          }
          
          res.json({ ...invoice, items });
        }
      );
    }
  );
});

app.post('/api/invoices', (req, res) => {
  const { customer_id, due_date, subtotal, tax_rate, tax_amount, total, notes, items } = req.body;
  const id = uuidv4();
  const invoice_number = 'INV-' + Date.now();
  
  db.run(
    `INSERT INTO invoices (id, customer_id, invoice_number, due_date, subtotal, tax_rate, tax_amount, total, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, customer_id, invoice_number, due_date, subtotal, tax_rate, tax_amount, total, notes],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      
      // Insert invoice items
      const itemPromises = items.map(item => {
        return new Promise((resolve, reject) => {
          const itemId = uuidv4();
          db.run(
            'INSERT INTO invoice_items (id, invoice_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?)',
            [itemId, id, item.product_id, item.quantity, item.unit_price, item.total_price],
            (err) => {
              if (err) reject(err);
              else resolve();
            }
          );
        });
      });
      
      Promise.all(itemPromises)
        .then(() => {
          res.json({ id, invoice_number, message: 'Invoice created successfully' });
        })
        .catch(err => {
          res.status(500).json({ error: err.message });
        });
    }
  );
});

app.put('/api/invoices/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  db.run('UPDATE invoices SET status = ? WHERE id = ?', [status, id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Invoice status updated successfully' });
  });
});

// Payments
app.post('/api/payments', (req, res) => {
  const { invoice_id, amount, payment_method, reference_number, notes } = req.body;
  const id = uuidv4();
  
  db.run(
    'INSERT INTO payments (id, invoice_id, amount, payment_method, reference_number, notes) VALUES (?, ?, ?, ?, ?, ?)',
    [id, invoice_id, amount, payment_method, reference_number, notes],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ id, message: 'Payment recorded successfully' });
    }
  );
});

// Reports
app.get('/api/reports/sales', (req, res) => {
  const { start_date, end_date } = req.query;
  
  let query = `
    SELECT 
      DATE(i.invoice_date) as date,
      COUNT(*) as invoice_count,
      SUM(i.total) as total_sales
    FROM invoices i
    WHERE i.status = 'paid'
  `;
  
  const params = [];
  if (start_date && end_date) {
    query += ' AND DATE(i.invoice_date) BETWEEN ? AND ?';
    params.push(start_date, end_date);
  }
  
  query += ' GROUP BY DATE(i.invoice_date) ORDER BY date DESC';
  
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

app.get('/api/reports/outstanding', (req, res) => {
  const query = `
    SELECT 
      i.invoice_number,
      c.name as customer_name,
      i.total,
      i.due_date,
      COALESCE(SUM(p.amount), 0) as paid_amount,
      (i.total - COALESCE(SUM(p.amount), 0)) as outstanding_amount
    FROM invoices i
    JOIN customers c ON i.customer_id = c.id
    LEFT JOIN payments p ON i.id = p.invoice_id
    WHERE i.status != 'cancelled'
    GROUP BY i.id
    HAVING outstanding_amount > 0
    ORDER BY i.due_date ASC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Serve the main application
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Retail Billing Software running on http://localhost:${PORT}`);
  console.log('Database initialized successfully');
});