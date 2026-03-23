const { spawn } = require('child_process');
const path = require('path');

/**
 * ML-Based Wait Time Predictor
 * Calls Python ML model via child_process
 * Falls back to formula-based calculation if ML fails
 */
const predictWaitTimeML = (inputData) => {
  return new Promise((resolve) => {
    const scriptPath = path.join(__dirname, '../ml-model/predict.py');

    const pythonProcess = spawn('python3', [
      scriptPath,
      JSON.stringify(inputData),
    ]);

    let result = '';
    let error = '';

    pythonProcess.stdout.on('data', (data) => {
      result += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      error += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0 || error) {
        console.warn('⚠️  ML model fallback triggered:', error);
        // Fallback: formula-based prediction
        const fallback = inputData.queueLength * (inputData.avgConsultationTime || 15);
        resolve({ waitTime: fallback, source: 'formula' });
      } else {
        try {
          const parsed = JSON.parse(result.trim());
          resolve({ waitTime: parsed.predictedWaitTime, source: 'ml' });
        } catch {
          const fallback = inputData.queueLength * (inputData.avgConsultationTime || 15);
          resolve({ waitTime: fallback, source: 'formula' });
        }
      }
    });

    pythonProcess.on('error', () => {
      // Python not available — use formula
      const fallback = inputData.queueLength * (inputData.avgConsultationTime || 15);
      resolve({ waitTime: fallback, source: 'formula' });
    });
  });
};

module.exports = { predictWaitTimeML };
