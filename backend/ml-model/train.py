"""
Smart Hospital ML Model - Wait Time Predictor
Uses Linear Regression (scikit-learn) to predict patient wait times
Features: queue_length, avg_consultation_time, hour_of_day, day_of_week, patient_age
"""

import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, r2_score
import pickle
import os

# ─── Generate Synthetic Training Data ───────────────────────────────────────
np.random.seed(42)
n_samples = 2000

# Features
queue_length = np.random.randint(0, 25, n_samples)
avg_consultation_time = np.random.choice([10, 12, 15, 20, 25], n_samples)
hour_of_day = np.random.randint(8, 18, n_samples)
day_of_week = np.random.randint(0, 7, n_samples)  # 0=Mon, 6=Sun
patient_age = np.random.randint(1, 90, n_samples)

# Target: wait time (minutes)
# Base formula + noise + time-of-day rush factor + weekend factor
rush_hour_factor = np.where((hour_of_day >= 10) & (hour_of_day <= 12), 1.3, 1.0)
rush_hour_factor = np.where((hour_of_day >= 16) & (hour_of_day <= 18), 1.2, rush_hour_factor)
weekend_factor = np.where(day_of_week >= 5, 1.15, 1.0)
elder_factor = np.where(patient_age >= 60, 1.1, 1.0)  # Elderly take slightly longer

wait_time = (
    queue_length * avg_consultation_time * rush_hour_factor * weekend_factor * elder_factor
    + np.random.normal(0, 5, n_samples)
).clip(0)

# ─── Build DataFrame ─────────────────────────────────────────────────────────
df = pd.DataFrame({
    'queue_length': queue_length,
    'avg_consultation_time': avg_consultation_time,
    'hour_of_day': hour_of_day,
    'day_of_week': day_of_week,
    'patient_age': patient_age,
    'wait_time': wait_time,
})

print(f"Dataset shape: {df.shape}")
print(df.describe())

# ─── Train/Test Split ────────────────────────────────────────────────────────
X = df.drop('wait_time', axis=1)
y = df['wait_time']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# ─── Scale Features ──────────────────────────────────────────────────────────
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# ─── Train Model ─────────────────────────────────────────────────────────────
model = LinearRegression()
model.fit(X_train_scaled, y_train)

# ─── Evaluate ────────────────────────────────────────────────────────────────
y_pred = model.predict(X_test_scaled)
mae = mean_absolute_error(y_test, y_pred)
r2 = r2_score(y_test, y_pred)

print(f"\n✅ Model Training Complete")
print(f"   Mean Absolute Error: {mae:.2f} minutes")
print(f"   R² Score: {r2:.4f}")
print(f"   Coefficients: {dict(zip(X.columns, model.coef_))}")

# ─── Save Model & Scaler ─────────────────────────────────────────────────────
model_dir = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(model_dir, 'model.pkl'), 'wb') as f:
    pickle.dump(model, f)

with open(os.path.join(model_dir, 'scaler.pkl'), 'wb') as f:
    pickle.dump(scaler, f)

print("\n💾 Model saved to model.pkl")
print("💾 Scaler saved to scaler.pkl")
