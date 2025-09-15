# backend/app/models/models.py

from datetime import datetime
from .. import db # Importación relativa desde el __init__.py superior

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(60), nullable=False)
    role = db.Column(db.String(20), nullable=False)

    def __repr__(self):
        return f"User('{self.email}', '{self.role}')"

class Property(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    tower = db.Column(db.String(50), nullable=False)
    apartment = db.Column(db.String(50), nullable=False, unique=True)
    capacity = db.Column(db.Integer, nullable=False)
    
    def __repr__(self):
        return f"Property('{self.tower}', '{self.apartment}')"

class Visitor(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    dni = db.Column(db.String(50), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    birth_date = db.Column(db.Date)
    phone = db.Column(db.String(20))
    mobile = db.Column(db.String(20))
    email = db.Column(db.String(120))
    observations = db.Column(db.Text)
    site_type = db.Column(db.String(50), default='CATTLEYA')
    site = db.Column(db.String(50), nullable=False)
    vehicle_option = db.Column(db.String(10))
    vehicle_type = db.Column(db.String(50))
    vehicle_plate = db.Column(db.String(20))
    pet_option = db.Column(db.String(10))
    pet_type = db.Column(db.String(50))
    pet_name = db.Column(db.String(50))
    entry_time = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    exit_time = db.Column(db.DateTime)
    status = db.Column(db.String(20), nullable=False, default='Adentro')
    
    def __repr__(self):
        return f"Visitor('{self.name}', '{self.dni}', '{self.site}')"