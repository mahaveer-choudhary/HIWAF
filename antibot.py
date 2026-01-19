import time
import hmac
import hashlib
import base64
from flask import Flask, request, make_response, render_template_string

app = Flask(__name__)

# 🔐 SECRET KEY (In production, keep this safe!)
WAF_SECRET = "hiwaf-super-secret-key-2026"

# --- 1. CORE CRYPTO LOGIC ---
def generate_signature(payload):
    """Sign data so users can't fake the cookie."""
    return hmac.new(WAF_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()

def generate_encrypted_token(ip):
    """
    Generates a token: 'IP|Expiry_Timestamp'
    Then 'Encrypts' it using Base64 (Simulation of encryption for this PoC).
    Real world would use AES, but Base64 + JS logic proves the client is a browser.
    """
    expiry = int(time.time()) + 3600 # Valid for 1 hour
    raw_payload = f"{ip}|{expiry}"
    signature = generate_signature(raw_payload)
    
    # The full token the server expects back
    final_token = f"{raw_payload}|{signature}"
    
    # "Encrypt" it for the challenge (Double Base64 to force JS execution)
    # In a real scenario, you would perform a math operation here.
    challenge_payload = base64.b64encode(final_token.encode()).decode()
    return challenge_payload

def verify_token(token):
    """Decodes the cookie and validates the signature."""
    try:
        # 1. Parse Token: IP|Expiry|Signature
        parts = token.split('|')
        if len(parts) != 3: return False
        
        ip, expiry_str, signature = parts[0], parts[1], parts[2]
        
        # 2. Check Expiry
        if int(time.time()) > int(expiry_str):
            print("❌ Token Expired")
            return False

        # 3. Verify Signature (Integrity Check)
        expected_sig = generate_signature(f"{ip}|{expiry_str}")
        if not hmac.compare_digest(expected_sig, signature):
            print("❌ Invalid Signature")
            return False
            
        # 4. Bind to IP (Prevent stealing cookies)
        client_ip = request.remote_addr
        if ip != client_ip:
            print(f"❌ IP Mismatch: Token={ip}, Request={client_ip}")
            return False

        return True
    except Exception as e:
        print(f"❌ Verification Error: {e}")
        return False

# --- 2. THE CHALLENGE PAGE (HTML + JS) ---
# This mimics the "SafeLine" Loading Screen
CHALLENGE_HTML = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HIWAF Security Check</title>
    <style>
        body {
            background-color: #0f172a;
            color: #f0f4f8;
            font-family: 'Courier New', Courier, monospace;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
        }
        .shield-icon {
            font-size: 60px;
            margin-bottom: 20px;
            color: #00d4ff;
            animation: pulse 2s infinite;
        }
        .status { margin-top: 15px; font-size: 14px; color: #8892a4; }
        .progress {
            width: 300px;
            height: 4px;
            background: #1e293b;
            margin-top: 20px;
            border-radius: 2px;
            overflow: hidden;
        }
        .bar {
            width: 0%;
            height: 100%;
            background: #00d4ff;
            transition: width 1s;
        }
        @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.8; }
            100% { transform: scale(1); opacity: 1; }
        }
    </style>
</head>
<body>
    <div class="shield-icon">🛡️</div>
    <h2 style="margin:0;">HIWAF Protection</h2>
    <div class="status" id="msg">Checking your browser environment...</div>
    <div class="progress"><div class="bar" id="bar"></div></div>

    <div id="challenge-data" style="display:none;">{{ payload }}</div>

    <script>
        // --- THE "DYNAMIC DECRYPTION" LOGIC ---
        // Bots usually don't run this function.
        function solveChallenge() {
            const raw = document.getElementById('challenge-data').innerText;
            const msg = document.getElementById('msg');
            const bar = document.getElementById('bar');
            
            // Step 1: Simulate "Analysis" (Visual effect)
            setTimeout(() => {
                bar.style.width = "50%";
                msg.innerText = "Verifying cryptographic signature...";
            }, 500);

            // Step 2: The "Decryption" (Reverse the Base64)
            // In a real WAF, this would be a complex math puzzle.
            setTimeout(() => {
                try {
                    const decoded = atob(raw); // Decode Base64
                    
                    // Step 3: Set the Clearance Cookie
                    document.cookie = "waf_clearance=" + decoded + "; path=/; max-age=3600";
                    
                    bar.style.width = "100%";
                    msg.innerText = "Access Granted. Redirecting...";
                    
                    // Step 4: Reload to pass the WAF
                    window.location.reload();
                } catch (e) {
                    msg.innerText = "Verification Failed.";
                    msg.style.color = "#ef4444";
                }
            }, 1500); // Artificial delay to look like "Processing"
        }

        solveChallenge();
    </script>
</body>
</html>
"""

# --- 3. THE MIDDLEWARE (Intercepts Requests) ---
@app.before_request
def anti_bot_check():
    # Allow static assets if you had any
    if request.path.startswith('/static'): return 

    # 1. Check for the Cookie
    token = request.cookies.get('waf_clearance')
    
    # 2. If Token is Valid -> Pass
    if token and verify_token(token):
        return None # Continue to the requested route
        
    # 3. If Invalid/Missing -> BLOCK & Serve Challenge
    print(f"⚠️  Challenge Triggered for IP: {request.remote_addr}")
    encrypted_challenge = generate_encrypted_token(request.remote_addr)
    return render_template_string(CHALLENGE_HTML, payload=encrypted_challenge)

# --- 4. THE PROTECTED APP ---
@app.route('/')
def home():
    return """
    <div style='font-family:sans-serif; text-align:center; margin-top:100px;'>
        <h1 style='color:#10b981; font-size:4rem;'>✅ Access Granted</h1>
        <p>Welcome to the protected HIWAF application.</p>
        <p>Your browser successfully solved the Anti-Bot Challenge.</p>
    </div>
    """

if __name__ == '__main__':
    print("🛡️  HIWAF Anti-Bot Prototype Running on http://localhost:5000")
    app.run(port=5000, debug=True)