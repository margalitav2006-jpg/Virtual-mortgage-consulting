import React from 'react';
import Logo from './Logo';
const AdminDashboard = ({ consultants, onLogout, onAddConsultant, styles }) => {
  return (
    <div style={styles.dashboardContainer}>
      <div style={styles.dashboardCardHeader}>
        <div>
          <h1 style={styles.dashboardMainTitle}>ניהול מערכת (Admin)</h1>
          <p style={styles.dashboardSubtitle}>צפייה וניהול יועצי המשכנתאות בארגון</p>
        </div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <button onClick={onAddConsultant} style={styles.dashboardCreateButton}>
             הוספת יועץ חדש +
          </button>
          <button onClick={onLogout} style={styles.secondarySmallButton}>
            התנתק
          </button>
        </div>
      </div>

      <div style={styles.mainDashboardCard}>
        <h3 style={styles.tableSectionTitle}>יועצים פעילים (נמשך מ-SQL)</h3>
        
        <div style={styles.premiumTable}>
          <div style={styles.tableHeaderRow}>
            <div style={{ flex: 1 }}>שם היועץ</div>
            <div style={{ flex: 1 }}>אימייל</div>
            <div style={{ flex: 1, textAlign: 'center' }}>סטטוס</div>
          </div>

          {/* מרנדרים את היועצים האמיתיים שמגיעים מהשרת */}
          {consultants.map((consultant) => (
            <div key={consultant.id} style={styles.tableDataRow}>
              <div style={{ flex: 1, fontWeight: 'bold', color: '#1e293b' }}>{consultant.full_name}</div>
              <div style={{ flex: 1, color: '#64748b' }}>{consultant.email}</div>
              <div style={{ flex: 1, textAlign: 'center' }}>
                {/* כאן התיקון: במקום consultant.status כתבתי "פעיל" */}
                <span style={styles.statusBadgeActive}>פעיל</span>
              </div>
            </div>
          ))}
          
          {consultants.length === 0 && (
             <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>
               לא נמצאו יועצים. לחץ על "הוספת יועץ חדש".
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;