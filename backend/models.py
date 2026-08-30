from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from datetime import datetime

db = SQLAlchemy()
bcrypt = Bcrypt()

# ── User Model ────────────────────────────────────────────
class User(db.Model):
    id       = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email    = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)

    # One user → many workouts
    workouts = db.relationship('Workout', backref='user', lazy=True)

    # Physical profile & goals
    height           = db.Column(db.Float, nullable=True)       # in cm
    weight           = db.Column(db.Float, nullable=True)       # in kg
    fitness_goal     = db.Column(db.String(80), nullable=True)
    experience_level = db.Column(db.String(80), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
            "height": self.height,
            "weight": self.weight,
            "fitness_goal": self.fitness_goal,
            "experience_level": self.experience_level
        }

    def set_password(self, raw):
        self.password = bcrypt.generate_password_hash(raw).decode('utf-8')

    def check_password(self, raw):
        return bcrypt.check_password_hash(self.password, raw)


# ── Workout Model ─────────────────────────────────────────
class Workout(db.Model):
    id         = db.Column(db.Integer, primary_key=True)
    user_id    = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    date       = db.Column(db.DateTime, default=datetime.utcnow)
    duration   = db.Column(db.Integer)          # minutes
    type       = db.Column(db.String(50))       # e.g. "Strength", "Cardio"
    form_score = db.Column(db.Integer, nullable=True)  # custom field for Week 11
    calories   = db.Column(db.Integer, nullable=True)  # custom field for Week 11

    # One workout → many exercises
    exercises  = db.relationship('Exercise', backref='workout',
                                 lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            "id":         self.id,
            "date":       self.date.isoformat(),
            "duration":   self.duration,
            "type":       self.type,
            "form_score": self.form_score,
            "calories":   self.calories,
            "exercises":  [e.to_dict() for e in self.exercises]
        }


# ── Exercise Model ────────────────────────────────────────
class Exercise(db.Model):
    id         = db.Column(db.Integer, primary_key=True)
    workout_id = db.Column(db.Integer, db.ForeignKey('workout.id'), nullable=False)
    name       = db.Column(db.String(100), nullable=False)
    sets       = db.Column(db.Integer)
    reps       = db.Column(db.Integer)
    weight     = db.Column(db.Float)            # kg / lbs
    duration   = db.Column(db.Integer)          # seconds (for cardio)

    def to_dict(self):
        return {
            "id":       self.id,
            "name":     self.name,
            "sets":     self.sets,
            "reps":     self.reps,
            "weight":   self.weight,
            "duration": self.duration
        }