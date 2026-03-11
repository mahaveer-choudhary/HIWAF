import re
import urllib.parse

def check_signatures(url, body=""):
    """
    Advanced Signature Detection
    Inspired by WAFinity & OWASP Core Rule Set
    """
    
    # 1. Split URL to handle Path and Query separately
    # This prevents common words in filenames/directories from triggering false positives
    parsed_url = urllib.parse.urlparse(url)
    path = parsed_url.path.lower()
    query = urllib.parse.unquote(urllib.parse.unquote(parsed_url.query)).lower()
    
    # 2. Decode body
    try:
        decoded_body = urllib.parse.unquote(urllib.parse.unquote(body)).lower()
    except:
        decoded_body = body.lower()
        
    full_payload = path + ("?" + query if query else "") + decoded_body
    content_only_payload = query + decoded_body # No path, just user-supplied data

    # --- 1. SQL INJECTION (SQLi) - ADVANCED ---
    # Detects: Union based, Boolean based, Time based, Comment evasions
    sqli_rules = [
        r"union\s+select",                # Classic UNION
        r"union\s+all\s+select",          # UNION ALL
        r"or\s+[0-9]+=[0-9]+",            # OR 1=1
        r"'\s*or\s*'",                    # ' OR '
        r"admin'\s*--",                   # Admin Bypass
        r"(\%27)|(\')",                   # Single Quote
        r"waitfor\s+delay",               # Time-based blind SQLi
        r"select\s+.*\s+from",            # Generic SELECT FROM
        r"insert\s+into",                 # INSERT attacks
        r"update\s+.*\s+set",             # UPDATE attacks
        r"drop\s+table",                  # Destructive attacks
        r"information_schema",            # Enumeration attacks
        r"@@version"                      # Database version fingerprinting
    ]

    # --- 2. CROSS-SITE SCRIPTING (XSS) ---
    # Detects: Script tags, Event handlers, Javascript protocol
    xss_rules = [
        r"<script>",
        r"javascript:",
        r"vbscript:",
        r"onload\s*=",
        r"onerror\s*=",
        r"onclick\s*=",
        r"onmouseover\s*=",
        r"<iframe>",
        r"src\s*=\s*['\"]data:",          # Data URI Scheme
        r"document\.cookie",              # Cookie stealing
        r"alert\(",
        r"prompt\("
    ]

    # --- 3. LOCAL FILE INCLUSION (LFI) ---
    # Detects: Attempts to read system files
    lfi_rules = [
        r"\.\./",                         # Path Traversal (../)
        r"/etc/passwd",                   # Linux Password File
        r"/etc/shadow",                   # Linux Shadow File
        r"c:\\windows",                   # Windows System Dir
        r"cmd\.exe",                      # Windows Command Prompt
        r"/bin/sh",                       # Linux Shell
        r"/bin/bash"
    ]

    # --- 4. REMOTE CODE EXECUTION (RCE) ---
    # Detects: Command injection characters
    rce_rules = [
        r";\s*ls",                        # List files
        r";\s*cat",                       # Read files
        r";\s*wget",                      # Download malware
        r";\s*curl",                      # Download malware
        r"\|\|",                          # Double pipe execution
        r"\&\&",                          # Double ampersand execution
        r"\$\(.*\)",                      # Subshell execution
        r"`.*`"                           # Backtick execution
    ]

    # --- CHECK ALL RULES ---
    
    # Check SQLi
    for pattern in sqli_rules:
        if re.search(pattern, full_payload):
            return True, "SQL Injection (Advanced)", pattern

    # Check XSS
    for pattern in xss_rules:
        if re.search(pattern, full_payload):
            return True, "Cross-Site Scripting (XSS)", pattern

    # Check LFI
    for pattern in lfi_rules:
        if re.search(pattern, full_payload):
            return True, "Local File Inclusion (LFI)", pattern

    # Check RCE
    for pattern in rce_rules:
        if re.search(pattern, full_payload):
            return True, "Remote Code Execution (RCE)", pattern

    # --- 5. CUSTOM PAYLOADS (Nitro 2.0 & Business Logic Whitelist) ---
    # ONLY check user-submitted content (query + body), NOT the URL path
    # extended whitelist for critical API paths to ensure products always load
    whitelist_paths = ('/socket.io/', '/assets/', '/rest/products/', '/api/')
    should_skip_custom = any(path.startswith(wp) for wp in whitelist_paths)

    # NITRO 2.0: 
    # Hard limit to top 100 payloads for sub-1ms search on business requests.
    # Core protection (SQLi/XSS) still runs via full Regex rules above.
    if not should_skip_custom and content_only_payload:
        suspicious_chars = ("'", '"', "<", ">", ";", "--", "../", "0x", "\\", "eval(", "base64", "union")
        if any(char in content_only_payload for char in suspicious_chars):
            check_limit = 100 
            count = 0
            for payload in CUSTOM_PAYLOADS:
                if payload in content_only_payload:
                    return True, "Custom Payload Match", payload
                count += 1
                if count > check_limit:
                    break

    return False, "Clean", None

# --- Custom Payload Loader ---
import os

CUSTOM_PAYLOADS = set()

def load_custom_payloads():
    global CUSTOM_PAYLOADS
    CUSTOM_PAYLOADS.clear()
    
    payloads_dir = os.path.join(os.path.dirname(__file__), 'payloads')
    
    if not os.path.exists(payloads_dir):
        try:
            os.makedirs(payloads_dir)
        except:
            pass
        return
        
    for root, dirs, files in os.walk(payloads_dir):
        for file in files:
            if file.endswith('.txt'):
                filepath = os.path.join(root, file)
                try:
                    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
                        for line in f:
                            line = line.strip()
                            if line and not line.startswith('#'):
                                # Decode the payload from the file as well so it matches the decoded request
                                try:
                                    decoded_line = urllib.parse.unquote(urllib.parse.unquote(line)).lower()
                                except:
                                    decoded_line = line.lower()
                                
                                # Safety: Skip short payloads that cause noise (like "polling", "admin")
                                # Set to 10 for maximum stability with large fuzzy lists
                                if len(decoded_line) < 10:
                                    continue
                                    
                                CUSTOM_PAYLOADS.add(decoded_line)
                except Exception as e:
                    print(f"Error loading payload file {filepath}: {e}")
                    
    print(f"Loaded {len(CUSTOM_PAYLOADS)} custom payloads.")

# Initial load
load_custom_payloads()