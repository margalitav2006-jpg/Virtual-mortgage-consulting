import yfinance as yf

# הורדת נתוני ה-S&P 500 מאז שנת 2010
data = yf.download("^GSPC", start="2010-01-01")

# שמירה לקובץ CSV
data.to_csv("sp500.csv")

print("הקובץ sp500.csv ירד בהצלחה לתיקייה!")