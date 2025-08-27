#!/bin/bash

echo "🚀 Starting Retail Invoice Billing Software..."

# Function to check if a port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "⚠️  Port $1 is already in use"
        return 1
    else
        return 0
    fi
}

# Check if ports are available
if ! check_port 5000; then
    echo "❌ Backend port 5000 is in use. Please stop the existing service or use a different port."
    exit 1
fi

if ! check_port 3000; then
    echo "⚠️  Frontend port 3000 is in use. React will try to use the next available port."
fi

echo "✅ Starting services..."

# Start backend in background
echo "🔧 Starting Flask backend on port 5000..."
# Activate virtual environment if it exists
if [ -d "venv" ]; then
    source venv/bin/activate
fi
cd backend && python3 app.py &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend
echo "🎨 Starting React frontend on port 3000..."
cd ..
npm start &
FRONTEND_PID=$!

echo ""
echo "🎉 Services started successfully!"
echo "- Backend PID: $BACKEND_PID"
echo "- Frontend PID: $FRONTEND_PID"
echo ""
echo "Access the application at: http://localhost:3000"
echo "API documentation at: http://localhost:5000/api"
echo ""
echo "To stop the services:"
echo "kill $BACKEND_PID $FRONTEND_PID"
echo ""

# Wait for user input to stop services
read -p "Press Enter to stop all services..."

# Kill background processes
kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
echo "✅ Services stopped"