# Retail Invoice Billing (Flask)

A minimal retail invoicing web app with products, customers, and invoices. Supports line items with quantity, unit price, per-line discount percent, and product tax rates, with automatic totals.

## Features
- Products CRUD (name, SKU, price, tax rate, stock)
- Customers CRUD (name, contact info, address)
- Invoices: add items from products or ad-hoc, calculates subtotal, discounts, tax, and grand total
- SQLite database saved under `data/app.db`

## Requirements
- Python 3.10+

## Quick start

If you can create a virtualenv (recommended):

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python app.py
```

If virtualenv is not available and you see PEP 668 errors, either install `python3-venv` on your system or use the following as a fallback:

```bash
python -m pip install --user --break-system-packages -r requirements.txt
python app.py
```

Then open `http://127.0.0.1:5000/`.

## Project structure

```
app/
  __init__.py        # App factory, DB init, blueprint registration, seeding
  models.py          # SQLAlchemy models: Product, Customer, Invoice, InvoiceItem
  products.py        # Products blueprint
  customers.py       # Customers blueprint
  invoices.py        # Invoices blueprint
  templates/         # Jinja2 templates
  static/            # CSS/JS assets
app.py               # Entrypoint
requirements.txt     # Python dependencies
README.md            # This file
```

## Notes
- Tax rates are stored as decimals (e.g. 0.07 for 7%). Forms show percentages and convert on submit.
- Prices and totals stored using SQLAlchemy Numeric for cents precision; rendering converts to floats for display.
- Initial seed data auto-populates on first run.

## License
MIT
