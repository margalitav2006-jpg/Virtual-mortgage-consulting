
 # שליפת הריבית בישראל כדי לדעת האם שווה ללקוח את כל הפריים או להפחית ממנו    
import threading
import time
from bs4 import BeautifulSoup
import requests
current_prime_rate = 5.25
def get_prime_rate_from_table_page():
    url = "https://www.mashcantaman.co.il/ריבית-בנק-ישראל/"
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }
    try:
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code != 200:
            print(f"[Scraper] שגיאת שרת: {response.status_code}. מחזיר גיבוי.")
            return 5.25  
        soup = BeautifulSoup(response.text, "html.parser")
        table = soup.find("table")
        if not table:
            print("[Scraper] הטבלה לא נמצאה בעמוד. מחזיר גיבוי.")
            return 5.25
        cells = table.find_all("td")
        for cell in cells:
            clean_text = cell.text.strip()
            if clean_text.replace(".", "", 1).isdigit():
                boi_rate = float(clean_text)
                return boi_rate + 1.5
        print("[Scraper] לא נמצא מספר תקין בטבלה. מחזיר גיבוי.")
        return 5.25
    except Exception as e:
        print(f"[Scraper] שגיאה בלתי צפויה: {e}")
        return 5.25
    
#לולאת רקע שמתעוררת פעם ביום
def start_prime_rate_daemon():
    def run():
        global current_prime_rate
        while True:
            new_prime = get_prime_rate_from_table_page()
            if new_prime is not None:
                current_prime_rate = new_prime
            time.sleep(24 * 60 * 60)
    threading.Thread(target=run, daemon=True).start()
    
def adjust_prime_by_market_rate(predictions, current_prime_rate):

    # קביעת אחוז ההפחתה לפי המדרגות הברורות
    if current_prime_rate < 3.5:
        reduction = 0.00  
    elif 3.5 <= current_prime_rate < 4.5:
        reduction = 0.05 
    elif 4.5 <= current_prime_rate <= 5.5:
        reduction = 0.10  
    elif 5.5 < current_prime_rate <= 6.5:
        reduction = 0.15 
    else:
        reduction = 0.25  
    final_prime = predictions - reduction
    if final_prime < 0.10:
        final_prime = 0.10

    return final_prime
