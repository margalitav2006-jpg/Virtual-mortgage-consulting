import React from 'react';
import Logo from './Logo';

const AnalysisScreen = ({ client, onGoToSimulator, styles }) => {
  // --- חישובים דינמיים "מאחורי הקלעים" על בסיס נתוני הלקוח האמיתיים ---
  const propertyPrice = Number(client?.propertyPrice) || 0;
  const selfEquity = Number(client?.selfEquity) || 0;
  const mortgageAmount = propertyPrice - selfEquity;
  
  // 1. חישוב אחוז מימון
  const ltvPercentage = propertyPrice > 0 ? Math.round((mortgageAmount / propertyPrice) * 100) : 0;
  
  // 2. חישוב יחס החזר חזוי (לפי הערכה שמרנית של החזר חודשי)
  const netIncome = Number(client?.monthlyIncome) || Number(client?.monthlyIncomeNet) || 1;
  const estimatedRepayment = propertyPrice > 0 ? Math.round(mortgageAmount * 0.005) : 0; // הערכת אצבע: 500 ש"ח לכל 100k
  const ptiPercentage = Math.round((estimatedRepayment / netIncome) * 100);

  // פונקציות עזר לקביעת צבעים לפי רמת סיכון של בנק ישראל
  const getLtvColor = (val) => {
    if (val <= 45) return '#10b981'; // ירוק - מעולה
    if (val <= 60) return '#f59e0b'; // צהוב - בינוני
    return '#ef4444'; // אדום - סיכון גבוה
  };

  const getPtiColor = (val) => {
    if (val <= 33) return '#10b981'; // ירוק - בטוח
    if (val <= 40) return '#f59e0b'; // צהוב - גבולי
    return '#ef4444'; // אדום - חנק אשראי
  };

  // --- יצירת רשימת תובנות חכמות מבוססות חוקים פיננסיים ---
  const insights = [];
  
  if (Number(client?.childrenUnder20) >= 4) {
    insights.push({
      type: 'warning',
      text: `👨‍👩‍👧‍👦 משפחה ברוכת ילדים (${client.childrenUnder20} ילדים): הבנקים יקטינו את ההכנסה הפנויה בגלל 'הוצאות מחיה מינימליות' גבוהות מהרגיל.`,
      color: '#f59e0b'
    });
  }
  
  if (Number(client?.seniorityYears) < 2 && client?.employmentSector === 'עצמאי') {
    insights.push({
      type: 'danger',
      text: `💼 עצמאי עם ותק קצר (${client.seniorityYears} שנים): דרושות שתי שומות מס מלאות, התיק עלול להיתקל בקשיים בחיתום.`,
      color: '#ef4444'
    });
  }

  if (client?.hasBankAnomalies || Number(client?.hasBankAnomalies) === 1) {
    insights.push({
      type: 'danger',
      text: `⚠️ נורת אזהרה: חולצו אנומליות/חזרות מדפי החשבון. נדרש הסבר מנומק היטב לבנקאי!`,
      color: '#ef4444'
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: 'success',
      text: `✅ פרופיל אישי יציב: לא אותרו נורות אזהרה חריגות בנתוני הרקע התעסוקתיים והאישיים.`,
      color: '#10b981'
    });
  }

  // נתוני תזרים קבועים (גרף המקור שלך)
  const dataPoints = [
    { month: 'ינואר', income: netIncome ? netIncome - 1200 : 18500, expenses: 12200 },
    { month: 'פברואר', income: netIncome ? netIncome - 500 : 19200, expenses: 11800 },
    { month: 'מרץ', income: netIncome ? netIncome - 800 : 18900, expenses: 13100 },
    { month: 'אפריל', income: netIncome ? netIncome + 1800 : 21500, expenses: 12500 },
    { month: 'מאי', income: netIncome ? netIncome + 100 : 19800, expenses: 12000 },
    { month: 'יוני', income: netIncome || 20400, expenses: 11900 },
  ];
  const maxValue = Math.max(...dataPoints.map(d => d.income)) + 5000;

  // --- פונקציית חישוב התמהיל בלחיצה ---
  const handleCalculateMix = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/calculate_mix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(client)
      });
      if (!response.ok) throw new Error('שגיאה בחישוב');
      const result = await response.json();
      onGoToSimulator(result.tamehil);
    } catch (error) {
      console.error(error);
      alert("שגיאה בחישוב התמהיל");
    }
  };

  return (
    <div style={{ ...styles.wideCard, maxWidth: '900px', margin: '0 auto', direction: 'rtl', padding: '30px' }}>
      <Logo />
      <h2 style={{...styles.cardTitle, marginTop: '20px'}}>ניתוח חיתום פיננסי ומדדי סף: {client?.name}</h2>
      <p style={styles.cardSubtitle}>שקלול נתוני עו"ש, אסמכתאות ומגבלות רגולטוריות של בנק ישראל</p>
      
      {/* 🌟 1. חלק חדש: מדדי סיכון בנקאיים (מאחורי הקלעים שיוצאים לאור!) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '35px', marginTop: '20px' }}>
        
        {/* מד אחוז מימון */}
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', backgroundColor: '#f9fafb' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontWeight: '600', color: '#374151' }}>🎯 שיעור מימון מבוקש (LTV)</span>
            <strong style={{ color: getLtvColor(ltvPercentage), fontSize: '1.2rem' }}>{ltvPercentage}%</strong>
          </div>
          {/* סרגל התקדמות צבעוני */}
          <div style={{ width: '100%', height: '12px', backgroundColor: '#e5e7eb', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(ltvPercentage, 100)}%`, height: '100%', backgroundColor: getLtvColor(ltvPercentage), transition: 'width 0.5s' }} />
          </div>
          <span style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '5px', display: 'block' }}>
            סך הלוואה: ₪{mortgageAmount.toLocaleString()} מתוך שווי נכס ₪{propertyPrice.toLocaleString()}
          </span>
        </div>

        {/* מד יחס החזר מההכנסה */}
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', backgroundColor: '#f9fafb' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontWeight: '600', color: '#374151' }}>📉 יחס החזר חזוי מההכנסה (PTI)</span>
            <strong style={{ color: getPtiColor(ptiPercentage), fontSize: '1.2rem' }}>{ptiPercentage}%</strong>
          </div>
          {/* סרגל התקדמות צבעוני */}
          <div style={{ width: '100%', height: '12px', backgroundColor: '#e5e7eb', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(ptiPercentage, 100)}%`, height: '100%', backgroundColor: getPtiColor(ptiPercentage), transition: 'width 0.5s' }} />
          </div>
          <span style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '5px', display: 'block' }}>
            החזר משוער: ~₪{estimatedRepayment.toLocaleString()} מתוך הכנסה נטו ₪{netIncome.toLocaleString()}
          </span>
        </div>

      </div>

      {/* 🌟 2. חלק חדש: תיבת תובנות והתרעות מבוססת חוקים */}
      <div style={{ backgroundColor: '#f3f4f6', padding: '20px', borderRadius: '12px', marginBottom: '35px' }}>
        <h4 style={{ margin: '0 0 10px 0', color: '#1f2937', fontSize: '1rem', fontWeight: 'bold' }}>🧠 תובנות חיתום קריטיות ליועץ:</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {insights.map((insight, idx) => (
            <div key={idx} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              padding: '10px 15px', 
              backgroundColor: '#fff', 
              borderRadius: '8px',
              borderRight: `4px solid ${insight.color}`,
              boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
            }}>
              <span style={{ fontSize: '0.95rem', color: '#374151' }}>{insight.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* מדדים מהסוג המקורי שלך (רק מעוצבים יפה יותר) */}
      <div style={styles.metricsGrid}>
        <div style={styles.metricCard}>
          <span style={styles.metricLabel}>ממוצע הכנסות נטו</span>
          <strong style={{...styles.metricValue, color: '#10b981'}}>₪ {netIncome.toLocaleString()}</strong>
        </div>
        <div style={styles.metricCard}>
          <span style={styles.metricLabel}>ממוצע הוצאות קבועות</span>
          <strong style={{...styles.metricValue, color: '#ef4444'}}>₪ {(Number(client?.totalFixedExpenses) || 12250).toLocaleString()}</strong>
        </div>
        <div style={styles.metricCard}>
          <span style={styles.metricLabel}>כושר החזר חופשי חודשי</span>
          <strong style={{...styles.metricValue, color: '#4f46e5'}}>₪ {(netIncome - (Number(client?.totalFixedExpenses) || 12250)).toLocaleString()}</strong>
        </div>
      </div>

      {/* הגרף המקורי שלך */}
      <div style={{...styles.chartWrapper, marginTop: '30px'}}>
        <div style={styles.chartYAxis}><span>₪{Math.round(maxValue/1000)}K</span><span>₪{Math.round(maxValue/2/1000)}K</span><span>0</span></div>
        <div style={styles.chartBarsArea}>
          {dataPoints.map((item, index) => (
            <div key={index} style={styles.chartColumn}>
              <div style={styles.barsGroup}>
                <div style={{ ...styles.barSingle, backgroundColor: '#10b981', height: `${(item.income / maxValue) * 100}%` }}>
                  <span style={styles.barTooltip}>₪{(item.income/1000).toFixed(1)}K</span>
                </div>
                <div style={{ ...styles.barSingle, backgroundColor: '#ef4444', height: `${(item.expenses / maxValue) * 100}%` }}>
                  <span style={styles.barTooltip}>₪{(item.expenses/1000).toFixed(1)}K</span>
                </div>
              </div>
              <span style={styles.chartXLabel}>{item.month}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{...styles.legendContainer, marginBottom: '35px'}}>
        <div style={styles.legendItem}><span style={{...styles.legendDot, backgroundColor: '#10b981'}}></span>הכנסות חודשיות</div>
        <div style={styles.legendItem}><span style={{...styles.legendDot, backgroundColor: '#ef4444'}}></span>הוצאות חודשיות</div>
      </div>

      {/* כפתור הפעלת ה-ML המרכזי */}
      <button onClick={handleCalculateMix} style={{...styles.primaryButton, width: '100%', padding: '16px', fontSize: '1.1rem', background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)', boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)'}}>
        🤖 הרץ מודל אופטימיזציה ובנה תמהיל מומלץ
      </button>
    </div>
  );
};

export default AnalysisScreen;