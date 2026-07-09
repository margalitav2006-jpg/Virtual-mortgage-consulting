import React from 'react';
import Logo from './Logo'; // מייבא את הלוגו ששמרת בתיקייה

const ClientReportScreen = ({ client, mixType, onBack, styles }) => {
  const isCustom = mixType === 'custom';
  const today = new Date().toLocaleDateString('he-IL');

  return (
    <div style={styles.reportPaperContainer}>
      <div style={styles.reportActionBar} className="no-print">
        <button onClick={onBack} style={styles.secondarySmallButton}>⬅️ חזרה למערכת</button>
        <button onClick={() => window.print()} style={styles.printButton}>🖨️ הדפסת מסמך / שמירה כ-PDF</button>
      </div>

      <div style={styles.reportPaperBody}>
        <div style={styles.reportHeader}>
          <Logo />
          <div style={{ textAlign: 'left', fontSize: '13px', color: '#64748b' }}>
            <div><strong>תאריך הפקה:</strong> {today}</div>
            <div><strong>מזהה תיק:</strong> OM-{Math.floor(100000 + Math.random() * 900000)}</div>
          </div>
        </div>

        <hr style={styles.divider} />

        <div style={{ margin: '30px 0', textAlign: 'right' }}>
          <h1 style={styles.reportMainTitle}>פרוטוקול הצעה ותמהיל משכנתא מומלץ</h1>
          <p style={{ fontSize: '15px', color: '#334155', marginTop: '10px' }}>
            לכבוד: <strong>{client?.name || 'ישראל ישראלי'}</strong><br />
            שלום רב,<br />
            בהמשך לניתוח מעמיק של תזרים המזומנים המנורמל ונתוני האשראי שהתקבלו במערכת <strong>OptiMortgage</strong>, להלן מתווה הרכב המסלולים האופטימלי שגובש עבורכם:
          </p>
        </div>

        <table style={styles.reportTable}>
          <thead>
            <tr style={styles.reportTableHeader}>
              <th style={styles.tableCell}>מסלול משכנתא</th>
              <th style={styles.tableCell}>אחוז מהתמהיל</th>
              <th style={styles.tableCell}>סכום במזומן</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={styles.tableCell}>מסלול פריים (P-0.5%)</td>
              <td style={styles.tableCell}>{isCustom ? '40%' : '33%'}</td>
              <td style={styles.tableCell}>{isCustom ? '₪ 400,000' : '₪ 330,000'}</td>
            </tr>
            <tr>
              <td style={styles.tableCell}>קבועה לא צמודה (קל"צ)</td>
              <td style={styles.tableCell}>{isCustom ? '30%' : '34%'}</td>
              <td style={styles.tableCell}>{isCustom ? '₪ 300,000' : '₪ 340,000'}</td>
            </tr>
            <tr>
              <td style={styles.tableCell}>משתנה כל 5 שנים צמודה</td>
              <td style={styles.tableCell}>{isCustom ? '30%' : '33%'}</td>
              <td style={styles.tableCell}>{isCustom ? '₪ 300,000' : '₪ 330,000'}</td>
            </tr>
            <tr style={{ backgroundColor: '#f8fafc', fontWeight: 'bold' }}>
              <td style={styles.tableCell}>סה"כ כולל</td>
              <td style={styles.tableCell}>100%</td>
              <td style={styles.tableCell}>₪ 1,000,000</td>
            </tr>
          </tbody>
        </table>

        <div style={styles.reportSummaryBox}>
          <div><strong>גוף מימוני מומלץ:</strong> בנק לאומי לישראל בע"מ</div>
          <div style={{ marginTop: '8px', fontSize: '18px', color: '#1e293b' }}>
            <strong>אומדן החזר חודשי חזוי:</strong> <span style={{ color: '#4f46e5', fontWeight: '800' }}>{isCustom ? '₪ 5,340' : '₪ 5,120'} / חודש</span>
          </div>
        </div>

        <div style={{ marginTop: '50px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>
          * המסמך הופק באמצעות מערכת תומכת החלטה מבוססת אלגוריתמיקה מתקדמת. אין לראות במסמך זה אישור עקרוני סופי מטעם הבנק.
        </div>
      </div>
    </div>
  );
};

export default ClientReportScreen;