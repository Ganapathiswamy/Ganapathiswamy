from __future__ import annotations

import os
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP

from flask import Flask, render_template, request, redirect, url_for, flash
from flask_sqlalchemy import SQLAlchemy


BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DB_PATH = os.path.join(BASE_DIR, "invoice.db")


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-key")
    app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{DB_PATH}"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    return app


app = create_app()
db = SQLAlchemy(app)


class Customer(db.Model):
    __tablename__ = "customers"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120))
    phone = db.Column(db.String(50))
    address = db.Column(db.Text)
    invoices = db.relationship("Invoice", backref="customer", lazy=True)


class Product(db.Model):
    __tablename__ = "products"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    sku = db.Column(db.String(64), unique=True)
    price = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    tax_rate = db.Column(db.Numeric(5, 2), nullable=False, default=0)  # percent


class Invoice(db.Model):
    __tablename__ = "invoices"
    id = db.Column(db.Integer, primary_key=True)
    customer_id = db.Column(db.Integer, db.ForeignKey("customers.id"), nullable=False)
    issued_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    notes = db.Column(db.Text)
    subtotal = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    tax_total = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    total = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    items = db.relationship("InvoiceItem", backref="invoice", cascade="all, delete-orphan", lazy=True)


class InvoiceItem(db.Model):
    __tablename__ = "invoice_items"
    id = db.Column(db.Integer, primary_key=True)
    invoice_id = db.Column(db.Integer, db.ForeignKey("invoices.id"), nullable=False)
    product_id = db.Column(db.Integer, db.ForeignKey("products.id"))
    description = db.Column(db.String(255), nullable=False)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    unit_price = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    tax_rate = db.Column(db.Numeric(5, 2), nullable=False, default=0)  # percent
    line_subtotal = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    line_tax = db.Column(db.Numeric(12, 2), nullable=False, default=0)
    line_total = db.Column(db.Numeric(12, 2), nullable=False, default=0)


def to_decimal(value: str | float | int) -> Decimal:
    if isinstance(value, Decimal):
        return value
    try:
        return Decimal(str(value))
    except Exception:
        return Decimal("0")


@app.route("/")
def index():
    customer_count = Customer.query.count()
    product_count = Product.query.count()
    invoice_count = Invoice.query.count()
    return render_template("index.html", customer_count=customer_count, product_count=product_count, invoice_count=invoice_count)


# Customers
@app.route("/customers")
def customers_list():
    customers = Customer.query.order_by(Customer.name.asc()).all()
    return render_template("customers/list.html", customers=customers)


@app.route("/customers/new", methods=["GET", "POST"])
def customers_new():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        if not name:
            flash("Name is required", "error")
            return redirect(url_for("customers_new"))
        customer = Customer(
            name=name,
            email=request.form.get("email", "").strip() or None,
            phone=request.form.get("phone", "").strip() or None,
            address=request.form.get("address", "").strip() or None,
        )
        db.session.add(customer)
        db.session.commit()
        flash("Customer created", "success")
        return redirect(url_for("customers_list"))
    return render_template("customers/form.html", customer=None)


@app.route("/customers/<int:customer_id>/edit", methods=["GET", "POST"])
def customers_edit(customer_id: int):
    customer = Customer.query.get_or_404(customer_id)
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        if not name:
            flash("Name is required", "error")
            return redirect(url_for("customers_edit", customer_id=customer.id))
        customer.name = name
        customer.email = request.form.get("email", "").strip() or None
        customer.phone = request.form.get("phone", "").strip() or None
        customer.address = request.form.get("address", "").strip() or None
        db.session.commit()
        flash("Customer updated", "success")
        return redirect(url_for("customers_list"))
    return render_template("customers/form.html", customer=customer)


@app.route("/customers/<int:customer_id>/delete", methods=["POST"])
def customers_delete(customer_id: int):
    customer = Customer.query.get_or_404(customer_id)
    db.session.delete(customer)
    db.session.commit()
    flash("Customer deleted", "success")
    return redirect(url_for("customers_list"))


# Products
@app.route("/products")
def products_list():
    products = Product.query.order_by(Product.name.asc()).all()
    return render_template("products/list.html", products=products)


@app.route("/products/new", methods=["GET", "POST"])
def products_new():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        if not name:
            flash("Name is required", "error")
            return redirect(url_for("products_new"))
        sku = request.form.get("sku", "").strip() or None
        price = to_decimal(request.form.get("price", 0))
        tax_rate = to_decimal(request.form.get("tax_rate", 0))
        product = Product(name=name, sku=sku, price=price, tax_rate=tax_rate)
        db.session.add(product)
        db.session.commit()
        flash("Product created", "success")
        return redirect(url_for("products_list"))
    return render_template("products/form.html", product=None)


