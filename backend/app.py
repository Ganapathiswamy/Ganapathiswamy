from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import uuid
import os
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_RIGHT

app = Flask(__name__)
CORS(app)

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(basedir, "invoice_billing.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Database Models
class Customer(db.Model):
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    address = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'address': self.address,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Product(db.Model):
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text)
    price = db.Column(db.Float, nullable=False)
    stock_quantity = db.Column(db.Integer, default=0)
    category = db.Column(db.String(50))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'price': self.price,
            'stock_quantity': self.stock_quantity,
            'category': self.category,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Invoice(db.Model):
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    invoice_number = db.Column(db.String(20), unique=True, nullable=False)
    customer_id = db.Column(db.String(36), db.ForeignKey('customer.id'), nullable=False)
    customer = db.relationship('Customer', backref='invoices')
    invoice_date = db.Column(db.DateTime, default=datetime.utcnow)
    due_date = db.Column(db.DateTime)
    subtotal = db.Column(db.Float, default=0)
    tax_rate = db.Column(db.Float, default=0)
    tax_amount = db.Column(db.Float, default=0)
    total_amount = db.Column(db.Float, default=0)
    status = db.Column(db.String(20), default='draft')  # draft, sent, paid, overdue
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'invoice_number': self.invoice_number,
            'customer_id': self.customer_id,
            'customer': self.customer.to_dict() if self.customer else None,
            'invoice_date': self.invoice_date.isoformat() if self.invoice_date else None,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'subtotal': self.subtotal,
            'tax_rate': self.tax_rate,
            'tax_amount': self.tax_amount,
            'total_amount': self.total_amount,
            'status': self.status,
            'notes': self.notes,
            'items': [item.to_dict() for item in self.items],
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class InvoiceItem(db.Model):
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    invoice_id = db.Column(db.String(36), db.ForeignKey('invoice.id'), nullable=False)
    invoice = db.relationship('Invoice', backref='items')
    product_id = db.Column(db.String(36), db.ForeignKey('product.id'), nullable=False)
    product = db.relationship('Product')
    quantity = db.Column(db.Integer, nullable=False)
    unit_price = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'invoice_id': self.invoice_id,
            'product_id': self.product_id,
            'product': self.product.to_dict() if self.product else None,
            'quantity': self.quantity,
            'unit_price': self.unit_price,
            'total_price': self.total_price
        }

# API Routes

# Customer Routes
@app.route('/api/customers', methods=['GET'])
def get_customers():
    customers = Customer.query.all()
    return jsonify([customer.to_dict() for customer in customers])

@app.route('/api/customers', methods=['POST'])
def create_customer():
    data = request.json
    customer = Customer(
        name=data['name'],
        email=data.get('email'),
        phone=data.get('phone'),
        address=data.get('address')
    )
    db.session.add(customer)
    db.session.commit()
    return jsonify(customer.to_dict()), 201

@app.route('/api/customers/<customer_id>', methods=['PUT'])
def update_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    data = request.json
    
    customer.name = data.get('name', customer.name)
    customer.email = data.get('email', customer.email)
    customer.phone = data.get('phone', customer.phone)
    customer.address = data.get('address', customer.address)
    
    db.session.commit()
    return jsonify(customer.to_dict())

@app.route('/api/customers/<customer_id>', methods=['DELETE'])
def delete_customer(customer_id):
    customer = Customer.query.get_or_404(customer_id)
    db.session.delete(customer)
    db.session.commit()
    return '', 204

# Product Routes
@app.route('/api/products', methods=['GET'])
def get_products():
    products = Product.query.all()
    return jsonify([product.to_dict() for product in products])

@app.route('/api/products', methods=['POST'])
def create_product():
    data = request.json
    product = Product(
        name=data['name'],
        description=data.get('description'),
        price=data['price'],
        stock_quantity=data.get('stock_quantity', 0),
        category=data.get('category')
    )
    db.session.add(product)
    db.session.commit()
    return jsonify(product.to_dict()), 201

