from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db, Workout, Exercise

workouts_bp = Blueprint('workouts', __name__)


# GET /workouts — fetch all workouts for logged-in user
@workouts_bp.route('/', methods=['GET'])
@jwt_required()
def get_workouts():
    user_id  = get_jwt_identity()
    workouts = Workout.query.filter_by(user_id=user_id).all()
    return jsonify([w.to_dict() for w in workouts]), 200


# POST /workouts — create a new workout session
@workouts_bp.route('/', methods=['POST'])
@jwt_required()
def create_workout():
    user_id = get_jwt_identity()
    data    = request.get_json()

    workout = Workout(
        user_id    = user_id,
        duration   = data.get('duration'),
        type       = data.get('type'),
        form_score = data.get('form_score'),
        calories   = data.get('calories')
    )
    db.session.add(workout)
    db.session.flush()   # get workout.id before commit

    # Add exercises if provided
    for ex in data.get('exercises', []):
        exercise = Exercise(
            workout_id = workout.id,
            name       = ex['name'],
            sets       = ex.get('sets'),
            reps       = ex.get('reps'),
            weight     = ex.get('weight'),
            duration   = ex.get('duration')
        )
        db.session.add(exercise)

    db.session.commit()
    return jsonify(workout.to_dict()), 201


# PUT /workouts/<id> — update a workout
@workouts_bp.route('/<int:workout_id>', methods=['PUT'])
@jwt_required()
def update_workout(workout_id):
    user_id = get_jwt_identity()
    workout = Workout.query.filter_by(id=workout_id, user_id=user_id).first()

    if not workout:
        return jsonify({"error": "Workout not found"}), 404

    data = request.get_json()
    workout.duration   = data.get('duration', workout.duration)
    workout.type       = data.get('type', workout.type)
    workout.form_score = data.get('form_score', workout.form_score)
    workout.calories   = data.get('calories', workout.calories)

    # Replace exercises if provided
    if 'exercises' in data:
        # cascade delete handles old ones
        for ex in workout.exercises:
            db.session.delete(ex)
        for ex in data['exercises']:
            exercise = Exercise(
                workout_id = workout.id,
                name       = ex['name'],
                sets       = ex.get('sets'),
                reps       = ex.get('reps'),
                weight     = ex.get('weight'),
                duration   = ex.get('duration')
            )
            db.session.add(exercise)

    db.session.commit()
    return jsonify(workout.to_dict()), 200


# DELETE /workouts/<id> — delete a workout
@workouts_bp.route('/<int:workout_id>', methods=['DELETE'])
@jwt_required()
def delete_workout(workout_id):
    user_id = get_jwt_identity()
    workout = Workout.query.filter_by(id=workout_id, user_id=user_id).first()

    if not workout:
        return jsonify({"error": "Workout not found"}), 404

    db.session.delete(workout)
    db.session.commit()
    return jsonify({"message": "Workout deleted"}), 200