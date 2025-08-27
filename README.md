Retail Invoice Billing (Flask + SQLite)
======================================

Quickstart
----------

1) Install dependencies (system-managed env):

```
pip3 install -r /workspace/requirements.txt --break-system-packages
```

2) Run the app:

```
python3 /workspace/app.py
```

3) Open in browser:

```
http://127.0.0.1:5000/
```

Features
--------

- Customers and Products CRUD
- Create invoices with multiple line items
- Auto-calculation of subtotal, tax, and total
- Printable invoice view

Seeding sample data (optional)
------------------------------

In the UI, add a few Customers and Products, then create an Invoice.

Project structure
-----------------

```
/workspace
  app.py                # Flask app, models, routes
  requirements.txt      # Dependencies
  /templates            # Jinja templates
  /static/style.css     # Basic styling
  invoice.db            # Created on first run (SQLite)
```
