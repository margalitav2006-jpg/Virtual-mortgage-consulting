import os
os.environ['OPENBLAS_NUM_THREADS'] = '1'
os.environ['MKL_NUM_THREADS'] = '1'
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import sys
import pickle
import json  # ✅ הוספנו כמו שביקשת!
from werkzeug.utils import secure_filename
from model_definitions import XGBoostRegressor, XGBTree, XGBNode

# --- 1. פתרון בעיית הנתיבים לקבצים שנשארו בחוץ ---
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
if parent_dir not in sys.path:
    sys.path.append(parent_dir)

# --- 2. ייבוא הפונקציות ---
# פונקציות מהתיקייה החיצונית (תלויות ב-sys.path):
from mortgage_calculator import get_expected_payment
from tamehil_builder import generate_final_tamehil

# פונקציות מהתיקייה הנוכחית (פייתון ימצא אותן אוטומטית!):
from data_analysis import run_data_analysis 

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# הגדרת התיקיות לקבצים וניקוי שלהן (בתיקייה הנוכחית)
BANK_FOLDER = os.path.join(current_dir, 'my_bank_files')
PAYSLIP_FOLDER = os.path.join(current_dir, 'payslip_files')
DOCH_FOLDER = os.path.join(current_dir, 'doch')

for folder in [BANK_FOLDER, PAYSLIP_FOLDER, DOCH_FOLDER]:
    os.makedirs(folder, exist_ok=True)

def clear_folder(folder_path):
    if os.path.exists(folder_path):
        for filename in os.listdir(folder_path):
            file_path = os.path.join(folder_path, filename)
            try:
                if os.path.isfile(file_path) or os.path.islink(file_path):
                    os.unlink(file_path)
            except Exception as e:
                print(f"⚠️ לא הצלחתי למחוק את הקובץ {file_path}: {e}")

# --- 3. טעינת מודלי ה-XGBoost (מהתיקייה החיצונית) ---
prime_model = None
cpi_model = None

try:
    with open(os.path.join(parent_dir, 'my_custom_model.pkl'), 'rb') as f:
        prime_model = pickle.load(f)
    with open(os.path.join(parent_dir, 'xgboost_cpi_model.pkl'), 'rb') as f:
        cpi_model = pickle.load(f)
    print("✅ שני מודלי ה-XGBoost נטענו בהצלחה!")
except Exception as e:
    print(f"⚠️ אזהרה: לא הצלחתי לטעון את מודלי ה-ML. שגיאה: {e}")

# --- 4. חיבור לבסיס הנתונים (בתיקייה הנוכחית) ---
DB_PATH = os.path.join(current_dir, 'opti_mortgage.db')
print(f"--- בסיס הנתונים נמצא בנתיב: {DB_PATH} ---")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

# מכאן ממשיך הראוט שלך...
# @app.route('/api/analyze', methods=['POST'])
# ...

# ===== כאן אמור להתחיל הראוט של הניתוח: @app.route('/api/analyze', methods=['POST']) =====
# ==========================================
# נתיב 1: בדיקת תקינות הנתונים ויחס החזר
# ==========================================
@app.route('/api/validate-repayment', methods=['POST'])
def validate_repayment():
    print("--- בדיקת תקינות הנתונים ---")
    data = request.json
    
    if data is None:
        return jsonify({"error": "No JSON data"}), 400

    try:
        price = float(data.get('propertyPrice', 0))
        equity = float(data.get('selfEquity', 0))
        years = float(data.get('requestedYears', 0))
        income = float(data.get('monthlyIncome', 0))
        expenses = float(data.get('totalFixedExpenses', 0))

        monthly_payment = get_expected_payment(price, equity, years)
        available_income = income - expenses
        
        if available_income <= 0:
            return jsonify({"valid": False, "error": "ההוצאות גבוהות מההכנסות. לא ניתן לאשר."}), 200
            
        ratio = monthly_payment / available_income
        if ratio > 0.40:
            return jsonify({"valid": False, "error": f"יחס החזר חורג מ-40% ({round(ratio*100, 1)}%)."}), 200
            
        return jsonify({"valid": True}), 200
    except Exception as e:
        return jsonify({"valid": False, "error": str(e)}), 500
    # ==========================================
# נתיב: קליטת קבצים, ניקוי תיקיות והרצת הניתוח
# ==========================================
# ==========================================
# נתיב: קליטת קבצים, ניקוי תיקיות והרצת הניתוח
# ==========================================

