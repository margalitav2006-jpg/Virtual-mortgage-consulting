import React, { useState } from 'react'; // מייבאים גם את useState כי הרכיב משתמש במצב פנימי
import Logo from './Logo'; // מייבאים את הלוגו

const ChallengeScreen = ({ onAnswerSatisfied, onAnswerUnsatisfied, styles }) => {
  const [question, setQuestion] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  return (
    <div style={styles.mediumCard}>
      <Logo />
      <h2 style={{...styles.cardTitle, marginTop: '20px'}}>מערכת הסבר מודל (XAI)</h2>
      <p style={styles.cardSubtitle}>שאילתת מנוע החיזוי ובחינת תרחישים חלופיים של היועץ</p>

      {!isSubmitted ? (
        <div style={{textAlign: 'right'}}>
          <label style={styles.stylesLabel}>הצג את תמהיל היעד המועדף עליך ופרט את סיבת ההסתייגות:</label>
          <textarea 
            style={{...styles.textarea, minHeight: '120px'}} 
            placeholder="מדוע המודל הגביל את מסלול הפריים ל-33%?..." 
            value={question} 
            onChange={(e) => setQuestion(e.target.value)} 
          />
          <button 
            onClick={() => setIsSubmitted(true)} 
            disabled={question.trim().length === 0} 
            style={{...styles.primaryButton, opacity: question.trim().length ? 1 : 0.5}}
          >
            שליחת שאילתה למנוע הפיננסי
          </button>
        </div>
      ) : (
        <div style={{textAlign: 'right', marginTop: '20px'}}>
          <div style={styles.aiResponseBox}>
            <strong style={{color: '#4f46e5', display: 'block', marginBottom: '8px'}}>🤖 תגובת מערכת אופטימיזציה (XGBoost SHAP Engine):</strong>
            <p style={{fontSize: '14px', margin: 0, lineHeight: '1.5', color: '#334155'}}>
              "ניתוח ערכי ה-SHAP מראה כי הגבלת מסלול הפריים ל-33% התבצעה עקב רגישות גבוהה של פרופיל הלקוח לתנודות בריבית המשק..."
            </p>
          </div>
          <div style={styles.feedbackContainer}>
            <p style={{fontWeight: '600', fontSize: '14px', margin: '0 0 12px 0', textAlign: 'center'}}>האם הסבר המערכת סיפק אותך?</p>
            <div style={{display: 'flex', gap: '10px'}}>
              <button onClick={onAnswerSatisfied} style={styles.inlineSuccessButton}>✅ מספק (שמור תמהיל מקורי)</button>
              <button onClick={onAnswerUnsatisfied} style={styles.inlineDangerButton}>❌ לא מספק (עבור לתמהיל שלי)</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChallengeScreen;