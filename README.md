# Retail Invoice Billing Software

A comprehensive retail invoice billing software built with React and Flask. This application provides a complete solution for managing invoices, customers, products, and sales analytics.

## Features

### 🧾 Invoice Management
- Create, edit, and delete invoices
- Professional invoice templates with print functionality
- Multiple invoice statuses (Draft, Sent, Paid, Overdue)
- Automatic invoice numbering
- Tax calculations
- PDF generation and printing

### 👥 Customer Management
- Add and manage customer information
- Customer contact details and addresses
- Customer search and filtering
- Customer invoice history

### 📦 Product Management
- Product catalog with descriptions and pricing
- Stock quantity tracking
- Product categories
- Search and filter products
- Low stock alerts

### 📊 Dashboard & Analytics
- Sales overview and statistics
- Recent invoices display
- Revenue tracking
- Pending invoices monitoring
- Quick action shortcuts

### 🎨 Modern UI/UX
- Responsive design for all devices
- Clean and intuitive interface
- Dark/Light theme support
- Professional invoice templates
- Toast notifications for user feedback

## Technology Stack

### Frontend
- **React 18** - Modern React with hooks
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Heroicons** - Beautiful SVG icons
- **React Hot Toast** - Elegant notifications
- **React to Print** - Print functionality
- **Axios** - HTTP client

### Backend
- **Flask** - Python web framework
- **SQLAlchemy** - Database ORM
- **SQLite** - Database (easily replaceable)
- **ReportLab** - PDF generation
- **Flask-CORS** - Cross-origin resource sharing

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- Python 3.8 or higher
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd retail-invoice-billing
```

### 2. Backend Setup
```bash
# Install Python dependencies
pip install -r requirements.txt

# Start the Flask backend
cd backend
python app.py
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup
```bash
# Install Node.js dependencies
npm install

# Start the React development server
npm start
```

The frontend will run on `http://localhost:3000`

### 4. Development Mode (Both servers)
```bash
# Run both backend and frontend simultaneously
npm run dev
```

## Project Structure

```
retail-invoice-billing/
├── backend/
│   ├── app.py                 # Flask application
│   └── invoice_billing.db     # SQLite database (auto-generated)
├── src/
│   ├── components/
│   │   ├── Layout.js          # Main layout component
│   │   ├── Modal.js           # Reusable modal component
│   │   └── LoadingSpinner.js  # Loading component
│   ├── pages/
│   │   ├── Dashboard.js       # Dashboard page
│   │   ├── Invoices.js        # Invoice list page
│   │   ├── CreateInvoice.js   # Invoice form page
│   │   ├── InvoiceDetail.js   # Invoice detail/print page
│   │   ├── Customers.js       # Customer management
│   │   └── Products.js        # Product management
│   ├── utils/
│   │   ├── api.js            # API client functions
│   │   └── formatters.js     # Utility formatting functions
│   ├── App.js                # Main App component
│   ├── index.js              # React entry point
│   └── index.css             # Global styles
├── public/
├── package.json
├── requirements.txt
└── README.md
```

## API Endpoints

### Customers
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Invoices
- `GET /api/invoices` - Get all invoices
- `GET /api/invoices/:id` - Get specific invoice
- `POST /api/invoices` - Create new invoice
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/recent-invoices` - Get recent invoices

## Configuration

### Environment Variables
Create a `.env` file in the root directory for custom configuration:

```env
# Flask Configuration
FLASK_ENV=development
DATABASE_URL=sqlite:///invoice_billing.db

# Frontend Configuration
REACT_APP_API_URL=http://localhost:5000/api
```

### Database Configuration
The application uses SQLite by default. To use a different database:

1. Install the appropriate database driver
2. Update the `SQLALCHEMY_DATABASE_URI` in `backend/app.py`
3. Update the connection string in your environment variables

## Deployment

### Production Build
```bash
# Build the React app for production
npm run build

# The build folder contains the optimized production files
```

### Docker Deployment (Optional)
Create a `Dockerfile` for containerized deployment:

```dockerfile
# Frontend build stage
FROM node:16 AS frontend-build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Backend stage
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ ./backend/
COPY --from=frontend-build /app/build ./static/

EXPOSE 5000
CMD ["python", "backend/app.py"]
```

## Sample Data

The application automatically creates sample data on first run:

- **Customers**: John Doe, Jane Smith, Bob Johnson
- **Products**: Electronics and Furniture items with stock quantities
- **Categories**: Electronics, Furniture

## Customization

### Styling
- Modify `src/index.css` for global styles
- Update `tailwind.config.js` for theme customization
- Colors and branding can be changed in the Tailwind configuration

### Business Logic
- Update company information in `src/pages/InvoiceDetail.js`
- Modify tax rates and calculations in invoice components
- Customize invoice templates and PDF generation

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue on GitHub
- Email: support@invoicepro.com
- Documentation: [Wiki](link-to-wiki)

## Roadmap

- [ ] Multi-currency support
- [ ] Email invoice sending
- [ ] Recurring invoices
- [ ] Payment tracking integration
- [ ] Advanced reporting and analytics
- [ ] Multi-user/role-based access
- [ ] API rate limiting
- [ ] Backup and restore functionality

---

**Invoice Pro** - Professional Invoice Billing Made Simple