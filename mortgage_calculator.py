#פונקציה המקבלת שווי הנכס הון עצמי ומספר שנות הלוואה ומחזירה את יחס ההחזר החודשי לפי נוסחת שפיצר
from prime_analyzer import current_prime_rate
def calculate_spitzer(loan_amount, annual_rate, total_years):
    monthly_rate = (annual_rate / 100) / 12
    total_months = total_years * 12
    if monthly_rate == 0:
        return round(loan_amount / total_months)
    power = (1 + monthly_rate) ** total_months
    monthly_payment = loan_amount * (monthly_rate * power) / (power - 1)
    return round(monthly_payment)
def get_expected_payment(property_value, equity, years):
    loan_amount = property_value - equity
    prime = current_prime_rate 
    boi_base_rate = prime - 1.5 
    representative_rate = boi_base_rate + 0.4 
    expected_payment = calculate_spitzer(loan_amount, representative_rate, years)
    return expected_payment    
   