from flask import Flask
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from config import Config
from models import db, bcrypt
from routes.auth import auth_bp
from routes.workout import workouts_bp

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Enable Cross-Origin Resource Sharing
    CORS(app)

    # Initialize extensions
    db.init_app(app)
    bcrypt.init_app(app)
    JWTManager(app)

    # Register blueprints (unified under /api prefix for production compliance)
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(workouts_bp, url_prefix='/api/workouts')

    # Create tables on first run
    with app.app_context():
        db.create_all()

    return app

if __name__ == '__main__':
    import os
    app = create_app()
    port = int(os.environ.get("PORT", 5000))
    if "PORT" in os.environ:
        app.run(host="0.0.0.0", port=port, debug=False)
    else:
        app.run(host="127.0.0.1", port=port, debug=True)