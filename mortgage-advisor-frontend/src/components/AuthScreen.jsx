import React, { useState } from 'react';
import Logo from './Logo';

const LoginScreen = ({ onLogin, styles }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    // איפוס שגיאות
    setError('');
    
    try {
      const response = await fetch('http://127.0.0.1:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        onLogin(data.user); // מעביר את פרטי המשתמש ל-App.jsx
      } else {
        setError(data.message || "שגיאה לא ידועה");
      }
    } catch (e) {
      console.error("שגיאת תקשורת:", e);
      setError("לא ניתן להתחבר לשרת. וודא ש-server.py פועל.");
    }
  };

  // תמיכה בלחיצה על Enter
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLogin();
  };

  return (
    <div style={styles.authContainer}>
      <div style={styles.loginCard}>
        <Logo />
        <h2 style={styles.cardTitle}>התחברות</h2>
        
        {error && <p style={{color: 'red', fontSize: '12px', textAlign: 'center'}}>{error}</p>}
        
        <input 
          style={styles.input} 
          placeholder="אימייל" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
          onKeyDown={handleKeyDown}
        />
        <input 
          type="password" 
          style={styles.input} 
          placeholder="סיסמה" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
          onKeyDown={handleKeyDown}
        />
        
        <button onClick={handleLogin} style={styles.primaryButton}>כניסה</button>
      </div>
    </div>
  );
};
export default LoginScreen;