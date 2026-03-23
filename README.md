# 🏥 Smart Hospital System

A modern full-stack hospital management web application designed to help patients book appointments, doctors manage their queue, and receptionists control the entire hospital — all powered by a real-time ML wait time prediction engine and live chat system.

---

## 🚀 Features

- 📅 Online appointment booking with instant queue number assignment
- 🤖 ML-powered wait time prediction (Linear Regression, 88% accuracy)
- 💬 Real-time chat between patient ↔ doctor and patient ↔ receptionist
- 🔐 Role-based login system — Patient, Doctor, Receptionist portals
- 📊 Live queue monitor with auto-refresh every 30 seconds
- 🏠 Separate home pages for each role after login
- ☁️ Cloud database storage with MongoDB Atlas
- ⚡ Real-time WebSocket communication using Socket.io

---

## 🛠️ Tech Stack

- **Frontend:** React.js, Axios, React Router, Socket.io-client
- **Backend:** Node.js, Express.js, Socket.io
- **Database:** MongoDB Atlas, Mongoose
- **Machine Learning:** Python, scikit-learn, pandas, numpy, pickle
- **Auth:** JWT (JSON Web Tokens), bcryptjs
- **Tools:** Git, VS Code, Postman

---

## 📁 Project Structure

```
smart-hospital/
│
├── backend/
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   ├── chatController.js
│   │   └── doctorController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── ml-model/
│   │   ├── train.py
│   │   ├── predict.py
│   │   ├── requirements.txt
│   │   ├── model.pkl
│   │   └── scaler.pkl
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   ├── Message.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   ├── chatRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/
│   │   ├── queueManager.js
│   │   └── mlPredictor.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── ChatButton.js
│       │   ├── ChatPanel.js
│       │   └── Navbar.js
│       ├── context/
│       │   ├── AuthContext.js
│       │   └── SocketContext.js
│       ├── pages/
│       │   ├── LandingPage.js
│       │   ├── auth/
│       │   │   ├── RoleSelect.js
│       │   │   └── LoginPage.js
│       │   ├── patient/
│       │   │   ├── PatientHome.js
│       │   │   └── PatientDashboard.js
│       │   ├── doctor/
│       │   │   ├── DoctorHome.js
│       │   │   └── DoctorDashboard.js
│       │   └── receptionist/
│       │       ├── ReceptionistHome.js
│       │       └── ReceptionistDashboard.js
│       ├── utils/
│       │   └── api.js
│       ├── App.js
│       ├── index.js
│       └── index.css
│
├── package.json
├── README.md
└── start.sh
```

---

## ⚙️ Installation & Setup

1. Clone the repository:

```
git clone https://github.com/Parth-Tech-Creator/smart-hospital-system.git
```

2. Navigate to project folder:

```
cd smart-hospital-system
```

3. Train the ML model (do this once):

```
cd backend/ml-model
pip install -r requirements.txt
python3 train.py
```

4. Create `backend/.env` file and add:

```
MONGO_URI=your_mongodb_atlas_connection_string
PORT=5000
JWT_SECRET=your_secret_key
```

5. Start the backend:

```
cd backend
npm install
npm start
```

6. Start the frontend (open a new terminal):

```
cd frontend
npm install
npm start
```

7. Open `http://localhost:3000` in browser

8. Go to Receptionist Portal → click **Seed Doctors** to add 8 doctors to the database

---

## 📸 Screenshots

*(Add screenshots here later)*

---

## 🎯 Future Improvements

- 📱 Mobile app using React Native
- 📧 Email notifications on appointment booking using Nodemailer
- 📲 SMS alerts when patient turn is near using Twilio
- 🎥 In-app video consultation using WebRTC
- 📝 Digital prescription system for doctors
- 💳 Online payment integration using Razorpay
- 🧠 Upgrade ML model to Random Forest or XGBoost for higher accuracy
- 📈 Advanced analytics dashboard for hospital management
- 🌐 Multi-hospital and multi-branch support
- 🔊 Voice assistant for hands-free appointment booking

---

## 🔧 Problem Solving

- **Long wait times** — ML model predicts exact wait time at the moment of booking so patients are never surprised
- **No patient-doctor communication** — Real-time Socket.io chat lets patients message their doctor directly without calling the hospital
- **Receptionist overload** — Dedicated control panel with filters, booking tools, and shared chat inbox
- **No role separation** — JWT-based auth with 3 completely separate portals so each user sees only what is relevant to them
- **Python + Node.js integration** — Used `child_process.spawn` to run ML predictions from Node.js with an automatic formula-based fallback

---

## 🔒 Data & Privacy

- All passwords are hashed using **bcryptjs** — never stored as plain text
- Authentication uses **JWT tokens** that expire after 7 days
- Patients can only access their own appointments — no cross-role data leakage
- MongoDB connection string is stored in `.env` and excluded from GitHub
- All data is stored on **MongoDB Atlas** with encryption at rest and TLS in transit
- No third-party tracking or advertising

---

## 👨‍💻 Author

**Parth**
GitHub: https://github.com/Parth-Tech-Creator

---

## ⭐ Show Your Support

If you like this project, give it a ⭐ on GitHub!

It took a lot of effort to build this full-stack system with ML integration and real-time chat. A star means a lot and helps others discover the project. Thank you! 🙏
