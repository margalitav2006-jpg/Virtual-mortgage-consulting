import React, { useState } from 'react';
import ChatWindow from './ChatWindow'; // 🌟 ייבוא רכיב הצ'אט החדש
import Logo from './Logo';
// שינינו את הפרופ הראשון ל-onNavigateToUploadData
const ClientPortal = ({ onNavigateToUploadData, onNavigateToViewMix, userName, currentUserId }) => {
  // 🌟 סטייט מקומי לשליטה על פתיחה וסגירה של הצ'אט
  const [showChat, setShowChat] = useState(false);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>שלום {userName}, ברוך הבא</h1>
      <p style={styles.subtitle}>מה תרצה לעשות היום?</p>

      <div style={styles.buttonGroup}>
        {/* 🌟 הכפתור עודכן! קורא לפונקציה החדשה והטקסט שונה בהתאם */}
        <button style={styles.mainButton} onClick={onNavigateToUploadData}>
          📂 העלאת נתונים פיננסיים
        </button>
        <button style={styles.secondaryButton} onClick={onNavigateToViewMix}>
          📊 צפייה בתמהיל שלי
        </button>
        
        {/* 🌟 כפתור פתיחת צ'אט מעוצב התואם למערכת */}
        <button 
          style={{ ...styles.mainButton, backgroundColor: '#0f172a' }} 
          onClick={() => setShowChat(!showChat)}
        >
          {showChat ? '✕ סגור שיחה' : '💬 שוחח עם יועץ'}
        </button>
      </div>

      {/* 🌟 הצגת חלונית הצ'אט מול יועץ המערכת (מזהה 1) */}
      {showChat && (
        <ChatWindow 
          currentUserId={currentUserId} 
          receiverId={3} 
          receiverName="יועץ המשכנתאות שלך" 
          onClose={() => setShowChat(false)} 
        />
      )}
    </div>
  );
};

// סגנונות בסיסיים
const styles = {
  container: { textAlign: 'center', padding: '50px', fontFamily: 'Arial' },
  title: { color: '#1e293b' },
  subtitle: { color: '#64748b', marginBottom: '30px' },
  buttonGroup: { display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' },
  mainButton: { padding: '15px 30px', fontSize: '18px', backgroundColor: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', width: '250px' },
  secondaryButton: { padding: '15px 30px', fontSize: '18px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', width: '250px' }
};

export default ClientPortal;