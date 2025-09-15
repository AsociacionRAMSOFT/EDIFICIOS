# backend/app/api/visitors.py
from flask import Blueprint, request, jsonify
from ..models.models import Visitor, Property, User, db
from datetime import datetime, date
from sqlalchemy import or_
from flask_bcrypt import Bcrypt
import pytesseract
from PIL import Image
import base64
import io
import re
import os # <-- Importa el módulo 'os'

# Establece la ruta a los archivos de datos de Tesseract
pytesseract.pytesseract.tesseract_cmd = r'/usr/bin/tesseract' # Asegúrate de que esta ruta sea correcta
os.environ['TESSDATA_PREFIX'] = '/usr/share/tesseract-ocr/5/tessdata/' # <-- Configura la ruta aquí


visitors_bp = Blueprint('visitors', __name__)
bcrypt = Bcrypt()

@visitors_bp.route('/visitors', methods=['POST'])
def create_visitor():
    data = request.get_json()

    birth_date_str = data.get('birth_date')
    birth_date_obj = None
    if birth_date_str:
        try:
            birth_date_obj = datetime.strptime(birth_date_str, '%Y-%m-%d').date()
        except ValueError:
            return jsonify({"error": "Formato de fecha de nacimiento inválido. Use AAAA-MM-DD."}), 400

    try:
        dni = data['dni']
        name = data['name']
        site = data['site']
    except KeyError as e:
        return jsonify({"error": f"Falta el campo obligatorio: {e}"}), 400

    new_visitor = Visitor(
        dni=dni,
        name=name,
        birth_date=birth_date_obj,
        phone=data.get('phone'),
        mobile=data.get('mobile'),
        email=data.get('email'),
        observations=data.get('observations'),
        site_type=data.get('site_type'),
        site=site,
        vehicle_option=data.get('vehicle_option'),
        vehicle_type=data.get('vehicle_type'),
        vehicle_plate=data.get('vehicle_plate'),
        pet_option=data.get('pet_option'),
        pet_type=data.get('pet_type'),
        pet_name=data.get('pet_name')
    )
    db.session.add(new_visitor)
    db.session.commit()
    return jsonify({"message": "Visitante creado con éxito"}), 201

@visitors_bp.route('/visitors', methods=['GET'])
def get_visitors():
    all_visitors = Visitor.query.all()
    result = []
    for visitor in all_visitors:
        result.append({
            "id": visitor.id,
            "dni": visitor.dni,
            "name": visitor.name,
            "birth_date": visitor.birth_date.strftime('%Y-%m-%d') if visitor.birth_date else None,
            "phone": visitor.phone,
            "mobile": visitor.mobile,
            "email": visitor.email,
            "observations": visitor.observations,
            "site_type": visitor.site_type,
            "site": visitor.site,
            "vehicle_option": visitor.vehicle_option,
            "vehicle_type": visitor.vehicle_type,
            "vehicle_plate": visitor.vehicle_plate,
            "pet_option": visitor.pet_option,
            "pet_type": visitor.pet_type,
            "pet_name": visitor.pet_name,
            "entry_time": visitor.entry_time.isoformat(),
            "exit_time": visitor.exit_time.isoformat() if visitor.exit_time else None,
            "status": visitor.status
        })
    return jsonify(result)

@visitors_bp.route('/visitors/<int:visitor_id>', methods=['PUT'])
def update_visitor_status(visitor_id):
    visitor = Visitor.query.get_or_404(visitor_id)
    visitor.exit_time = datetime.utcnow()
    visitor.status = 'Afuera'
    db.session.commit()
    return jsonify({"message": "Estado del visitante actualizado"}), 200

