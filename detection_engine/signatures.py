import re
import urllib.parse
import ahocorasick
import sqlparse

def check_signatures(url, body="", threshold=15):
    """
    Advanced Signature Detection
    Inspired by WAFinity & OWASP Core Rule Set
    """
    
    # 1. Split URL to handle Path and Query separately
    # This prevents common words in filenames/directories from triggering false positives
    parsed_url = urllib.parse.urlparse(url)
    path = parsed_url.path.lower()
    query = urllib.parse.unquote(urllib.parse.unquote(parsed_url.query)).lower()
    
    # 2. Decode body (Deep JSON Parsing)
    decoded_body = ""
    try:
        stripped_body = body.strip()
        if stripped_body.startswith('{') or stripped_body.startswith('['):
            import json
            parsed_json = json.loads(stripped_body)
            def extract_values(obj):
                vals = []
                if isinstance(obj, dict):
                    for v in obj.values(): vals.extend(extract_values(v))
                elif isinstance(obj, list):
                    for item in obj: vals.extend(extract_values(item))
                elif isinstance(obj, str):
                    vals.append(obj)
                return vals
            extracted = " ".join(extract_values(parsed_json))
            decoded_body = urllib.parse.unquote(urllib.parse.unquote(extracted)).lower()
    except:
        pass

    if not decoded_body:
        try:
            decoded_body = urllib.parse.unquote(urllib.parse.unquote(body)).lower()
        except:
            decoded_body = body.lower()
        
    full_payload = path + ("?" + query if query else "") + decoded_body
    content_only_payload = query + decoded_body # No path, just user-supplied data

    total_score = 0
    matches = []

    # --- 1. SQL INJECTION (SQLi) - SCORED ---
    sqli_rules_scored = [
        (r"union\s+select", 20),
        (r"union\s+all\s+select", 20),
        (r"or\s+[0-9]+=[0-9]+", 15),
        (r"'\s*or\s*'", 15),
        (r"admin'\s*--", 20),
        (r"(\%27)|(\')", 3),           # avoids single-quote false positives
        (r"waitfor\s+delay", 20),
        (r"select\s+.*\s+from", 10),
        (r"insert\s+into", 15),
        (r"update\s+.*\s+set", 15),
        (r"drop\s+table", 20),
        (r"information_schema", 15),
        (r"@@version", 15)
    ]

    # --- 2. CROSS-SITE SCRIPTING (XSS) - SCORED ---
    xss_rules_scored = [
        (r"<script>", 20),
        (r"javascript:", 15),
        (r"vbscript:", 15),
        (r"onload\s*=", 15),
        (r"onerror\s*=", 15),
        (r"onclick\s*=", 15),
        (r"onmouseover\s*=", 15),
        (r"<iframe>", 20),
        (r"src\s*=\s*['\"]data:", 20),
        (r"document\.cookie", 15),
        (r"alert\(", 15),
        (r"prompt\(", 15)
    ]

    # --- 3. LOCAL FILE INCLUSION (LFI) - SCORED ---
    lfi_rules_scored = [
        (r"\.\./", 8),                   # Score moderately to allow single paths if needed
        (r"/etc/passwd", 20),
        (r"/etc/shadow", 20),
        (r"c:\\windows", 20),
        (r"cmd\.exe", 20),
        (r"/bin/sh", 20),
        (r"/bin/bash", 20)
    ]

    # --- 4. REMOTE CODE EXECUTION (RCE) - SCORED ---
    rce_rules_scored = [
        (r";\s*ls", 20),
        (r";\s*cat", 20),
        (r";\s*wget", 20),
        (r";\s*curl", 20),
        (r"\|\|", 10),
        (r"\&\&", 10),
        (r"\$\(.*\)", 15),
        (r"`.*`", 15)
    ]

    # --- SCORE CALCULATIONS ---
    
    # Check SQLi
    for pattern, weight in sqli_rules_scored:
        if re.search(pattern, full_payload):
            total_score += weight
            matches.append(f"SQLi Regex (+{weight})")

    # Check XSS
    for pattern, weight in xss_rules_scored:
        if re.search(pattern, full_payload):
            total_score += weight
            matches.append(f"XSS Regex (+{weight})")

    # Check LFI
    for pattern, weight in lfi_rules_scored:
        if re.search(pattern, full_payload):
            total_score += weight
            matches.append(f"LFI Regex (+{weight})")

    # Check RCE
    for pattern, weight in rce_rules_scored:
        if re.search(pattern, full_payload):
            total_score += weight
            matches.append(f"RCE Regex (+{weight})")

    # --- SEMANTIC ANALYSIS (sqlparse) ---
    try:
        # Use content-only payload if available, else full payload
        parse_string = content_only_payload if content_only_payload else full_payload
        parsed = sqlparse.parse(parse_string)
        if parsed:
            statement = parsed[0]
            semantic_score = 0
            found_features = []
            
            # Strict list of SQL Keywords to avoid matching normal English words
            CORE_SQL_KEYWORDS = {"SELECT", "UNION", "DROP", "UPDATE", "INSERT", "EXEC", "WHERE", "FROM", "OR", "AND", "HAVING", "GROUP", "ORDER"}
            
            for token in statement.flatten():
                if token.is_whitespace:
                    continue
                t_type = str(token.ttype)
                val_upper = token.value.upper()
                
                if "Keyword" in t_type and val_upper in CORE_SQL_KEYWORDS:
                    semantic_score += 5
                    found_features.append(f"Keyword:{val_upper}")
                elif "Comparison" in t_type or token.value in ["=", ">", "<", "!="]:
                    semantic_score += 3
                    found_features.append(f"Operator:{token.value}")
                elif "Comment" in t_type:
                    semantic_score += 10
                    found_features.append("Comment")
                    
            if semantic_score > 0:
                total_score += semantic_score
                matches.append(f"Semantic Points (+{semantic_score})")
    except Exception:
        pass # Fault tolerance

    # --- THRESHOLD CHECK ---
    if total_score >= threshold:
        trigger_msg = f"Score: {total_score}, Triggers: {', '.join(matches[:3])}"
        # For simplicity, returning the first trigger type in standard format if possible
        if any("SQLi" in m for m in matches):
            return True, "SQL Injection (Anomaly)", trigger_msg
        elif any("XSS" in m for m in matches):
            return True, "Cross-Site Scripting (Anomaly)", trigger_msg
        return True, "Anomaly Score Block", trigger_msg

    # --- 5. CUSTOM PAYLOADS (Nitro 2.0 & Business Logic Whitelist) ---
    # ONLY check user-submitted content (query + body), NOT the URL path
    # extended whitelist for critical API paths to ensure products always load
    whitelist_paths = ('/socket.io/', '/assets/', '/rest/products/', '/api/')
    should_skip_custom = any(path.startswith(wp) for wp in whitelist_paths)

    # NITRO 2.0: 
    # High-performance payload matching using Aho-Corasick Automaton
    # Core protection (SQLi/XSS) still runs via full Regex rules above.
    if not should_skip_custom and content_only_payload:
        if PAYLOAD_TREE:
            for _, original_value in PAYLOAD_TREE.iter(content_only_payload):
                return True, "Custom Payload Match", original_value

    return False, "Clean", None

