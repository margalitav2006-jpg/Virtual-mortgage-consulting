import pandas as pd
incomes = pd.read_csv('final_incomes.csv')
expenses = pd.read_csv('final_expenses.csv')
my_features = ['Month']
X_in = incomes[my_features]
y_in = incomes.Income
from sklearn.linear_model import LinearRegression
linreg = LinearRegression()
linreg.fit(X_in, y_in)
print(linreg.intercept_)
print(linreg.coef_)
list(zip(my_features, linreg.coef_))
slope_incomes = linreg.coef_[0]        
intercept_incomes = linreg.intercept_
X_ex = expenses[my_features]
y_ex = expenses.Expenses
linreg.fit(X_ex, y_ex)
print(linreg.intercept_)
print(linreg.coef_)
slope_expenses = linreg.coef_[0]        
intercept_expenses = linreg.intercept_