const Appointment = require('../models/Appointment');
const {
  calculatePredictedWaitTime,
  getQueueStats,
  assignQueueNumber,
  formatWaitTime,
} = require('../utils/queueManager');
const { predictWaitTimeML } = require('../utils/mlPredictor');

// ─── Book Appointment ────────────────────────────────────────────────────────
exports.bookAppointment = async (req, res) => {
  try {
    const {
      patientName, patientAge, patientGender, doctorName, department,
      appointmentDate, appointmentTime, symptoms, doctorId,
    } = req.body;

    if (!patientName || !doctorName || !department || !appointmentDate || !appointmentTime)
      return res.status(400).json({ success: false, message: 'All required fields must be filled.' });

    const { waitingCount } = await getQueueStats(Appointment, doctorName, appointmentDate);
    const queueNumber = await assignQueueNumber(Appointment, doctorName, appointmentDate);
    const predictedWaitTime = calculatePredictedWaitTime(waitingCount);

    const mlResult = await predictWaitTimeML({
      queueLength: waitingCount,
      avgConsultationTime: 15,
      hour: parseInt(appointmentTime.split(':')[0]),
      dayOfWeek: new Date(appointmentDate).getDay(),
      patientAge: patientAge || 30,
    });

    const appointment = await Appointment.create({
      patientName, patientAge, patientGender, doctorName, department,
      appointmentDate, appointmentTime, symptoms,
      queueNumber, predictedWaitTime,
      mlPredictedWaitTime: mlResult.waitTime,
      patientId: req.user?.role === 'patient' ? req.user._id : undefined,
      doctorId: doctorId || undefined,
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully!',
      data: {
        ...appointment.toObject(),
        formattedWaitTime: formatWaitTime(mlResult.waitTime || predictedWaitTime),
        predictionSource: mlResult.source,
        queuePosition: queueNumber,
      },
    });
  } catch (err) {
    console.error('Book appointment error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.', error: err.message });
  }
};

// ─── Get All Appointments ────────────────────────────────────────────────────
exports.getAllAppointments = async (req, res) => {
  try {
    const { date, doctorName, status } = req.query;
    const filter = {};
    if (date) filter.appointmentDate = date;
    if (status) filter.status = status;

    // Doctor sees only their appointments
    if (req.user.role === 'doctor') {
      filter.doctorName = req.user.name;
    } else if (doctorName) {
      filter.doctorName = doctorName;
    }

    const appointments = await Appointment.find(filter).sort({ appointmentDate: 1, appointmentTime: 1 });
    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Get Patient's Own Appointments ─────────────────────────────────────────
exports.getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user._id })
      .sort({ appointmentDate: -1, appointmentTime: 1 });
    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Get Single Appointment ──────────────────────────────────────────────────
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.status(200).json({ success: true, data: appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Update Appointment Status ───────────────────────────────────────────────
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.status(200).json({ success: true, message: `Status updated to ${status}`, data: appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Delete Appointment ──────────────────────────────────────────────────────
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.status(200).json({ success: true, message: 'Appointment cancelled successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Get Queue Status ────────────────────────────────────────────────────────
exports.getQueueStatus = async (req, res) => {
  try {
    const { doctorName, date } = req.query;
    if (!doctorName || !date) {
      return res.status(400).json({ success: false, message: 'doctorName and date are required' });
    }

    const stats = await getQueueStats(Appointment, doctorName, date);

    res.status(200).json({
      success: true,
      data: {
        doctorName,
        date,
        waitingCount: stats.waitingCount,
        inProgressCount: stats.inProgressCount,
        totalActive: stats.totalActive,
        estimatedWaitTime: stats.estimatedWaitTime,
        formattedWaitTime: formatWaitTime(stats.estimatedWaitTime),
        queue: stats.appointments.map((a, i) => ({
          position: i + 1,
          patientName: a.patientName,
          appointmentTime: a.appointmentTime,
          status: a.status,
          predictedWaitTime: a.predictedWaitTime,
          mlPredictedWaitTime: a.mlPredictedWaitTime,
          id: a._id,
        })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// ─── Get Dashboard Stats ─────────────────────────────────────────────────────
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const [totalToday, waiting, inProgress, completed, cancelled] = await Promise.all([
      Appointment.countDocuments({ appointmentDate: today }),
      Appointment.countDocuments({ appointmentDate: today, status: 'Waiting' }),
      Appointment.countDocuments({ appointmentDate: today, status: 'In Progress' }),
      Appointment.countDocuments({ appointmentDate: today, status: 'Completed' }),
      Appointment.countDocuments({ appointmentDate: today, status: 'Cancelled' }),
    ]);

    const recentAppointments = await Appointment.find({ appointmentDate: today })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        today,
        totalToday,
        waiting,
        inProgress,
        completed,
        cancelled,
        recentAppointments,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
