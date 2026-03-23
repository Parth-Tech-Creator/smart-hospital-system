const express = require('express');
const router = express.Router();
const { getAllDoctors, seedDoctors, getDoctorById } = require('../controllers/doctorController');

// GET    /api/doctors          → Get all doctors
router.get('/', getAllDoctors);

// POST   /api/doctors/seed     → Seed initial doctor data
router.post('/seed', seedDoctors);

// GET    /api/doctors/:id      → Get doctor by ID
router.get('/:id', getDoctorById);

module.exports = router;
