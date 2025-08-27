from flask import Blueprint, render_template, request, redirect, url_for, flash

from . import db
from .models import Product


products_bp = Blueprint("products", __name__)


@products_bp.route("/")
def list_products():
    products = Product.query.order_by(Product.name.asc()).all()
    return render_template("products/list.html", products=products)


@products_bp.route("/new", methods=["GET", "POST"])
def new_product():
    if request.method == "POST":
        name = (request.form.get("name") or "").strip()
        sku = (request.form.get("sku") or "").strip()
        unit_price = (request.form.get("unit_price") or "0").strip()
        tax_rate = (request.form.get("tax_rate") or "0").strip()
        stock_quantity = (request.form.get("stock_quantity") or "0").strip()

        if not name or not sku:
            flash("Name and SKU are required.", "error")
            return redirect(url_for("products.new_product"))

        try:
            product = Product(
                name=name,
                sku=sku,
                unit_price=unit_price,
                tax_rate=float(tax_rate or 0),
                stock_quantity=int(stock_quantity or 0),
            )
            db.session.add(product)
            db.session.commit()
            flash("Product created.", "success")
            return redirect(url_for("products.list_products"))
        except Exception as exc:
            db.session.rollback()
            flash(f"Error creating product: {exc}", "error")

    return render_template("products/form.html", product=None)


@products_bp.route("/<int:product_id>/edit", methods=["GET", "POST"])
def edit_product(product_id: int):
    product = Product.query.get_or_404(product_id)
    if request.method == "POST":
        product.name = (request.form.get("name") or "").strip()
        product.sku = (request.form.get("sku") or "").strip()
        product.unit_price = (request.form.get("unit_price") or "0").strip()
        product.tax_rate = float(request.form.get("tax_rate") or 0)
        product.stock_quantity = int(request.form.get("stock_quantity") or 0)
        try:
            db.session.commit()
            flash("Product updated.", "success")
            return redirect(url_for("products.list_products"))
        except Exception as exc:
            db.session.rollback()
            flash(f"Error updating product: {exc}", "error")

    return render_template("products/form.html", product=product)


@products_bp.route("/<int:product_id>/delete", methods=["POST"])
def delete_product(product_id: int):
    product = Product.query.get_or_404(product_id)
    try:
        db.session.delete(product)
        db.session.commit()
        flash("Product deleted.", "success")
    except Exception as exc:
        db.session.rollback()
        flash(f"Error deleting product: {exc}", "error")
    return redirect(url_for("products.list_products"))

