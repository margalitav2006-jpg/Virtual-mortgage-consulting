import requests
from bs4 import BeautifulSoup

def scrape_mashcantaman_fixed_rates():
    url = "https://www.mashcantaman.co.il/ריבית-משכנתא-ממוצעת/"
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    }

    try:
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code != 200:
            print(f"שגיאה בגישה לאתר: {response.status_code}")
            return {}, {}

        soup = BeautifulSoup(response.content, "html.parser")
        tables = soup.find_all("table")
        if len(tables) < 2:
            return {}, {}
        relevant_ranges = ["עד שנה", "1-5 שנים", "5-10 שנים", "10-15 שנים", "15-20 שנים", "20-25 שנים", "מעל 25 שנה","עד 5 שנים"]
        def parse_single_table(table_element):
            header_row = table_element.find("tr")
            if not header_row:
                return {} 
            headers_list = [th.get_text(strip=True) for th in header_row.find_all("th")]
            all_data_rows = table_element.find_all("tr")[1:]
            if not all_data_rows:
                return {}
            first_data_row = all_data_rows[0] # השורה העדכנית ביותר
            values_list = [td.get_text(strip=True) for td in first_data_row.find_all("td")]
            rates_dict = {}
            for header, value in zip(headers_list, values_list):
                if header in relevant_ranges:
                    try:
                        rates_dict[header] = float(value)
                    except ValueError:
                        rates_dict[header] = value
            return rates_dict
        kalatz_dict = parse_single_table(tables[0]) # מילון לא צמודה
        katz_dict = parse_single_table(tables[1])   # מילון צמודה
        return kalatz_dict, katz_dict

    except Exception as e:
        print(f"שגיאה במהלך ביצוע ה-Scraping: {e}")
        return {}, {}
kalatz_rates, katz_rates = scrape_mashcantaman_fixed_rates()

def get_rates_for_client(loan_years, kalatz_dict, katz_dict):
    # הגדרת משתנים ריקים למפתחות
    kalatz_key = ""
    katz_key = ""
    if loan_years <= 1:
        kalatz_key = 'עד שנה'
        katz_key = 'עד 5 שנים'
        
    elif 1 < loan_years <= 5:
        kalatz_key = '1-5 שנים'
        katz_key = 'עד 5 שנים'
        
    elif 5 < loan_years <= 10:
        kalatz_key = '5-10 שנים'
        katz_key = '5-10 שנים'
        
    elif 10 < loan_years <= 15:
        kalatz_key = '10-15 שנים'
        katz_key = '10-15 שנים'
        
    elif 15 < loan_years <= 20:
        kalatz_key = '15-20 שנים'
        katz_key = '15-20 שנים'
        
    elif 20 < loan_years <= 25:
        kalatz_key = '20-25 שנים'
        katz_key = '20-25 שנים'
        
    else:
        kalatz_key ='מעל 25 שנה'
        katz_key = 'מעל 25 שנה'

    # שליפת הערכים מהמילונים על בסיס המפתחות המדויקים
    client_kalatz = kalatz_dict.get(kalatz_key, 0.0)
    client_katz = katz_dict.get(katz_key, 0.0)
    difference = round(client_kalatz - client_katz, 2)
    
    return client_kalatz, client_katz, difference

import datetime
from predict_cpi import future_cpi 
def get_max_predicted_inflation(loan_years):
    import datetime
    from predict_cpi import future_cpi
    
    today = datetime.date.today() 
    end_of_current_year = datetime.date(today.year, 12, 31)
    current_days = (end_of_current_year - today).days
    current_days = max(1, current_days) 
    
    initial_days = current_days
    current_cpi = future_cpi(initial_days) # קריאה ראשונה ויחידה לשנת הבסיס
    
    max_cpi = current_cpi 
    peak_days = initial_days
    for year in range(1, loan_years + 1):
        current_days += 365 
        predicted_value = future_cpi(current_days)
        if predicted_value > max_cpi:
            max_cpi = predicted_value
            peak_days = current_days        
    total_growth_percentage = ((max_cpi - current_cpi) / current_cpi) * 100
    years_passed = (peak_days - initial_days) / 365
    if years_passed == 0:
        return 0.0       
    annual_inflation_rate = total_growth_percentage / years_passed      
    return round(annual_inflation_rate, 2)

def calculate_fixed_tamehil(loan_years, prime_pct, variable_pct, kalatz_rates_dict, katz_rates_dict):
    remaining_for_fixed = 100.0 - prime_pct - variable_pct
    bank_kalatz, bank_katz, bank_expected_inflation = get_rates_for_client(
        loan_years, kalatz_rates_dict, katz_rates_dict
    )
    max_model_inflation = get_max_predicted_inflation(loan_years)
    gap = max_model_inflation - bank_expected_inflation
    if gap > 0.3:
        kalatz_ratio = 1.00
        katz_ratio = 0.00
    elif gap < -0.3:
        kalatz_ratio = 0.20
        katz_ratio = 0.80
    else:
        if loan_years <= 10:
            kalatz_ratio = 0.40  
            katz_ratio = 0.60
        else:
            kalatz_ratio = 0.70 
            katz_ratio = 0.30
    final_kalatz_pct = round(remaining_for_fixed * kalatz_ratio, 2)
    final_katz_pct = round(remaining_for_fixed * katz_ratio, 2)
    return {
        "loan_years": loan_years,
        "remaining_for_fixed": remaining_for_fixed,
        "bank_kalatz_rate": bank_kalatz,
        "bank_katz_rate": bank_katz,
        "bank_expected_inflation": bank_expected_inflation,
        "max_predicted_inflation": max_model_inflation,
        "gap": round(gap, 2),
        "final_kalatz_percentage": final_kalatz_pct,
        "final_katz_percentage": final_katz_pct
    }