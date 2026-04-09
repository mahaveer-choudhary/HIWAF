from flask import Flask, redirect

app = Flask(__name__)

# --- ENDPOINTS FOR TESTING ---

@app.route('/success')
def home(): return "<h1>Welcome to the Safe Zone</h1>", 200

@app.route('/admin')
def admin(): return "Admin Panel", 200

@app.route('/login')
def login(): return "Login Page", 200

@app.route('/api/users')
def users(): return '{"users": []}', 200

# Errors
@app.route('/forbidden')
def forbidden(): return "Access Denied", 403

@app.route('/servererror')
def error(): return "Server Crash!", 500

# Catch-all
@app.route('/')
def root(): return "<h1>Welcome to the Protected App!</h1>", 200

@app.route('/<path:path>')
def catch_all(path): return "Page Not Found", 404

if __name__ == '__main__':
    print("🌟 Backend Running on Port 5001")
    app.run(host='0.0.0.0', port=5001, threaded=True)
