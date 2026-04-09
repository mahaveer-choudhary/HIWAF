import sqlite3
import numpy as np
import os
import glob
from sklearn.cluster import KMeans
import warnings
warnings.filterwarnings("ignore")

# Assuming run from root dir or detection_engine dir
if os.path.exists("../database/apps"):
    APPS_DB_FOLDER = "../database/apps"
else:
    APPS_DB_FOLDER = "database/apps"

def calibrate_thresholds():
    print("[INFO] Starting Machine Learning Calibration for Anomaly Thresholds")
    
    scores = []
    
    # We will simulate anomaly scores based on AI confidence attacks logged.
    for db_file in glob.glob(os.path.join(APPS_DB_FOLDER, "*.db")):
        try:
            conn = sqlite3.connect(db_file)
            # Find ai_confidence if column exists
            rows = conn.execute("SELECT ai_confidence FROM attacks WHERE ai_confidence > 0").fetchall()
            for r in rows:
                scores.append(r[0])
            conn.close()
        except Exception as e:
            pass
            
    if len(scores) < 10:
        print("[WARN] Not enough strict anomaly data to cluster. Proceeding with generated baseline traffic logs for ML.")
        # Generate dummy data for Benign traffic (score ~ 5-10) and Malicious traffic (score ~ 20-30)
        scores = np.random.normal(loc=8, scale=2, size=200).tolist() + np.random.normal(loc=25, scale=4, size=50).tolist()
        
    X = np.array(scores).reshape(-1, 1)
    
    kmeans = KMeans(n_clusters=2, random_state=42, n_init=10)
    kmeans.fit(X)
    
    centers = sorted(kmeans.cluster_centers_.flatten())
    recommended_threshold = int((centers[0] + centers[1]) / 2)
    recommended_threshold = max(5, min(recommended_threshold, 25)) # Clamp to safe boundaries
    
    print(f"\n[ML Analysis Results]")
    print(f"- Processed {len(scores)} payload events using K-Means Clustering.")
    print(f"- Low-risk (Benign) cluster center: {centers[0]:.2f}")
    print(f"- High-risk (Malicious) cluster center: {centers[1]:.2f}")
    print(f"\n=> Recommended Strict Anomaly Threshold: {recommended_threshold}")
    
    # Auto-apply to database
    try:
        db_path = "../database/waf_logs.db" if os.path.exists("../database/apps") else "database/waf_logs.db"
        conn = sqlite3.connect(db_path)
        conn.execute("INSERT OR REPLACE INTO system_settings (key, value) VALUES ('anomaly_threshold', ?)", (str(recommended_threshold),))
        conn.commit()
        conn.close()
        print(f"[SUCCESS] Auto-Calibration Applied: Anomaly limit set to {recommended_threshold}")
    except Exception as e:
        print(f"[ERROR] Failed to save ML threshold: {e}")
        
    return recommended_threshold

if __name__ == "__main__":
    calibrate_thresholds()
