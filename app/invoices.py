from decimal import Decimal

from flask import Blueprint, render_template, request, redirect, url_for, flash

from . import db
from .models import Invoice, InvoiceItem, Customer, Product


invoices_bp = Blueprint("invoices", __name__)


@invoices_bp.route("/")
def list_invoices():
    invoices = Invoice.query.order_by(Invoice.issued_at.desc()).all()
    return render_template("invoices/list.html", invoices=invoices)


@invoices_bp.route("/new", methods=["GET", "POST"])
def new_invoice():
    customers = Customer.query.order_by(Customer.name.asc()).all()
    products = Product.query.order_by(Product.name.asc()).all()
    if request.method == "POST":
        customer_id = int(request.form.get("customer_id"))
        notes = (request.form.get("notes") or "").strip()

        invoice = Invoice(customer_id=customer_id, notes=notes)
        db.session.add(invoice)
        db.session.flush()

        # Line items arrays
        product_ids = request.form.getlist("item_product_id")
        descriptions = request.form.getlist("item_description")
        quantities = request.form.getlist("item_quantity")
        unit_prices = request.form.getlist("item_unit_price")
        tax_rates = request.form.getlist("item_tax_rate")
        discounts = request.form.getlist("item_discount_percent")

        for idx in range(len(descriptions)):
            desc = (descriptions[idx] or "").strip()
            if not desc and (idx < len(product_ids) and product_ids[idx]):
                # Fallback to product name
                prod = Product.query.get(int(product_ids[idx])) if product_ids[idx] else None
                desc = prod.name if prod else ""
            qty = int(quantities[idx] or 0)
            if qty <= 0:
                continue
            unit_price = Decimal(unit_prices[idx] or 0)
            tax_rate = float(tax_rates[idx] or 0)
            discount_percent = float(discounts[idx] or 0)
            product_id = int(product_ids[idx]) if (idx < len(product_ids) and product_ids[idx]) else None

            item = InvoiceItem(
                invoice_id=invoice.id,
                product_id=product_id,
                description=desc,
                quantity=qty,
                unit_price=unit_price,
                tax_rate=tax_rate,
                discount_percent=discount_percent,
            )
            db.session.add(item)

        db.session.flush()
        invoice.recalc_totals()

        try:
            db.session.commit()
            flash("Invoice created.", "success")
            return redirect(url_for("invoices.view_invoice", invoice_id=invoice.id))
        except Exception as exc:
            db.session.rollback()
            flash(f"Error creating invoice: {exc}", "error")

    return render_template("invoices/form.html", customers=customers, products=products)


@invoices_bp.route("/<int:invoice_id>")
def view_invoice(invoice_id: int):
    invoice = Invoice.query.get_or_404(invoice_id)
    return render_template("invoices/view.html", invoice=invoice)


@invoices_bp.route("/<int:invoice_id>/delete", methods=["POST"])
def delete_invoice(invoice_id: int):
    invoice = Invoice.query.get_or_404(invoice_id)
    try:
        db.session.delete(invoice)
        db.session.commit()
        flash("Invoice deleted.", "success")
    except Exception as exc:
        db.session.rollback()
        flash(f"Error deleting invoice: {exc}", "error")
    return redirect(url_for("invoices.list_invoices"))

