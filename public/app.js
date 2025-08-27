// Global variables
let currentSection = 'dashboard';
let customers = [];
let products = [];
let invoices = [];
let payments = [];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadDashboardData();
});

// Initialize Application
function initializeApp() {
    // Set default dates for reports
    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());
    
    document.getElementById('start-date').value = lastMonth.toISOString().split('T')[0];
    document.getElementById('end-date').value = today.toISOString().split('T')[0];
}

// Setup Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const section = this.dataset.section;
            navigateToSection(section);
        });
    });

    // Form submissions
    document.getElementById('customer-form').addEventListener('submit', handleCustomerSubmit);
    document.getElementById('product-form').addEventListener('submit', handleProductSubmit);
    document.getElementById('invoice-form').addEventListener('submit', handleInvoiceSubmit);
    document.getElementById('payment-form').addEventListener('submit', handlePaymentSubmit);

    // Invoice form events
    document.getElementById('invoice-tax-rate').addEventListener('input', calculateInvoiceTotals);
    
    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
}

// Navigation
function navigateToSection(section) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');

    // Update content
    document.querySelectorAll('.content-section').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(section).classList.add('active');

    // Update page title
    document.getElementById('page-title').textContent = getSectionTitle(section);
    currentSection = section;

    // Load section data
    switch(section) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'customers':
            loadCustomers();
            break;
        case 'products':
            loadProducts();
            break;
        case 'invoices':
            loadInvoices();
            break;
        case 'payments':
            loadPayments();
            break;
        case 'reports':
            generateReports();
            break;
    }
}

function getSectionTitle(section) {
    const titles = {
        'dashboard': 'Dashboard',
        'customers': 'Customer Management',
        'products': 'Product Management',
        'invoices': 'Invoice Management',
        'payments': 'Payment Management',
        'reports': 'Reports & Analytics'
    };
    return titles[section] || 'Dashboard';
}

// Dashboard Functions
async function loadDashboardData() {
    try {
        const [customersRes, productsRes, invoicesRes] = await Promise.all([
            fetch('/api/customers'),
            fetch('/api/products'),
            fetch('/api/invoices')
        ]);

        const customersData = await customersRes.json();
        const productsData = await productsRes.json();
        const invoicesData = await invoicesRes.json();

        // Update dashboard stats
        document.getElementById('total-customers').textContent = customersData.length;
        document.getElementById('total-products').textContent = productsData.length;
        document.getElementById('total-invoices').textContent = invoicesData.length;

        // Calculate total revenue
        const totalRevenue = invoicesData
            .filter(invoice => invoice.status === 'paid')
            .reduce((sum, invoice) => sum + invoice.total, 0);
        
        document.getElementById('total-revenue').textContent = `$${totalRevenue.toFixed(2)}`;

        // Load charts data
        loadSalesChart();
        loadOutstandingChart();

    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification('Error loading dashboard data', 'error');
    }
}

async function loadSalesChart() {
    try {
        const response = await fetch('/api/reports/sales');
        const salesData = await response.json();
        
        const chartContainer = document.getElementById('sales-chart');
        if (salesData.length > 0) {
            chartContainer.innerHTML = `
                <div class="sales-summary">
                    <div class="sales-item">
                        <span class="sales-label">Total Sales:</span>
                        <span class="sales-value">$${salesData.reduce((sum, item) => sum + item.total_sales, 0).toFixed(2)}</span>
                    </div>
                    <div class="sales-item">
                        <span class="sales-label">Total Invoices:</span>
                        <span class="sales-value">${salesData.reduce((sum, item) => sum + item.invoice_count, 0)}</span>
                    </div>
                </div>
            `;
        } else {
            chartContainer.innerHTML = '<p>No sales data available</p>';
        }
    } catch (error) {
        console.error('Error loading sales chart:', error);
    }
}

async function loadOutstandingChart() {
    try {
        const response = await fetch('/api/reports/outstanding');
        const outstandingData = await response.json();
        
        const chartContainer = document.getElementById('outstanding-chart');
        if (outstandingData.length > 0) {
            const totalOutstanding = outstandingData.reduce((sum, item) => sum + item.outstanding_amount, 0);
            chartContainer.innerHTML = `
                <div class="outstanding-summary">
                    <div class="outstanding-item">
                        <span class="outstanding-label">Total Outstanding:</span>
                        <span class="outstanding-value">$${totalOutstanding.toFixed(2)}</span>
                    </div>
                    <div class="outstanding-item">
                        <span class="outstanding-label">Invoices:</span>
                        <span class="outstanding-value">${outstandingData.length}</span>
                    </div>
                </div>
            `;
        } else {
            chartContainer.innerHTML = '<p>No outstanding invoices</p>';
        }
    } catch (error) {
        console.error('Error loading outstanding chart:', error);
    }
}