# ==========================================
# נתיב 2: שאיבת כל הלקוחות (כולל כל הנתונים לריאקט!)
# ==========================================
@app.route('/api/clients', methods=['GET'])
def get_clients():
    conn = get_db_connection()
    try:
        cursor = conn.cursor()
        
        # חיבור מדויק לפי מזהי ID (Foreign Keys) ולא לפי מחרוזות אימייל
        cursor.execute('''
            SELECT 
                u.id AS user_table_id,
                u.full_name AS user_table_name,
                u.email AS user_table_email,
                u.password AS user_table_password,       
                a.id AS app_id,
                a.id_card, a.first_name, a.last_name, a.phone, a.email AS app_email,
                a.marital_status, a.age, a.children_under_20, a.monthly_income_net,
                a.employment_sector, a.seniority_years, a.property_status,
                a.property_price, a.self_equity, a.requested_years,
                a.total_fixed_expenses, a.has_bank_anomalies, a.future_income,
                a.application_status, a.created_at,
                m.mix_details
            FROM users u
            LEFT JOIN mortgage_applications a ON u.id = a.user_id
            LEFT JOIN mortgage_mixes m ON a.id = m.application_id
            WHERE u.role = 'client'
            ORDER BY a.created_at DESC, u.id DESC
        ''')
        rows = cursor.fetchall()
        
        clients_list = []
        for row in rows:
            client_data = dict(row)
            
            app_first = client_data.get("first_name") or ""
            app_last = client_data.get("last_name") or ""
            combined_name = f"{app_first} {app_last}".strip()
            
            final_name = combined_name if combined_name else (client_data.get("user_table_name") or "לקוח חדש")
            
            # הפרדה מוחלטת ומובנית עבור ה-State בריאקט
            client = {
                "id": client_data.get("user_table_id"),       # מזהה הלקוח הקבוע (User ID)
                "userId": client_data.get("user_table_id"),   # תואם לשדה userId שריאקט מחפש
                "applicationId": client_data.get("app_id"),   # מזהה התיק הייחודי (יהיה None אם התיק טרם נוצר)
                "idCard": client_data.get("id_card", ""),
                "firstName": client_data.get("first_name", "") or final_name,
                "lastName": client_data.get("last_name", ""),
                "name": final_name,
                "phone": client_data.get("phone", ""),
                "email": client_data.get("app_email") or client_data.get("user_table_email", ""),
                "password": client_data.get("user_table_password", ""), 
                "maritalStatus": client_data.get("marital_status", ""),
                "age": client_data.get("age", ""),
                "childrenUnder20": client_data.get("children_under_20", 0) or 0,
                "monthlyIncome": client_data.get("monthly_income_net", 0) or 0,
                "employmentSector": client_data.get("employment_sector", ""),
                "seniorityYears": client_data.get("seniority_years", 0) or 0,
                "propertyStatus": client_data.get("property_status", ""),
                "propertyPrice": client_data.get("property_price", 0) or 0,
                "selfEquity": client_data.get("self_equity", 0) or 0,
                "requestedYears": client_data.get("requested_years", 0) or 0,
                "totalFixedExpenses": client_data.get("total_fixed_expenses", 0) or 0,
                "hasBankAnomalies": client_data.get("has_bank_anomalies", 0) or 0,
                "futureIncome": client_data.get("future_income", 0) or 0,
                "status": client_data.get("application_status", "חדש") or "חדש",
                "createdAt": client_data.get("created_at", "") or ""
            }
            
            if client_data.get('mix_details'):
                client['tamehil'] = json.loads(client_data['mix_details'])
            
            clients_list.append(client)
            
        return jsonify(clients_list), 200
    except Exception as e:
        print(f"שגיאה בשליפת לקוחות: {e}")
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()
# נתיב 3: שמירת נתונים ותמהיל (כולל השדות החדשים ומניעת נעילת DB)
# ==========================================
# --- 1. הנתיב של הלקוח: רק שומר נתונים בסיסיים ---
# ==========================================
# נתיב 3: שמירת נתונים (על ידי הלקוח או היועץ)
# --- 1. הנתיב של הלקוח: רק שומר נתונים בסיסיים ---
@app.route('/api/submit_application', methods=['POST'])
def submit_application():
    data = request.json
    if not data:
        return jsonify({"error": "לא התקבלו נתונים"}), 400
        
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        user_id = data.get('userId') or data.get('id')
        if not user_id:
            return jsonify({"error": "מזהה משתמש חסר (userId)"}), 400

        # 🌟 בדיקה האם כבר קיימת בקשת משכנתא למשתמש זה
        cursor.execute('SELECT id FROM mortgage_applications WHERE user_id = ?', (user_id,))
        existing_app = cursor.fetchone()

        if existing_app:
            # 🔄 עדכון תיק קיים
            application_id = existing_app['id']
            cursor.execute('''
                UPDATE mortgage_applications
                SET id_card=?, first_name=?, last_name=?, phone=?, email=?, marital_status=?, age=?, 
                    children_under_20=?, monthly_income_net=?, employment_sector=?, seniority_years=?, 
                    property_status=?, property_price=?, self_equity=?, requested_years=?, 
                    total_fixed_expenses=?, has_bank_anomalies=?, future_income=?
                WHERE id = ?
            ''', (
                data.get('idCard'), data.get('firstName', ''), data.get('lastName', ''), data.get('phone', ''), data.get('email', ''),
                data.get('maritalStatus'), data.get('age'), data.get('childrenUnder20', 0), data.get('monthlyIncome', 0),
                data.get('employmentSector', ''), data.get('seniorityYears', 0), data.get('propertyStatus', ''), data.get('propertyPrice', 0),
                data.get('selfEquity', 0), data.get('requestedYears', 0), data.get('totalFixedExpenses', 0), data.get('hasBankAnomalies', 0),
                data.get('futureIncome', 0), application_id
            ))
            print(f"--- תיק קיים עודכן בהצלחה! מזהה תיק: {application_id} ---")
        else:
            # 🆕 יצירת תיק חדש לחלוטין
            cursor.execute('''
                INSERT INTO mortgage_applications (
                    user_id, id_card, first_name, last_name, phone, email, marital_status, age, 
                    children_under_20, monthly_income_net, employment_sector, seniority_years, 
                    property_status, property_price, self_equity, requested_years, 
                    total_fixed_expenses, has_bank_anomalies, future_income
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user_id, data.get('idCard'), data.get('firstName', ''), data.get('lastName', ''), data.get('phone', ''), data.get('email', ''),
                data.get('maritalStatus'), data.get('age'), data.get('childrenUnder20', 0), data.get('monthlyIncome', 0),
                data.get('employmentSector', ''), data.get('seniorityYears', 0), data.get('propertyStatus', ''), data.get('propertyPrice', 0),
                data.get('selfEquity', 0), data.get('requestedYears', 0), data.get('totalFixedExpenses', 0), data.get('hasBankAnomalies', 0),
                data.get('futureIncome', 0)
            ))
            application_id = cursor.lastrowid
            print(f"--- נוצר תיק משכנתא חדש! מזהה תיק: {application_id} ---")

        conn.commit()
        
        # שליפת התמהיל הקיים אם ישנו כדי להחזיר אותו לריאקט
        cursor.execute('SELECT mix_details FROM mortgage_mixes WHERE application_id = ?', (application_id,))
        mix_row = cursor.fetchone()
        tamehil_data = json.loads(mix_row['mix_details']) if mix_row and mix_row['mix_details'] else None

        return jsonify({
            "status": "success", 
            "application_id": application_id, 
            "tamehil": tamehil_data,
            "message": "הנתונים סונכרנו ונשמרו בהצלחה!"
        }), 200

    except Exception as e:
        print(f"🔴 שגיאה בשמירת הנתונים: {e}")
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()
# --- 2. הנתיב של היועץ: מחשב את התמהיל בלחיצת כפתור ---
@app.route('/api/calculate_mix', methods=['POST'])
def calculate_mix():
    data = request.json
    
    # 🌟 תמיכה גם ב-snake_case וגם ב-camelCase מהריאקט
    application_id = data.get('application_id') or data.get('applicationId')

    if not application_id:
        return jsonify({"error": "חסר מזהה בקשה (application_id)"}), 400

    try:
        mix_result = generate_final_tamehil(data, prime_model, cpi_model)
        
        monthly_repayment = get_expected_payment(
            float(data.get('propertyPrice', 0)), 
            float(data.get('selfEquity', 0)), 
            float(data.get('requestedYears', 0))
        )

        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO mortgage_mixes (
                application_id, monthly_repayment, total_interest_cost, mix_details
            ) VALUES (?, ?, ?, ?)
        ''', (
            application_id,
            monthly_repayment,
            0,
            json.dumps(mix_result, ensure_ascii=False)
        ))
        
        # עדכון סטטוס הבקשה ל'בטיפול פעיל' ברגע שנוצר לה תמהיל
        cursor.execute('''
            UPDATE mortgage_applications 
            SET application_status = 'בטיפול פעיל' 
            WHERE id = ?
        ''', (application_id,))
        
        conn.commit()
        conn.close()
        
        return jsonify({
            "status": "success", 
            "tamehil": mix_result
        }), 200

    except Exception as e:
        print(f"שגיאה בחישוב תמהיל: {e}")
        return jsonify({"error": str(e)}), 400

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    
    print(f"DEBUG: מנסה להתחבר עם אימייל: {email}")

    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id, full_name, role FROM users WHERE email = ? AND password = ?", (email, password))
    user = cursor.fetchone()

    if user:
        user_data = {
            "id": user['id'], 
            "name": user['full_name'], 
            "role": user['role'],
            "email": email
        }

        # 🌟 תיקון שליפת התמהיל: חיבור מדויק לפי ה-ID של המשתמש (ולא לפי מחרוזת האימייל שלו)
        if user['role'] == 'client':
            cursor.execute('''
                SELECT m.mix_details 
                FROM mortgage_applications a
                JOIN mortgage_mixes m ON a.id = m.application_id
                WHERE a.user_id = ?
                ORDER BY m.id DESC LIMIT 1
            ''', (user['id'],))
            mix_row = cursor.fetchone()
            
            if mix_row and mix_row['mix_details']:
                try:
                    user_data['tamehil'] = json.loads(mix_row['mix_details'])
                    print("DEBUG: תמהיל נמצא ונשלח ללקוח בהצלחה לפי מזהה משתמש!")
                except Exception as e:
                    print(f"DEBUG: שגיאה בפענוח ה-JSON של התמהיל: {e}")

        conn.close()
        return jsonify({"status": "success", "user": user_data}), 200
    else:
        conn.close()
        return jsonify({"status": "error", "message": "אימייל או סיסמה שגויים"}), 401
