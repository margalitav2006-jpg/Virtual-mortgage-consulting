import pandas as pd
import os
from bidi.algorithm import get_display

def split_to_income_and_expense(df):
    headers = df.columns.tolist()
    debit_keywords = ['חובה', 'הוצאה', 'חיוב', 'משיכה', 'תשלום']
    credit_keywords = ['זכות', 'הכנסה', 'זיכוי', 'הפקדה']
    debit_idx = None
    credit_idx = None
    for i, header in enumerate(headers):
        header_text = str(header)
        if any(word in header_text for word in debit_keywords):
            debit_idx = i
        elif any(word in header_text for word in credit_keywords):
            credit_idx = i
    if debit_idx is None or credit_idx is None:
        print("שגיאה: לא זוהו עמודות חובה/זכות במערך הכותרות.")
        print(f"הכותרות שנסרקו: {headers}")
        return None, None
    income_list = []
    expense_list = []
    for _, row in df.iterrows():
        def is_valid_amount(val):
            try:
                v = str(val).replace(',', '').strip()
                return float(v) > 0
            except:
                return False
        if is_valid_amount(row.iloc[debit_idx]):
            expense_list.append(row)
        elif is_valid_amount(row.iloc[credit_idx]):
            income_list.append(row)
    df_income = pd.DataFrame(income_list)
    df_expense = pd.DataFrame(expense_list)
    
    return df_income, df_expense
if __name__ == "__main__":
    input_file = 'combined_data.csv'
    
    if os.path.exists(input_file):
        df_raw = pd.read_csv(input_file)
        if not df_raw.empty:
            new_header = df_raw.iloc[0] 
            df_raw.columns = new_header 
            final_df = df_raw[1:].reset_index(drop=True)
            income_matrix, expense_matrix = split_to_income_and_expense(final_df)
            if income_matrix is not None:
                income_matrix.to_csv('incomes.csv', index=False, encoding='utf-8-sig')
                expense_matrix.to_csv('expenses.csv', index=False, encoding='utf-8-sig')
                
                print("-" * 30)
                print(f"הפיצול הושלם בהצלחה!")
                print(f"הכנסות שנשמרו: {len(income_matrix)} שורות")
                print(f"הוצאות שנשמרו: {len(expense_matrix)} שורות")
                print("-" * 30)
        else:
            print("הקובץ ריק.")
    else:
        print(f"לא נמצא קובץ בשם {input_file} בנתיב הנוכחי.")