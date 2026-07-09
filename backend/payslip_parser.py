import os
import fitz  # pymupdf
import re
KEYWORDS_NETO = ["נטו לתשלום", "נטו", "לתשלום", "סה\"כ לתשלום"]
KEYWORDS_START_DATE = ["תאריך תחילת עבודה", "תאריך תחילת העסקה", "תחילת העסקה", "ותק"]

def extract_from_pdf_pages(file_path):
    """פונקציה שעוברת דף-דף ב-PDF ומחלצת נתונים"""
    doc = fitz.open(file_path)
    all_netos_in_file = []
    found_date = None
    
    for page in doc:
        text = page.get_text()
        
        # 1. חיפוש נטו בדף הנוכחי
        for kw in KEYWORDS_NETO:
            pattern = rf"(?:{kw}|{kw[::-1]}).*?(\d{{1,3}}(?:,\d{{3}})*\.\d{{2}}|\d+)"
            match = re.search(pattern, text, re.DOTALL)
            if match:
                clean_neto = match.group(1).replace(",", "")
                all_netos_in_file.append(clean_neto)
                break 
        
        # 2. חיפוש תאריך (רק אם עוד לא מצאנו)
        if not found_date:
            for kw in KEYWORDS_START_DATE:
                pattern = rf"(?:{kw}|{kw[::-1]}).*?(\d{{2}}[\/.]\d{{2}}[\/.]\d{{2,4}})"
                match = re.search(pattern, text, re.DOTALL)
                if match:
                    found_date = match.group(1)
                    break
    
    return all_netos_in_file, found_date

# פונקציה מעודכנת:
def process_payslips(folder_path): # מקבלת נתיב כפרמטר
    all_netos = []
    start_date = None
    
    # שימוש ב-folder_path במקום ב-FOLDER_PATH הגלובלי
    files = sorted([f for f in os.listdir(folder_path) if f.endswith(('.pdf'))])
    
    for file_name in files:
        print(f"מעבד את הקובץ: {file_name}")
        # שימוש ב-folder_path כאן
        file_path = os.path.join(folder_path, file_name)
        file_netos, file_date = extract_from_pdf_pages(file_path)
        
        all_netos.extend(file_netos)
        if file_date and start_date is None:
            start_date = file_date
            
    return all_netos, start_date

if __name__ == "__main__":
    # כאן אנחנו קוראים לפונקציה ושומרים את התוצאות במשתנים
    my_netos, my_start_date = process_payslips()
    
    # עכשיו המשתנים האלה (my_netos, my_start_date) זמינים לך כאן לכל מה שתצטרכי
    print(f"\nהנתונים הוחזרו בהצלחה למערכת הראשית.")