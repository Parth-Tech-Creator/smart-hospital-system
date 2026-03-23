#!/bin/bash

# Smart Hospital System - Start Script
echo "🏥 Smart Hospital System"
echo "========================"

# Check if model.pkl exists
if [ ! -f "backend/ml-model/model.pkl" ]; then
  echo ""
  echo "⚙️  Training ML model first..."
  cd backend/ml-model
  pip3 install -r requirements.txt --quiet
  python3 train.py
  cd ../..
  echo "✅ ML model trained!"
fi

# Install backend deps
echo ""
echo "📦 Installing backend dependencies..."
cd backend && npm install --silent && cd ..

# Install frontend deps
echo ""
echo "📦 Installing frontend dependencies..."
cd frontend && npm install --silent && cd ..

echo ""
echo "🚀 Starting backend on http://localhost:5000"
cd backend && npm start &

sleep 2

echo "🌐 Starting frontend on http://localhost:3000"
cd frontend && npm start
