import pdfplumber
import os
import pandas as pd
from bidi.algorithm import get_display
import re
folder_path = 'my_bank_files'
pdf_files = [f for f in os.listdir(folder_path) if f.endswith('.pdf')]
all_dataframes = []
for file_name in pdf_files:
    full_path = os.path.join(folder_path, file_name)
    with pdfplumber.open(full_path) as pdf:
        for page in pdf.pages:
            table = page.extract_table()
            if table:
                df = pd.DataFrame(table)
                df = df.map(lambda x: get_display(str(x)).strip() if x else "")
                if all_dataframes:
                    df = df.iloc[1:]
                all_dataframes.append(df)
final_df = pd.concat(all_dataframes, ignore_index=True)
final_df.to_csv('combined_data.csv', index=False, encoding='utf-8-sig')
