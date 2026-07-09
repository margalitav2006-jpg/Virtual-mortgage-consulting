import sqlite3

def create_database():
    conn = sqlite3.connect('opti_mortgage.db')
    cursor = conn.cursor()

    # יצירת טבלת משתמשים
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT CHECK(role IN ('admin','consultant', 'client'))
        )
    ''')

    # יצירת טבלת בקשות משכנתא - מעודכנת עם שדות שם, טלפון ומייל
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS mortgage_applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            id_card TEXT NOT NULL,
            first_name TEXT,
            last_name TEXT,
            phone TEXT,
            email TEXT,
            marital_status TEXT,
            age INTEGER CHECK(age >= 18 AND age <= 80),
            children_under_20 INTEGER DEFAULT 0,
            monthly_income_net REAL,
            employment_sector TEXT,
            seniority_years REAL,
            property_status TEXT,
            property_price REAL,
            self_equity REAL,
            requested_years INTEGER,
            total_fixed_expenses REAL,
            has_bank_anomalies INTEGER DEFAULT 0,
            future_income REAL DEFAULT 0,
            application_status TEXT DEFAULT 'חדש',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')

    # יצירת טבלת תמהילים
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS mortgage_mixes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            application_id INTEGER,
            monthly_repayment REAL,
            total_interest_cost REAL,
            mix_details TEXT,
            FOREIGN KEY (application_id) REFERENCES mortgage_applications (id)
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS chat_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sender_id INTEGER NOT NULL,
            receiver_id INTEGER NOT NULL,
            message TEXT NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            is_read INTEGER DEFAULT 0,
            FOREIGN KEY (sender_id) REFERENCES users (id),
            FOREIGN KEY (receiver_id) REFERENCES users (id)
        )
    ''')

    conn.commit()
    conn.close()
    print("✅ מסד הנתונים עודכן ונוצר בהצלחה עם שדות שם, טלפון ומייל!")

if __name__ == "__main__":
    create_database()