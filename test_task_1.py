import sys
import os

# Add R7/python to path
sys.path.insert(0, r"C:\Users\eshwa\Repos\R7\python")

from fastapi.testclient import TestClient
from main import app  # Assuming there's a main app

client = TestClient(app)

def test_api():
    # Clean up first
    if os.path.exists("temp_uploads/report_history.json"):
        os.remove("temp_uploads/report_history.json")
    
    # 1. Fetch empty history
    resp = client.get("/api/reports/history")
    print("History initially:", resp.json())
    assert resp.json() == []

    # 2. Generate a report (mocking upload)
    with open("dummy.csv", "w") as f:
        f.write("a,b,c\n1,2,3")
        
    with open("dummy.csv", "rb") as f:
        resp = client.post("/api/reports/generate", files={"files": ("dummy.csv", f, "text/csv")})
        
    print("Generate response:", resp.json())
    task_id = resp.json()["taskId"]
    
    # 3. Poll for status
    import time
    while True:
        status_resp = client.get(f"/api/reports/status/{task_id}")
        status = status_resp.json()["status"]
        if status in ["completed", "failed"]:
            print(f"Final status: {status}")
            break
        time.sleep(0.5)

    # 4. Check history again
    resp = client.get("/api/reports/history")
    history = resp.json()
    print("History after:", history)
    assert len(history) == 1
    assert history[0]["task_id"] == task_id
    assert history[0]["original_filename"] == "dummy.csv"
    assert "timestamp" in history[0]

if __name__ == "__main__":
    try:
        test_api()
        print("TEST PASSED")
    except Exception as e:
        import traceback
        traceback.print_exc()
        print("TEST FAILED")
