"""
predict.py — Called by Node.js backend via child_process
Input:  JSON string as argv[1]
Output: JSON { predictedWaitTime: <float> }
"""

import sys
import json
import os
import pickle
import numpy as np

def predict(input_data):
    model_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(model_dir, 'model.pkl')
    scaler_path = os.path.join(model_dir, 'scaler.pkl')

    # Load model and scaler
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
    with open(scaler_path, 'rb') as f:
        scaler = pickle.load(f)

    # Extract features
    features = np.array([[
        input_data.get('queueLength', 0),
        input_data.get('avgConsultationTime', 15),
        input_data.get('hour', 10),
        input_data.get('dayOfWeek', 1),
        input_data.get('patientAge', 30),
    ]])

    # Scale and predict
    features_scaled = scaler.transform(features)
    predicted = model.predict(features_scaled)[0]

    return max(0, round(float(predicted), 1))


if __name__ == '__main__':
    try:
        if len(sys.argv) < 2:
            raise ValueError("No input data provided")

        input_data = json.loads(sys.argv[1])
        wait_time = predict(input_data)

        print(json.dumps({ 'predictedWaitTime': wait_time }))

    except FileNotFoundError:
        # Model not trained yet — fallback to formula
        data = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
        fallback = data.get('queueLength', 0) * data.get('avgConsultationTime', 15)
        print(json.dumps({ 'predictedWaitTime': fallback }))

    except Exception as e:
        sys.stderr.write(f"ML Error: {str(e)}\n")
        sys.exit(1)
