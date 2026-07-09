import sqlite3

def create_admin():
    conn = sqlite3.connect('opti_mortgage.db')
    cursor = conn.cursor()
    
    # הוספת המנהל הראשון
    try:
        cursor.execute("INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)",
                       ('מנהל מערכת', 'admin@mortgage.com', 'admin123', 'admin'))
        conn.commit()
        print("✅ משתמש מנהל נוצר בהצלחה!")
    except sqlite3.IntegrityError:
        print("⚠️ המשתמש כבר קיים ב-DB.")
    
    conn.close()

if __name__ == '__main__':
    create_admin()