@app.route("/products/<int:product_id>/edit", methods=["GET", "POST"])
def products_edit(product_id: int):
    product = Product.query.get_or_404(product_id)
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        if not name:
            flash("Name is required", "error")
            return redirect(url_for("products_edit", product_id=product.id))
        product.name = name
        product.sku = request.form.get("sku", "").strip() or None
        product.price = to_decimal(request.form.get("price", 0))
        product.tax_rate = to_decimal(request.form.get("tax_rate", 0))
        db.session.commit()
        flash("Product updated", "success")
        return redirect(url_for("products_list"))
    return render_template("products/form.html", product=product)


@app.route("/products/<int:product_id>/delete", methods=["POST"])
def products_delete(product_id: int):
    product = Product.query.get_or_404(product_id)
    db.session.delete(product)
    db.session.commit()
    flash("Product deleted", "success")
    return redirect(url_for("products_list"))


# Invoices
@app.route("/invoices")
def invoices_list():
    invoices = Invoice.query.order_by(Invoice.issued_at.desc()).all()
    return render_template("invoices/list.html", invoices=invoices)


@app.route("/invoices/new", methods=["GET", "POST"])
def invoices_new():
    customers = Customer.query.order_by(Customer.name.asc()).all()
    products = Product.query.order_by(Product.name.asc()).all()
    if request.method == "POST":
        customer_id = request.form.get("customer_id")
        if not customer_id:
            flash("Customer is required", "error")
            return redirect(url_for("invoices_new"))

        issued_at_str = request.form.get("issued_at")
        issued_at = datetime.strptime(issued_at_str, "%Y-%m-%d") if issued_at_str else datetime.utcnow()
        notes = request.form.get("notes")

        descriptions = request.form.getlist("item_description[]")
        quantities = request.form.getlist("item_quantity[]")
        unit_prices = request.form.getlist("item_unit_price[]")
        tax_rates = request.form.getlist("item_tax_rate[]")
        product_ids = request.form.getlist("item_product_id[]")

        if not descriptions:
            flash("At least one line item is required", "error")
            return redirect(url_for("invoices_new"))

        invoice = Invoice(customer_id=int(customer_id), issued_at=issued_at, notes=notes or None)

        running_subtotal = Decimal("0")
        running_tax_total = Decimal("0")

        for idx, desc in enumerate(descriptions):
            description = (desc or "").strip()
            if not description:
                continue
            quantity = int(quantities[idx] or 0)
            unit_price = to_decimal(unit_prices[idx] or 0)
            tax_rate = to_decimal(tax_rates[idx] or 0)
            product_id = int(product_ids[idx]) if (idx < len(product_ids) and product_ids[idx]) else None

            line_subtotal = (unit_price * quantity).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            line_tax = (line_subtotal * (tax_rate / Decimal("100"))).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
            line_total = (line_subtotal + line_tax).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

            running_subtotal += line_subtotal
            running_tax_total += line_tax

            invoice.items.append(InvoiceItem(
                product_id=product_id,
                description=description,
                quantity=quantity,
                unit_price=unit_price,
                tax_rate=tax_rate,
                line_subtotal=line_subtotal,
                line_tax=line_tax,
                line_total=line_total,
            ))

        invoice.subtotal = running_subtotal.quantize(Decimal("0.01"))
        invoice.tax_total = running_tax_total.quantize(Decimal("0.01"))
        invoice.total = (invoice.subtotal + invoice.tax_total).quantize(Decimal("0.01"))

        db.session.add(invoice)
        db.session.commit()
        flash("Invoice created", "success")
        return redirect(url_for("invoices_view", invoice_id=invoice.id))

    return render_template("invoices/new.html", customers=customers, products=products)


@app.route("/invoices/<int:invoice_id>")
def invoices_view(invoice_id: int):
    invoice = Invoice.query.get_or_404(invoice_id)
    return render_template("invoices/view.html", invoice=invoice)


@app.route("/invoices/<int:invoice_id>/print")
def invoices_print(invoice_id: int):
    invoice = Invoice.query.get_or_404(invoice_id)
    return render_template("invoices/print.html", invoice=invoice)


def init_db() -> None:
    with app.app_context():
        db.create_all()


if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=True)

