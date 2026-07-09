import numpy as np
from prime_analyzer import get_prime_rate_from_table_page, adjust_prime_by_market_rate
from variable_analyzer import calculate_single_client_variable
from fixed_analyzer import scrape_mashcantaman_fixed_rates, calculate_fixed_tamehil
from mortgage_calculator import get_expected_payment

def generate_final_tamehil(client_data, prime_xgboost_model, cpi_xgboost_model):
    # חילוץ הנתונים 
    property_price = float(client_data.get('propertyPrice', 0))
    self_equity = float(client_data.get('selfEquity', 0))
    requested_years = float(client_data.get('requestedYears', 0))
    monthly_income = float(client_data.get('monthlyIncome', 0))
    total_fixed_expenses = float(client_data.get('totalFixedExpenses', 0))
    age = float(client_data.get('age', 0))
    stability = float(client_data.get('stability_index', 0)) 
    children = int(client_data.get('childrenUnder20', 0))
    exceptions = int(client_data.get('hasBankAnomalies', 0))
    future_income = float(client_data.get('futureIncome', 0))
    X = get_expected_payment(property_price, self_equity, requested_years)
    ltv = ((property_price - self_equity) / property_price) * 100  
    income_minus_expenses = monthly_income - total_fixed_expenses
    dti = (X / income_minus_expenses) * 100
    features = [
        dti,            
        exceptions,     
        ltv,            
        age,            
        stability,      
        children       
    ]
    #חישוב מסלול הפריים
    X_client = np.array([features]) # יצירת שורה אחת בתוך מטריצה עבור המודל
    raw_prime_prediction = prime_xgboost_model.predict(X_client)[0]
    prime_as_fraction = (raw_prime_prediction * 0.66) / 100
    market_prime_rate = get_prime_rate_from_table_page()
    final_prime_fraction = adjust_prime_by_market_rate(prime_as_fraction, market_prime_rate)
    prime_percentage = round(float(final_prime_fraction * 100), 2)

   #חישוב מסלול המשתנה
    variable_input = {
        "apartment_price": property_price,
        "equity": self_equity,
        "future_income":future_income
    }
    variable_percentage = calculate_single_client_variable(variable_input, prime_percentage)
    #חישוב מסלול הקבועה
    kalatz_rates, katz_rates = scrape_mashcantaman_fixed_rates()
    fixed_results = calculate_fixed_tamehil(
        int(requested_years), 
        prime_percentage, 
        variable_percentage, 
        kalatz_rates, 
        katz_rates
    )
    # התוצאה הסופית
    final_tamehil = {
        "client_name": f"{client_data.get('firstName', '')} {client_data.get('lastName', '')}",
        "summary": {
            "prime": prime_percentage,
            "variable": variable_percentage,
            "kalatz": fixed_results["final_kalatz_percentage"],
            "katz": fixed_results["final_katz_percentage"],
            "total_allocated": round(prime_percentage + variable_percentage + fixed_results["final_kalatz_percentage"] + fixed_results["final_katz_percentage"], 2)
        },
        "debug_features": features, # מאפשר לך לראות את הערכים המחושבים ב-Logs
        "expected_monthly_payment": round(X, 2)
    }
    
    return final_tamehil