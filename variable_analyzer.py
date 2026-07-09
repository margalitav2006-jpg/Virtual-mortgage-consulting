def calculate_single_client_variable(user_input, prime_value):
    apartment_price = user_input.get("apartment_price", 0)
    equity = user_input.get("equity", 0)
    future_income_amount = user_input.get("future_income", 0)  # סכום כספי עתידי 
    loan_amount = apartment_price - equity
    if future_income_amount > 0:
        #בודקת כמה אחוזים זה הכסף העתידי מתוך ההלוואהז 
        calculated_variable_pct = (future_income_amount / loan_amount) * 100
    else:
        calculated_variable_pct = 0 
    max_allowed_variable = 66 - prime_value
    if calculated_variable_pct > max_allowed_variable:
        variable_pct = max_allowed_variable
    else:
        variable_pct = calculated_variable_pct
    if variable_pct < 0:
        variable_pct = 0
    return round(variable_pct, 2)