const Doctor = require('../models/Doctor');

// ─── Get All Doctors ─────────────────────────────────────────────────────────
exports.getAllDoctors = async (req, res) => {
  try {
    const { department } = req.query;
    const filter = {};
    if (department) filter.department = department;

    const doctors = await Doctor.find(filter).sort({ name: 1 });
    res.status(200).json({ success: true, count: doctors.length, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Seed Doctors ────────────────────────────────────────────────────────────
exports.seedDoctors = async (req, res) => {
  try {
    const existing = await Doctor.countDocuments();
    if (existing > 0) {
      return res.status(200).json({ success: true, message: 'Doctors already seeded', count: existing });
    }

    const doctors = [
      { name: 'Dr. Arjun Sharma', department: 'Cardiology', specialization: 'Heart Specialist', avgConsultationTime: 20 },
      { name: 'Dr. Priya Mehta', department: 'Neurology', specialization: 'Brain & Spine', avgConsultationTime: 25 },
      { name: 'Dr. Rahul Gupta', department: 'Orthopedics', specialization: 'Bone & Joint', avgConsultationTime: 15 },
      { name: 'Dr. Sneha Patel', department: 'Pediatrics', specialization: 'Child Specialist', avgConsultationTime: 15 },
      { name: 'Dr. Vikram Singh', department: 'General Medicine', specialization: 'General Physician', avgConsultationTime: 10 },
      { name: 'Dr. Anita Rao', department: 'Dermatology', specialization: 'Skin Specialist', avgConsultationTime: 15 },
      { name: 'Dr. Mohan Das', department: 'ENT', specialization: 'Ear Nose Throat', avgConsultationTime: 12 },
      { name: 'Dr. Kavya Nair', department: 'Gynecology', specialization: 'Women Health', avgConsultationTime: 20 },
    ];

    const created = await Doctor.insertMany(doctors);
    res.status(201).json({ success: true, message: 'Doctors seeded successfully', count: created.length, data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Get Doctor by ID ────────────────────────────────────────────────────────
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.status(200).json({ success: true, data: doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
