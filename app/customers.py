from flask import Blueprint, render_template, request, redirect, url_for, flash

from . import db
from .models import Customer


customers_bp = Blueprint("customers", __name__)


@customers_bp.route("/")
def list_customers():
    customers = Customer.query.order_by(Customer.name.asc()).all()
    return render_template("customers/list.html", customers=customers)


@customers_bp.route("/new", methods=["GET", "POST"])
def new_customer():
    if request.method == "POST":
        name = (request.form.get("name") or "").strip()
        email = (request.form.get("email") or "").strip()
        phone = (request.form.get("phone") or "").strip()
        address = (request.form.get("address") or "").strip()

        if not name:
            flash("Name is required.", "error")
            return redirect(url_for("customers.new_customer"))

        try:
            customer = Customer(name=name, email=email, phone=phone, address=address)
            db.session.add(customer)
            db.session.commit()
            flash("Customer created.", "success")
            return redirect(url_for("customers.list_customers"))
        except Exception as exc:
            db.session.rollback()
            flash(f"Error creating customer: {exc}", "error")

    return render_template("customers/form.html", customer=None)


@customers_bp.route("/<int:customer_id>/edit", methods=["GET", "POST"])
def edit_customer(customer_id: int):
    customer = Customer.query.get_or_404(customer_id)
    if request.method == "POST":
        customer.name = (request.form.get("name") or "").strip()
        customer.email = (request.form.get("email") or "").strip()
        customer.phone = (request.form.get("phone") or "").strip()
        customer.address = (request.form.get("address") or "").strip()
        try:
            db.session.commit()
            flash("Customer updated.", "success")
            return redirect(url_for("customers.list_customers"))
        except Exception as exc:
            db.session.rollback()
            flash(f"Error updating customer: {exc}", "error")

    return render_template("customers/form.html", customer=customer)


@customers_bp.route("/<int:customer_id>/delete", methods=["POST"])
def delete_customer(customer_id: int):
    customer = Customer.query.get_or_404(customer_id)
    try:
        db.session.delete(customer)
        db.session.commit()
        flash("Customer deleted.", "success")
    except Exception as exc:
        db.session.rollback()
        flash(f"Error deleting customer: {exc}", "error")
    return redirect(url_for("customers.list_customers"))

