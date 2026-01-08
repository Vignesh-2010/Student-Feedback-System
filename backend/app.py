"""
Student Feedback System - Backend API
Flask REST API with SQLite database
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Database file path
DB_PATH = 'database.db'

def init_db():
    """Initialize the database and create feedback table if it doesn't exist"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create feedback table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()
    print("Database initialized successfully!")

def validate_feedback_data(data):
    """Validate feedback form data"""
    if not data:
        return False, "No data provided"
    
    if not data.get('name') or not data.get('name').strip():
        return False, "Name is required"
    
    if not data.get('email') or not data.get('email').strip():
        return False, "Email is required"
    
    if not data.get('message') or not data.get('message').strip():
        return False, "Message is required"
    
    # Basic email validation
    if '@' not in data.get('email', ''):
        return False, "Invalid email format"
    
    return True, "Valid"

@app.route('/')
def home():
    """Home route to verify API is running"""
    return jsonify({
        'message': 'Student Feedback System API is running!',
        'endpoints': {
            'POST /feedback': 'Submit new feedback',
            'GET /feedback': 'Get all feedbacks'
        }
    })

@app.route('/feedback', methods=['POST'])
def submit_feedback():
    """Submit new feedback to the database"""
    try:
        # Get JSON data from request
        data = request.get_json()
        
        # Validate data
        is_valid, message = validate_feedback_data(data)
        if not is_valid:
            return jsonify({'error': message}), 400
        
        # Extract data
        name = data['name'].strip()
        email = data['email'].strip()
        feedback_message = data['message'].strip()
        
        # Insert into database
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute(
            'INSERT INTO feedback (name, email, message) VALUES (?, ?, ?)',
            (name, email, feedback_message)
        )
        conn.commit()
        feedback_id = cursor.lastrowid
        conn.close()
        
        return jsonify({
            'success': True,
            'message': 'Feedback submitted successfully!',
            'feedback_id': feedback_id
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/feedback', methods=['GET'])
def get_feedbacks():
    """Retrieve all feedbacks from the database"""
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row  # Enable column access by name
        cursor = conn.cursor()
        
        # Get all feedbacks, ordered by newest first
        cursor.execute('SELECT * FROM feedback ORDER BY created_at DESC')
        rows = cursor.fetchall()
        conn.close()
        
        # Convert to list of dictionaries
        feedbacks = []
        for row in rows:
            feedbacks.append({
                'id': row['id'],
                'name': row['name'],
                'email': row['email'],
                'message': row['message'],
                'created_at': row['created_at']
            })
        
        return jsonify({
            'success': True,
            'count': len(feedbacks),
            'feedbacks': feedbacks
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Initialize database on startup
    init_db()
    
    # Run Flask app
    print("Starting Student Feedback System API...")
    print("Backend running on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)