#פונרציה המנתחת את דוח ריכוז הנתונים של הלקוח
import fitz  # pymupdf
import re
import os
# פונקציה המחזירה לשרת את הנתיב המלא של הדו"ח
def find_pdf_in_folder(folder_path):
    if not os.path.exists(folder_path):
        raise FileNotFoundError(f"התיקייה '{folder_path}' לא קיימת בפרויקט שלך. אנא צרי אותה בשם זה.")
    pdf_files = [f for f in os.listdir(folder_path) if f.lower().endswith('.pdf')]
    if not pdf_files:
        raise FileNotFoundError(f"לא נמצא אף קובץ PDF בתוך התיקייה '{folder_path}'. אנא המשיכי לשם את הדוח.")
    return os.path.join(folder_path, pdf_files[0])


def analyze_bank_of_israel_report(file_path):
    doc = fitz.open(file_path)
    total_monthly_repayment = 0
    loan_end_dates = []
    has_red_flags = False
    red_flag_details = []
    for page_num, page in enumerate(doc):
        text = page.get_text()
        if "מידע שהתקבל מרשויות וגופים ציבוריים" in text:
            if "לא התקבלו דיווחים מרשויות וגופים ציבוריים" not in text:
                has_red_flags = True
                red_flag_details.append(f"🚨 שים לב: נמצאו רישומים פתוחים בפרק גופים ציבוריים (עמוד {page_num + 1})")

        for match in re.finditer(r'201-046', text):
            start_pos = max(0, match.start() - 80)
            end_pos = min(len(text), match.end() + 80)
            window_text = text[start_pos:end_pos]
            clean_window = re.sub(r'201-\d{3}', '', window_text)
            numbers = re.findall(r'\b\d+(?:,\d{3})*(?:\.\d+)?\b', clean_window)
            
            valid_nums = [float(num.replace(',', '')) for num in numbers if float(num.replace(',', '')) > 0]
            if valid_nums:
                total_monthly_repayment += valid_nums[0]
        for match in re.finditer(r'201-018', text):
            start_pos = max(0, match.start() - 80)
            end_pos = min(len(text), match.end() + 80)
            window_text = text[start_pos:end_pos]
            
            dates = re.findall(r'\b\d{2}/\d{2}/\d{4}\b', window_text)
            if dates:
                loan_end_dates.extend(dates)
    unique_end_dates = list(set(loan_end_dates))
    return has_red_flags, red_flag_details, total_monthly_repayment, unique_end_dates























if __name__ == "__main__":
    try:
        test_folder = "doch" 
        detected_file_path = find_pdf_in_folder(test_folder)
        print(f"🔄 הקוד זיהה ומנתח כעת את הקובץ: {detected_file_path}\n")
        has_flags, flag_details, total_repayment, end_dates = analyze_bank_of_israel_report(detected_file_path)
        
        # 3. הדפסה
        print("=== תוצאות מפת חובות ואמינות ===")
        if has_flags:
            print("\n".join(flag_details))
        else:
            print("✅ פילטר חסימות: הלקוח נקי לחלוטין מחובות רשויות, עיקולים או חדלות פירעון ב-3 השנים האחרונות.")
            
        print(f"💰 סך החזר חודשי קיים לתשלום: {total_repayment:,.2f} ₪")
        print(f"📅 תאריכי סיום ההתחייבויות (הלוואות): {end_dates}")
        
    except FileNotFoundError as e:
        print(f"❌ שגיאה: {e}")