// Customer Functions
async function loadCustomers() {
    try {
        const response = await fetch('/api/customers');
        customers = await response.json();
        displayCustomers();
    } catch (error) {
        console.error('Error loading customers:', error);
        showNotification('Error loading customers', 'error');
    }
}

function displayCustomers() {
    const tbody = document.getElementById('customers-table-body');
    tbody.innerHTML = '';

    customers.forEach(customer => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${customer.name}</td>
            <td>${customer.email || '-'}</td>
            <td>${customer.phone || '-'}</td>
            <td>${customer.address || '-'}</td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="editCustomer('${customer.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteCustomer('${customer.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function handleCustomerSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const customerData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        address: formData.get('address')
    };

    try {
        const response = await fetch('/api/customers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(customerData)
        });

        if (response.ok) {
            showNotification('Customer added successfully', 'success');
            closeCustomerModal();
            event.target.reset();
            if (currentSection === 'customers') {
                loadCustomers();
            }
            if (currentSection === 'dashboard') {
                loadDashboardData();
            }
        } else {
            throw new Error('Failed to add customer');
        }
    } catch (error) {
        console.error('Error adding customer:', error);
        showNotification('Error adding customer', 'error');
    }
}

function editCustomer(customerId) {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return;

    // Populate form
    document.getElementById('customer-name').value = customer.name;
    document.getElementById('customer-email').value = customer.email || '';
    document.getElementById('customer-phone').value = customer.phone || '';
    document.getElementById('customer-address').value = customer.address || '';

    // Update modal title and form action
    document.getElementById('customer-modal-title').textContent = 'Edit Customer';
    document.getElementById('customer-form').dataset.editId = customerId;

    openCustomerModal();
}

