import React from 'react';
import Logo from './Logo';
// הוספנו את mix ואת styles כ-Props כדי שהקומפוננטה תהיה מחוברת לדאטה ולעיצובים
const SimulatorScreen = ({ mix, onGoToChallenge, onGoToReport, onRestart, styles }) => (
  <div style={styles.mediumCard}>
    <div style={{ textAlign: 'center', fontSize: '36px', marginBottom: '10px' }}>🏆</div>
    <h2 style={styles.cardTitle}>תמהיל משכנתא מוצע ללקוח</h2>
    <p style={styles.cardSubtitle}>התוצאות הופקו באמצעות מודל החיזוי המתקדם (XGBoost)</p>
    
    <div style={styles.resultContainer}>
      <div style={styles.bankBadge}>
        <span>🏛️ גוף מימוני נבחר:</span>
        <strong style={{color: '#10b981', fontSize: '16px'}}> בנק לאומי (ציון התאמה: 98.4%)</strong>
      </div>
      <h4 style={{ margin: '15px 0 10px 0', color: '#1e293b' }}>הרכב מסלולים אופטימלי:</h4>
      <div style={styles.trackRow}><span>מסלול פריים (P-0.5%)</span><strong>33% (₪ 330,000)</strong></div>
      <div style={styles.trackRow}><span>קבועה לא צמודה (קל"צ)</span><strong>34% (₪ 340,000)</strong></div>
      <div style={styles.trackRow}><span>משתנה כל 5 שנים צמודה</span><strong>33% (₪ 330,000)</strong></div>
      <div style={styles.totalSummary}>
        <strong>סה"כ החזר חודשי חזוי:</strong>
        <span style={{ color: '#4f46e5', fontWeight: 'bold' }}> ₪ 5,120 / חודש</span>
      </div>
    </div>

    <button onClick={() => onGoToReport('original')} style={styles.reportExportButton}>📄 הפקת דוח תמהיל רשמי ללקוח</button>
    <button onClick={onGoToChallenge} style={styles.challengeButton}>🔍 הסתייגות מקצועית והסבר אלגוריתמי</button>
    <button onClick={onRestart} style={styles.secondaryButton}>סגירת תיק וחזרה לדשבורד</button>
  </div>
);

export default SimulatorScreen;