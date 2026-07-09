#קובץ האחראי לנתח את מסמכי הלקוח בזמן אמת ולהחזיר תשובות
import os
import re
import pandas as pd
from datetime import datetime
from payslip_parser import process_payslips
from split import split_to_income_and_expense
from analyze_credit_report import find_pdf_in_folder, analyze_bank_of_israel_report
  # פונקציית אימות הפקדת השכר
def verify_netos_in_bank(df_income, all_netos):
    if df_income is None or df_income.empty:
        return False
    credit_col = None
    for col in df_income.columns:
        if 'זכות' in str(col) or 'תוכז' in str(col):
            credit_col = col
            break        
    if not credit_col:
        return False
    bank_amounts = []
    for val in df_income[credit_col]:
        try:
            bank_amounts.append(float(str(val).replace(',', '').strip()))
        except ValueError:
            continue
    for neto in all_netos:
        try:
            neto_float = float(str(neto).replace(',', '').strip())
            if not any(abs(amt - neto_float) < 1.0 for amt in bank_amounts):
                return False
        except ValueError:
            return False
    return True
def run_data_analysis():
    #קריאה לפונקציה שמנתחת את התלושי שכר
    all_netos, start_date = process_payslips()
    import extract_bank_tables 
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
    # אימות הפקדות השכר 
    is_salary_verified = False
    if os.path.exists('incomes.csv'):
        try:
            df_income = pd.read_csv('incomes.csv')
            is_salary_verified = verify_netos_in_bank(df_income, all_netos)    
        except Exception as e:
            print(f" לא ניתן לקרוא את incomes.csv: {e}. ממשיך בהרצה רגילה.")
    #  חישוב ממוצע הכנסות נטו
    neto_floats = [float(str(n).replace(',', '')) for n in all_netos if n]
    avrage_incom = sum(neto_floats) / len(neto_floats) if neto_floats else 0.0
    credit_pdf_path = find_pdf_in_folder("doch")
    has_red_flags, red_flag_details, total_monthly_repayment, unique_end_dates = analyze_bank_of_israel_report(credit_pdf_path)
    free_incom = avrage_incom - total_monthly_repayment
    exception = 1 if has_red_flags else 0
    current_year = datetime.now().year
    start_year = current_year
    if start_date:
        year_match = re.search(r'\d{2,4}$', start_date)
        if year_match:
            start_year = int(year_match.group())
            if start_year < 100:
                start_year += 2000              
    seniority = current_year - start_year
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