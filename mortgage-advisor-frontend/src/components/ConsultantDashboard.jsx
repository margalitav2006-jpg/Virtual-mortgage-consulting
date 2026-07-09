import React, { useState } from 'react';
import ChatWindow from './ChatWindow'; // 🌟 ייבוא רכיב הצ'אט החדש
import Logo from './Logo';
const ConsultantDashboard = ({ clients = [], onSelectClient, onEditClient, onCreateNew, styles, currentUserId }) => {
  // 🌟 סטייט לשמירת הלקוח שאיתו היועץ מתכתב כרגע
  const [activeChatClient, setActiveChatClient] = useState(null);

  return (
    <div style={styles.dashboardContainer}>
      <div style={styles.mainDashboardCard}>
        <div style={styles.dashboardCardHeader}>
          <div style={{ textAlign: 'right' }}>
            <h2 style={styles.dashboardMainTitle}>ניהול תיקי לקוחות</h2>
            <p style={styles.dashboardSubtitle}>מעקב תזרים מזומנים, מסמכים וסטטוס תמהילים לפרויקט</p>
          </div>
          <button onClick={onCreateNew} style={styles.dashboardCreateButton}>
            <span style={{ marginLeft: '6px', fontSize: '16px' }}>+</span> יצירת תיק לקוח חדש
          </button>
        </div>

        <div style={styles.statsGrid}>
          <div style={{ ...styles.statCard, borderRight: '4px solid #6366f1' }}>
            <span style={styles.statLabel}>תיקים בטיפול פעיל</span>
            <strong style={styles.statNumber}>{clients.length}</strong>
          </div>
          <div style={{ ...styles.statCard, borderRight: '4px solid #eab308' }}>
            <span style={styles.statLabel}>ממתינים לעיבוד קבצים</span>
            <strong style={styles.statNumber}>0</strong>
          </div>
          <div style={{ ...styles.statCard, borderRight: '4px solid #10b981' }}>
            <span style={styles.statLabel}>תמהילים שהופקו החודש</span>
            <strong style={styles.statNumber}>12</strong>
          </div>
        </div>

        <div style={{ marginTop: '35px', textAlign: 'right' }}>
          <h3 style={styles.tableSectionTitle}>לקוחות קיימים במערכת</h3>
          <div style={styles.premiumTable}>
            <div style={styles.tableHeaderRow}>
              <div style={{ flex: 1.5 }}>שם הלקוח</div>
              <div style={{ flex: 1.5 }}>דואר אלקטרוני</div>
              <div style={{ flex: 1.2 }}>סיסמה</div>
              <div style={{ flex: 1, textAlign: 'center' }}>סטטוס תיק</div>
              <div style={{ flex: 2.5, textAlign: 'left' }}>פעולות ניהול</div> {/* 🌟 הרחבנו מעט את הרווח בשביל הכפתור החדש */}
            </div>

            {clients.map((client, index) => (
              <div key={`${client.id}-${index}`} style={styles.tableDataRow}>
                <div style={{ flex: 1.5, fontWeight: '600', color: '#1e293b' }}>
                  {client.name}
                </div>

                <div style={{ flex: 1.5, color: '#4f5e71', fontSize: '14px' }}>
                  {client.email}
                </div>

                <div style={{ flex: 1.2, color: '#d97706', fontWeight: 'bold', fontSize: '14px', fontFamily: 'monospace' }}>
                  {client.password || '---'}
                </div>

                <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                  <span style={client.status === 'בטיפול פעיל' ? styles.statusBadgeActive : styles.statusBadgePending}>
                    {client.status}
                  </span>
                </div>

                <div style={{ flex: 2.5, display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  {/* 🌟 כפתור צ'אט חדש ליד כל לקוח ברשימה */}
                  <button 
                    onClick={() => setActiveChatClient(client)} 
                    style={{ ...styles.tableSecondaryBtn, backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1' }}
                  >
                    💬 צ'אט
                  </button>
                  <button onClick={() => onEditClient(client)} style={styles.tableSecondaryBtn}>
                    ⚙️ עדכון פרטים
                  </button>
                  <button onClick={() => onSelectClient(client)} style={styles.tableActionButton}>
                    📊 ניתוח פיננסי
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 🌟 חלונית הצ'אט שתיפתח בתחתית המסך רק כשהיועץ יבחר לקוח מסוים מהטבלה */}
      {activeChatClient && (
        <ChatWindow 
          currentUserId={currentUserId} 
          receiverId={activeChatClient.id} 
          receiverName={activeChatClient.name} 
          onClose={() => setActiveChatClient(null)} 
        />
      )}
    </div>
  );
};

export default ConsultantDashboard;