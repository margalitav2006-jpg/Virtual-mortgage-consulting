import pandas as pd
from prophet import Prophet
import os
import pickle
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split
#אימון מודל xgboost חיזוי האינפלציה
ILS_Rate_Prediction = pd.read_csv('ILS_Rate_Prediction.csv')
X = ILS_Rate_Prediction.drop(columns=['cpi','Date'])
y = ILS_Rate_Prediction['cpi']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
dtrain = xgb.DMatrix(X_train, label=y_train)
dtest = xgb.DMatrix(X_test, label=y_test)
param = {
    'max_depth': 5,                
    'eta': 0.05,                   
   'objective': 'reg:squarederror'
}
num_round = 100
bst = xgb.train(param, dtrain, num_boost_round=num_round)
preds = bst.predict(dtest)
actual_values = y_test.head().values
with open('xgboost_cpi_model.pkl', 'wb') as f:
    pickle.dump(bst, f)

from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
#אימון מודל prophet
usd = ILS_Rate_Prediction[['Date','usd']]
eur = ILS_Rate_Prediction[['Date','eur']]
sp500 =  ILS_Rate_Prediction[['Date','sp500']]
interest_rate = ILS_Rate_Prediction[['Date','interest_rate']]
cpi =  ILS_Rate_Prediction[['Date','cpi']]
usd = usd.rename(columns={'Date':'ds','usd':'y'})
eur = eur.rename(columns={'Date':'ds','eur':'y'})
sp500 = sp500.rename(columns={'Date':'ds','sp500':'y'})
interest_rate = interest_rate.rename(columns={'Date':'ds','interest_rate':'y'})
cpi = cpi.rename(columns={'Date':'ds','cpi':'y'})
prophet_models = {}
usd_a = Prophet()
usd_a.fit(usd)
eur_a = Prophet()
eur_a.fit(eur)
sp500_a = Prophet()
sp500_a.fit(sp500)
interest_rate_a = Prophet()
interest_rate_a.fit(interest_rate)
cpi_a = Prophet()
cpi_a.fit(cpi)
prophet_models['usd'] = usd_a
prophet_models['eur'] = eur_a
prophet_models['sp500'] = sp500_a
prophet_models['interest_rate'] = interest_rate_a
prophet_models['cpi'] = cpi_a
with open('prophet_models.pkl', 'wb') as f:
    pickle.dump(prophet_models, f)
