/**
 * Queue Management Utility
 * Handles all queue-related calculations for the Smart Hospital System
 */

const AVG_TIME_PER_PATIENT = 15; // minutes

/**
 * Calculate predicted wait time based on queue length
 * Formula: avgTimePerPatient × number of patients ahead in queue
 */
const calculatePredictedWaitTime = (queueLength, avgTime = AVG_TIME_PER_PATIENT) => {
  return queueLength * avgTime;
};

/**
 * Get queue stats for a specific doctor on a specific date
 */
const getQueueStats = async (Appointment, doctorName, appointmentDate) => {
  const appointments = await Appointment.find({
    doctorName,
    appointmentDate,
    status: { $in: ['Waiting', 'In Progress'] },
  }).sort({ createdAt: 1 });

  const waitingCount = appointments.filter((a) => a.status === 'Waiting').length;
  const inProgressCount = appointments.filter((a) => a.status === 'In Progress').length;
  const totalActive = waitingCount + inProgressCount;

  return {
    appointments,
    waitingCount,
    inProgressCount,
    totalActive,
    estimatedWaitTime: calculatePredictedWaitTime(waitingCount),
  };
};

/**
 * Assign queue number to new appointment
 */
const assignQueueNumber = async (Appointment, doctorName, appointmentDate) => {
  const count = await Appointment.countDocuments({
    doctorName,
    appointmentDate,
  });
  return count + 1;
};

/**
 * Format wait time for display
 */
const formatWaitTime = (minutes) => {
  if (minutes === 0) return 'Next in line';
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
};

module.exports = {
  calculatePredictedWaitTime,
  getQueueStats,
  assignQueueNumber,
  formatWaitTime,
  AVG_TIME_PER_PATIENT,
};
