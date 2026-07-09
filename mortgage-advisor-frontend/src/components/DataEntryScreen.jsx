import React, { useState, useEffect } from 'react';
import Logo from './Logo';
const DataEntryScreen = ({ client, onSave, onCancel, styles, autoFillData }) => {
  const [formData, setFormData] = useState({
    idCard: client?.idCard || '',
    firstName: client?.firstName || '',
    lastName: client?.lastName || '',
    phone: client?.phone || '',       // שדה חדש
    email: client?.email || '',       // שדה חדש
    maritalStatus: client?.maritalStatus || '',
    age: client?.age || '',
    childrenUnder20: client?.childrenUnder20 || '0',
    monthlyIncome: client?.monthlyIncome || '',
    employmentSector: client?.employmentSector || '',
    seniorityYears: client?.seniorityYears || '',
    propertyStatus: client?.propertyStatus || '',
    propertyPrice: client?.propertyPrice || '',
    selfEquity: client?.selfEquity || '',
    requestedYears: client?.requestedYears || '',
    notes: client?.notes || '',
    hasBankAnomalies: client?.hasBankAnomalies || 0,
    futureIncome: ''
  });

  const [fixedExpenses, setFixedExpenses] = useState(client?.fixedExpenses || ['']);
  const [isValidated, setIsValidated] = useState(false);
  const [bankFile, setBankFile] = useState(null);
  const [employerFile, setEmployerFile] = useState(null);
  const [tamehilOutput, setTamehilOutput] = useState(null); // סטייט לשמירת התמהיל המחושב
useEffect(() => {
    if (autoFillData) {
      // 💡 הוספתי לך הדפסה פה כדי שתמיד תוכלי לראות ב-F12 מה השרת שלח!
      console.log("=== הנתונים שהגיעו מהשרת למסך הטופס: ===", autoFillData);

      setFormData(prev => ({
        ...prev,
        // ✅ תוקנה שגיאת הכתיב ל-average_income
        monthlyIncome: autoFillData.average_income || prev.monthlyIncome,
        seniorityYears: autoFillData.seniority || prev.seniorityYears,
        hasBankAnomalies: autoFillData.exception !== undefined ? autoFillData.exception : prev.hasBankAnomalies
      }));

      // ✅ מעדכן את התשלומים הקבועים
      if (autoFillData.total_monthly_repayment > 0) {
        setFixedExpenses([autoFillData.total_monthly_repayment.toString()]);
      }
    }
  }, [autoFillData]);

  const handleChange = (e) => {
    setIsValidated(false);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleExpenseChange = (index, value) => {
    setIsValidated(false);
    const updatedExpenses = [...fixedExpenses];
    updatedExpenses[index] = value;
    setFixedExpenses(updatedExpenses);
  };

  const addExpenseField = () => setFixedExpenses([...fixedExpenses, '']);
  const removeExpenseField = (index) => {
    if (fixedExpenses.length > 1) {
      setIsValidated(false);
      setFixedExpenses(fixedExpenses.filter((_, i) => i !== index));
    }
  };

  // בדיקה שכל השדות מלאים (כולל טלפון ומייל) והועלו קבצים
  const isReadyToCheck = 
    formData.idCard && formData.firstName && formData.lastName && 
    formData.phone && formData.email &&
    formData.maritalStatus && formData.age && formData.monthlyIncome && 
    formData.employmentSector && formData.seniorityYears && 
    formData.propertyStatus && formData.propertyPrice && 
    formData.selfEquity && formData.requestedYears  ;
  
  // פונקציית בדיקה פיננסית מול השרת
  const validateFinancialData = async () => {
    let activeErrors = [];
    const ageNum = Number(formData.age);
    const yearsNum = Number(formData.requestedYears);
    const propertyNum = Number(formData.propertyPrice);
    const equityNum = Number(formData.selfEquity);
    
    if (ageNum < 18 || ageNum > 80) activeErrors.push("❌ שגיאה: הגיל צריך להיות בין 18 ל-80.");
    if (ageNum + yearsNum > 80) activeErrors.push(`❌ שגיאה: שנות ההלוואה צריכות להיות קטנות לפחות ב-${(ageNum + yearsNum) - 80} שנים כדי לא לחרוג מגיל סיום 80.`);
    if ((propertyNum - equityNum) <= 150000) activeErrors.push("❌ שגיאה: הבנקים מסרבים לתת משכנתא להלוואה כ\"כ נמוכה (פחות מ-150,000 ₪).");
    
    let requiredEquity = 0;
    if (formData.propertyStatus === '1') requiredEquity = propertyNum * 0.25;
    else if (formData.propertyStatus === '0') requiredEquity = propertyNum * 0.30;
    else if (formData.propertyStatus === '2') requiredEquity = propertyNum * 0.50;

    if (equityNum < requiredEquity) activeErrors.push(`❌ שגיאה: ההון העצמי לא מספיק. לסוג עסקה זה נדרש הון עצמי של לפחות ${requiredEquity.toLocaleString()} ₪.`);

    if (activeErrors.length > 0) {
      activeErrors.forEach(err => alert(err));
      setIsValidated(false);
      return;
    }

    const currentTotalExpenses = fixedExpenses.reduce((sum, val) => sum + (Number(val) || 0), 0);
    try {
      const response = await fetch('http://localhost:5000/api/validate-repayment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, totalFixedExpenses: currentTotalExpenses })
      });
      const result = await response.json();
      
      if (!result.valid) {
        alert(`❌ הבדיקה נכשלה: ${result.error}`);
        setIsValidated(false);
      } else {
        alert("✅ הנתונים תקינים! כפתורי הפעולות והחישוב פתוחים.");
        setIsValidated(true);
      }
    } catch (err) {
      console.error(err);
      alert("שגיאה בתקשורת עם השרת.");
      setIsValidated(false);
    }
  };

  // פונקציה חדשה: קריאה לשרת לחישוב התמהיל האוטומטי
  const handleCalculateTamehil = async () => {
    const currentTotalExpenses = fixedExpenses.reduce((sum, val) => sum + (Number(val) || 0), 0);
    try {
      const response = await fetch('http://localhost:5000/api/generate-tamehil', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, totalFixedExpenses: currentTotalExpenses })
      });
      const result = await response.json();
      if (result.error) {
        alert(`❌ שגיאה בחישוב התמהיל: ${result.error}`);
      } else {
        setTamehilOutput(result);
        alert("✅ התמהיל חושב בהצלחה! התוצאה הודפסה גם ב-Console.");
        console.log("תוצאת תמהיל שהתקבלה מהמודל:", result);
      }
    } catch (err) {
      console.error(err);
      alert("שגיאה בחיבור לשרת לצורך הפקת תמהיל משכנתא.");
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  console.log("--- לחיצה על כפתור שמירה זוהתה ---");

  // בדיקה אם הולידציה עוברת
  console.log("האם הנתונים תקינים (isValidated):", isValidated);
  if (!isValidated) {
    console.warn("השמירה בוטלה: הולידציה נכשלה!");
    alert("לא ניתן לשמור: יש שגיאות בטופס");
    return;
  }

  const totalFixedExpenses = fixedExpenses.reduce((sum, val) => sum + (Number(val) || 0), 0);
  
  const dataToSave = { 
    ...formData, 
    userId: client?.userId,
    name: `${formData.firstName} ${formData.lastName}`,
    seniorityYears: Number(formData.seniorityYears),
    fixedExpenses: fixedExpenses,
    totalFixedExpenses: totalFixedExpenses,
    id: client?.id || Date.now(), 
    status: 'ממתין ליועץ'
  };

  console.log("שולחת נתונים לשרת:", dataToSave);

  try {
    const response = await fetch('http://127.0.0.1:5000/api/submit_application', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dataToSave),
    });

    console.log("השרת החזיר סטטוס:", response.status);

    if (!response.ok) {
        const errorData = await response.json();
        console.error("שגיאה מהשרת:", errorData);
        alert("שגיאה בשמירה: " + (errorData.error || "נכשל"));
        return;
    }

    const result = await response.json();
    console.log("הצלחה! התגובה מהשרת:", result);
    alert("הנתונים נשמרו בהצלחה!");
    
    // מעדכנים את ה-React רק אחרי שהכל הצליח
    onSave(dataToSave); 

  } catch (error) {
    console.error("קריסה בתקשורת עם השרת:", error);
    alert("לא הצלחתי להתחבר לשרת. תבדקי אם השרת מופעל.");
  }
};

  return (
    <div style={styles.massiveFormCard}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <Logo />
        <span style={styles.formModeBadge}>{client?.id ? 'מצב עדכון פרופיל' : 'טופס בקשת משכנתא - לקוח'}</span>
      </div>
      
      <h2 style={styles.cardTitle}>הזנת פרמטרים אישיים וכלכליים</h2>
      <p style={styles.cardSubtitle}>נא למלא את כל הנתונים ולהעלות קבצי PDF. כפתור הבדיקה ייפתח רק לאחר השלמת כל השדות.</p>

      <form onSubmit={handleSubmit}>
        <div style={styles.formSection}>
          <h3 style={styles.formSectionTitle}>👤 פרטים אישיים ויצירת קשר</h3>
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>תעודת זהות</label>
              <input type="text" name="idCard" value={formData.idCard} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>שם פרטי</label>
              <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>שם משפחה</label>
              <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} style={styles.input} />
            </div>
            
            {/* שדות חדשים: טלפון ומייל */}
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>מספר טלפון</label>
              <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="לדוגמה: 0501234567" style={styles.input} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>כתובת אימייל</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="example@mail.com" style={styles.input} />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>גיל הלווה</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>סטטוס אישי</label>
              <select name="maritalStatus" value={formData.maritalStatus} onChange={handleChange} style={styles.input}>
                <option value="">-- בחר סטטוס --</option>
                <option value="single">רווק/ה</option>
                <option value="married">נשוי/ה</option>
                <option value="divorced">גרוש/ה</option>
                <option value="widowed">אלמן/ה</option>
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>מספר ילדים מתחת לגיל 20</label>
              <input type="number" name="childrenUnder20" value={formData.childrenUnder20} onChange={handleChange} min="0" style={styles.input} />
            </div>
          </div>
        </div>

        {/* --- המשך החלקים הקיימים שלך בטופס --- */}
        <div style={styles.formSection}>
          <h3 style={styles.formSectionTitle}>💰 נתונים פיננסיים, תעסוקה ועסקת הנדל"ן</h3>
          <div style={styles.formGrid}>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>הכנסה חודשית נטו (₪)</label>
              <input type="number" name="monthlyIncome" value={formData.monthlyIncome} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>מגזר תעסוקתי</label>
              <select name="employmentSector" value={formData.employmentSector} onChange={handleChange} style={styles.input}>
                <option value="">-- בחר מגזר --</option>
                <option value="government_public">מגזר ציבורי ועובדי מדינה</option>
                <option value="high_tech">הייטק וטכנולוגיה</option>
                <option value="general_salaried">שכיר כללי</option>
                <option value="freelancer_business">עצמאי / בעל עסק</option>
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>ותק במקום העבודה (שנים)</label>
              <input type="number" name="seniorityYears" value={formData.seniorityYears} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>האם יש חריגות בחשבון?</label>
              <select name="hasBankAnomalies" value={formData.hasBankAnomalies} onChange={handleChange} style={styles.input}>
                <option value={0}>יש חריגות</option>
                <option value={1}>אין חריגות</option>
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>סוג עסקת נדל"ן</label>
              <select name="propertyStatus" value={formData.propertyStatus} onChange={handleChange} style={styles.input}>
                <option value="">-- בחר סוג נכס --</option>
                <option value="1">דירה ראשונה / יחידה</option>
                <option value="0">חלופית / משפרי דיור</option>
                <option value="2">דירה שנייה / להשקעה</option>
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>כספים עתידיים נזילים (קרן השתלמות וכד')</label>
              <input type="number" name="futureIncome" placeholder="הכנס סכום ב-₪ (או 0)" value={formData.futureIncome} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>שווי הנכס המבוקש (₪)</label>
              <input type="number" name="propertyPrice" value={formData.propertyPrice} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>הון עצמי קיים (₪)</label>
              <input type="number" name="selfEquity" value={formData.selfEquity} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.stylesLabel}>שנות הלוואה מבוקשות</label>
              <input type="number" name="requestedYears" value={formData.requestedYears} onChange={handleChange} style={styles.input} />
            </div>
          </div>
        </div>

        <div style={styles.formSection}>
          <h3 style={styles.formSectionTitle}>📉 תשלומים קבועים בכל חודש</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {fixedExpenses.map((expense, index) => (
              <div key={index} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input type="number" placeholder="סכום תשלום (₪)" value={expense} onChange={(e) => handleExpenseChange(index, e.target.value)} style={{...styles.input, flex: 1}} />
                {fixedExpenses.length > 1 && (
                  <button type="button" onClick={() => removeExpenseField(index)} style={{ backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '10px 14px', borderRadius: '8px', cursor: 'pointer' }}>X</button>
                )}
              </div>
            ))}
            <button type="button" onClick={addExpenseField} style={{ width: 'fit-content', backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', marginTop: '5px' }}>+ הוסף תשלום קבוע</button>
          </div>
        </div>


        {/* תצוגה זמנית של התמהיל המחושב אם קיים */}
        {tamehilOutput && (
          <div style={{...styles.formSection, backgroundColor: '#f0fdf4', border: '1px solid #10b981'}}>
            <h3 style={{color: '#166534', margin: '0 0 10px 0'}}>📊 תמהיל משכנתא אופטימלי שחושב:</h3>
            <p><strong>פריים:</strong> {tamehilOutput.summary.prime}% | <strong>משתנה:</strong> {tamehilOutput.summary.variable}% | <strong>קל"צ:</strong> {tamehilOutput.summary.kalatz}% | <strong>ק"צ:</strong> {tamehilOutput.summary.katz}%</p>
            <p><strong>החזר חודשי צפוי:</strong> ₪ {tamehilOutput.expected_monthly_payment.toLocaleString()}</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '25px' }}>
          <button type="button" onClick={validateFinancialData} disabled={!isReadyToCheck} style={{ ...styles.primaryButton, backgroundColor: isReadyToCheck ? '#eab308' : '#cbd5e1', color: isReadyToCheck ? '#1e293b' : '#94a3b8', cursor: isReadyToCheck ? 'pointer' : 'not-allowed', margin: 0, fontWeight: '800' }}>
            {isReadyToCheck ? '🔍 בדוק תקינות נתונים' : '🔒 יש למלא את כל השדות (כולל טלפון ומייל) ולהעלות קבצי PDF כדי לבדוק'}
          </button>
          
          <div style={{ display: 'flex', gap: '15px' }}>
            {/* כפתור חדש - חשב תמהיל משכנתא */}
            <button type="button" onClick={handleCalculateTamehil} disabled={!isValidated} style={{ ...styles.primaryButton, margin: 0, flex: 1, backgroundColor: isValidated ? '#3b82f6' : '#cbd5e1', color: isValidated ? 'white' : '#94a3b8', cursor: isValidated ? 'pointer' : 'not-allowed' }}>
              🤖 חשב תמהיל (XGBoost)
            </button>

            <button type="submit" disabled={!isValidated} style={{ ...styles.primaryButton, margin: 0, flex: 1.5, backgroundColor: isValidated ? '#10b981' : '#cbd5e1', color: isValidated ? 'white' : '#94a3b8', cursor: isValidated ? 'pointer' : 'not-allowed' }}>
              🚀 שליחה ושמירה ליועץ
            </button>
            <button type="button" onClick={onCancel} style={{ ...styles.secondaryButton, margin: 0, flex: 0.8 }}>ביטול</button>
          </div>
        </div>
      </form>
    </div>
  );
};
export default DataEntryScreen;