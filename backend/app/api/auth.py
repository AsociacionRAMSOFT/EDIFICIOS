#backend/app/api/auth.py
from flask import Blueprint, request, jsonify
from ..models.models import User, db
from flask_bcrypt import Bcrypt

auth_bp = Blueprint('auth', __name__)
bcrypt = Bcrypt()

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = User.query.filter_by(email=email).first()

    if user and bcrypt.check_password_hash(user.password, password):
        return jsonify({
            "message": "Login exitoso",
            "role": user.role
        }), 200
    else:
        return jsonify({"message": "Credenciales incorrectas"}), 401