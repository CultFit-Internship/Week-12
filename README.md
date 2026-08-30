# CultCoach - Week 12: Final Project Delivery (Deployment, Build & Polish)

Welcome to the Final Project delivery of **CultCoach**! This week marks the completion of the application, featuring backend cloud deployment, environment-level variables separating dev vs prod, asset design enhancements, standalone Android APK generation setups, and unified/prefixed API endpoints.

---

## 📂 Project Structure

```bash
Week-12/
├── render.yaml               # Render IaC Blueprint configuration (Web Service + PostgreSQL DB)
├── README.md                 # Main project instructions (This file)
│
├── backend/                  # Flask REST API
│   ├── app.py                # Server entry point (CORS enabled & dynamic bindings)
│   ├── config.py             # App & Database Config (Auto-converts postgres:// prefix)
│   ├── models.py             # User, Workout & Exercise Database schemas
│   ├── requirements.txt      # Backend production libraries (gunicorn, psycopg2-binary, flask-cors)
│   ├── .env.example          # Template for backend development config
│   ├── Postman_Collection.json # Postman API Endpoint collection
│   ├── README.md             # Specific API routing and deployment guide
│   └── routes/               # Modular controller paths
│
└── frontend/                 # Expo React Native App
    ├── App.js                # Bottom tab navigation router
    ├── eas.json              # EAS Build configuration (producing Standalone Android APKs)
    ├── app.json              # App configuration (com.cultfit.cultcoach package, assets mapping)
    ├── .env.example          # Template for EXPO_PUBLIC_API_URL environmental parameters
    ├── assets/               # Premium app icons and splash layouts
    │   ├── icon.png          # Minimalist smart fitness AI coach icon
    │   ├── splash.png        # Deep slate modern splash screen
    │   ├── adaptive-icon.png # Android adaptive foreground
    │   └── favicon.png       # Web favicon
    └── screens/              # App UI Screens (AI Trainer, custom calendar dashboard chart, etc.)
```

---

## ✨ Features and Achievements in Week 12

### ☁️ Backend Cloud Deployment & Database Integration
* **Render Direct Setup**: Bundled a `render.yaml` configuration to provision a Web service and a PostgreSQL instance on Render.
* **Flask SQL Mappings**: Adjusted `config.py` to rewrite `postgres://` to `postgresql://` connection headers, resolving legacy dialect errors in SQLAlchemy.
* **API Redirections & CORS**: Mapped blueprints in `app.py` to support routes on `/api/...` automatically, aligning with the frontend axios client, and fully initialized `Flask-CORS` for cross-origin browser validation.

### 📦 Standalone APK Build configuration
* **EAS Configuration**: Built `eas.json` containing the stand-alone Android `apk` build type parameters under a `preview` profile to bypass standard Play Store AAB bundles.
* **Dynamic Variables**: Integrated Metro/Expo `.env` engine routing via `process.env.EXPO_PUBLIC_API_URL`, ensuring builds dynamically connect to the production Render server instead of local host IPs.

### 🎨 Design Polish & Assets
* **Premium Theme Icon**: Generated a sleek smart fitness coach app icon with glowing neon gradients.
* **Adaptive Android foreground**: Mapped adaptive icon properties ensuring responsive rendering on Android launchers.
* **Deep Blue Splash Screen**: Added a centered splash layout matching the deep surface shades (`#0F172A`) of the main screens.

---

## 🚀 Running the Services Locally

### 1. Run/Test Backend

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Activate your virtual python runtime and install requirements:
   ```bash
   pip install -r requirements.txt
   ```
3. Run local unit tests verifying the routing and endpoints stability:
   ```bash
   python -m unittest test_auth.py test_workout.py
   ```
4. Start the development server (runs on `127.0.0.1:5000` default):
   ```bash
   python app.py
   ```

### 2. Run Expo Frontend

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Create your local environmental config `.env`:
   ```bash
   cp .env.example .env
   # Open .env and adjust EXPO_PUBLIC_API_URL to point to your live backend url
   ```
3. Install npm packages:
   ```bash
   npm install
   ```
4. Start the Expo bundler client:
   ```bash
   npx expo start
   ```