@app.route('/api/add_consultant', methods=['POST'])
def add_consultant():
    data = request.json
    
    # שליפת הנתונים מהבקשה
    full_name = data.get('fullName')
    email = data.get('email')
    password = data.get('password') # עכשיו הסיסמה מגיעה מהטופס

    # בדיקה שכל הנתונים הגיעו (כולל הסיסמה)
    if not all([full_name, email, password]):
        return jsonify({"error": "חסרים נתונים חובה (שם, אימייל או סיסמה)"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # הכנסה: ה-password מגיע מהמשתמש, ה-role קבוע כ-'consultant'
        cursor.execute('''
            INSERT INTO users (full_name, email, password, role) 
            VALUES (?, ?, ?, ?)
        ''', (full_name, email, password, 'consultant'))
        
        conn.commit()
        conn.close()
        return jsonify({"message": "יועץ נוסף בהצלחה"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500
# בתוך server.py
@app.route('/api/get_consultants', methods=['GET'])
def get_consultants():
    conn = get_db_connection()
    cursor = conn.cursor()
    # אנחנו בוחרים ספציפית את full_name ו-email
    cursor.execute("SELECT id, full_name, email FROM users WHERE role = 'consultant'")
    users = cursor.fetchall()
    
    # זה הופך את השורות למילונים (ככה ריאקט מקבל consultant.full_name)
    consultants_list = [dict(row) for row in users]
    conn.close()
    return jsonify(consultants_list), 200
@app.route('/api/register_client', methods=['POST'])
def register_client():
    data = request.json
    print("--- יצירת חשבון לקוח חדש (ללא חישובים) ---")
    if not data:
        return jsonify({"error": "לא התקבלו נתונים"}), 400

    full_name = data.get('fullName')
    email = data.get('email')
    password = data.get('password')

    if not all([full_name, email, password]):
        return jsonify({"error": "חסרים נתוני חובה (שם מלא, אימייל או סיסמה)"}), 400

    conn = get_db_connection() # 👈 פותחים את החיבור כאן, מחוץ ל-try
    try:
        cursor = conn.cursor()
        
        # יוצרים רק משתמש בטבלת users עם תפקיד client
        cursor.execute('''
            INSERT INTO users (full_name, email, password, role) 
            VALUES (?, ?, ?, ?)
        ''', (full_name, email, password, 'client'))
        
        conn.commit()
        return jsonify({"status": "success", "message": "הלקוח נוצר בהצלחה במערכת!"}), 201

    except Exception as e:
        print(f"שגיאה ביצירת לקוח: {e}")
        if "UNIQUE constraint failed" in str(e):
            return jsonify({"error": "כתובת האימייל הזו כבר קיימת במערכת"}), 400
        return jsonify({"error": str(e)}), 500
        
    finally:
        # 🔥 הגיבור של הסיפור: ייסגר תמיד! גם אם הייתה שגיאה וגם אם הייתה הצלחה
        conn.close()
# ========================================================
# 🌟 הוספה: נתיבים עבור מערכת ההודעות (צ'אט)
# ========================================================

@app.route('/api/send_message', methods=['POST'])
def send_message():
    data = request.json
    sender_id = data.get('senderId') or data.get('sender_id')
    receiver_id = data.get('receiverId') or data.get('receiver_id')
    message_text = data.get('message')

    if not sender_id or not receiver_id or not message_text:
        return jsonify({"error": "נתונים חסרים בשליחת ההודעה"}), 400

    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO chat_messages (sender_id, receiver_id, message)
            VALUES (?, ?, ?)
        ''', (sender_id, receiver_id, message_text))
        conn.commit()
        return jsonify({"status": "success", "message": "ההודעה נשלחה בהצלחה"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()

@app.route('/api/get_chat_history', methods=['GET'])
def get_chat_history():
    user1 = request.args.get('user1')
    user2 = request.args.get('user2')
    
    if not user1 or not user2:
        return jsonify({"error": "מזהי משתמשים חסרים"}), 400

    try:
        conn = get_db_connection()
        
        # 🌟 זה התיקון הקריטי: מאפשר ל-SQLite להחזיר תוצאות עם שמות העמודות
        conn.row_factory = sqlite3.Row 
        
        cursor = conn.cursor()
        cursor.execute('''
            SELECT id, sender_id AS senderId, receiver_id AS receiverId, message, timestamp, is_read AS isRead
            FROM chat_messages
            WHERE (sender_id = ? AND receiver_id = ?) 
               OR (sender_id = ? AND receiver_id = ?)
            ORDER BY timestamp ASC
        ''', (user1, user2, user2, user1))
        
        rows = cursor.fetchall()
        
        # עכשיו dict(row) יעבוד בצורה מושלמת ויחזיר מילון עם מפתחות כמו 'senderId'
        messages = [dict(row) for row in rows]
        
        return jsonify(messages), 200
    except Exception as e:
        print(f"Error: {e}") # הדפסה לשרת כדי לראות מה קרה
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()
import re
import pdfplumber
from flask import Flask, request, jsonify

# ... (שאר הקוד הקיים שלך, הגדרת ה-app וה-CORS) ...

# ==========================================
# נתיב: קליטת קבצים, ניקוי תיקיות והרצת הניתוח שלך
# ==========================================
@app.route('/api/analyze', methods=['POST'])
def analyze_files():
    print("\n--- השרת התחיל בקליטת הקבצים ---")
    
    try:
        bank_file = request.files.get('bank_file')
        payslip_file = request.files.get('payslip_file')
        credit_report = request.files.get('credit_report')

        if not bank_file or not payslip_file or not credit_report:
            return jsonify({'error': 'חסרים קבצים. חובה להעלות עו"ש, תלושים ודוח ריכוז נתונים.'}), 400

        # ניקוי התיקיות לפני שמירה חדשה
        clear_folder(BANK_FOLDER)
        clear_folder(PAYSLIP_FOLDER)
        clear_folder(DOCH_FOLDER)

        # שמירת הקבצים הפיזיים בשרת
        bank_file.save(os.path.join(BANK_FOLDER, secure_filename(bank_file.filename)))
        payslip_file.save(os.path.join(PAYSLIP_FOLDER, secure_filename(payslip_file.filename)))
        credit_report.save(os.path.join(DOCH_FOLDER, secure_filename(credit_report.filename)))
        
        print("✅ הקבצים נשמרו בהצלחה בתיקיות הפנימיות. מפעיל ניתוח פיננסי...")

        # --- הרצת מנוע הניתוח המאוחד מתוך data_analysis.py ---
        avrage_incom, exception, total_monthly_repayment, free_incom, seniority = run_data_analysis()

        # בניית אובייקט תשובה מובנה ומסודר עבור ה-State בריאקט
        response_data = {
            "status": "success",
            "average_income": avrage_incom,
            "exception": exception,
            "total_monthly_repayment": total_monthly_repayment,
            "free_income": free_incom,
            "seniority": seniority
        }
        
        print(f"✅ הניתוח הסתיים בהצלחה! שולח את התוצאות חזרה לריאקט.")
        return jsonify(response_data), 200

    except Exception as e:
        print(f"🔴 שגיאה במהלך הניתוח: {e}")
        return jsonify({'error': f'אירעה שגיאה בשרת: {str(e)}'}), 500
if __name__ == '__main__':
    app.run(debug=True, port=5000)