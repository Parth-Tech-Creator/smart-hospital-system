# 🏥 Smart Hospital System

Full-stack hospital management system with ML-powered wait time prediction.

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React.js, Axios, React Router       |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB Atlas (Cloud)               |
| ML Model   | Python, scikit-learn, pandas, numpy |
| Bridge     | Node child_process → Python         |

## Architecture

```
React (port 3000)
  │ Axios HTTP
  ▼
Express API (port 5000)
  │ Mongoose
  ├──▶ MongoDB Atlas (Cloud)
  │
  │ child_process.spawn
  └──▶ Python ML Model (predict.py)
         └── model.pkl (Linear Regression)
```

## Project Structure

```
smart-hospital/
├── backend/
│   ├── server.js
│   ├── .env
│   ├── models/
│   │   ├── Appointment.js
│   │   └── Doctor.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   └── doctorRoutes.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   └── doctorController.js
│   ├── utils/
│   │   ├── queueManager.js
│   │   └── mlPredictor.js
│   └── ml-model/
│       ├── train.py
│       ├── predict.py
│       ├── requirements.txt
│       ├── model.pkl        ← generated after training
│       └── scaler.pkl       ← generated after training
└── frontend/
    ├── public/index.html
    └── src/
        ├── App.js
        ├── index.js
        ├── index.css
        ├── utils/api.js
        ├── components/Navbar.js
        └── pages/
            ├── Dashboard.js
            ├── BookAppointment.js
            ├── QueueStatus.js
            └── Appointments.js
```

## Quick Start

### Step 1 — Train ML Model (Python required)

```bash
cd backend/ml-model
pip install -r requirements.txt
python3 train.py
```

This generates `model.pkl` and `scaler.pkl`.

### Step 2 — Start Backend

```bash
cd backend
npm install
npm start
```

Server runs at: http://localhost:5000

### Step 3 — Start Frontend

```bash
cd frontend
npm install
npm start
```

App runs at: http://localhost:3000

### Step 4 — Seed Doctors

Visit the Dashboard and click **"Seed Doctors"** button to populate 8 doctors into MongoDB.

## API Endpoints

| Method | Endpoint                        | Description                  |
|--------|---------------------------------|------------------------------|
| POST   | /api/appointments/book          | Book appointment + ML predict|
| GET    | /api/appointments               | Get all (filterable)         |
| GET    | /api/appointments/dashboard     | Today's stats                |
| GET    | /api/appointments/queue         | Live queue for doctor/date   |
| PATCH  | /api/appointments/:id/status    | Update status                |
| DELETE | /api/appointments/:id           | Cancel appointment           |
| GET    | /api/doctors                    | List all doctors             |
| POST   | /api/doctors/seed               | Seed doctor data             |

## ML Model Details

- **Algorithm**: Linear Regression (scikit-learn)
- **Features**: queue_length, avg_consultation_time, hour_of_day, day_of_week, patient_age
- **Target**: predicted wait time (minutes)
- **Rush hour factors**: 10–12 AM (+30%), 4–6 PM (+20%)
- **Weekend factor**: +15%
- **Elderly patient factor** (age 60+): +10%
- **Fallback**: Formula-based if Python unavailable
