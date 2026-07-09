import sqlite3
import os

current_dir = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(current_dir, 'opti_mortgage.db')
conn = sqlite3.connect(db_path)

try:
    # הוספת העמודה של כספים עתידיים נזילים
    conn.execute("ALTER TABLE mortgage_applications ADD COLUMN future_income REAL DEFAULT 0;")
    conn.commit()
    print("✅ העמודה future_income נוספה בהצלחה למסד הנתונים!")
except sqlite3.OperationalError as e:
    # השגיאה הזו תקפוץ רק אם תנסי להריץ את הקוד פעמיים והעמודה כבר קיימת
    print(f"⚠️ שים לב: {e}")
finally:
    conn.close()