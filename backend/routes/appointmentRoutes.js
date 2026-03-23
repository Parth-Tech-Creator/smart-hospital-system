const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middleware/authMiddleware');
const {
  bookAppointment,
  getAllAppointments,
  getAppointmentById,
  updateStatus,
  deleteAppointment,
  getQueueStatus,
  getDashboardStats,
  getMyAppointments,
} = require('../controllers/appointmentController');

// Public queue check
router.get('/queue', getQueueStatus);

// All routes below require login
router.use(protect);

// Patient or Receptionist books
router.post('/book', restrictTo('patient', 'receptionist'), bookAppointment);

// Dashboard — Receptionist + Doctor
router.get('/dashboard', restrictTo('receptionist', 'doctor'), getDashboardStats);

// Patient sees only their own appointments
router.get('/my', restrictTo('patient'), getMyAppointments);

// Receptionist sees all, Doctor sees theirs
router.get('/', restrictTo('receptionist', 'doctor'), getAllAppointments);

// Single appointment
router.get('/:id', getAppointmentById);

// Update status — Doctor or Receptionist
router.patch('/:id/status', restrictTo('doctor', 'receptionist'), updateStatus);

// Cancel — Receptionist or Patient
router.delete('/:id', restrictTo('receptionist', 'patient'), deleteAppointment);

module.exports = router;