@visitors_bp.route('/visitors/filter', methods=['GET'])
def filter_visitors():
    site = request.args.get('site')
    dni = request.args.get('dni')
    name = request.args.get('name')
    query = Visitor.query
    if site:
        query = query.filter(Visitor.site == site)
    if dni:
        query = query.filter(Visitor.dni == dni)
    if name:
        query = query.filter(or_(
            Visitor.name.ilike(f'%{name}%')
        ))
    filtered_visitors = query.all()
    result = []
    for visitor in filtered_visitors:
        result.append({
            "id": visitor.id,
            "dni": visitor.dni,
            "name": visitor.name,
            "birth_date": visitor.birth_date.strftime('%Y-%m-%d') if visitor.birth_date else None,
            "phone": visitor.phone,
            "mobile": visitor.mobile,
            "email": visitor.email,
            "observations": visitor.observations,
            "site_type": visitor.site_type,
            "site": visitor.site,
            "vehicle_option": visitor.vehicle_option,
            "vehicle_type": visitor.vehicle_type,
            "vehicle_plate": visitor.vehicle_plate,
            "pet_option": visitor.pet_option,
            "pet_type": visitor.pet_type,
            "pet_name": visitor.pet_name,
            "entry_time": visitor.entry_time.isoformat(),
            "exit_time": visitor.exit_time.isoformat() if visitor.exit_time else None,
            "status": visitor.status
        })
    return jsonify(result)

@visitors_bp.route('/properties', methods=['GET'])
def get_properties():
    properties = Property.query.all()
    return jsonify([
        {"id": prop.id, "tower": prop.tower, "apartment": prop.apartment, "capacity": prop.capacity}
        for prop in properties
    ])

@visitors_bp.route('/properties', methods=['POST'])
def add_property():
    data = request.get_json()
    new_property = Property(
        tower=data['tower'],
        apartment=data['apartment'],
        capacity=data['capacity']
    )
    db.session.add(new_property)
    db.session.commit()
    return jsonify({"message": "Propiedad agregada con éxito"}), 201

# Rutas para Usuarios (CRUD)
@visitors_bp.route('/users', methods=['GET'])
def get_users():
    users = User.query.all()
    return jsonify([
        {"id": u.id, "email": u.email, "role": u.role}
        for u in users
    ])

@visitors_bp.route('/users', methods=['POST'])
def create_user():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    role = data.get('role')

    if not email or not password or not role:
        return jsonify({"error": "Faltan campos obligatorios"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "El correo ya está registrado"}), 409

    hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
    new_user = User(email=email, password=hashed_password, role=role)
    db.session.add(new_user)
    db.session.commit()

    return jsonify({"message": "Usuario creado con éxito", "user": {"email": new_user.email, "role": new_user.role}}), 201

@visitors_bp.route('/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json()
    
    user.email = data.get('email', user.email)
    user.role = data.get('role', user.role)
    
    new_password = data.get('password')
    if new_password:
        user.password = bcrypt.generate_password_hash(new_password).decode('utf-8')
    
    db.session.commit()
    return jsonify({"message": "Usuario actualizado con éxito"}), 200

@visitors_bp.route('/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "Usuario eliminado con éxito"}), 200

# Nueva ruta para el OCR
@visitors_bp.route('/ocr', methods=['POST'])
def ocr_cedula():
    data = request.get_json()
    image_base64 = data.get('image').split(',')[1]
    image_data = base64.b64decode(image_base64)
    image = Image.open(io.BytesIO(image_data))

    text = pytesseract.image_to_string(image, lang='spa')
    
    # Expresiones regulares simplificadas para encontrar nombres y DNI
    # (Esto puede necesitar ser ajustado según el formato de la cédula)
    nombre_completo = re.search(r'NOMBRES\s+(.*?)APELLIDOS', text, re.IGNORECASE | re.DOTALL)
    apellido_completo = re.search(r'APELLIDOS\s+(.*?)NUMERO', text, re.IGNORECASE | re.DOTALL)
    numero_cedula = re.search(r'No\s+([0-9\s]+)', text)

    result = {
        "nombres": nombre_completo.group(1).strip() if nombre_completo else "",
        "apellidos": apellido_completo.group(1).strip() if apellido_completo else "",
        "dni": numero_cedula.group(1).replace(' ', '').strip() if numero_cedula else "",
    }
    
    return jsonify(result)