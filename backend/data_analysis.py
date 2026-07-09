import os
import re
import pandas as pd
from datetime import datetime

# ייבוא הפונקציות הנדרשות מתוך קבצי הפרויקט שלך
from payslip_parser import process_payslips
from split import split_to_income_and_expense
from analyze_credit_report import find_pdf_in_folder, analyze_bank_of_israel_report

def verify_netos_in_bank(df_income, all_netos):
    """בדיקה האם כל ערכי הנטו מתלושי השכר קיימים בעמודת זכות בעו"ש"""
    
    # --- התיקון: בדיקה אם הנתונים קיימים לפני שמנסים לעבוד איתם ---
    if df_income is None or df_income.empty:
        print("⚠️ אזהרה: לא ניתן לאמת נתוני עו\"ש (הקובץ ריק או לא נטען). מדלג על שלב זה.")
        return False
        
    credit_col = None
    # איתור עמודת הזכות (תומך גם בטקסט ויזואלי הפוך)
    for col in df_income.columns:
        if 'זכות' in str(col) or 'תוכז' in str(col):
            credit_col = col
            break
            
    if not credit_col:
        return False
    
    # ... שאר הקוד שלך נשאר בדיוק כפי שהיה ...
    # חילוץ כל הסכומים המספריים מעמודת הזכות בעו"ש
    bank_amounts = []
    for val in df_income[credit_col]:
        try:
            bank_amounts.append(float(str(val).replace(',', '').strip()))
        except ValueError:
            continue

    # וידוא שכל משכורת מהתלושים נמצאה לפחות פעם אחת בבנק
    for neto in all_netos:
        try:
            neto_float = float(str(neto).replace(',', '').strip())
            if not any(abs(amt - neto_float) < 1.0 for amt in bank_amounts):
                return False
        except ValueError:
            return False
    return True


def run_data_analysis():
    """פונקציית הניתוח המרכזית המאחדת את כל הנתונים ומחזירה מדדי מפתח"""
    
    # הגדרת נתיבי התיקיות בצורה דינמית ומדויקת לפי מיקום הקובץ
    current_dir = os.path.dirname(os.path.abspath(__file__))
    payslip_folder = os.path.join(current_dir, 'payslip_files')
    doch_folder = os.path.join(current_dir, 'doch')
    
    # 1. הרצת מנתח תלושי השכר - התיקון: העברנו את התיקייה כארגומנט!
    all_netos, start_date = process_payslips(payslip_folder)
    print(f"DEBUG: כל הנטו שנמצאו: {all_netos}") 
    
    if not all_netos:
        print("⚠️ אזהרה: לא נמצאו משכורות בתלושים!")
        
    # 2. הרצת מנתח דפי הבנק ליצירת combined_data.csv
    import extract_bank_tables 
    
    # 3. טעינת נתוני הבנק וביצוע הפיצול להכנסות והוצאות
    input_file = 'combined_data.csv'
    if os.path.exists(input_file):
        df_raw = pd.read_csv(input_file)
        if not df_raw.empty:
            df_raw.columns = df_raw.iloc[0]
            final_df = df_raw[1:].reset_index(drop=True)
            income_matrix, expense_matrix = split_to_income_and_expense(final_df)
            if income_matrix is not None:
                income_matrix.to_csv('incomes.csv', index=False, encoding='utf-8-sig')
                expense_matrix.to_csv('expenses.csv', index=False, encoding='utf-8-sig')
                
    # 4. אימות הפקדות השכר (מנגנון מוגן)
    is_salary_verified = False
    if os.path.exists('incomes.csv'):
        try:
            df_income = pd.read_csv('incomes.csv')
            is_salary_verified = verify_netos_in_bank(df_income, all_netos)
            if not is_salary_verified:
                print("ℹ️ מידע: לא נמצאה התאמה בין תלושי השכר לבין ההכנסות בעו\"ש.")
        except Exception as e:
            print(f"⚠️ לא ניתן לקרוא את incomes.csv: {e}. ממשיך בהרצה רגילה.")
    else:
        print("ℹ️ מידע: קובץ incomes.csv לא נמצא, מדלג על אימות שכר.")
        
    # 5. חישוב ממוצע הכנסות נטו
    neto_floats = [float(str(n).replace(',', '')) for n in all_netos if n]
    avrage_incom = sum(neto_floats) / len(neto_floats) if neto_floats else 0.0
    print(f"DEBUG: ממוצע מחושב: {avrage_incom}") 
    
    # 6. איתור וניתוח דוח ריכוז נתונים של בנק ישראל
    credit_pdf_path = find_pdf_in_folder(doch_folder)
    print(f"DEBUG: 🔍 מנסה למצוא קובץ PDF בתיקייה: {doch_folder}")
    
    if os.path.exists(doch_folder):
        print(f"DEBUG: 📂 התיקייה קיימת. הקבצים בתוכה הם: {os.listdir(doch_folder)}")
    else:
        print(f"DEBUG: ❌ שגיאה! התיקייה '{doch_folder}' לא קיימת בנתיב הזה.")
    
    has_red_flags, red_flag_details, total_monthly_repayment, unique_end_dates = analyze_bank_of_israel_report(credit_pdf_path)
    
    # 7. חישוב הכנסה פנויה וקביעת סטטוס חריגים
    free_incom = avrage_incom - total_monthly_repayment
    exception = 0 if has_red_flags else 1
    
    # 8. חישוב ותק בשנים על בסיס שנת תחילת העבודה
    current_year = datetime.now().year
    start_year = current_year
    if start_date:
        year_match = re.search(r'\d{2,4}$', start_date)
        if year_match:
            start_year = int(year_match.group())
            if start_year < 100:  # טיפול במצב של שנת 2 ספרות
                start_year += 2000
                
    seniority = current_year - start_year
    
    # החזרת המשתנים המבוקשים בצורה מסודרת
    return avrage_incom, exception, total_monthly_repayment, free_incom, seniority

if __name__ == "__main__":
    # הרצה ובדיקת הפלט החוזר מהמערכת
    avrage_incom, exception, total_monthly_repayment, free_incom, seniority = run_data_analysis()
    
    print("\n" + "="*35)
    print("      תוצאות מנוע הניתוח הפיננסי      ")
    print("="*35)
    print(f"💰 ממוצע הכנסות (avrage_incom): {avrage_incom:,.2f} ₪")
    print(f"🚨 סטטוס חריגים (exception): {exception}")
    print(f"📉 סך החזר חודשי (total_monthly_repayment): {total_monthly_repayment:,.2f} ₪")
    print(f"💸 הכנסה פנויה (free_incom): {free_incom:,.2f} ₪")
    print(f"📅 ותק המועסק בשנים (seniority): {seniority}")
    print("="*35)