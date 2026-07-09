import React from 'react';
import Logo from './Logo';
// הוספנו את styles כ-Prop כדי שהעיצובים של הכרטיס והטבלאות יעבדו פה מעולה
const ProposedSimulatorScreen = ({ onGoToReport, onRestart, styles }) => (
  <div style={styles.mediumCard}>
    <div style={{ textAlign: 'center', fontSize: '36px', marginBottom: '10px' }}>🛠️</div>
    <h2 style={styles.cardTitle}>תמהיל משכנתא מותאם (יועץ)</h2>
    <p style={styles.cardSubtitle}>מערכת עודכנה בהתאם לדריסת המודל על ידי היועץ המקצועי</p>
    
    <div style={{...styles.resultContainer, backgroundColor: '#fef2f2', borderColor: '#fca5a5'}}>
      <div style={styles.bankBadge}>
        <span>🏛️ גוף מימוני נבחר:</span>
        <strong style={{color: '#ef4444', fontSize: '16px'}}> בנק לאומי (עודכן ידנית)</strong>
      </div>
      <h4 style={{ margin: '15px 0 10px 0', color: '#1e293b' }}>הרכב מסלולים מעודכן:</h4>
      <div style={styles.trackRow}><span>מסלול פריים (P-0.5%)</span><strong style={{color: '#ef4444'}}>40% (₪ 400,000)</strong></div>
      <div style={styles.trackRow}><span>קבועה לא צמודה (קל"צ)</span><strong>30% (₪ 300,000)</strong></div>
      <div style={styles.trackRow}><span>משתנה כל 5 שנים צמודה</span><strong>30% (₪ 300,000)</strong></div>
      <div style={{...styles.totalSummary, borderTopColor: '#fca5a5'}}>
        <strong>סה"כ החזר חודשי חזוי חדש:</strong>
        <span style={{ color: '#ef4444', fontWeight: 'bold' }}> ₪ 5,340 / חודש</span>
      </div>
    </div>

    <button onClick={() => onGoToReport('custom')} style={styles.reportExportButton}>📄 הפקת דוח תמהיל רשמי ללקוח</button>
    <button onClick={onRestart} style={styles.primaryButton}>אישור סופי וחזרה לדשבורד</button>
  </div>
);

export default ProposedSimulatorScreen;