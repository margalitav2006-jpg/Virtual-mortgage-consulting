import React, { useState } from 'react';
import Logo from './Logo';
const AddConsultantScreen = ({ onSave, onCancel, styles }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!formData.fullName || !formData.email || !formData.password) {
      setError('נא למלא את כל השדות');
      return;
    }
    setError('');
    onSave(formData);
  };

  return (
    <div style={styles.massiveFormCard}>
      <h2 style={styles.formSectionTitle}>הוספת יועץ חדש למערכת</h2>
      
      {error && <p style={{color: 'red', textAlign: 'right'}}>{error}</p>}

      <div style={styles.formGrid}>
        <div style={styles.formGroup}>
          <label style={styles.stylesLabel}>שם מלא</label>
          <input name="fullName" style={styles.input} placeholder="לדוגמה: ישראל ישראלי" onChange={handleChange} />
        </div>
        
        <div style={styles.formGroup}>
          <label style={styles.stylesLabel}>כתובת אימייל (לכניסה למערכת)</label>
          <input name="email" type="email" style={styles.input} placeholder="email@mortgage.com" onChange={handleChange} />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.stylesLabel}>סיסמה ראשונית</label>
          <input name="password" type="password" style={styles.input} placeholder="********" onChange={handleChange} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
        <button onClick={handleSubmit} style={styles.primaryButton}>שמור יועץ ב-SQL</button>
        <button onClick={onCancel} style={styles.secondaryButton}>ביטול וחזרה</button>
      </div>
    </div>
  );
};

export default AddConsultantScreen;