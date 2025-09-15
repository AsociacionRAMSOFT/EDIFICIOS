# backend/app/__init__.py
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from dotenv import load_dotenv
import os

db = SQLAlchemy()
bcrypt = Bcrypt()

def create_app():
    load_dotenv()
    app = Flask(__name__, instance_relative_config=True) # <-- Carga la configuración de la instancia
    app.config['SQLALCHEMY_DATABASE_URI'] = "sqlite:///site.db" # <-- Configura la base de datos
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    db.init_app(app)
    bcrypt.init_app(app)
    CORS(app)

    from .api.auth import auth_bp
    from .api.visitors import visitors_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(visitors_bp, url_prefix='/api')

    return app
