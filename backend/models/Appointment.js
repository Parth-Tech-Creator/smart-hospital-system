const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patientName: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
    },
    patientAge: {
      type: Number,
      required: [true, 'Patient age is required'],
    },
    patientGender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: true,
    },
    doctorName: {
      type: String,
      required: [true, 'Doctor name is required'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
    },
    appointmentDate: {
      type: String,
      required: [true, 'Appointment date is required'],
    },
    appointmentTime: {
      type: String,
      required: [true, 'Appointment time is required'],
    },
    symptoms: {
      type: String,
      default: '',
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    status: {
      type: String,
      enum: ['Waiting', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Waiting',
    },
    queueNumber: {
      type: Number,
    },
    predictedWaitTime: {
      type: Number, // in minutes
      default: 0,
    },
    mlPredictedWaitTime: {
      type: Number, // ML-based prediction in minutes
      default: 0,
    },
    avgConsultationTime: {
      type: Number,
      default: 15, // minutes per patient
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