@app.route('/api/products/<product_id>', methods=['PUT'])
def update_product(product_id):
    product = Product.query.get_or_404(product_id)
    data = request.json
    
    product.name = data.get('name', product.name)
    product.description = data.get('description', product.description)
    product.price = data.get('price', product.price)
    product.stock_quantity = data.get('stock_quantity', product.stock_quantity)
    product.category = data.get('category', product.category)
    
    db.session.commit()
    return jsonify(product.to_dict())

@app.route('/api/products/<product_id>', methods=['DELETE'])
def delete_product(product_id):
    product = Product.query.get_or_404(product_id)
    db.session.delete(product)
    db.session.commit()
    return '', 204

# Invoice Routes
@app.route('/api/invoices', methods=['GET'])
def get_invoices():
    invoices = Invoice.query.all()
    return jsonify([invoice.to_dict() for invoice in invoices])

@app.route('/api/invoices/<invoice_id>', methods=['GET'])
def get_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    return jsonify(invoice.to_dict())

@app.route('/api/invoices', methods=['POST'])
def create_invoice():
    data = request.json
    
    # Generate invoice number
    last_invoice = Invoice.query.order_by(Invoice.created_at.desc()).first()
    if last_invoice:
        last_num = int(last_invoice.invoice_number.split('-')[1])
        invoice_number = f"INV-{last_num + 1:06d}"
    else:
        invoice_number = "INV-000001"
    
    invoice = Invoice(
        invoice_number=invoice_number,
        customer_id=data['customer_id'],
        invoice_date=datetime.fromisoformat(data['invoice_date'].replace('Z', '+00:00')) if data.get('invoice_date') else datetime.utcnow(),
        due_date=datetime.fromisoformat(data['due_date'].replace('Z', '+00:00')) if data.get('due_date') else None,
        tax_rate=data.get('tax_rate', 0),
        status=data.get('status', 'draft'),
        notes=data.get('notes')
    )
    
    db.session.add(invoice)
    db.session.flush()  # Get the invoice ID
    
    # Add invoice items
    subtotal = 0
    for item_data in data.get('items', []):
        total_price = item_data['quantity'] * item_data['unit_price']
        subtotal += total_price
        
        item = InvoiceItem(
            invoice_id=invoice.id,
            product_id=item_data['product_id'],
            quantity=item_data['quantity'],
            unit_price=item_data['unit_price'],
            total_price=total_price
        )
        db.session.add(item)
    
    # Calculate totals
    invoice.subtotal = subtotal
    invoice.tax_amount = subtotal * (invoice.tax_rate / 100)
    invoice.total_amount = subtotal + invoice.tax_amount
    
    db.session.commit()
    return jsonify(invoice.to_dict()), 201

@app.route('/api/invoices/<invoice_id>', methods=['PUT'])
def update_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    data = request.json
    
    invoice.customer_id = data.get('customer_id', invoice.customer_id)
    invoice.invoice_date = datetime.fromisoformat(data['invoice_date'].replace('Z', '+00:00')) if data.get('invoice_date') else invoice.invoice_date
    invoice.due_date = datetime.fromisoformat(data['due_date'].replace('Z', '+00:00')) if data.get('due_date') else invoice.due_date
    invoice.tax_rate = data.get('tax_rate', invoice.tax_rate)
    invoice.status = data.get('status', invoice.status)
    invoice.notes = data.get('notes', invoice.notes)
    
    # Update items if provided
    if 'items' in data:
        # Delete existing items
        InvoiceItem.query.filter_by(invoice_id=invoice_id).delete()
        
        # Add new items
        subtotal = 0
        for item_data in data['items']:
            total_price = item_data['quantity'] * item_data['unit_price']
            subtotal += total_price
            
            item = InvoiceItem(
                invoice_id=invoice.id,
                product_id=item_data['product_id'],
                quantity=item_data['quantity'],
                unit_price=item_data['unit_price'],
                total_price=total_price
            )
            db.session.add(item)
        
        # Recalculate totals
        invoice.subtotal = subtotal
        invoice.tax_amount = subtotal * (invoice.tax_rate / 100)
        invoice.total_amount = subtotal + invoice.tax_amount
    
    db.session.commit()
    return jsonify(invoice.to_dict())

