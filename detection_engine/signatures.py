import re
import urllib.parse

def check_signatures(url, body=""):
    """
    Advanced Signature Detection
    Inspired by WAFinity & OWASP Core Rule Set
    """
    
    # 1. Decode EVERYTHING (Double decode to catch bypass attempts)
    # Hackers often encode twice: %253Cscript%253E -> %3Cscript%3E -> <script>
    try:
        decoded_url = urllib.parse.unquote(urllib.parse.unquote(url)).lower()
        decoded_body = urllib.parse.unquote(urllib.parse.unquote(body)).lower()
    except:
        decoded_url = url.lower()
        decoded_body = body.lower()
        
    full_payload = decoded_url + decoded_body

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

    return False, "Clean", None