import React from 'react';
import Logo from './Logo';

const SplashScreen = ({ styles }) => (
  <div style={styles.splashContainer}>
    <div style={styles.splashContent}>
      <Logo />
      <div style={styles.loaderLine}></div>
      <p style={styles.splashText}>טוען אלגוריתמיקה פיננסית ומודל חיזוי...</p>
    </div>
  </div>
);

export default SplashScreen;