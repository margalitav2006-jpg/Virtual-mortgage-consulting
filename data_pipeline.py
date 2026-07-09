import pandas as pd
usd_df = pd.read_excel('data/usd.xlsx', skiprows = 11 )
eur_df = pd.read_excel('data/eur.xlsx', skiprows = 11)
sp500_df = pd.read_csv('data/sp500.csv',skiprows = [1])
interest_rate_df = pd.read_csv('data/interest_rate.csv')
cpi_df = pd.read_csv('data/cpi.csv')
usd_df = usd_df[['TIME_PERIOD|Time period','RER_USD_ILS:D:USD:ILS:ILS:OF00']]
eur_df = eur_df [['TIME_PERIOD|Time period','RER_EUR_ILS:D:EUR:ILS:ILS:OF00']]
sp500_df = sp500_df[['Price','Close']]
interest_rate_df = interest_rate_df[['TIME_PERIOD','OBS_VALUE']]
cpi_df = cpi_df [['TIME_PERIOD','OBS_VALUE']]
usd_df = usd_df.rename(columns={'TIME_PERIOD|Time period':'Date','RER_USD_ILS:D:USD:ILS:ILS:OF00':'usd'})
eur_df = eur_df.rename(columns={'TIME_PERIOD|Time period':'Date','RER_EUR_ILS:D:EUR:ILS:ILS:OF00':'eur'})
sp500_df = sp500_df.rename(columns={'Price':'Date','Close':'sp500'})
interest_rate_df = interest_rate_df.rename(columns={'TIME_PERIOD':'Date','OBS_VALUE':'interest_rate'})
cpi_df = cpi_df.rename(columns={'TIME_PERIOD':'Date','OBS_VALUE':'cpi'})
usd_df['Date'] = pd.to_datetime(usd_df['Date'])
eur_df['Date'] = pd.to_datetime(eur_df['Date'])
sp500_df['Date'] = pd.to_datetime(sp500_df['Date'])
interest_rate_df['Date'] = pd.to_datetime(interest_rate_df['Date'])
cpi_df['Date'] = pd.to_datetime(cpi_df['Date'])
usd_df = usd_df.set_index('Date')
eur_df = eur_df.set_index('Date')
sp500_df = sp500_df.set_index('Date')
interest_rate_df = interest_rate_df.set_index('Date')
cpi_df = cpi_df.set_index('Date')
final_df = usd_df.join([eur_df, sp500_df, interest_rate_df, cpi_df], how='outer')
final_df = final_df[final_df.index >= '2010-01-01']
final_df = final_df.sort_index()
final_df = final_df.ffill()
final_df = final_df.dropna()
final_df.to_csv("ILS_Rate_Prediction.csv")
print("--- הטבלה הממוזגת והנקייה שלי ---")
print(final_df.head(10)) # הדפסת 10 השורות הראשונות
print(final_df.tail(10)) # הדפסת 10 השורות האחרונות