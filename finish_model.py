import pandas as pd
final_matrix_incomes = [] 
for month in range(1, 13):
   final_matrix_incomes.append([month, 0])
final_matrix_expenses = []
for month in range(1, 13):
   final_matrix_expenses .append([month, 0])
amount_keywords_expenses = ['הוצאה', 'חובה', 'Debit', 'Expense', 'חיוב', 'משיכה']
amount_keywords_incomes = ['הכנסה', 'זכות', 'Credit', 'Income', 'זיכוי', 'הפקדה']
date_keywords = ['תאריך', 'Date', 'תאריך פעולה', 'תאריך ערך', 'תאריך ביצוע', 'תאריך_פעולה']
def get_amount_column(df, keywords):
    for col in df.columns:
        if col in keywords:
            return col
    return None 
df_incomes = pd.read_excel('incomes_summary.xlsx', sheet_name=None)
df_expenses = pd.read_excel('expenses_summary.xlsx', sheet_name=None)
# המרת הכנסות שנתיות לחודשיות
if 'year' in df_incomes:
    annual_incomes_df = df_incomes['year']
    col_name_incomes = get_amount_column(annual_incomes_df, amount_keywords_incomes)
    annual_incomes_df[col_name_incomes] = annual_incomes_df[col_name_incomes].astype(str).str.replace(',', '')
    total_annual_incomes = pd.to_numeric(annual_incomes_df[col_name_incomes], errors='coerce').sum()
    month_year_incomes = total_annual_incomes / 12 
    for row in final_matrix_incomes:
      row[1] += month_year_incomes
# המרת הוצאות שנתיות לחודשיות
if 'year' in df_expenses: 
    annual_expenses_df = df_expenses['year']
    col_name_expenses = get_amount_column(annual_expenses_df, amount_keywords_expenses)
    annual_expenses_df[col_name_expenses] = annual_expenses_df[col_name_expenses].astype(str).str.replace(',', '')
    total_annual_expenses = pd.to_numeric(annual_expenses_df[col_name_expenses], errors='coerce').sum()
    month_year_expenses = total_annual_expenses / 12 
    for row in final_matrix_expenses:
     row[1] += month_year_expenses
# סידור הכנסות חודשוית במטריצה 
if 'month' in df_incomes:
   month_df_incomes = df_incomes['month']
   col_name_date = get_amount_column(month_df_incomes, date_keywords)
   date_parsed = pd.to_datetime(month_df_incomes[col_name_date], dayfirst=True, errors='coerce')
   month_df_incomes['Month_Num'] = date_parsed.dt.month
   col_name_incomes = get_amount_column(month_df_incomes, amount_keywords_incomes)
   month_df_incomes[col_name_incomes] = month_df_incomes[col_name_incomes].astype(str).str.replace(',', '')
   month_df_incomes[col_name_incomes] = pd.to_numeric(month_df_incomes[col_name_incomes], errors='coerce')
   copy = month_df_incomes.groupby('Month_Num')[col_name_incomes].sum()
   for month, amount in copy.items():
     index = int(month) - 1
     final_matrix_incomes[index][1]+=amount   
# סידור הוצאות חודשיות במטריצה
if 'month' in df_expenses:
    month_df_expenses = df_expenses['month']
    col_name_date = get_amount_column(month_df_expenses, date_keywords)
    date_parsed = pd.to_datetime(month_df_expenses[col_name_date], dayfirst=True, errors='coerce')
    month_df_expenses['Month_Num'] = date_parsed.dt.month
    col_name_expenses = get_amount_column(month_df_expenses, amount_keywords_expenses)
    month_df_expenses[col_name_expenses] = month_df_expenses[col_name_expenses].astype(str).str.replace(',', '')
    month_df_expenses[col_name_expenses] = pd.to_numeric(month_df_expenses[col_name_expenses], errors='coerce')
    copy = month_df_expenses.groupby('Month_Num')[col_name_expenses].sum()
    for month, amount in copy.items():
      index = int(month) - 1
      final_matrix_expenses[index][1]+=amount