# --- Custom Payload Loader ---
import os

PAYLOAD_TREE = None

def load_custom_payloads():
    global PAYLOAD_TREE
    
    payloads_dir = os.path.join(os.path.dirname(__file__), 'payloads')
    
    if not os.path.exists(payloads_dir):
        try:
            os.makedirs(payloads_dir)
        except:
            pass
        return
        
    tree = ahocorasick.Automaton()
    payload_count = 0
    
    for root, dirs, files in os.walk(payloads_dir):
        for file in files:
            if file.endswith('.txt'):
                filepath = os.path.join(root, file)
                try:
                    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
                        for line in f:
                            line = line.strip()
                            if line and not line.startswith('#'):
                                try:
                                    decoded_line = urllib.parse.unquote(urllib.parse.unquote(line)).lower()
                                except:
                                    decoded_line = line.lower()
                                if len(decoded_line) < 10: continue
                                try:
                                    tree.add_word(decoded_line, decoded_line)
                                    payload_count += 1
                                except ValueError:
                                    pass
                except Exception as e:
                    print(f"Error loading payload file {filepath}: {e}")
                    
    try:
        tree.make_automaton()
        PAYLOAD_TREE = tree
        print(f"Loaded {payload_count} custom payloads into PyAhoCorasick.")
    except Exception as e:
        print(f"Error finalizing Automaton: {e}")
        PAYLOAD_TREE = None

# Initial load
load_custom_payloads()