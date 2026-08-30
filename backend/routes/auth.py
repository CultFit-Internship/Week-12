from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required
from models import db, User

auth_bp = Blueprint('auth', __name__)

# POST /auth/register
@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Validate required fields
    if not all(k in data for k in ('username', 'email', 'password')):
        return jsonify({"error": "username, email, password required"}), 400

    # Check for duplicates
    if User.query.filter_by(email=data['email']).first():
        return jsonify({"error": "Email already registered"}), 409

    user = User(
        username=data['username'],
        email=data['email'],
        height=data.get('height'),
        weight=data.get('weight'),
        fitness_goal=data.get('fitness_goal'),
        experience_level=data.get('experience_level')
    )
    user.set_password(data['password'])  # hashes automatically
    db.session.add(user)
    db.session.commit()

    return jsonify({
        "message": "User registered successfully",
        "user": user.to_dict()
    }), 201


# POST /auth/login
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data.get('email')).first()

    if not user or not user.check_password(data.get('password', '')):
        return jsonify({"error": "Invalid credentials"}), 401

    # Issue JWT — identity is user's ID
    token = create_access_token(identity=str(user.id))
    return jsonify({
        "access_token": token,
        "user": user.to_dict()
    }), 200


# GET /auth/profile
@auth_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    # identity from JWT holds the user ID as string
    from flask_jwt_extended import get_jwt_identity
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user.to_dict()), 200