# סידור הכנסות שבועיות במטריצה
if 'week' in df_incomes:
    month_df_incomes = df_incomes['week']
    col_name_date = get_amount_column(month_df_incomes, date_keywords)
    date_parsed = pd.to_datetime(month_df_incomes[col_name_date], dayfirst=True, errors='coerce')
    month_df_incomes['Month_Num'] = date_parsed.dt.month
    col_name_incomes = get_amount_column(month_df_incomes, amount_keywords_incomes)
    month_df_incomes[col_name_incomes] = month_df_incomes[col_name_incomes].astype(str).str.replace(',', '')
    month_df_incomes[col_name_incomes] = pd.to_numeric(month_df_incomes[col_name_incomes], errors='coerce')
    copy = month_df_incomes.groupby('Month_Num')[col_name_incomes].sum()
    for month, amount in copy.items():
      index = int(month) - 1
      final_matrix_incomes[index][1]+=amount
# סידור הוצאות שבועיות במטריצה
if 'week' in df_expenses:
    month_df_expenses = df_expenses['week']
    col_name_date = get_amount_column(month_df_expenses, date_keywords)
    date_parsed = pd.to_datetime(month_df_expenses[col_name_date], dayfirst=True, errors='coerce')
    month_df_expenses['Month_Num'] = date_parsed.dt.month
    col_name_expenses = get_amount_column(month_df_expenses, amount_keywords_expenses)
    month_df_expenses[col_name_expenses] = month_df_expenses[col_name_expenses].astype(str).str.replace(',', '')
    month_df_expenses[col_name_expenses] = pd.to_numeric(month_df_expenses[col_name_expenses], errors='coerce')
    copy = month_df_expenses.groupby('Month_Num')[col_name_expenses].sum()
    for month, amount in copy.items():
      index = int(month) - 1
      final_matrix_expenses[index][1]+=amount
# סידור הכנסות יומיות במטריצה
if 'day' in df_incomes:
    month_df_incomes = df_incomes['day']
    col_name_date = get_amount_column(month_df_incomes, date_keywords)
    date_parsed = pd.to_datetime(month_df_incomes[col_name_date], dayfirst=True, errors='coerce')
    month_df_incomes['Month_Num'] = date_parsed.dt.month
    col_name_incomes = get_amount_column(month_df_incomes, amount_keywords_incomes)
    month_df_incomes[col_name_incomes] = month_df_incomes[col_name_incomes].astype(str).str.replace(',', '')
    month_df_incomes[col_name_incomes] = pd.to_numeric(month_df_incomes[col_name_incomes], errors='coerce')
    copy = month_df_incomes.groupby('Month_Num')[col_name_incomes].sum()
    for month, amount in copy.items():
      index = int(month) - 1
      final_matrix_incomes[index][1]+=amount
# סידור הוצאות יומיות במטריצה
if 'day' in df_expenses:
    month_df_expenses = df_expenses['day']
    col_name_date = get_amount_column(month_df_expenses, date_keywords)
    date_parsed = pd.to_datetime(month_df_expenses[col_name_date], dayfirst=True, errors='coerce')
    month_df_expenses['Month_Num'] = date_parsed.dt.month
    col_name_expenses = get_amount_column(month_df_expenses, amount_keywords_expenses)
    month_df_expenses[col_name_expenses] = month_df_expenses[col_name_expenses].astype(str).str.replace(',', '')
    month_df_expenses[col_name_expenses] = pd.to_numeric(month_df_expenses[col_name_expenses], errors='coerce')
    copy = month_df_expenses.groupby('Month_Num')[col_name_expenses].sum()
    for month, amount in copy.items():
     index = int(month) - 1
     final_matrix_expenses[index][1]+=amount

df_final_incomes = pd.DataFrame(final_matrix_incomes, columns=['Month', 'Income'])
df_final_incomes.to_csv('final_incomes.csv', index=False, encoding='utf-8-sig')

df_final_expenses = pd.DataFrame(final_matrix_expenses, columns=['Month', 'Expenses'])
df_final_expenses.to_csv('final_expenses.csv', index=False, encoding='utf-8-sig')
