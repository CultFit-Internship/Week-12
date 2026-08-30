# CultCoach Flask API Documentation

This directory hosts the Flask backend API for the CultCoach App, facilitating user onboarding profiles, JWT authentications, and workout history logging.

## Tech Stack
- **Framework**: Flask (Python)
- **Database**: SQLite (Dev) / PostgreSQL (Production)
- **ORM / Models**: Flask-SQLAlchemy, Flask-Bcrypt (password encrypting)
- **Authentication**: Flask-JWT-Extended
- **WSGI Production Server**: Gunicorn

---

## Environment Variables Configuration

Create a `.env` file in the `backend/` directory during local setups. Key variables:
```env
# Flask configurations
SECRET_KEY=yoursupersecretflaskkey
JWT_SECRET_KEY=yoursupersecretjwtkey

# Production configurations (Leave empty for SQLite local default)
DATABASE_URL=postgresql://user:pass@host:port/dbname
```

---

## Deploying to Render (Cloud Platform)

This repository includes a `render.yaml` template file at the root. You can easily deploy via Render Blueprints:
1. Push this repository to GitHub.
2. Link your Render account to GitHub.
3. Select **Blueprints** → **New Blueprint Instance**.
4. Render will automatically build the PostgreSQL Database (`cultcoach-db`) and wire the `DATABASE_URL` environment variables to the web service (`cultcoach-backend`).
5. **Start Command**: `gunicorn "app:create_app()"`
6. **Build Command**: `pip install -r requirements.txt`

---

## API Endpoints List

### User Authentication

#### 1. Register User
- **Method**: `POST`
- **Route**: `/api/auth/register`
- **Payload**:
```json
{
  "username": "sportyfit",
  "email": "sporty@gmail.com",
  "password": "password123",
  "height": 180.0,
  "weight": 76.5,
  "fitness_goal": "Build Muscle",
  "experience_level": "Intermediate"
}
```
- **Returns**: `201 Created` with success message and registered user object variables.

#### 2. User Login
- **Method**: `POST`
- **Route**: `/api/auth/login`
- **Payload**:
```json
{
  "email": "sporty@gmail.com",
  "password": "password123"
}
```
- **Returns**: `200 OK` with JWT `access_token` and user details.

#### 3. Get User Profile
- **Method**: `GET`
- **Route**: `/api/auth/profile`
- **Headers**: `Authorization: Bearer <your_jwt_access_token>`
- **Returns**: `200 OK` with profile properties.

---

### Workouts Tracking

#### 1. Fetch All Workouts
- **Method**: `GET`
- **Route**: `/api/workouts/`
- **Headers**: `Authorization: Bearer <your_jwt_access_token>`
- **Returns**: `200 OK` listing all completed workouts for the authenticated user.

#### 2. Log Workout Session
- **Method**: `POST`
- **Route**: `/api/workouts/`
- **Headers**: `Authorization: Bearer <your_jwt_access_token>`
- **Payload**:
```json
{
  "duration": 45,
  "type": "strength",
  "form_score": 92,
  "calories": 320,
  "exercises": [
    {
      "name": "Bodyweight Squats",
      "sets": 3,
      "reps": 12,
      "weight": 0,
      "duration": 90
    }
  ]
}
```
- **Returns**: `201 Created` with the saved workout database model.

#### 3. Update Workout
- **Method**: `PUT`
- **Route**: `/api/workouts/<id>`
- **Headers**: `Authorization: Bearer <your_jwt_access_token>`
- **Payload**: Similar to Log Workout payload.
- **Returns**: `200 OK` with updated details.

#### 4. Delete Workout
- **Method**: `DELETE`
- **Route**: `/api/workouts/<id>`
- **Headers**: `Authorization: Bearer <your_jwt_access_token>`
- **Returns**: `200 OK` confirming deletion.
