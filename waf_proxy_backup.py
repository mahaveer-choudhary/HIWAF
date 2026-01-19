import sqlite3
import time
import requests
import json
import collections
import os
import glob
import hmac
import hashlib
import base64
from flask import Flask, request, Response, jsonify, make_response, render_template_string
from flask_cors import CORS
from datetime import datetime
from detection_engine.signatures import check_signatures

app = Flask(__name__)
CORS(app)

# CONFIGURATION
DB_PATH = "database/waf_logs.db"
APPS_DB_FOLDER = "database/apps"

# 🔐 ANTI-BOT SECRET KEY (In production, use environment variable!)
WAF_SECRET = "hiwaf-super-secret-key-2026"

# --- REAL-TIME MEMORY (For Live Charts Only) ---
traffic_history = collections.deque(maxlen=20)
current_stats = {"requests": 0, "blocks": 0}
last_update_time = time.time()
ip_cache = {}

# --- PER-APP STORAGE (Now holds ALL stats per app) ---
app_stats = collections.defaultdict(lambda: {
    "requests": 0, 
    "blocks": 0,
    "os": collections.defaultdict(int),
    "browser": collections.defaultdict(int),
    "country": collections.defaultdict(int),
    "path": collections.defaultdict(int),
    "status": collections.defaultdict(int)
}) 

per_app_status = collections.defaultdict(lambda: collections.defaultdict(int)) 
map_points = []
traffic_history = collections.deque(maxlen=20)
current_stats = {"requests": 0, "blocks": 0}
last_update_time = time.time()
ip_cache = {}

# --- GLOBAL STATS (Accumulative) ---
country_stats = collections.defaultdict(int)
status_stats = collections.defaultdict(int)
browser_stats = collections.defaultdict(int)
os_stats = collections.defaultdict(int)
path_stats = collections.defaultdict(int)
map_points = []

# --- WAF CONFIGURATION ---
waf_config = {
    "SQL Inj": "strict", "XSS": "strict", "CMD Inj": "strict", 
    "File Include": "strict", "File Uploading": "strict",
    "Java Code Inj": "strict", "PHP Code Inj": "strict", "SSTI": "strict",
    "CSRF": "strict", "SSRF": "strict", "Mal HTTP": "strict"
}

# --- TYPE MAPPING (Fixes "Disable" Issue) ---
TYPE_MAPPING = {
    "SQL Injection": "SQL Inj", "SQL Injection (Advanced)": "SQL Inj",
    "Cross-Site Scripting (XSS)": "XSS", "XSS": "XSS",
    "Command Injection": "CMD Inj", "OS Command Injection": "CMD Inj",
    "Path Traversal": "File Include", "Local File Inclusion (LFI)": "File Include",
    "Remote File Inclusion (RFI)": "File Include", "File Upload": "File Uploading",
    "Java Code Injection": "Java Code Inj", "PHP Code Injection": "PHP Code Inj",
    "Server-Side Template Injection (SSTI)": "SSTI", "CSRF": "CSRF",
    "SSRF": "SSRF", "Malicious HTTP": "Mal HTTP", "Remote Code Execution (RCE)": "CMD Inj"
}

# --- BOT USER-AGENT PATTERNS ---
BOT_USER_AGENTS = [
    "curl", "wget", "python-requests", "httpie", "postman", "insomnia",
    "scrapy", "bot", "spider", "crawler", "headless", "phantom", "selenium",
    "puppeteer", "playwright", "axios", "node-fetch", "go-http-client",
    "java/", "ruby", "perl", "libwww", "apache-httpclient", "okhttp"
]

# =====================================================
# ANTI-BOT CRYPTO FUNCTIONS
# =====================================================