@app.route('/api/invoices/<invoice_id>', methods=['DELETE'])
def delete_invoice(invoice_id):
    invoice = Invoice.query.get_or_404(invoice_id)
    db.session.delete(invoice)
    db.session.commit()
    return '', 204

# Dashboard/Analytics Routes
@app.route('/api/dashboard/stats', methods=['GET'])
def get_dashboard_stats():
    total_customers = Customer.query.count()
    total_products = Product.query.count()
    total_invoices = Invoice.query.count()
    total_revenue = db.session.query(db.func.sum(Invoice.total_amount)).filter(Invoice.status == 'paid').scalar() or 0
    pending_invoices = Invoice.query.filter(Invoice.status.in_(['draft', 'sent'])).count()
    
    return jsonify({
        'total_customers': total_customers,
        'total_products': total_products,
        'total_invoices': total_invoices,
        'total_revenue': total_revenue,
        'pending_invoices': pending_invoices
    })

@app.route('/api/dashboard/recent-invoices', methods=['GET'])
def get_recent_invoices():
    recent_invoices = Invoice.query.order_by(Invoice.created_at.desc()).limit(5).all()
    return jsonify([invoice.to_dict() for invoice in recent_invoices])

# Initialize database
@app.before_first_request
def create_tables():
    db.create_all()
    
    # Add sample data if tables are empty
    if Customer.query.count() == 0:
        # Sample customers
        customers = [
            Customer(name="John Doe", email="john@example.com", phone="123-456-7890", address="123 Main St, City, State"),
            Customer(name="Jane Smith", email="jane@example.com", phone="098-765-4321", address="456 Oak Ave, City, State"),
            Customer(name="Bob Johnson", email="bob@example.com", phone="555-123-4567", address="789 Pine St, City, State")
        ]
        
        # Sample products
        products = [
            Product(name="Laptop", description="High-performance laptop", price=999.99, stock_quantity=50, category="Electronics"),
            Product(name="Mouse", description="Wireless optical mouse", price=29.99, stock_quantity=100, category="Electronics"),
            Product(name="Keyboard", description="Mechanical keyboard", price=79.99, stock_quantity=75, category="Electronics"),
            Product(name="Monitor", description="24-inch LED monitor", price=199.99, stock_quantity=30, category="Electronics"),
            Product(name="Desk Chair", description="Ergonomic office chair", price=149.99, stock_quantity=25, category="Furniture")
        ]
        
        for customer in customers:
            db.session.add(customer)
        
        for product in products:
            db.session.add(product)
            
        db.session.commit()

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        
        # Add sample data if tables are empty
        if Customer.query.count() == 0:
            # Sample customers
            customers = [
                Customer(name="John Doe", email="john@example.com", phone="123-456-7890", address="123 Main St, City, State"),
                Customer(name="Jane Smith", email="jane@example.com", phone="098-765-4321", address="456 Oak Ave, City, State"),
                Customer(name="Bob Johnson", email="bob@example.com", phone="555-123-4567", address="789 Pine St, City, State")
            ]
            
            # Sample products
            products = [
                Product(name="Laptop", description="High-performance laptop", price=999.99, stock_quantity=50, category="Electronics"),
                Product(name="Mouse", description="Wireless optical mouse", price=29.99, stock_quantity=100, category="Electronics"),
                Product(name="Keyboard", description="Mechanical keyboard", price=79.99, stock_quantity=75, category="Electronics"),
                Product(name="Monitor", description="24-inch LED monitor", price=199.99, stock_quantity=30, category="Electronics"),
                Product(name="Desk Chair", description="Ergonomic office chair", price=149.99, stock_quantity=25, category="Furniture")
            ]
            
            for customer in customers:
                db.session.add(customer)
            
            for product in products:
                db.session.add(product)
                
            db.session.commit()
    
    app.run(debug=True, host='0.0.0.0', port=5000)