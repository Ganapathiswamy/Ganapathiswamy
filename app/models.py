from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP

from sqlalchemy import Numeric

from . import db


class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    sku = db.Column(db.String(64), unique=True, nullable=False)
    unit_price = db.Column(Numeric(10, 2), nullable=False, default=0)
    tax_rate = db.Column(db.Float, nullable=False, default=0.0)  # e.g., 0.07 for 7%
    stock_quantity = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Customer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120))
    phone = db.Column(db.String(50))
    address = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    invoices = db.relationship("Invoice", back_populates="customer", cascade="all, delete")


class Invoice(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey("customer.id"), nullable=False)
    issued_at = db.Column(db.DateTime, default=datetime.utcnow)
    notes = db.Column(db.Text)

    subtotal = db.Column(Numeric(12, 2), default=0)
    tax_total = db.Column(Numeric(12, 2), default=0)
    discount_total = db.Column(Numeric(12, 2), default=0)
    total = db.Column(Numeric(12, 2), default=0)

    customer = db.relationship("Customer", back_populates="invoices")
    items = db.relationship("InvoiceItem", back_populates="invoice", cascade="all, delete-orphan")

    def recalc_totals(self):
        subtotal = Decimal("0.00")
        tax_total = Decimal("0.00")
        discount_total = Decimal("0.00")
        for item in self.items:
            line_subtotal = (Decimal(item.quantity) * Decimal(item.unit_price)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            line_discount = (line_subtotal * Decimal(item.discount_percent or 0) / Decimal(100)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            line_taxable = line_subtotal - line_discount
            line_tax = (line_taxable * Decimal(item.tax_rate)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            subtotal += line_subtotal
            tax_total += line_tax
            discount_total += line_discount
        total = subtotal - discount_total + tax_total
        self.subtotal = subtotal
        self.tax_total = tax_total
        self.discount_total = discount_total
        self.total = total


class InvoiceItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    invoice_id = db.Column(db.Integer, db.ForeignKey("invoice.id"), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey("product.id"))
    description = db.Column(db.String(200))
    quantity = db.Column(db.Integer, nullable=False, default=1)
    unit_price = db.Column(Numeric(10, 2), nullable=False, default=0)
    tax_rate = db.Column(db.Float, nullable=False, default=0.0)
    discount_percent = db.Column(db.Float, nullable=False, default=0.0)

    product = db.relationship("Product")
    invoice = db.relationship("Invoice", back_populates="items")