def generate_antibot_signature(payload):
    """Sign data so users can't fake the cookie."""
    return hmac.new(WAF_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()

def generate_antibot_token(ip):
    """
    Generates a token: 'IP|Expiry_Timestamp'
    Then 'Encrypts' it using Base64 (forces JS execution in browser).
    """
    expiry = int(time.time()) + 3600  # Valid for 1 hour
    raw_payload = f"{ip}|{expiry}"
    signature = generate_antibot_signature(raw_payload)
    final_token = f"{raw_payload}|{signature}"
    # "Encrypt" it for the challenge (Base64 to force JS execution)
    challenge_payload = base64.b64encode(final_token.encode()).decode()
    return challenge_payload

def verify_antibot_token(token, client_ip):
    """Decodes the cookie and validates the signature."""
    try:
        parts = token.split('|')
        if len(parts) != 3:
            return False, "Invalid token format"
        
        ip, expiry_str, signature = parts[0], parts[1], parts[2]
        
        # Check Expiry
        if int(time.time()) > int(expiry_str):
            return False, "Token expired"

        # Verify Signature
        expected_sig = generate_antibot_signature(f"{ip}|{expiry_str}")
        if not hmac.compare_digest(expected_sig, signature):
            return False, "Invalid signature"
            
        # Bind to IP (Prevent cookie stealing)
        if ip != client_ip:
            return False, f"IP mismatch: token={ip}, request={client_ip}"

        return True, "Valid"
    except Exception as e:
        return False, f"Verification error: {e}"

def is_automation_user_agent(ua):
    """Check if User-Agent indicates automation/bot tool."""
    ua_lower = ua.lower()
    for pattern in BOT_USER_AGENTS:
        if pattern in ua_lower:
            return True, pattern
    return False, None

# --- THE ANTI-BOT CHALLENGE PAGE ---
ANTIBOT_CHALLENGE_HTML = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HIWAF Security Check</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%);
            color: #f0f4f8;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }
        .container {
            text-align: center;
            padding: 40px;
            background: rgba(15, 23, 42, 0.8);
            border-radius: 24px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(20px);
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            max-width: 400px;
        }
        .shield-icon {
            font-size: 64px;
            margin-bottom: 24px;
            animation: pulse 2s infinite ease-in-out;
        }
        h2 { 
            font-size: 24px; 
            font-weight: 600; 
            margin-bottom: 12px;
            background: linear-gradient(135deg, #00d4ff, #00ff88);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .status { 
            font-size: 14px; 
            color: #8892a4; 
            margin-bottom: 24px;
            min-height: 20px;
        }
        .progress {
            width: 100%;
            height: 4px;
            background: #1e293b;
            border-radius: 2px;
            overflow: hidden;
        }
        .bar {
            width: 0%;
            height: 100%;
            background: linear-gradient(90deg, #00d4ff, #00ff88);
            transition: width 0.8s ease-out;
            border-radius: 2px;
        }
        .branding {
            margin-top: 24px;
            font-size: 12px;
            color: #5a6478;
        }
        @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.9; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="shield-icon">🛡️</div>
        <h2>HIWAF Protection</h2>
        <div class="status" id="msg">Verifying your browser...</div>
        <div class="progress"><div class="bar" id="bar"></div></div>
        <div class="branding">Protected by HiWAF</div>
    </div>

    <div id="challenge-data" style="display:none;">{{ payload }}</div>

    <script>
        (function() {
            const raw = document.getElementById('challenge-data').innerText;
            const msg = document.getElementById('msg');
            const bar = document.getElementById('bar');
            
            // Step 1: Initial check animation
            setTimeout(() => {
                bar.style.width = "30%";
                msg.innerText = "Analyzing environment...";
            }, 300);

            // Step 2: Crypto verification
            setTimeout(() => {
                bar.style.width = "60%";
                msg.innerText = "Verifying cryptographic signature...";
            }, 800);

            // Step 3: Decode and set cookie
            setTimeout(() => {
                try {
                    const decoded = atob(raw);
                    document.cookie = "waf_clearance=" + decoded + "; path=/; max-age=3600; SameSite=Lax";
                    bar.style.width = "100%";
                    msg.innerText = "Access Granted. Redirecting...";
                    
                    // Reload to pass the WAF
                    setTimeout(() => { window.location.reload(); }, 500);
                } catch (e) {
                    msg.innerText = "Verification Failed. Please refresh.";
                    msg.style.color = "#ef4444";
                }
            }, 1500);
        })();
    </script>
</body>
</html>
"""

# --- DATABASE INIT ---
def init_db():
    if not os.path.exists("database"): os.makedirs("database")
    if not os.path.exists(APPS_DB_FOLDER): os.makedirs(APPS_DB_FOLDER)
    
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.execute('''
            CREATE TABLE IF NOT EXISTS custom_rules (
                id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, type TEXT,
                conditions TEXT, status TEXT, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.execute('''
            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT, domain TEXT, port INTEGER, upstream_url TEXT,
                defense_mode INTEGER, antibot_mode INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        # Add antibot_mode column if not exists (for existing databases)
        try:
            conn.execute("ALTER TABLE applications ADD COLUMN antibot_mode INTEGER DEFAULT 0")
        except:
            pass  # Column already exists
        conn.commit()
        conn.close()
        print(f"✅ Database connected: {DB_PATH}")
    except Exception as e:
        print(f"❌ DB Init Error: {e}")

def app_db_path(app_name):
    clean_name = "".join(x for x in app_name if x.isalnum() or x in "._-")
    return os.path.join(APPS_DB_FOLDER, f"{clean_name}.db")

def init_app_db(app_name):
    try:
        conn = sqlite3.connect(app_db_path(app_name))
        conn.execute('''
            CREATE TABLE IF NOT EXISTS attacks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                ip_address TEXT, request_body TEXT, attack_type TEXT,
                method TEXT, headers TEXT, payload_sample TEXT,
                rule_name TEXT, ai_confidence REAL DEFAULT 0.0
            )
        ''')
        # Create separate table for anti-bot logs
        conn.execute('''
            CREATE TABLE IF NOT EXISTS antibot_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                ip_address TEXT, 
                user_agent TEXT,
                request_path TEXT,
                action TEXT,
                reason TEXT,
                bot_type TEXT
            )
        ''')
        conn.commit()
        conn.close()
    except Exception as e: 
        print(f"Error creating DB for {app_name}: {e}")

def log_antibot_event(app_name, ip, user_agent, path, action, reason, bot_type="unknown"):
    """Log anti-bot events to separate table."""
    try:
        init_app_db(app_name)
        conn = sqlite3.connect(app_db_path(app_name))
        conn.execute("""
            INSERT INTO antibot_logs (ip_address, user_agent, request_path, action, reason, bot_type)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (ip, user_agent, path, action, reason, bot_type))
        conn.commit()
        conn.close()
        
        # Also log to attacks table for unified log view (with Anti-Bot type)
        conn = sqlite3.connect(app_db_path(app_name))
        conn.execute("""
            INSERT INTO attacks (ip_address, request_body, attack_type, rule_name, method, headers)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (ip, path, "Anti-Bot", action, "GET", json.dumps({"User-Agent": user_agent})))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"AntiBot Log Error: {e}")

def get_real_location(ip):
    if ip in ["127.0.0.1", "::1"] or ip.startswith("192.168."): return {"country": "Local", "lat": 0, "lon": 0}
    if ip in ip_cache: return ip_cache[ip]
    try:
        res = requests.get(f"http://ip-api.com/json/{ip}", timeout=1).json()
        if res.get('status') == 'success':
            data = {"country": res['country'], "lat": res['lat'], "lon": res['lon']}
            ip_cache[ip] = data
            return data
    except: pass
    return {"country": "Unknown", "lat": 0, "lon": 0}

def parse_user_agent(ua):
    ua = ua.lower()
    if "edg" in ua: return "Windows", "Edge"
    if "chrome" in ua: return "Windows", "Chrome"
    if "firefox" in ua: return "Linux", "Firefox"
    return "Unknown", "Unknown"

def update_history():
    global last_update_time, current_stats
    now = time.time()
    if now - last_update_time >= 1:
        traffic_history.append({"time": datetime.now().strftime("%H:%M:%S"), "req": current_stats["requests"], "block": current_stats["blocks"]})
        current_stats = {"requests": 0, "blocks": 0}
        last_update_time = now


# --- API: STATISTICS (Aggregates from Active Apps) ---
@app.route('/api/stats', methods=['GET'])
def get_stats():
    update_history()
    
    def get_sorted(d): 
        return sorted([{"name": k, "value": v} for k,v in d.items()], key=lambda x:x['value'], reverse=True)
    
    # 1. Aggregate Global Stats from Active Apps
    total_requests = 0
    total_blocks = 0
    global_os = collections.defaultdict(int)
    global_browser = collections.defaultdict(int)
    global_country = collections.defaultdict(int)
    global_path = collections.defaultdict(int)
    global_status = collections.defaultdict(int)

    for app_data in app_stats.values():
        total_requests += app_data["requests"]
        total_blocks += app_data["blocks"]
        for k, v in app_data["os"].items(): global_os[k] += v
        for k, v in app_data["browser"].items(): global_browser[k] += v
        for k, v in app_data["country"].items(): global_country[k] += v
        for k, v in app_data["path"].items(): global_path[k] += v
        for k, v in app_data["status"].items(): global_status[k] += v

    total_allowed = max(total_requests - total_blocks, 0)

    # 2. Per-App Status Table
    app_rows = []
    for app, stats in per_app_status.items():
        row = {"app": app}
        for code, count in stats.items():
            row[str(code)] = count
        app_rows.append(row)

    # 3. Aggregate Attack Types from DB (Only for Active Apps)
    aggregated_attacks = collections.defaultdict(int)
    
    # Fetch active apps from main DB to ensure we only show real, active data
    conn = sqlite3.connect(DB_PATH)
    active_apps_rows = conn.execute("SELECT name FROM applications").fetchall()
    conn.close()

    for row in active_apps_rows:
        app_name = row[0]
        db_file = app_db_path(app_name)
        
        if os.path.exists(db_file):
            try:
                conn = sqlite3.connect(db_file)
                rows = conn.execute("SELECT attack_type, COUNT(*) FROM attacks WHERE attack_type != 'Anti-Bot' GROUP BY attack_type").fetchall()
                conn.close()
                for atype, count in rows:
                    aggregated_attacks[atype] += count
            except: pass

    attack_type_list = sorted([{"name": k, "value": v} for k, v in aggregated_attacks.items()], key=lambda x: x["value"], reverse=True)

    return jsonify({
        "total_requests": total_requests,
        "traffic_data": list(traffic_history),
        "map_points": map_points[-50:],
        
        "top_countries": get_sorted(global_country)[:5],
        "os_stats": get_sorted(global_os)[:5],
        "browser_stats": get_sorted(global_browser)[:5],
        "status_stats": get_sorted(global_status)[:5],
        "path_stats": get_sorted(global_path)[:5],

        "all_browsers": get_sorted(global_browser),
        "all_paths": get_sorted(global_path),

        "total_allowed": total_allowed,
        "total_blocked": total_blocks,
        "traffic_split": [{"name": "Allowed", "value": total_allowed}, {"name": "Blocked", "value": total_blocks}],
        
        "per_app_status": app_rows,
        "attack_types": attack_type_list 
    })


# --- API: ANTI-BOT STATISTICS ---
@app.route('/api/antibot/stats', methods=['GET'])
def get_antibot_stats():
    """Get anti-bot specific statistics."""
    conn = sqlite3.connect(DB_PATH)
    apps = conn.execute("SELECT name FROM applications").fetchall()
    conn.close()
    
    total_challenges = 0
    total_passed = 0
    total_blocked = 0
    bot_types = collections.defaultdict(int)
    
    for (app_name,) in apps:
        db_path = app_db_path(app_name)
        if not os.path.exists(db_path):
            continue
            
        try:
            adb = sqlite3.connect(db_path)
            
            # Count from antibot_logs table
            rows = adb.execute("""
                SELECT action, bot_type, COUNT(*) 
                FROM antibot_logs 
                GROUP BY action, bot_type
            """).fetchall()
            
            for action, bot_type, count in rows:
                if action == "Bot Challenge":
                    total_challenges += count
                elif action == "Challenge Passed":
                    total_passed += count
                elif action == "Bot Blocked":
                    total_blocked += count
                    
                if bot_type:
                    bot_types[bot_type] += count
                    
            adb.close()
        except Exception as e:
            print(f"AntiBot Stats Error for {app_name}: {e}")
    
    return jsonify({
        "total_challenges": total_challenges,
        "total_passed": total_passed,
        "total_blocked": total_blocked,
        "pass_rate": round((total_passed / total_challenges * 100) if total_challenges > 0 else 0, 1),
        "bot_types": sorted([{"name": k, "value": v} for k, v in bot_types.items()], 
                           key=lambda x: x["value"], reverse=True)
    })


# --- API: ANTI-BOT LOGS (Separate from Attack Logs) ---
@app.route('/api/antibot/logs', methods=['GET'])
def get_antibot_logs():
    """Get anti-bot specific logs (separate from attack logs)."""
    app_filter = request.args.get("app")
    
    conn = sqlite3.connect(DB_PATH)
    if app_filter:
        apps = conn.execute("SELECT name FROM applications WHERE name = ?", (app_filter,)).fetchall()
    else:
        apps = conn.execute("SELECT name FROM applications").fetchall()
    conn.close()

    all_logs = []
    sessions_map = {}

    for (app_name,) in apps:
        db_path = app_db_path(app_name)
        if not os.path.exists(db_path):
            continue
            
        try:
            adb = sqlite3.connect(db_path)
            rows = adb.execute("""
                SELECT timestamp, ip_address, user_agent, request_path, action, reason, bot_type
                FROM antibot_logs 
                ORDER BY id DESC
                LIMIT 500
            """).fetchall()
            adb.close()
            
            for r in rows:
                timestamp, ip, ua, path, action, reason, bot_type = r
                
                log_entry = {
                    "time": timestamp,
                    "ip": ip,
                    "user_agent": ua,
                    "url": path,
                    "action": action,
                    "rule_name": action,
                    "reason": reason,
                    "bot_type": bot_type,
                    "app": app_name,
                    "type": "Anti-Bot"
                }
                all_logs.append(log_entry)
                
                # Build sessions
                if ip not in sessions_map:
                    sessions_map[ip] = {
                        "ip": ip,
                        "app": app_name,
                        "hits": 0,
                        "verified": 0,
                        "blocked": 0,
                        "start_time": timestamp,
                        "last_time": timestamp,
                        "user_agent": ua,
                        "bot_types": set()
                    }
                
                sessions_map[ip]["last_time"] = max(sessions_map[ip]["last_time"], timestamp)
                
                if action == "Bot Challenge":
                    sessions_map[ip]["hits"] += 1
                elif action == "Challenge Passed":
                    sessions_map[ip]["verified"] += 1
                elif action == "Bot Blocked":
                    sessions_map[ip]["blocked"] += 1
                    if bot_type:
                        sessions_map[ip]["bot_types"].add(bot_type)
                        
        except Exception as e:
            print(f"AntiBot Logs Error for {app_name}: {e}")

    # Convert sessions to list format
    sessions = []
    for ip, data in sessions_map.items():
        sessions.append({
            "ip": data["ip"],
            "app": data["app"],
            "hits": data["hits"],
            "verified": data["verified"],
            "blocked": data["blocked"],
            "startTime": data["start_time"],
            "duration": "Active",
            "user_agent": data["user_agent"],
            "bot_types": list(data["bot_types"])
        })

    all_logs.sort(key=lambda x: x['time'], reverse=True)
    
    return jsonify({
        "logs": all_logs[:200],
        "sessions": sessions
    })


# --- API: APP MANAGEMENT (WITH ANTIBOT MODE) ---
@app.route('/api/apps', methods=['GET', 'POST', 'DELETE', 'PUT'])
def manage_apps():
    conn = sqlite3.connect(DB_PATH)

    if request.method == 'GET':
        rows = conn.execute('SELECT * FROM applications ORDER BY id DESC').fetchall()
        apps = []
        for r in rows:
            stats = app_stats.get(r[1], {"requests": 0, "blocks": 0})
            antibot_mode = r[6] if len(r) > 6 else 0
            apps.append({
                "id": r[0], 
                "name": r[1], 
                "domain": r[2], 
                "port": r[3], 
                "upstream": r[4], 
                "defense_mode": r[5],
                "antibot_mode": antibot_mode,
                "requests": stats['requests'], 
                "blocked": stats['blocks']
            })
        conn.close()
        return jsonify(apps)

    if request.method == 'POST':
        d = request.json
        try:
            upstream = d.get('upstream', '').rstrip('/')
            if not upstream.startswith('http'): upstream = 'http://' + upstream
            conn.execute('INSERT INTO applications (name, domain, port, upstream_url, defense_mode, antibot_mode) VALUES (?, ?, ?, ?, ?, ?)',
                        (d['name'], d['domain'], d['port'], upstream, 1, 0))
            init_app_db(d['name'])
            conn.commit()
            conn.close()
            return jsonify({"status": "added"})
        except Exception as e: 
            return jsonify({"error": str(e)}), 500

    if request.method == 'PUT':
        d = request.json
        try:
            # Handle antibot_mode toggle
            antibot_mode = d.get('antibot_mode', 0)
            defense_mode = d.get('defense_mode', 1)
            
            conn.execute('''
                UPDATE applications 
                SET name=?, domain=?, port=?, upstream_url=?, defense_mode=?, antibot_mode=?
                WHERE id=?
            ''', (d['name'], d['domain'], d['port'], d.get('upstream', ''), defense_mode, antibot_mode, d['id']))
            conn.commit()
            conn.close()
            return jsonify({"status": "updated", "antibot_mode": antibot_mode})
        except Exception as e: 
            return jsonify({"error": str(e)}), 500

    # --- SAFE DELETE LOGIC ---
    if request.method == 'DELETE':
        try:
            app_id = request.args.get('id')
            row = conn.execute("SELECT name FROM applications WHERE id=?", (app_id,)).fetchone()
            
            if row:
                app_name = row[0]
                
                # 1. Clean RAM Stats Immediately
                if app_name in app_stats: del app_stats[app_name]
                if app_name in per_app_status: del per_app_status[app_name]

                # 2. Try Delete DB File
                db_file = app_db_path(app_name)
                if os.path.exists(db_file):
                    try: 
                        sqlite3.connect(db_file).close() 
                        os.remove(db_file)
                    except: pass 

            conn.execute("DELETE FROM applications WHERE id=?", (app_id,))
            conn.commit()
            conn.close()
            return jsonify({"status": "deleted"})
        except Exception as e:
            return jsonify({"error": str(e)}), 500


# --- API: WAF CONFIGURATION (For Semantic Analysis) ---
@app.route('/api/config', methods=['GET', 'POST'])
def handle_config():
    config_path = "database/waf_config.json"
    
    if request.method == 'GET':
        if os.path.exists(config_path):
            try:
                with open(config_path, 'r') as f:
                    saved_config = json.load(f)
                    waf_config.update(saved_config)
            except: pass
        return jsonify(waf_config)

    if request.method == 'POST':
        new_config = request.json
        waf_config.update(new_config)
        try:
            with open(config_path, 'w') as f:
                json.dump(waf_config, f)
        except Exception as e:
            print(f"Config Save Error: {e}")
        return jsonify(waf_config)


@app.route('/api/attacks', methods=['GET'])
def get_attacks_api():
    app_name = request.args.get("app")
    if not app_name: return jsonify({"logs": [], "events": []})
    
    db_file = app_db_path(app_name)
    if not os.path.exists(db_file): return jsonify({"logs": [], "events": []})

    try:
        conn = sqlite3.connect(db_file)
        # Exclude Anti-Bot logs from attack logs (they have their own endpoint)
        rows = conn.execute("SELECT * FROM attacks WHERE attack_type != 'Anti-Bot' ORDER BY id DESC LIMIT 100").fetchall()
        conn.close()
        logs, events_map = [], {}
        
        for row in rows:
            id, time_str, ip, url, type = row[0], row[1], row[2], row[3], row[4]
            method = row[5] if len(row) > 5 else "GET"
            
            headers = {}
            if len(row) > 6 and row[6]:
                try: headers = json.loads(row[6])
                except: headers = {}

            payload = row[7] if len(row) > 7 else ""
            
            logs.append({
                "id": id, 
                "time": time_str, 
                "ip": ip, 
                "url": url, 
                "type": type, 
                "method": method, 
                "headers": headers, 
                "payload": payload
            })
            
            key = f"{ip}-{type}"
            if key not in events_map:
                events_map[key] = {"ip": ip, "count": 0, "last_time": time_str, "type": type, "sample_url": url}
            events_map[key]["count"] += 1
            
        return jsonify({"logs": logs, "events": list(events_map.values())})
    except Exception as e:
        print(f"Log Fetch Error: {e}")
        return jsonify({"logs": [], "events": []})


@app.route('/api/attack/details', methods=['GET'])
def get_attack_details():
    app_name = request.args.get("app") 
    attack_type = request.args.get("type")
    
    if not app_name or not attack_type: return jsonify([])
    
    db_file = app_db_path(app_name)
    if not os.path.exists(db_file): return jsonify([])

    try:
        conn = sqlite3.connect(db_file)
        rows = conn.execute("SELECT timestamp, ip_address, request_body, payload_sample FROM attacks WHERE attack_type=? ORDER BY id DESC LIMIT 20", (attack_type,)).fetchall()
        conn.close()
        return jsonify([{"time": r[0], "ip": r[1], "url": r[2], "payload": r[3]} for r in rows])
    except: return jsonify([])


# --- API: RULES ---
@app.route('/api/rules', methods=['GET', 'POST', 'DELETE', 'PUT'])
def manage_rules():
    conn = sqlite3.connect(DB_PATH)
    if request.method == 'GET':
        rows = conn.execute('SELECT * FROM custom_rules ORDER BY id DESC').fetchall()
        rules = []
        for r in rows:
            try: conds = json.loads(r[3])
            except: conds = []
            rules.append({"id": r[0], "name": r[1], "type": r[2], "conditions": conds, "status": r[4]})
        conn.close()
        return jsonify(rules)

    if request.method == 'POST':
        d = request.json
        conn.execute('INSERT INTO custom_rules (name, type, conditions, status) VALUES (?,?,?,?)',
                    (d['name'], d['type'], json.dumps(d.get('conditions', [])), 'enabled'))
        conn.commit()
        conn.close()
        return jsonify({"status": "added"})
        
    if request.method == 'DELETE':
        conn.execute('DELETE FROM custom_rules WHERE id = ?', (request.args.get('id'),))
        conn.commit()
        conn.close()
        return jsonify({"status": "deleted"})
        
    if request.method == 'PUT':
        d = request.json
        conn.execute('UPDATE custom_rules SET name=?, type=?, conditions=?, status=? WHERE id=?', 
                    (d['name'], d['type'], json.dumps(d.get('conditions', [])), d['status'], d['id']))
        conn.commit()
        conn.close()
        return jsonify({"status": "updated"})


# --- API: ALLOW/DENY LOGS (Aggregated - Excludes Anti-Bot) ---
@app.route('/api/allowdeny/logs', methods=['GET'])
def get_allowdeny_logs():
    conn = sqlite3.connect(DB_PATH)
    apps = conn.execute("SELECT name FROM applications").fetchall()
    conn.close()

    all_logs = []
    events_map = {}

    for (app_name,) in apps:
        db_path = app_db_path(app_name)
        if not os.path.exists(db_path): continue
        
        try:
            adb = sqlite3.connect(db_path)
            # Fetch logs - include Anti-Bot for the unified view but mark them clearly
            rows = adb.execute("""
                SELECT timestamp, ip_address, request_body, rule_name, attack_type, headers, method, payload_sample
                FROM attacks 
                WHERE rule_name IS NOT NULL AND rule_name != '' 
                ORDER BY id DESC
            """).fetchall()
            adb.close()

            for r in rows:
                timestamp, ip, url, rule_name, atype, headers_raw, method, payload = r
                
                headers = {}
                try: headers = json.loads(headers_raw)
                except: headers = {}

                action = "Blocked" if "Deny" in atype else "Allowed"
                if atype == "Anti-Bot":
                    action = rule_name  # Use actual action for anti-bot

                log_entry = {
                    "action": action,
                    "url": url,
                    "rule_name": rule_name,
                    "ip": ip,
                    "time": timestamp,
                    "app": app_name,
                    "type": atype,          
                    "headers": headers,     
                    "method": method,       
                    "payload": payload   
                }
                all_logs.append(log_entry)

                key = f"{ip}-{rule_name}"
                if key not in events_map:
                    events_map[key] = {
                        "ip": ip, "rule_name": rule_name, "type": atype, "action": action, 
                        "count": 0, "last_time": timestamp
                    }
                events_map[key]["count"] += 1
                if timestamp > events_map[key]["last_time"]:
                    events_map[key]["last_time"] = timestamp

        except Exception as e:
            print(f"Error reading logs for {app_name}: {e}")

    all_logs.sort(key=lambda x: x['time'], reverse=True)
    sorted_events = sorted(list(events_map.values()), key=lambda x: x['last_time'], reverse=True)

    return jsonify({"logs": all_logs, "events": sorted_events})


# --- CORS PREFLIGHT HANDLER ---
@app.route('/api/<path:path>', methods=['OPTIONS'])
def api_options(path):
    response = make_response()
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET,POST,PUT,DELETE,OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
    return response


# =====================================================
# DYNAMIC PROXY WITH ANTI-BOT INTEGRATION
# =====================================================

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>', methods=["GET", "POST", "PUT", "DELETE"])
def proxy(path):
    global current_stats
    
    if request.method == "OPTIONS":
        return "", 204

    # Skip API routes
    if path.startswith('api/'):
        return jsonify({"error": "Not Found"}), 404
    
    incoming_host = request.headers.get('Host', '').split(':')[0]
    conn = sqlite3.connect(DB_PATH)
    app_row = conn.execute('SELECT * FROM applications WHERE domain = ?', (incoming_host,)).fetchone()
    conn.close()

    if not app_row:
        if request.host.endswith(":8000"):
            return jsonify({"status": "waf-running", "msg": "HiWAF Engine Running"}), 200
        app_name = "Unknown"
        target_upstream = f"http://{incoming_host}"
        defense_enabled = 0
        antibot_enabled = 0
    else:
        app_name = app_row[1]
        target_upstream = app_row[4]
        defense_enabled = app_row[5]
        antibot_enabled = app_row[6] if len(app_row) > 6 else 0
        
        app_stats[app_name]["requests"] += 1
        current_stats["requests"] += 1
        update_history()

    client_ip = request.headers.get('X-Forwarded-For', request.remote_addr).split(',')[0].strip()
    full_url = request.url
    req_body = request.get_data(as_text=True)
    ua = request.headers.get('User-Agent', '')

    # --- UPDATE PER-APP STATS ---
    loc = get_real_location(client_ip)
    os_name, browser = parse_user_agent(ua)
    
    if app_name != "Unknown":
        app_stats[app_name]["os"][os_name] += 1
        app_stats[app_name]["browser"][browser] += 1
        app_stats[app_name]["path"]["/" + path] += 1
        if loc["country"] != "Unknown": 
            app_stats[app_name]["country"][loc["country"]] += 1
        
        if loc["lat"] != 0: 
            map_points.append({"lat": loc["lat"], "lng": loc["lon"], "color": "#f43f5e"})

    # =====================================================
    # ANTI-BOT PROTECTION CHECK
    # =====================================================
    if antibot_enabled and app_name != "Unknown":
        
        # 1. Check for known bot/automation User-Agents
        is_bot, bot_pattern = is_automation_user_agent(ua)
        if is_bot:
            # Block automation tools immediately
            log_antibot_event(app_name, client_ip, ua, full_url, "Bot Blocked", 
                            f"Blocked automation: {bot_pattern}", bot_pattern)
            app_stats[app_name]["blocks"] += 1
            current_stats["blocks"] += 1
            return jsonify({
                "error": "Access Denied",
                "reason": "Automated requests are not allowed",
                "code": "BOT_DETECTED"
            }), 403
        
        # 2. Check for browser challenge cookie
        token = request.cookies.get('waf_clearance')
        
        if token:
            # Verify existing token
            is_valid, reason = verify_antibot_token(token, client_ip)
            if is_valid:
                # Token valid - log as passed and continue
                # Don't log every request, only first verification
                pass
            else:
                # Token invalid - serve new challenge
                log_antibot_event(app_name, client_ip, ua, full_url, "Bot Challenge", 
                                f"Token invalid: {reason}", "unknown")
                encrypted_challenge = generate_antibot_token(client_ip)
                return render_template_string(ANTIBOT_CHALLENGE_HTML, payload=encrypted_challenge)
        else:
            # No token - serve challenge
            log_antibot_event(app_name, client_ip, ua, full_url, "Bot Challenge", 
                            "No clearance token", "unknown")
            encrypted_challenge = generate_antibot_token(client_ip)
            return render_template_string(ANTIBOT_CHALLENGE_HTML, payload=encrypted_challenge)

    # =====================================================
    # WAF DEFENSE (Existing Attack Detection)
    # =====================================================
    if defense_enabled and app_name != "Unknown":
        bypass = False
        try:
            conn = sqlite3.connect(DB_PATH)
            rules = conn.execute("SELECT * FROM custom_rules WHERE status='enabled'").fetchall()
            conn.close()
            ctx = {"Source IP": client_ip, "URL": full_url, "Method": request.method, "User Agent": ua}
            for r in rules:
                r_name, r_type, conds = r[1], r[2], json.loads(r[3])
                match = True
                for c in conds:
                    actual = str(ctx.get(c.get('target', ''), "")).lower()
                    expected = str(c.get('content', '')).lower()
                    op = c.get('operator', 'Equals')
                    if op == "Equals" and actual != expected: match = False
                    elif op == "Contains" and expected not in actual: match = False
                    elif op == "Start With" and not actual.startswith(expected): match = False
                    if not match: break
                if match:
                    if r_type == "deny":
                        app_stats[app_name]["blocks"] += 1
                        current_stats["blocks"] += 1
                        status_stats[403] += 1
                        init_app_db(app_name)
                        try:
                            adb = sqlite3.connect(app_db_path(app_name))
                            adb.execute("INSERT INTO attacks (ip_address, request_body, attack_type, rule_name, method, headers) VALUES (?, ?, ?, ?, ?, ?)", 
                                       (client_ip, full_url, "Deny Rule", r_name, request.method, json.dumps(dict(request.headers))))
                            adb.commit()
                            adb.close()
                        except: pass
                        return jsonify({"error": f"Blocked by Rule: {r_name}"}), 403
                    elif r_type == "allow": 
                        bypass = True
                        break
        except: pass

        if not bypass:
            is_mal, type, pattern = check_signatures(full_url, req_body)
            if is_mal:
                config_key = TYPE_MAPPING.get(type, type)
                mode = waf_config.get(config_key, "strict")
                if mode != "disabled":
                    init_app_db(app_name)
                    try:
                        adb = sqlite3.connect(app_db_path(app_name))
                        adb.execute("INSERT INTO attacks (ip_address, request_body, attack_type, payload_sample, method, headers) VALUES (?, ?, ?, ?, ?, ?)", 
                                   (client_ip, full_url, type, pattern, request.method, json.dumps(dict(request.headers))))
                        adb.commit()
                        adb.close()
                    except: pass
                    if mode == "strict":
                        app_stats[app_name]["blocks"] += 1
                        current_stats["blocks"] += 1
                        status_stats[403] += 1
                        return jsonify({"error": "Malicious Payload Detected", "type": type}), 403

    # --- FORWARD REQUEST ---
    try:
        fwd_headers = {k:v for k,v in request.headers if k.lower() != 'host'}
        resp = requests.request(
            method=request.method, 
            url=f"{target_upstream.rstrip('/')}/{path}", 
            headers=fwd_headers, 
            data=request.get_data(), 
            params=request.args, 
            allow_redirects=False
        )
        
        # UPDATE STATS (Success Response)
        if app_name != "Unknown":
            app_stats[app_name]["status"][resp.status_code] += 1
            per_app_status[app_name][resp.status_code] += 1
            
        return Response(resp.content, resp.status_code, resp.headers.items())
    except Exception as e:
        if app_name != "Unknown":
            app_stats[app_name]["status"][502] += 1
            
        return jsonify({"error": "Upstream Unreachable"}), 502


if __name__ == '__main__':
    init_db()
    print("🚀 HiWAF Engine Running on :8000")
    print("🛡️  Anti-Bot Protection: Available (Enable per-app in dashboard)")
    app.run(port=8000, threaded=True)
