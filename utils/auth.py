import sqlite3
import bcrypt
import jwt
import datetime
import os
from functools import wraps
from flask import request, jsonify

# Configuration for Auth
AUTH_SECRET = "super_secret_hiwaf_key_123!" # In production, pull from env
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'database', 'users.db')

def init_db():
    """Initializes the SQLite database with the users table."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

def register_user(name, email, password):
    """Registers a new user and returns their JWT token."""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Check if email exists
        cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
        if cursor.fetchone():
            return None, "Email already registered"

        # Hash password
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(password.encode('utf-8'), salt)

        # Insert user
        cursor.execute("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                       (name, email, hashed.decode('utf-8')))
        conn.commit()
        
        # Log them in automatically
        return login_user(email, password)
    except Exception as e:
        return None, str(e)
    finally:
        if conn:
            conn.close()

def login_user(email, password):
    """Authenticates a user and returns a JWT token."""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("SELECT id, name, password_hash FROM users WHERE email = ?", (email,))
        user_row = cursor.fetchone()
        
        if not user_row:
            return None, "Invalid email or password"
            
        user_id, name, stored_hash = user_row
        
        if bcrypt.checkpw(password.encode('utf-8'), stored_hash.encode('utf-8')):
            # Password matches, generate token
            token_payload = {
                'user_id': user_id,
                'name': name,
                'email': email,
                'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24) # 24 hour expiry
            }
            token = jwt.encode(token_payload, AUTH_SECRET, algorithm="HS256")
            return {
                "token": token,
                "user": {
                    "id": user_id,
                    "name": name,
                    "email": email
                }
            }, None
        else:
            return None, "Invalid email or password"
    except Exception as e:
        return None, str(e)
    finally:
        if conn:
            conn.close()

def update_password(email, old_password, new_password):
    """Updates a user's password."""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("SELECT password_hash FROM users WHERE email = ?", (email,))
        user_row = cursor.fetchone()
        
        if not user_row:
            return False, "User not found"
            
        stored_hash = user_row[0]
        
        if not bcrypt.checkpw(old_password.encode('utf-8'), stored_hash.encode('utf-8')):
            return False, "Incorrect current password"
            
        salt = bcrypt.gensalt()
        new_hashed = bcrypt.hashpw(new_password.encode('utf-8'), salt)
        
        cursor.execute("UPDATE users SET password_hash = ? WHERE email = ?", 
                       (new_hashed.decode('utf-8'), email))
        conn.commit()
        return True, "Password updated successfully"
    except Exception as e:
        return False, str(e)
    finally:
        if conn:
            conn.close()

def require_auth(f):
    """Decorator to require an Authorization Header with a valid JWT."""
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Authorization header is missing'}), 401
            
        try:
            # Expected format: "Bearer <token>"
            parts = auth_header.split()
            if len(parts) == 2 and parts[0] == 'Bearer':
                token = parts[1]
            else:
                token = auth_header # Fallback
                
            payload = jwt.decode(token, AUTH_SECRET, algorithms=["HS256"])
            # Inject user info into the request if needed
            request.user = payload
            return f(*args, **kwargs)
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired. Please login again.'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token. Please login again.'}), 401
            
    return decorated

# Initialize DB on load
if not os.path.exists(DB_PATH):
    init_db()