async function deleteCustomer(customerId) {
    if (!confirm('Are you sure you want to delete this customer?')) return;

    try {
        const response = await fetch(`/api/customers/${customerId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showNotification('Customer deleted successfully', 'success');
            if (currentSection === 'customers') {
                loadCustomers();
            }
            if (currentSection === 'dashboard') {
                loadDashboardData();
            }
        } else {
            throw new Error('Failed to delete customer');
        }
    } catch (error) {
        console.error('Error deleting customer:', error);
        showNotification('Error deleting customer', 'error');
    }
}

// Product Functions
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        products = await response.json();
        displayProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        showNotification('Error loading products', 'error');
    }
}

function displayProducts() {
    const tbody = document.getElementById('products-table-body');
    tbody.innerHTML = '';

    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.description || '-'}</td>
            <td>$${product.price.toFixed(2)}</td>
            <td>${product.stock}</td>
            <td>${product.category || '-'}</td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="editProduct('${product.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-danger btn-sm" onclick="deleteProduct('${product.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function handleProductSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const productData = {
        name: formData.get('name'),
        description: formData.get('description'),
        price: parseFloat(formData.get('price')),
        stock: parseInt(formData.get('stock')),
        category: formData.get('category')
    };

    try {
        const response = await fetch('/api/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });

        if (response.ok) {
            showNotification('Product added successfully', 'success');
            closeProductModal();
            event.target.reset();
            if (currentSection === 'products') {
                loadProducts();
            }
            if (currentSection === 'dashboard') {
                loadDashboardData();
            }
        } else {
            throw new Error('Failed to add product');
        }
    } catch (error) {
        console.error('Error adding product:', error);
        showNotification('Error adding product', 'error');
    }
}

function editProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Populate form
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-description').value = product.description || '';
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-stock').value = product.stock;
    document.getElementById('product-category').value = product.category || '';

    // Update modal title and form action
    document.getElementById('product-modal-title').textContent = 'Edit Product';
    document.getElementById('product-form').dataset.editId = productId;

    openProductModal();
}

async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showNotification('Product deleted successfully', 'success');
            if (currentSection === 'products') {
                loadProducts();
            }
            if (currentSection === 'dashboard') {
                loadDashboardData();
            }
        } else {
            throw new Error('Failed to delete product');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        showNotification('Error deleting product', 'error');
    }
}

// Invoice Functions
async function loadInvoices() {
    try {
        const response = await fetch('/api/invoices');
        invoices = await response.json();
        displayInvoices();
    } catch (error) {
        console.error('Error loading invoices:', error);
        showNotification('Error loading invoices', 'error');
    }
}

function displayInvoices() {
    const tbody = document.getElementById('invoices-table-body');
    tbody.innerHTML = '';

    invoices.forEach(invoice => {
        const row = document.createElement('tr');
        const statusClass = `status-${invoice.status}`;
        row.innerHTML = `
            <td>${invoice.invoice_number}</td>
            <td>${invoice.customer_name}</td>
            <td>${new Date(invoice.invoice_date).toLocaleDateString()}</td>
            <td>$${invoice.total.toFixed(2)}</td>
            <td><span class="status-badge ${statusClass}">${invoice.status}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="viewInvoice('${invoice.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-primary btn-sm" onclick="updateInvoiceStatus('${invoice.id}')">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function handleInvoiceSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const invoiceData = {
        customer_id: formData.get('customer_id'),
        due_date: formData.get('due_date'),
        notes: formData.get('notes'),
        items: getInvoiceItems(),
        subtotal: parseFloat(document.getElementById('invoice-subtotal').textContent.replace('$', '')),
        tax_rate: parseFloat(document.getElementById('invoice-tax-rate').value),
        tax_amount: parseFloat(document.getElementById('invoice-tax-amount').textContent.replace('$', '')),
        total: parseFloat(document.getElementById('invoice-total').textContent.replace('$', ''))
    };

    try {
        const response = await fetch('/api/invoices', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(invoiceData)
        });

        if (response.ok) {
            showNotification('Invoice created successfully', 'success');
            closeInvoiceModal();
            event.target.reset();
            if (currentSection === 'invoices') {
                loadInvoices();
            }
            if (currentSection === 'dashboard') {
                loadDashboardData();
            }
        } else {
            throw new Error('Failed to create invoice');
        }
    } catch (error) {
        console.error('Error creating invoice:', error);
        showNotification('Error creating invoice', 'error');
    }
}

function getInvoiceItems() {
    const items = [];
    document.querySelectorAll('.invoice-item').forEach(item => {
        const productSelect = item.querySelector('.product-select');
        const quantity = item.querySelector('.quantity');
        const unitPrice = item.querySelector('.unit-price');
        
        if (productSelect.value && quantity.value && unitPrice.value) {
            items.push({
                product_id: productSelect.value,
                quantity: parseInt(quantity.value),
                unit_price: parseFloat(unitPrice.value),
                total_price: parseFloat(quantity.value) * parseFloat(unitPrice.value)
            });
        }
    });
    return items;
}

function addInvoiceItem() {
    const invoiceItems = document.getElementById('invoice-items');
    const newItem = document.createElement('div');
    newItem.className = 'invoice-item';
    newItem.innerHTML = `
        <select class="product-select" required>
            <option value="">Select Product</option>
            ${products.map(product => `<option value="${product.id}" data-price="${product.price}">${product.name}</option>`).join('')}
        </select>
        <input type="number" class="quantity" placeholder="Qty" min="1" value="1" required>
        <input type="number" class="unit-price" placeholder="Unit Price" step="0.01" min="0" readonly>
        <span class="item-total">$0.00</span>
        <button type="button" class="btn btn-danger btn-sm" onclick="removeInvoiceItem(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;

    // Add event listeners
    const productSelect = newItem.querySelector('.product-select');
    const quantity = newItem.querySelector('.quantity');
    
    productSelect.addEventListener('change', function() {
        const selectedOption = this.options[this.selectedIndex];
        const price = selectedOption.dataset.price;
        newItem.querySelector('.unit-price').value = price || '';
        calculateInvoiceTotals();
    });

    quantity.addEventListener('input', calculateInvoiceTotals);

    invoiceItems.appendChild(newItem);
}

function removeInvoiceItem(button) {
    button.closest('.invoice-item').remove();
    calculateInvoiceTotals();
}

function calculateInvoiceTotals() {
    let subtotal = 0;
    
    document.querySelectorAll('.invoice-item').forEach(item => {
        const quantity = parseFloat(item.querySelector('.quantity').value) || 0;
        const unitPrice = parseFloat(item.querySelector('.unit-price').value) || 0;
        const total = quantity * unitPrice;
        
        item.querySelector('.item-total').textContent = `$${total.toFixed(2)}`;
        subtotal += total;
    });

    document.getElementById('invoice-subtotal').textContent = `$${subtotal.toFixed(2)}`;

    const taxRate = parseFloat(document.getElementById('invoice-tax-rate').value) || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    document.getElementById('invoice-tax-amount').textContent = `$${taxAmount.toFixed(2)}`;
    document.getElementById('invoice-total').textContent = `$${total.toFixed(2)}`;
}

// Payment Functions
async function loadPayments() {
    try {
        // For now, we'll show a placeholder since we need to implement payment display logic
        const tbody = document.getElementById('payments-table-body');
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Payment data will be displayed here</td></tr>';
    } catch (error) {
        console.error('Error loading payments:', error);
        showNotification('Error loading payments', 'error');
    }
}

async function handlePaymentSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const paymentData = {
        invoice_id: formData.get('invoice_id'),
        amount: parseFloat(formData.get('amount')),
        payment_method: formData.get('payment_method'),
        reference_number: formData.get('reference_number'),
        notes: formData.get('notes')
    };

    try {
        const response = await fetch('/api/payments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(paymentData)
        });

        if (response.ok) {
            showNotification('Payment recorded successfully', 'success');
            closePaymentModal();
            event.target.reset();
        } else {
            throw new Error('Failed to record payment');
        }
    } catch (error) {
        console.error('Error recording payment:', error);
        showNotification('Error recording payment', 'error');
    }
}

// Report Functions
async function generateReports() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;

    try {
        const [salesResponse, outstandingResponse] = await Promise.all([
            fetch(`/api/reports/sales?start_date=${startDate}&end_date=${endDate}`),
            fetch('/api/reports/outstanding')
        ]);

        const salesData = await salesResponse.json();
        const outstandingData = await outstandingResponse.json();

        displaySalesReport(salesData);
        displayOutstandingReport(outstandingData);

    } catch (error) {
        console.error('Error generating reports:', error);
        showNotification('Error generating reports', 'error');
    }
}

function displaySalesReport(salesData) {
    const container = document.getElementById('sales-report');
    
    if (salesData.length > 0) {
        const totalSales = salesData.reduce((sum, item) => sum + item.total_sales, 0);
        const totalInvoices = salesData.reduce((sum, item) => sum + item.invoice_count, 0);
        
        container.innerHTML = `
            <div class="report-summary">
                <div class="report-item">
                    <span class="report-label">Total Sales:</span>
                    <span class="report-value">$${totalSales.toFixed(2)}</span>
                </div>
                <div class="report-item">
                    <span class="report-label">Total Invoices:</span>
                    <span class="report-value">${totalInvoices}</span>
                </div>
                <div class="report-item">
                    <span class="report-label">Average Sale:</span>
                    <span class="report-value">$${(totalSales / totalInvoices).toFixed(2)}</span>
                </div>
            </div>
        `;
    } else {
        container.innerHTML = '<p>No sales data available for the selected period</p>';
    }
}

function displayOutstandingReport(outstandingData) {
    const container = document.getElementById('outstanding-report');
    
    if (outstandingData.length > 0) {
        const totalOutstanding = outstandingData.reduce((sum, item) => sum + item.outstanding_amount, 0);
        
        container.innerHTML = `
            <div class="report-summary">
                <div class="report-item">
                    <span class="report-label">Total Outstanding:</span>
                    <span class="report-value">$${totalOutstanding.toFixed(2)}</span>
                </div>
                <div class="report-item">
                    <span class="report-label">Invoices:</span>
                    <span class="report-value">${outstandingData.length}</span>
                </div>
            </div>
        `;
    } else {
        container.innerHTML = '<p>No outstanding invoices</p>';
    }
}

// Modal Functions
function openCustomerModal() {
    document.getElementById('customer-modal').style.display = 'block';
    document.getElementById('customer-modal-title').textContent = 'Add New Customer';
    document.getElementById('customer-form').reset();
    delete document.getElementById('customer-form').dataset.editId;
}

function closeCustomerModal() {
    document.getElementById('customer-modal').style.display = 'none';
}

function openProductModal() {
    document.getElementById('product-modal').style.display = 'block';
    document.getElementById('product-modal-title').textContent = 'Add New Product';
    document.getElementById('product-form').reset();
    delete document.getElementById('product-form').dataset.editId;
}

function closeProductModal() {
    document.getElementById('product-modal').style.display = 'none';
}

function openInvoiceModal() {
    document.getElementById('invoice-modal').style.display = 'block';
    populateInvoiceForm();
}

function closeInvoiceModal() {
    document.getElementById('invoice-modal').style.display = 'none';
    document.getElementById('invoice-form').reset();
    document.getElementById('invoice-items').innerHTML = `
        <div class="invoice-item">
            <select class="product-select" required>
                <option value="">Select Product</option>
            </select>
            <input type="number" class="quantity" placeholder="Qty" min="1" value="1" required>
            <input type="number" class="unit-price" placeholder="Unit Price" step="0.01" min="0" readonly>
            <span class="item-total">$0.00</span>
            <button type="button" class="btn btn-danger btn-sm" onclick="removeInvoiceItem(this)">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    calculateInvoiceTotals();
}

function openPaymentModal() {
    document.getElementById('payment-modal').style.display = 'block';
    populatePaymentForm();
}

function closePaymentModal() {
    document.getElementById('payment-modal').style.display = 'none';
    document.getElementById('payment-form').reset();
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
}

function populateInvoiceForm() {
    // Populate customer dropdown
    const customerSelect = document.getElementById('invoice-customer');
    customerSelect.innerHTML = '<option value="">Select Customer</option>';
    customers.forEach(customer => {
        const option = document.createElement('option');
        option.value = customer.id;
        option.textContent = customer.name;
        customerSelect.appendChild(option);
    });

    // Populate product dropdowns
    const productSelects = document.querySelectorAll('.product-select');
    productSelects.forEach(select => {
        select.innerHTML = '<option value="">Select Product</option>';
        products.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = product.name;
            option.dataset.price = product.price;
            select.appendChild(option);
        });
    });

    // Set default due date (30 days from now)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    document.getElementById('invoice-due-date').value = dueDate.toISOString().split('T')[0];
}

