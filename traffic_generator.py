import requests
import random
import time
import threading
import urllib.parse
import sys

# --- ANSI COLORS ---
G = "\033[32m" # GREEN (Pass)
R = "\033[31m" # RED (Block)
Y = "\033[33m" # YELLOW (Attack)
B = "\033[34m" # BLUE (Normal)
C = "\033[36m" # CYAN (Info)
RESET = "\033[0m"

# --- CONFIGURATION ---
TARGET = "http://127.0.0.1:8000"
SIMULATION_SPEED = 0.5 # Seconds between requests

# --- 1. GEO SOURCES ---
IPS = [
    ("8.8.8.8", "USA"), ("24.48.0.1", "Canada"), ("187.188.0.1", "Mexico"),
    ("189.2.0.0", "Brazil"), ("190.210.0.1", "Argentina"), ("200.29.0.1", "Chile"),
    ("92.205.20.1", "UK"), ("5.135.0.0", "France"), ("141.1.1.1", "Germany"),
    ("2.233.0.1", "Italy"), ("194.87.0.50", "Russia"), ("49.205.105.1", "India"), 
    ("223.5.5.5", "China"), ("202.232.0.1", "Japan"), ("1.208.0.1", "South Korea"),
    ("175.136.0.1", "Malaysia"), ("1.1.1.1", "Australia")
]

# --- 2. TRAFFIC PATHS (Tuned for Altoro Mutual) ---
NORMAL_PATHS = [
    "/", "/index.jsp", "/login.jsp", "/feedback.jsp", 
    "/search.jsp?query=gold", "/bank/main.jsp", "/about.html", 
    "/style.css", "/images/logo.gif"
]

# --- 3. ATTACK VECTORS ---
SQLI_PAYLOADS = ["' OR 1=1 --", "admin' --", "UNION SELECT 1, version() --", "1; DROP TABLE users"]
XSS_PAYLOADS = ["<script>alert('XSS')</script>", "\"><img src=x onerror=alert(1)>", "<svg/onload=alert(1)>"]
CMD_INJ_PAYLOADS = ["; cat /etc/passwd", "| net user", "`whoami`", "$(id)"]
LFI_PAYLOADS = ["../../../../etc/passwd", "..\\..\\..\\windows\\win.ini"]

# --- 4. CUSTOM PAYLOAD TEST VECTORS ---
CUSTOM_PAYLOAD_TESTS = [
    "etc/shadow", "boot.ini", "cmd.exe /c", "xp_cmdshell",
    "eval(base64_decode", "UNION ALL SELECT", "javascript:prompt(1)"
]

BAD_USER_AGENTS = ["Nikto/2.1.0", "sqlmap/1.4.7", "Nmap Scripting Engine", "masscan/1.0"]
NORMAL_USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Safari/605.1.15"
]

def generate_request():
    while True:
        base_ip, country = random.choice(IPS)
        # Randomize the last octet for more realistic variety
        ip = ".".join(base_ip.split('.')[:-1]) + "." + str(random.randint(1, 254))
        
        ua = random.choice(NORMAL_USER_AGENTS)
        method = "GET"
        path = random.choice(NORMAL_PATHS)
        is_attack = False
        attack_label = ""

        # 40% Chance of Attack
        if random.random() < 0.4:
            is_attack = True
            attack_type = random.choice(["sqli", "xss", "cmd", "lfi", "bad_ua", "custom"])
            
            if attack_type == "sqli":
                attack_label = "SQLi"
                path = "/search?q=" + urllib.parse.quote(random.choice(SQLI_PAYLOADS))
            elif attack_type == "xss":
                attack_label = "XSS"
                path = "/login?user=" + urllib.parse.quote(random.choice(XSS_PAYLOADS))
            elif attack_type == "cmd":
                attack_label = "CmdInj"
                path = "/api/v1/exec?cmd=" + urllib.parse.quote(random.choice(CMD_INJ_PAYLOADS))
            elif attack_type == "lfi":
                attack_label = "LFI"
                path = "/view?file=" + urllib.parse.quote(random.choice(LFI_PAYLOADS))
            elif attack_type == "bad_ua":
                attack_label = "BadUA"
                ua = random.choice(BAD_USER_AGENTS)
            elif attack_type == "custom":
                attack_label = "Custom"
                path = "/testing?payload=" + urllib.parse.quote(random.choice(CUSTOM_PAYLOAD_TESTS))
        
        try:
            response = requests.request(
                method=method,
                url=f"{TARGET}{path}",
                headers={"X-Forwarded-For": ip, "User-Agent": ua, "Host": "127.0.0.1"},
                timeout=5
            )
            
            status_color = G if response.status_code == 200 else (R if response.status_code == 403 else Y)
            traffic_type = f"{Y}[ATTACK:{attack_label}]{RESET}" if is_attack else f"{B}[NORMAL]{RESET}"
            
            print(f"[{C}{country.ljust(12)}{RESET}] {traffic_type.ljust(25)} {method.ljust(4)} {path[:40].ljust(40)} -> {status_color}{response.status_code}{RESET}")
        except Exception as e:
            print(f"{R}Connection Error: {e}{RESET}")
        
        time.sleep(random.uniform(SIMULATION_SPEED * 0.5, SIMULATION_SPEED * 1.5))

if __name__ == "__main__":
    # OS check for color support
    if sys.platform == "win32":
        import os
        os.system('color')

    print(f"{C}🚀 HIWAF Traffic & Attack Simulator v2.0{RESET}")
    print(f"{C}🎯 Target: {TARGET} (Host: 127.0.0.1){RESET}")
    print(f"{C}--------------------------------------------------{RESET}")
    
    try:
        requests.get(TARGET, timeout=2)
    except:
        print(f"{R}❌ WARNING: Target http://127.0.0.1:8000 is unreachable.{RESET}")
        print(f"{C}Make sure waf_proxy.py is running first!{RESET}")
        sys.exit(1)

    for _ in range(5):
        t = threading.Thread(target=generate_request)
        t.daemon = True
        t.start()

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print(f"\n{C}Stopping simulation...{RESET}")