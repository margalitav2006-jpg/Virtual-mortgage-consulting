import React, { useState } from 'react';
import Logo from './Logo';
const UploadDataScreen = ({ onCalculateSuccess, userName = 'חני כהן', styles: appStyles }) => {
  const [files, setFiles] = useState({
    bank: null,
    payslip: null,
    creditReport: null
  });
  const [isLoading, setIsLoading] = useState(false);
  const [hoveredBox, setHoveredBox] = useState(null);

  // מיזוג העיצובים מ-App.jsx יחד עם התאמות אישיות למסך העלאה
  const styles = {
    card: appStyles?.mediumCard || {
      backgroundColor: 'white', padding: '45px', borderRadius: '16px', width: '100%', maxWidth: '920px', margin: '0 auto', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.03)', boxSizing: 'border-box'
    },
    title: appStyles?.cardTitle || { fontSize: '26px', fontWeight: '700', color: '#1e293b', margin: 0, textAlign: 'right' },
    subtitle: appStyles?.cardSubtitle || { fontSize: '15px', color: '#64748b', marginBottom: '25px', textAlign: 'right' },
    primaryButton: appStyles?.primaryButton || { width: '100%', padding: '14px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '20px', fontSize: '15px' },
    
    // גריד רספונסיבי שמתאים לרוחב ה-Card הכללי של האפליקציה
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
      gap: '20px',
      width: '100%',
      marginBottom: '35px',
      boxSizing: 'border-box'
    },
    
    // תיבת העלאה המבוססת על ה-dropzone של האפליקציה
    uploadBox: {
      border: '2px dashed #cbd5e1',
      padding: '30px 20px',
      borderRadius: '12px',
      textAlign: 'center',
      backgroundColor: '#f8fafc',
      cursor: 'pointer',
      transition: 'all 0.2s ease-in-out',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '200px',
      boxSizing: 'border-box'
    },
    boxHover: {
      borderColor: '#4f46e5', // צבע האינדיגו של האפליקציה בריחוף
      backgroundColor: '#f5f3ff',
    },
    boxSuccess: {
      borderColor: '#10b981', // צבע הירוק של האפליקציה בהצלחה
      backgroundColor: '#f0fdf4'
    },
    iconWrapper: {
      width: '48px',
      height: '48px',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#ffffff',
      border: '1px solid #e2e8f0',
      marginBottom: '15px',
      color: '#64748b',
      transition: 'all 0.2s'
    },
    boxTitle: { fontSize: '15px', fontWeight: '700', color: '#1e293b', margin: '0 0 6px 0', textAlign: 'center' },
    boxDesc: { fontSize: '12px', color: '#64748b', margin: 0, lineHeight: '1.4', textAlign: 'center' },
    
    // אלמנטים למצב קובץ נבחר
    successBadge: { width: '40px', height: '40px', backgroundColor: '#10b981', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContext: 'center', fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', justifyContent: 'center' },
    successText: { fontSize: '13px', fontWeight: '700', color: '#065f46', margin: '0 0 4px 0' },
    fileName: { fontSize: '12px', color: '#475569', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: '0 0 10px 0', direction: 'ltr' },
    changeLink: { fontSize: '12px', color: '#4f46e5', textDecoration: 'underline', fontWeight: '600' },
    
    buttonWrapper: { display: 'flex', justifyContent: 'center', marginTop: '20px' },
    submitButtonCustom: { maxWidth: '340px', margin: '0 auto' }
  };

  const handleFileChange = (e, type) => {
    if (e.target.files && e.target.files[0]) {
      setFiles({ ...files, [type]: e.target.files[0] });
    }
  };

  const handleCalculate = async () => {
    if (!files.bank || !files.payslip || !files.creditReport) {
      alert("אנא העלי את כל שלושת הקבצים לפני החישוב.");
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('bank_file', files.bank);
      formData.append('payslip_file', files.payslip);
      formData.append('credit_report', files.creditReport);

      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        body: formData
      });

      const results = await response.json();

      if (!response.ok) {
        throw new Error(results.error || 'שגיאה כללית בשרת');
      }

      onCalculateSuccess(results);

    } catch (error) {
      console.error("שגיאה בניתוח הנתונים:", error);
      alert(`אירעה שגיאה: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const renderUploadBox = (type, title, description, iconSvg) => {
    const file = files[type];
    const isHovered = hoveredBox === type;

    const dynamicBoxStyle = {
      ...styles.uploadBox,
      ...(file ? styles.boxSuccess : isHovered ? styles.boxHover : {})
    };

    return (
      <label 
        style={dynamicBoxStyle}
        onMouseEnter={() => setHoveredBox(type)}
        onMouseLeave={() => setHoveredBox(null)}
      >
        <input 
          type="file" 
          accept=".pdf,.csv"
          onChange={(e) => handleFileChange(e, type)}
          style={{ display: 'none' }} 
        />
        
        {file ? (
          <>
            <div style={styles.successBadge}>✓</div>
            <p style={styles.successText}>הקובץ נקלט בהצלחה</p>
            <p style={styles.fileName}>{file.name}</p>
            <span style={styles.changeLink}>החלף מסמך</span>
          </>
        ) : (
          <>
            <div style={{
              ...styles.iconWrapper,
              color: isHovered ? '#4f46e5' : '#64748b',
              borderColor: isHovered ? '#c7d2fe' : '#e2e8f0'
            }}>
              {iconSvg}
            </div>
            <p style={styles.boxTitle}>{title}</p>
            <p style={styles.boxDesc}>{description}</p>
          </>
        )}
      </label>
    );
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>
        שלום <span style={{ color: '#4f46e5' }}>{userName}</span>, הכניסי את נתונייך
      </h2>
      <p style={styles.subtitle}>
        על מנת לבצע ניתוח פיננסי מדויק ולבנות עבורך את תמהיל המשכנתא האופטימלי, אנא העלי את שלושת המסמכים הבאים:
      </p>
      
      <div style={styles.grid}>
        {renderUploadBox(
          'bank',
          '1. קובץ עו"ש בנקאי',
          'דוח תנועות בנק של 3 החודשים האחרונים (PDF/CSV)',
          <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '24px', height: '24px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        )}

        {renderUploadBox(
          'payslip',
          '2. תלושי שכר',
          'תלושי שכר אחרונים ממקום העבודה (קובץ PDF נקי)',
          <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '24px', height: '24px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )}

        {renderUploadBox(
          'creditReport',
          '3. דוח ריכוז נתונים',
          'דוח נתוני אשראי מלא או תעודת זהות בנקאית',
          <svg xmlns="http://www.w3.org/2000/svg" style={{ width: '24px', height: '24px' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10a2 2 0 01-2 2h-2a2 2 0 01-2-2zm9 5h4v-3h-4v3zm0-3h4V9h-4v9zm0-9h4V4h-4v3z" />
          </svg>
        )}
      </div>

      <div style={styles.buttonWrapper}>
        <button 
          onClick={handleCalculate}
          disabled={isLoading}
          style={{
            ...styles.primaryButton,
            ...styles.submitButtonCustom,
            backgroundColor: isLoading ? '#cbd5e1' : '#4f46e5',
            color: isLoading ? '#94a3b8' : 'white',
            cursor: isLoading ? 'not-allowed' : 'pointer'
          }}
        >
          {isLoading ? 'מנתח נתונים, נא להמתין...' : '🚀 בצע ניתוח וחשב נתונים'}
        </button>
      </div>
    </div>
  );
};

export default UploadDataScreen;