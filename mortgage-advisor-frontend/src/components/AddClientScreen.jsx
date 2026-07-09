import React, { useState } from 'react';
import Logo from './Logo';
export default function AddClientScreen({ onCancel, styles, currentUser, fetchClients }) {
  // 🔥 ה-State נקי לחלוטין מטלקון! רק שם, מייל וסיסמה
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // הפונקציה שקולטת הקלדה
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // פונקציית השמירה הנקייה
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://127.0.0.1:5000/api/register_client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName || formData.name,
          email: formData.email,
          password: formData.password
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'שגיאה ברישום הלקוח');
      }

      alert("הלקוח נוצר בהצלחה במערכת המשתמשים!");
      
      if (typeof fetchClients === 'function') {
        await fetchClients(); // מרענן את הטבלה של היועץ מיד
      }
      if (typeof onCancel === 'function') {
        onCancel(); // סוגר את הטופס ומחזיר אותך לדשבורד
      }

    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div style={styles.dashboardContainer}>
      <div style={{ ...styles.card, maxWidth: '500px', margin: '40px auto', padding: '30px' }}>
        <h2 style={{ ...styles.sectionTitle, textAlign: 'center', marginBottom: '20px' }}>יצירת תיק לקוח חדש</h2>
        <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '25px' }}>
          הזיני את פרטי הלקוח הבסיסיים וקבעי לו סיסמה ראשונית לכניסה למערכת.
        </p>

        {error && <div style={{ color: 'red', backgroundColor: '#fee2e2', padding: '10px', borderRadius: '6px', marginBottom: '15px', textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>שם מלא:</label>
            <input 
              type="text" name="fullName" required value={formData.fullName} onChange={handleChange}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>כתובת אימייל:</label>
            <input 
              type="email" name="email" required value={formData.email} onChange={handleChange}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600' }}>סיסמה ייחודית ללקוח:</label>
            <input 
              type="text" name="password" required value={formData.password} onChange={handleChange}
              placeholder="לדוגמה: Client2026!"
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <button type="submit" disabled={loading} style={{ flex: 1, backgroundColor: '#4f46e5', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
              {loading ? 'שומר...' : 'צור לקוח במערכת'}
            </button>
            <button type="button" onClick={onCancel} style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', padding: '12px', borderRadius: '6px', cursor: 'pointer' }}>
              ביטול וחזרה
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}