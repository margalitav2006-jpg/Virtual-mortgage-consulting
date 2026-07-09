import React, { useState } from 'react';
import Logo from './Logo';

const MixResultScreen = ({ mixData, onBack, styles: existingStyles }) => {
  const [showDebug, setShowDebug] = useState(false);

  // הגנת טעינה במקרה שהנתונים עדיין לא הגיעו
  if (!mixData) {
    return <div style={{ textDirection: 'rtl', textAlign: 'center', padding: '50px' }}>טוען את תמהיל המשכנתא...</div>;
  }

  const { client_name, summary, expected_monthly_payment, debug_features } = mixData;

  // מיפוי של המסלולים לעברית עם צבעים ייחודיים לכל מסלול
  const trackDetails = [
    { key: 'prime', name: 'מסלול פריים (Prime)', value: summary?.prime || 0, color: '#3b82f6' }, // כחול
    { key: 'kalatz', name: 'קבועה לא צמודה (קל"צ)', value: summary?.kalatz || 0, color: '#10b981' }, // ירוק
    { key: 'katz', name: 'קבועה צמודה (ק"צ)', value: summary?.katz || 0, color: '#f59e0b' }, // כתום
    { key: 'variable', name: 'מסלול משתנה', value: summary?.variable || 0, color: '#ec4899' }, // ורוד
  ];

  // עיצובים מקומיים לשדרוג הנראות
  const localStyles = {
    container: {
      maxWidth: '800px',
      margin: '0 auto',
      padding: '30px',
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
      fontFamily: 'system-ui, sans-serif',
      direction: 'rtl'
    },
    heroCard: {
      background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
      color: '#ffffff',
      padding: '25px',
      borderRadius: '12px',
      textAlign: 'center',
      marginBottom: '30px',
      boxShadow: '0 4px 15px rgba(49, 46, 129, 0.2)'
    },
    paymentAmount: {
      fontSize: '3rem',
      fontWeight: 'bold',
      color: '#34d399', // ירוק זוהר בהיר שקופץ לעין
      margin: '10px 0',
      display: 'block'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px',
      marginBottom: '30px'
    },
    trackCard: {
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      padding: '20px',
      backgroundColor: '#f9fafb',
      position: 'relative',
      overflow: 'hidden'
    },
    progressBarBackground: {
      width: '100%',
      height: '10px',
      backgroundColor: '#e5e7eb',
      borderRadius: '5px',
      marginTop: '12px',
      overflow: 'hidden'
    },
    debugSection: {
      marginTop: '40px',
      borderTop: '1px solid #e5e7eb',
      paddingTop: '20px'
    },
    debugBtn: {
      background: 'none',
      border: 'none',
      color: '#6b7280',
      cursor: 'pointer',
      fontSize: '0.9rem',
      textDecoration: 'underline'
    }
  };

  return (
    <div style={localStyles.container}>
      <Logo />
      
      <div style={{ textAlign: 'center', marginBottom: '20px', marginTop: '20px' }}>
        <h2 style={{ color: '#111827', margin: 0 }}>תמהיל משכנתא אופטימלי חזוי</h2>
        <p style={{ color: '#6b7280', marginTop: '5px' }}>הופק באמצעות מודל XGBoost עבור: <strong>{client_name || 'לקוח'}</strong></p>
      </div>

      {/* כרטיס ה-Hero הראשי: ההחזר החודשי הצפוי */}
      <div style={localStyles.heroCard}>
        <span style={{ fontSize: '1.1rem', opacity: 0.9, letterSpacing: '0.5px' }}>החזר חודשי משוער כולל</span>
        <strong style={localStyles.paymentAmount}>
          ₪{Number(expected_monthly_payment).toLocaleString()}
        </strong>
        <span style={{ fontSize: '0.85rem', opacity: 0.75 }}>*ההחזר מחושב על בסיס הנתונים הפיננסיים והנכס שנבחרו</span>
      </div>

      <h3 style={{ color: '#374151', marginBottom: '15px' }}>חלוקת מסלולי המשכנתא (סה"כ {summary?.total_allocated || 100}%):</h3>
      
      {/* גריד כרטיסי המסלולים */}
      <div style={localStyles.grid}>
        {trackDetails.map((track) => (
          <div key={track.key} style={localStyles.trackCard}>
            {/* קו דקורטיבי בצבע המסלול בצד הכרטיס */}
            <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '5px', backgroundColor: track.color }} />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: '600', color: '#1f2937' }}>{track.name}</span>
              <span style={{ fontWeight: 'bold', color: track.color, fontSize: '1.25rem' }}>{track.value}%</span>
            </div>
            
            {/* פילטר פנימי / בר התקדמות ויזואלי */}
            <div style={localStyles.progressBarBackground}>
              <div style={{ 
                width: `${track.value}%`, 
                height: '100%', 
                backgroundColor: track.color,
                borderRadius: '5px',
                transition: 'width 0.5s ease-in-out'
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* כפתורי פעולה */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
        <button onClick={onBack} style={{
          padding: '12px 25px',
          backgroundColor: '#ef4444',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          fontWeight: 'bold',
          cursor: 'pointer'
        }}>
          חזרה לניתוח
        </button>
      </div>

      {/* אזור דיבוג נפתח מוסתר ליועץ */}
      <div style={localStyles.debugSection}>
        <button style={localStyles.debugBtn} onClick={() => setShowDebug(!showDebug)}>
          {showDebug ? '🔽 הסתר נתוני דיבוג מודל ML' : '▶️ הצג נתוני דיבוג מודל ML (Debug Features)'}
        </button>
        
        {showDebug && (
          <div style={{ 
            backgroundColor: '#f3f4f6', 
            padding: '15px', 
            borderRadius: '8px', 
            marginTop: '10px',
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            direction: 'ltr',
            textAlign: 'left'
          }}>
            <strong>Model Input Vector (debug_features):</strong>
            <pre style={{ margin: '5px 0 0 0' }}>{JSON.stringify(debug_features, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default MixResultScreen;