function populatePaymentForm() {
    // Populate invoice dropdown
    const invoiceSelect = document.getElementById('payment-invoice');
    invoiceSelect.innerHTML = '<option value="">Select Invoice</option>';
    
    invoices.forEach(invoice => {
        if (invoice.status !== 'paid' && invoice.status !== 'cancelled') {
            const option = document.createElement('option');
            option.value = invoice.id;
            option.textContent = `${invoice.invoice_number} - ${invoice.customer_name} ($${invoice.total.toFixed(2)})`;
            invoiceSelect.appendChild(option);
        }
    });
}

// Utility Functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 400px;
    `;

    // Add to page
    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);

    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 5000);
}

// Additional helper functions
function updateInvoiceStatus(invoiceId) {
    const statuses = ['pending', 'paid', 'overdue', 'cancelled'];
    const currentStatus = invoices.find(inv => inv.id === invoiceId)?.status || 'pending';
    const currentIndex = statuses.indexOf(currentStatus);
    const newStatus = statuses[(currentIndex + 1) % statuses.length];
    
    updateInvoiceStatusAPI(invoiceId, newStatus);
}

async function updateInvoiceStatusAPI(invoiceId, status) {
    try {
        const response = await fetch(`/api/invoices/${invoiceId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            showNotification('Invoice status updated successfully', 'success');
            if (currentSection === 'invoices') {
                loadInvoices();
            }
            if (currentSection === 'dashboard') {
                loadDashboardData();
            }
        } else {
            throw new Error('Failed to update invoice status');
        }
    } catch (error) {
        console.error('Error updating invoice status:', error);
        showNotification('Error updating invoice status', 'error');
    }
}

function viewInvoice(invoiceId) {
    // This would typically open a detailed invoice view
    // For now, we'll just show a notification
    showNotification('Invoice view functionality coming soon', 'info');
}

// Initialize product and customer data when modals are opened
document.addEventListener('DOMContentLoaded', function() {
    // Load initial data
    loadCustomers();
    loadProducts();
});