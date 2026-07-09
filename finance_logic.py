import pandas as pd
import os
time_incomes = {
'day':[],
'week':[],
'month':[],
'year':[]
}
time_expenses = {
'day':[],
'week':[],
'month':[],
'year':[]
} 
auth_counts_incomes = pd.read_csv('auth_counts_incomes.csv')
auth_counts_expenses = pd.read_csv('auth_counts_expenses.csv')
incomes = pd.read_csv('incomes.csv')
expenses = pd.read_csv('expenses.csv')
def count_pdfs(folder_path):
    pdf_files = [f for f in os.listdir(folder_path) if f.lower().endswith('.pdf')]
    return len(pdf_files)
num_of_pdfs = count_pdfs('my_bank_files')
for index,row in auth_counts_incomes.iterrows():
    asmachta = row.iloc[0]
    count = row.iloc[1]
    if asmachta in incomes['אסמכתא'].values:
        start_index = incomes[incomes['אסמכתא'] == asmachta].index[0]
        relevant_rows = incomes.iloc[start_index : start_index + count]
        if count <= 2 and count >= 1:
            time_incomes['year'].append(relevant_rows)
        elif count >= 3 and  count <= 12:
             time_incomes['month'].append(relevant_rows)
        elif count >= 13 and count <= 50:
             time_incomes['week'].append(relevant_rows)
        else:
             time_incomes['day'].append(relevant_rows)
             
for index,row in auth_counts_expenses.iterrows():
    asmachta = row.iloc[0]
    count = row.iloc[1]
    if asmachta in expenses['אסמכתא'].values:
        start_index = expenses[expenses['אסמכתא'] == asmachta].index[0]
        relevant_rows = expenses.iloc[start_index : start_index + count]
        if count <= 2 and count >= 1:
            time_expenses['year'].append(relevant_rows)
        elif count >= 3 and  count <= 12:
             time_expenses['month'].append(relevant_rows)
        elif count >= 13 and count <= 50:
             time_expenses['week'].append(relevant_rows)
        else:
             time_expenses['day'].append(relevant_rows)
             
writer = pd.ExcelWriter('incomes_summary.xlsx', engine='openpyxl')
for period, blocks in time_incomes.items():
    if blocks:
        final_df = pd.concat(blocks)
        final_df.to_excel(writer, sheet_name=period, index=False)
writer.close()

writer = pd.ExcelWriter('expenses_summary.xlsx', engine='openpyxl')
for period, blocks in time_expenses.items():
    if blocks:
        final_df = pd.concat(blocks)
        final_df.to_excel(writer, sheet_name=period, index=False)
writer.close()

    
