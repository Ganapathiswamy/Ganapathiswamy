# Retail Invoice Billing Software

A modern, feature-rich retail invoice billing system built with Node.js, Express, SQLite, and a beautiful responsive web interface.

## 🚀 Features

### Core Functionality
- **Customer Management** - Add, edit, and manage customer information
- **Product Management** - Manage product catalog with prices and inventory
- **Invoice Generation** - Create and manage invoices with multiple items
- **Payment Tracking** - Record and track payments
- **Reports & Analytics** - Generate sales and financial reports
- **Real-time Calculations** - Automatic tax and total calculations

### User Interface
- **Modern Design** - Beautiful, responsive interface with gradient themes
- **Dashboard** - Overview of key metrics and statistics
- **Responsive Layout** - Works on desktop, tablet, and mobile devices
- **Interactive Modals** - Smooth form interactions for data entry
- **Status Badges** - Visual indicators for invoice and payment status

### Technical Features
- **RESTful API** - Clean, well-structured backend API
- **SQLite Database** - Lightweight, file-based database
- **Real-time Updates** - Live dashboard updates and notifications
- **Form Validation** - Client and server-side validation
- **Error Handling** - Comprehensive error handling and user feedback

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Styling**: Custom CSS with modern design principles
- **Icons**: Font Awesome 6
- **Fonts**: Inter (Google Fonts)

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (version 14 or higher)
- **npm** (comes with Node.js)
- **Git** (for cloning the repository)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd retail-billing-software
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Application
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

### 4. Access the Application
Open your web browser and navigate to:
```
http://localhost:3000
```

## 📁 Project Structure

```
retail-billing-software/
├── server.js              # Main Express server
├── package.json           # Dependencies and scripts
├── README.md             # This file
├── public/               # Frontend assets
│   ├── index.html       # Main HTML file
│   ├── styles.css       # CSS styles
│   └── app.js           # Frontend JavaScript
└── retail_billing.db    # SQLite database (created automatically)
```

## 🗄️ Database Schema

The application automatically creates the following database tables:

### Customers
- `id` - Unique identifier
- `name` - Customer name
- `email` - Customer email
- `phone` - Phone number
- `address` - Physical address
- `created_at` - Timestamp

### Products
- `id` - Unique identifier
- `name` - Product name
- `description` - Product description
- `price` - Unit price
- `stock` - Available quantity
- `category` - Product category
- `created_at` - Timestamp

### Invoices
- `id` - Unique identifier
- `customer_id` - Reference to customer
- `invoice_number` - Unique invoice number
- `invoice_date` - Creation date
- `due_date` - Payment due date
- `subtotal` - Amount before tax
- `tax_rate` - Tax percentage
- `tax_amount` - Calculated tax
- `total` - Final amount
- `status` - Invoice status
- `notes` - Additional notes

### Invoice Items
- `id` - Unique identifier
- `invoice_id` - Reference to invoice
- `product_id` - Reference to product
- `quantity` - Item quantity
- `unit_price` - Price per unit
- `total_price` - Line total

### Payments
- `id` - Unique identifier
- `invoice_id` - Reference to invoice
- `amount` - Payment amount
- `payment_date` - Payment date
- `payment_method` - Payment method
- `reference_number` - Payment reference
- `notes` - Additional notes

## 🎯 Usage Guide

### Dashboard
- View key metrics and statistics
- Monitor sales performance
- Track outstanding invoices

### Customer Management
1. Click "Customers" in the sidebar
2. Click "Add Customer" to create new customers
3. Use edit/delete buttons to manage existing customers

### Product Management
1. Click "Products" in the sidebar
2. Click "Add Product" to add new products
3. Set prices, stock levels, and categories

### Creating Invoices
1. Click "Invoices" in the sidebar
2. Click "Create Invoice"
3. Select customer and due date
4. Add products with quantities
5. Tax rate is automatically calculated
6. Submit to create the invoice

### Recording Payments
1. Click "Payments" in the sidebar
2. Click "Record Payment"
3. Select invoice and enter payment details
4. Submit to record the payment

### Generating Reports
1. Click "Reports" in the sidebar
2. Select date range for sales reports
3. View outstanding invoices report
4. Click "Generate" to refresh data

## 🔧 Configuration

### Environment Variables
The application uses the following default configuration:
- **Port**: 3000 (can be changed via `PORT` environment variable)
- **Database**: `retail_billing.db` (SQLite file)

### Customization
You can modify the following files to customize the application:
- `public/styles.css` - Change colors, fonts, and layout
- `server.js` - Modify API endpoints and business logic
- `public/app.js` - Customize frontend functionality

## 📱 Responsive Design

The application is fully responsive and works on:
- **Desktop** (1024px+) - Full sidebar navigation
- **Tablet** (768px - 1023px) - Compact sidebar
- **Mobile** (< 768px) - Collapsible sidebar

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
```bash
npm run build
npm start
```

### Environment Variables
```bash
PORT=3000
NODE_ENV=production
```

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   - Change the port in `server.js` or set `PORT` environment variable
   - Kill existing processes using the port

2. **Database errors**
   - Delete `retail_billing.db` file to reset the database
   - Check file permissions in the project directory

3. **Dependencies not found**
   - Run `npm install` to reinstall dependencies
   - Clear npm cache with `npm cache clean --force`

### Debug Mode
Enable debug logging by setting:
```bash
DEBUG=* npm run dev
```

## 🔒 Security Features

- Input validation and sanitization
- SQL injection prevention
- CORS configuration
- Rate limiting (can be added)

## 📈 Performance Features

- Efficient database queries
- Optimized frontend rendering
- Lazy loading of data
- Responsive UI updates

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section
2. Review the console for error messages
3. Check the browser developer tools
4. Create an issue in the repository

## 🔮 Future Enhancements

- **User Authentication** - Login system with role-based access
- **Advanced Reporting** - Charts and graphs with Chart.js
- **Email Integration** - Send invoices via email
- **PDF Generation** - Generate printable invoices
- **Inventory Management** - Stock tracking and alerts
- **Multi-currency Support** - International business support
- **API Documentation** - Swagger/OpenAPI documentation
- **Testing Suite** - Unit and integration tests

## 📊 System Requirements

- **Node.js**: 14.x or higher
- **RAM**: Minimum 512MB, Recommended 1GB+
- **Storage**: 100MB for application + database
- **Browser**: Modern browsers (Chrome, Firefox, Safari, Edge)

---

**Built with ❤️ for modern retail businesses**
