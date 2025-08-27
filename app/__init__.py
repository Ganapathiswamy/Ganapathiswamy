import os
from flask import Flask, render_template
from flask_sqlalchemy import SQLAlchemy


db = SQLAlchemy()


def create_app():
    app = Flask(__name__, template_folder="templates", static_folder="static")
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-key")
    database_url = os.environ.get("DATABASE_URL") or "sqlite:////workspace/data/app.db"
    app.config["SQLALCHEMY_DATABASE_URI"] = database_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    db.init_app(app)

    # Import models to register them with SQLAlchemy
    from . import models  # noqa: F401

    with app.app_context():
        db.create_all()
        seed_initial_data()

    # Register blueprints
    from .products import products_bp
    from .customers import customers_bp
    from .invoices import invoices_bp

    app.register_blueprint(products_bp, url_prefix="/products")
    app.register_blueprint(customers_bp, url_prefix="/customers")
    app.register_blueprint(invoices_bp, url_prefix="/invoices")

    @app.route("/")
    def index():
        return render_template("index.html")

    return app


def seed_initial_data():
    from .models import Product, Customer

    if Product.query.count() == 0:
        sample_products = [
            Product(name="Notebook", sku="NBK-001", unit_price="9.99", tax_rate=0.07, stock_quantity=100),
            Product(name="Pen", sku="PEN-001", unit_price="1.99", tax_rate=0.07, stock_quantity=500),
            Product(name="Stapler", sku="STP-001", unit_price="14.49", tax_rate=0.07, stock_quantity=50),
        ]
        db.session.add_all(sample_products)
        db.session.commit()

    if Customer.query.count() == 0:
        db.session.add(
            Customer(
                name="Acme Corp",
                email="contact@acme.test",
                phone="555-1234",
                address="123 Main St, Springfield",
            )
        )
        db.session.commit()
