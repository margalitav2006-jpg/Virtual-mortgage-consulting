import React, { useState, useEffect } from 'react';

// 🏛️ ייבוא כל המסכים והרכיבים (השאירי את ה-imports שלך כפי שהם למעלה)
import SplashScreen from './components/SplashScreen';
import LoginScreen from './components/AuthScreen'; 
import DashboardScreen from './components/ConsultantDashboard';
import DataEntryScreen from './components/DataEntryScreen'; 
import AnalysisScreen from './components/AnalysisScreen';
import SimulatorScreen from './components/SimulatorScreen';
import ChallengeScreen from './components/ChallengeScreen';
import ProposedSimulatorScreen from './components/ProposedSimulatorScreen';
import ClientReportScreen from './components/ClientReportScreen';
import AdminDashboard from './components/AdminDashboard';
import AddConsultantScreen from './components/AddConsultantScreen';
import ClientPortal from './components/ClientPortal';
import AddClientScreen from './components/AddClientScreen';
import MixResultScreen from './components/MixResultScreen';
import UploadDataScreen from './components/UploadDataScreen';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState('login');
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedMixType, setSelectedMixType] = useState('original');
  const [generatedMix, setGeneratedMix] = useState(null);
  const [clients, setClients] = useState([]);
  const [currentUser, setCurrentUser] = useState(null); 
  const [consultants, setConsultants] = useState([]);
  const [autoFillData, setAutoFillData] = useState(null);
  // ========================================================
  // 1️⃣ שאיבת יועצים מה-DB (עבור מסך מנהל)
  // ========================================================
  const fetchConsultants = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/get_consultants');
      if (response.ok) {
        const data = await response.json();
        setConsultants(data);
      } else {
        console.error("שגיאה במשיכת יועצים מהשרת");
      }
    } catch (error) {
      console.error("שגיאת תקשורת במשיכת יועצים:", error);
    }
  };

  useEffect(() => {
    fetchConsultants();
  }, []);

  // ========================================================
  // 2️⃣ פונקציה לשמירת יועץ חדש בשרת (על ידי מנהל)
  // ========================================================
  const handleSaveConsultant = async (newConsultantData) => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/add_consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConsultantData),
      });

      const data = await response.json();
      
      if (response.ok) {
        alert("היועץ נשמר בהצלחה בבסיס הנתונים!");
        fetchConsultants(); 
        setCurrentScreen('adminDashboard'); 
      } else {
        alert(data.error || 'שגיאה בשמירת היועץ');
      }
    } catch (error) {
      alert("שגיאת תקשורת מול השרת");
    }
  };

  // ========================================================
  // 2️⃣ב. פונקציה לשמירת לקוח (משתמש) חדש במערכת על ידי היועץ
  // ========================================================
  const handleRegisterClient = async (newClientUserData) => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/register_client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClientUserData),
      });

      const data = await response.json();
      
      if (response.ok) {
        alert("חשבון הלקוח נוצר בהצלחה במערכת!");
        fetchClientsFromDB(); 
        setCurrentScreen('dashboard'); 
      } else {
        alert(data.error || 'שגיאה ביצירת המשתמש');
      }
    } catch (error) {
      alert("שגיאת תקשורת מול שרת הפייתון ברישום לקוח");
    }
  };

  // ========================================================
  // 3️⃣ שאיבת כל הלקוחות מה-DB עבור דאשבורד יועץ
  // ========================================================
  const fetchClientsFromDB = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/clients');
      if (response.ok) {
        const data = await response.json();
        setClients(data);
      }
    } catch (error) {
      console.error("שגיאה במשיכת הלקוחות מהשרת:", error);
    } finally {
      setLoading(false);
    }
  };

  // ========================================================
  // 🌟🌟 פונקציה חדשה: משיכת נתונים ותמהיל מעודכן ללקוח הספציפי 🌟🌟
  // ========================================================
  const fetchCurrentClientData = async (userId) => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/clients');
      if (response.ok) {
        const allClients = await response.json();
        const completeData = allClients.find(c => c.id === userId);
        if (completeData) {
          // משלב את הנתונים ומסמן שהם נטענו בהצלחה כדי למנוע לולאה אינסופית
          setCurrentUser(prev => ({ ...prev, ...completeData, isDataSynced: true }));
        }
      }
    } catch (error) {
      console.error("שגיאה בטעינת נתוני פורטל הלקוח:", error);
    } finally {
      setLoading(false);
    }
  };

  // ========================================================
  // 🔄 ניהול טעינת מסכים מבוסס משתמש מחובר ותפקידו
  // ========================================================
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'consultant') {
        fetchClientsFromDB();
      } else if (currentUser.role === 'client') {
        // אם פרטי התיק המלאים עוד לא סונכרנו לסטייט - נמשוך אותם עכשיו
        if (!currentUser.isDataSynced) {
          fetchCurrentClientData(currentUser.id);
        } else {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  // ========================================================
  // 4️⃣ שמירת בקשת משכנתא ועדכון הסטייט (עבור היועץ)
  // ========================================================
  const handleSaveClient = async (updatedClient) => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/submit_application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedClient),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'שגיאה פנימית במערכת השרת');
      }

      console.log('DEBUG: הנתונים נשלחו בהצלחה, מזהה בקשה שהתקבל:', result.application_id);

      const newClientWithMix = {
        ...updatedClient,
        id: updatedClient.id, 
        applicationId: result.application_id, 
        status: 'בטיפול פעיל',
        tamehil: result.tamehil
      };

      setClients(prevClients => [newClientWithMix, ...prevClients.filter(c => c.id !== updatedClient.id)]);
      setSelectedClient(newClientWithMix);
      setGeneratedMix(result.tamehil);
      setCurrentScreen('analysis');

    } catch (error) {
      console.error('Error Details:', error);
      alert(`קרתה שגיאה בתהליך השמירה: ${error.message}`);
    }
  };

  // ========================================================
  // 🖥️ רינדור הממשק (Viewports)
  // ========================================================

  // רשת ביטחון למצב טעינה ראשוני
  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '20px', fontFamily: 'sans-serif' }}>טוען נתונים, אנא המתן...</div>;
  }

  // 1. אם אף אחד לא מחובר - מסך לוגין בלבד
  if (!currentUser) {
    return (
      <div style={styles.container}>
        <div style={styles.mainViewport}>
          <LoginScreen 
            onLogin={(user) => {
              setCurrentUser(user);
              if (user.role === 'admin') setCurrentScreen('adminDashboard');
              else if (user.role === 'consultant') setCurrentScreen('dashboard');
              else if (user.role === 'client') setCurrentScreen('portal');
            }} 
            styles={styles} 
          />
        </div>
      </div>
    );
  }

  // 2. אם המשתמש מחובר - מציגים את התוכן לפי התפקיד
  return (
    <div style={styles.container}>
      <div style={styles.mainViewport}>
        
        {/* === תצוגת מנהל === */}
        {currentUser.role === 'admin' && (
          <>
            {currentScreen === 'adminDashboard' && (
              <AdminDashboard 
                consultants={consultants} 
                onLogout={() => { setCurrentUser(null); setCurrentScreen('login'); }} 
                onAddConsultant={() => setCurrentScreen('addConsultant')}
                styles={styles} 
              />
            )}
            {currentScreen === 'addConsultant' && (
              <AddConsultantScreen
                onSave={handleSaveConsultant}
                onCancel={() => setCurrentScreen('adminDashboard')}
                styles={styles}
              />
            )}
          </>
        )}

        {/* === תצוגת יועץ === */}
        {currentUser.role === 'consultant' && (
          <>
            {currentScreen === 'dashboard' && (
              <DashboardScreen 
                clients={clients} 
                currentUserId={currentUser.id}
                onSelectClient={(client) => { 
                  setSelectedClient(client); 
                  setGeneratedMix(client.tamehil);
                  setCurrentScreen('analysis'); 
                }} 
                onEditClient={(client) => { setSelectedClient(client); setCurrentScreen('dataEntry'); }}
                onCreateNew={() => { setSelectedClient(null); setCurrentScreen('addClientUser'); }}
                styles={styles}
              />
            )}
            {currentScreen === 'addClientUser' && (
              <AddClientScreen 
                onCancel={() => setCurrentScreen('dashboard')} 
                onSaveSuccess={() => { 
                  fetchClientsFromDB();
                  setCurrentScreen('dashboard');
                }}
                styles={styles}
                currentUser={currentUser}
              />
            )}
            {currentScreen === 'dataEntry' && (
              <DataEntryScreen 
                client={selectedClient} 
                onSave={handleSaveClient} 
                onCancel={() => setCurrentScreen('dashboard')} 
                styles={styles}
              />
            )}
            {currentScreen === 'analysis' && (
              <AnalysisScreen 
                client={selectedClient} 
                styles={styles}
                onGoToSimulator={(tamehilData) => {
                  setGeneratedMix(tamehilData);     
                  setCurrentScreen('mixResult');    
                }}
              />
            )}
            {currentScreen === 'mixResult' && (
              <MixResultScreen 
                mixData={generatedMix} 
                onBack={() => setCurrentScreen('analysis')} 
                styles={styles} 
              />
            )}
          </>
        )}
{/* === תצוגת לקוח === */}
        {currentUser.role === 'client' && (
          <>
            {currentScreen === 'portal' && (
              <ClientPortal
                userName={currentUser.name || currentUser.full_name || "לקוח"} 
                currentUserId={currentUser.id}
                onNavigateToUploadData={() => setCurrentScreen('uploadData')}
                onNavigateToViewMix={() => {
                  if (currentUser.tamehil) {
                    setGeneratedMix(currentUser.tamehil);
                    setCurrentScreen('mixResult'); 
                  } else {
                    alert("היועץ שלך עדיין עובד על בניית התמהיל האופטימלי עבורך. תקבל/י עדכון ברגע שזה יהיה מוכן!");
                  }
                }}
              />
            )}

            {currentScreen === 'uploadData' && (
              <UploadDataScreen
                styles={styles}
                userName={currentUser.name || currentUser.full_name || "לקוח"}
                onCalculateSuccess={(data) => {
                  setAutoFillData(data); 
                  setCurrentScreen('dataEntry'); 
                }}
              />
            )}

            {currentScreen === 'dataEntry' && (
              <DataEntryScreen
                client={currentUser}
                autoFillData={autoFillData}
                onSave={async (formData) => {
                  try {
                    const response = await fetch('http://127.0.0.1:5000/api/submit_application', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        ...formData,
                        userId: currentUser.id, 
                        email: currentUser.email
                      }),
                    });

                    const result = await response.json();

                    if (response.ok) {
                      alert("הפרטים האישיים שלך נשמרו בהצלחה במערכת!");
                      fetchCurrentClientData(currentUser.id);
                      setCurrentScreen('portal');
                    } else {
                      alert(`קרתה שגיאה בעת שמירת הנתונים: ${result.error || 'שגיאה פנימית'}`);
                    }
                  } catch (error) {
                    console.error("שגיאת תקשורת מול שרת הפייתון:", error);
                    alert("לא הצלחתי להתחבר לשרת. ודא שהפייתון רץ כעת.");
                  }
                }}
                onCancel={() => setCurrentScreen('portal')}
                styles={styles}
              />
            )}

            {currentScreen === 'mixResult' && (
              <MixResultScreen 
                mixData={generatedMix} 
                onBack={() => setCurrentScreen('portal')} 
                styles={styles} 
              />
            )}
          </>
        )}

      </div>
    </div>
  );
}
// --- 🎨 מערכת עיצוב מורחבת, יוקרתית, רספונסיבית ורחבה לפרופורציות דסקטופ ---
const styles = {
  container: { 
    direction: 'rtl', 
    fontFamily: 'system-ui, sans-serif', 
    backgroundColor: '#f4f6f8', // הרקע האפרפר שראית
    minHeight: '100vh', 
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxSizing: 'border-box'
  },
  mainViewport: { 
  width: '100%',
  maxWidth: '1340px', 
  minHeight: '100vh',
  padding: '40px 20px', 
  display: 'flex', 
  justifyContent: 'center', // מחזיר למרכז המסך בצורה נקייה
  alignItems: 'flex-start', 
  boxSizing: 'border-box'
},
  
  // 📊 הרחבת הדאשבורד הראשי לרוחב מלא ומכובד
  dashboardContainer: { width: '100%', maxWidth: '1240px', display: 'flex', flexDirection: 'column', alignItems: 'stretch', boxSizing: 'border-box' },
  mainDashboardCard: { backgroundColor: '#ffffff', width: '100%', padding: '40px', borderRadius: '16px', boxShadow: '0 4px 25px rgba(0, 0, 0, 0.04)', border: '1px solid #e2e8f0', boxSizing: 'border-box' },
  dashboardCardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '20px', marginBottom: '30px' },
  dashboardMainTitle: { fontSize: '28px', fontWeight: '800', color: '#1e293b', margin: 0 },
  dashboardSubtitle: { fontSize: '15px', color: '#64748b', margin: '6px 0 0 0' },
  dashboardCreateButton: { backgroundColor: '#10b981', color: '#ffffff', border: 'none', padding: '12px 24px', borderRadius: '8px', fontWeight: '700', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
  
  statsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', width: '100%', marginBottom: '30px' },
  statCard: { backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxSizing: 'border-box' },
  statLabel: { fontSize: '15px', fontWeight: '600', color: '#475569' },
  statNumber: { fontSize: '32px', fontWeight: '800', color: '#0f172a' },
  
  tableSectionTitle: { fontSize: '20px', fontWeight: '700', color: '#0f172a', marginBottom: '18px', textAlign: 'right', width: '100%' },
  premiumTable: { width: '100%', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' },
  tableHeaderRow: { display: 'flex', backgroundColor: '#f8fafc', padding: '16px 24px', color: '#64748b', fontSize: '14px', fontWeight: '700', borderBottom: '1px solid #e2e8f0', justifyContent: 'space-between' },
  tableDataRow: { display: 'flex', padding: '20px 24px', backgroundColor: '#ffffff', alignItems: 'center', borderBottom: '1px solid #f1f5f9', justifyContent: 'space-between', gap: '10px' },
  statusBadgeActive: { backgroundColor: '#ecfdf5', color: '#047857', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', border: '1px solid #a7f3d0' },
  statusBadgePending: { backgroundColor: '#fef8e7', color: '#b45309', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '700', border: '1px solid #fde68a' },
  tableActionButton: { backgroundColor: '#eef2ff', color: '#4f46e5', border: '1px solid #c7d2fe', padding: '10px 16px', borderRadius: '8px', fontWeight: '700', fontSize: '13px', cursor: 'pointer' },
  tableSecondaryBtn: { backgroundColor: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1', padding: '10px 16px', borderRadius: '8px', fontWeight: '700', fontSize: '13px', cursor: 'pointer' },

  // 📝 טופס הזנת הנתונים המסיבי
  massiveFormCard: { backgroundColor: 'white', padding: '45px', borderRadius: '16px', width: '100%', maxWidth: '1100px', margin: '0 auto', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', border: '1px solid #e2e8f0', boxSizing: 'border-box' },
  formModeBadge: { backgroundColor: '#f1f5f9', color: '#334155', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: '600' },
  formSection: { backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '24px', borderRadius: '12px', marginBottom: '25px', textAlign: 'right' },
  formSectionTitle: { margin: '0 0 20px 0', fontSize: '17px', fontWeight: '700', color: '#1e293b', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' },
  
  // ⚡ ה-Grid מחלק את השדות לשני טורים (1fr 1fr) כל עוד יש מקום, מה שיוצר עימוד מסודר
  formGrid: { 
    display: 'grid', 
    gridTemplateColumns: '1fr 1fr', 
    gap: '20px',
    width: '100%',
    boxSizing: 'border-box'
  },
  
  select: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', outline: 'none', boxSizing: 'border-box' },

  splashContainer: { height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', backgroundColor: '#ffffff', width: '100%' },
  loaderLine: { width: '220px', height: '4px', backgroundColor: '#e2e8f0', margin: '20px 0', overflow: 'hidden', position: 'relative' },
  authContainer: { width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  
  // 🚪 כרטיסים לבנים מרכזיים - כולם קיבלו עכשיו אבטחת רוחב עם margin: '0 auto' למרכז
  loginCard: { backgroundColor: 'white', padding: '45px', borderRadius: '16px', width: '100%', maxWidth: '440px', margin: '0 auto', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.03)', boxSizing: 'border-box' },
  mediumCard: { backgroundColor: 'white', padding: '45px', borderRadius: '16px', width: '100%', maxWidth: '920px', margin: '0 auto', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.03)', boxSizing: 'border-box' }, 
  wideCard: { backgroundColor: 'white', padding: '45px', borderRadius: '16px', width: '100%', maxWidth: '1240px', margin: '0 auto', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.03)', boxSizing: 'border-box' }, 
  
  cardTitle: { fontSize: '26px', fontWeight: '700', color: '#1e293b', margin: 0, textAlign: 'right' },
  cardSubtitle: { fontSize: '15px', color: '#64748b', marginBottom: '25px', textAlign: 'right' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', minHeight: '80px', boxSizing: 'border-box', textAlign: 'right' },
  
  primaryButton: { width: '100%', padding: '14px', backgroundColor: '#4f46e5', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '20px', fontSize: '15px' },
  secondaryButton: { width: '100%', padding: '14px', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', marginTop: '10px', cursor: 'pointer', fontSize: '15px' },
  challengeButton: { width: '100%', padding: '14px', backgroundColor: '#0f172a', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '5px', fontSize: '15px' },
  reportExportButton: { width: '100%', padding: '14px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '15px', fontSize: '15px' },
  
  inlineSuccessButton: { flex: 1, padding: '12px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' },
  inlineDangerButton: { flex: 1, padding: '12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer' },
  dropzone: { border: '2px dashed #cbd5e1', padding: '16px', borderRadius: '8px', textAlign: 'center', backgroundColor: '#ffffff', position: 'relative' },
  fileInput: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' },
  
  formGroup: { 
    textAlign: 'right',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch', // קסם 2: מבטיח שהשדה עצמו ימתח על כל ה-Grid Cell שלו
    width: '100%',
    boxSizing: 'border-box'
  },
  
  stylesLabel: { display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#475569', textAlign: 'right', width: '100%' },
  
  metricsGrid: { display: 'flex', gap: '15px', marginBottom: '35px', marginTop: '10px', width: '100%' },
  metricCard: { flex: 1, backgroundColor: '#f8fafc', padding: '18px', borderRadius: '12px', border: '1px solid #e2e8f0', textAlign: 'center', boxSizing: 'border-box' },
  metricLabel: { display: 'block', fontSize: '13px', color: '#64748b', marginBottom: '6px' },
  metricValue: { fontSize: '22px', fontWeight: '700' },

  chartWrapper: { display: 'flex', gap: '20px', height: '260px', alignItems: 'stretch', marginTop: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px', width: '100%', boxSizing: 'border-box' },
  chartYAxis: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: '#94a3b8', fontSize: '12px', width: '45px', paddingBottom: '25px' },
  chartBarsArea: { flex: 1, display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', height: '100%' },
  chartColumn: { display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', width: '70px' },
  barsGroup: { display: 'flex', gap: '6px', alignItems: 'flex-end', height: '180px', width: '100%', justifyContent: 'center' },
  barSingle: { width: '20px', borderRadius: '4px 4px 0 0', position: 'relative', display: 'flex', justifyContent: 'center' },
  barTooltip: { position: 'absolute', top: '-25px', fontSize: '11px', fontWeight: 'bold', color: '#475569', backgroundColor: 'rgba(255,255,255,0.9)', padding: '2px 6px', borderRadius: '4px', border: '1px solid #e2e8f0', whiteSpace: 'nowrap' },
  chartXLabel: { fontSize: '13px', color: '#64748b', marginTop: '10px', fontWeight: '600' },
  legendContainer: { display: 'flex', justifyContent: 'center', gap: '25px', marginTop: '25px', marginBottom: '20px', width: '100%' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#475569' },
  legendDot: { width: '14px', height: '14px', borderRadius: '4px' },
  
  resultContainer: { backgroundColor: '#f0fdf4', padding: '24px', borderRadius: '12px', border: '1px solid #dcfce7', margin: '20px 0', textAlign: 'right', boxSizing: 'border-box' },
  bankBadge: { backgroundColor: 'white', padding: '10px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'inline-flex', gap: '8px', marginBottom: '15px' },
  trackRow: { display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(0,0,0,0.05)', fontSize: '15px' },
  totalSummary: { marginTop: '15px', paddingTop: '15px', borderTop: '2px solid #cbd5e1', display: 'flex', justifyContent: 'space-between', fontSize: '16px' },
  aiResponseBox: { backgroundColor: '#f8fafc', borderRight: '4px solid #4f46e5', padding: '20px', borderRadius: '8px', marginBottom: '25px', boxSizing: 'border-box' },
  feedbackContainer: { borderTop: '1px solid #e2e8f0', paddingTop: '20px', marginTop: '20px' },

  reportPaperContainer: { width: '100%', maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', boxSizing: 'border-box' },
  reportActionBar: { display: 'flex', justifyContent: 'space-between', backgroundColor: '#ffffff', padding: '14px 25px', borderRadius: '12px', border: '1px solid #e2e8f0', boxSizing: 'border-box' },
  printButton: { backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' },
  secondarySmallButton: { backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' },
  reportPaperBody: { backgroundColor: '#ffffff', padding: '50px 60px', borderRadius: '16px', border: '1px solid #e2e8f0', minHeight: '840px', boxSizing: 'border-box' },
  reportHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  divider: { border: 'none', borderTop: '1px solid #e2e8f0', margin: '20px 0' },
  reportMainTitle: { fontSize: '26px', fontWeight: '800', color: '#0f172a', margin: 0 },
  reportTable: { width: '100%', borderCollapse: 'collapse', marginTop: '25px', textAlign: 'right' },
  reportTableHeader: { backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' },
  tableCell: { padding: '16px 20px', borderBottom: '1px solid #e2e8f0', fontSize: '15px', color: '#334155' },
  reportSummaryBox: { marginTop: '35px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', padding: '24px', borderRadius: '12px', boxSizing: 'border-box' }
};