import sqlite3

# התחברות לבסיס הנתונים שלך
conn = sqlite3.connect('opti_mortgage.db')
cursor = conn.cursor()

# מחיקת כל ההודעות כדי להתחיל "דף חלק"
cursor.execute('DELETE FROM chat_messages')

# שמירת השינויים
conn.commit()
conn.close()

print("הטבלה נוקתה בהצלחה!")