import pandas as pd
import pickle
import xgboost as xgb
import matplotlib.pyplot as plt
def future_cpi(predict):
    with open('prophet_models.pkl', 'rb') as f:
        prophet_models = pickle.load(f)    
    with open('xgboost_cpi_model.pkl', 'rb') as f:
        xgb_model = pickle.load(f)
    features_for_xgb = ['usd','eur', 'sp500', 'interest_rate']
    future_dates = prophet_models['cpi'].make_future_dataframe(periods=predict, freq='D', include_history=False)
    future_features = pd.DataFrame({'Date': future_dates['ds']})
    for feature in features_for_xgb:
        forecast = prophet_models[feature].predict(future_dates)
        future_features[feature] = forecast['yhat'].values
    X_future = future_features.drop(columns=['Date'])
    dmatrix_future = xgb.DMatrix(X_future)
    future_features['Predicted_USD'] = xgb_model.predict(dmatrix_future)
    final_rate = float(future_features['Predicted_USD'].iloc[-1])
    print(f"\n[RESULT] שער האינפלציה החזוי בעוד {predict} ימים הוא: {final_rate:.4f} ש\"ח")
    
    return final_rate
    