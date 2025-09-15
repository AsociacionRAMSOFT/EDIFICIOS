# backend/main.py
import click
from app import db, create_app
from app.models.models import User
from app.api.auth import bcrypt
from flask_bcrypt import generate_password_hash

# 1. Crea la instancia de la aplicación
app = create_app()

# 2. Registra los comandos de la CLI
@app.cli.command('init-db')
def init_db_command():
    with app.app_context():
        db.create_all()
        print("Base de datos inicializada y tablas creadas.")

@app.cli.command('create-admin')
def create_admin_command():
    """Crea un usuario administrador inicial."""
    with app.app_context():
        try:
            email = "admin@test.com"
            password = "password123"
            role = "admin"
            
            if User.query.filter_by(email=email).first():
                print(f"El usuario {email} ya existe. Omite la creación.")
                return

            hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')
            new_user = User(email=email, password=hashed_password, role=role)
            db.session.add(new_user)
            db.session.commit()
            print(f"Usuario administrador '{email}' creado con éxito. Contraseña: '{password}'")
        except Exception as e:
            print(f"Error al crear usuario: {e}")

# 3. Lanza el servidor si el script se ejecuta directamente
if __name__ == '__main__':
    app.run(debug=True, port=5002)