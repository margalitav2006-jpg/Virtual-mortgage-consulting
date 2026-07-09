import React, { useState, useEffect } from 'react';
const Logo = ({ light = false }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', direction: 'rtl' }}>
    <svg width="42" height="42" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.08))' }}>
      <path d="M50 15L15 45H30V85H45V60H55V85H70V45H85L50 15Z" fill="url(#logo-grad)" />
      <path d="M40 45L50 35L60 45V55H40V45Z" fill={light ? '#0f172a' : '#ffffff'} opacity="0.9" />
      <defs>
        <linearGradient id="logo-grad" x1="15" y1="15" x2="85" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
    </svg>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: '1.1' }}>
      <span style={{ fontSize: '22px', fontWeight: '800', color: light ? '#ffffff' : '#1e293b', letterSpacing: '0.3px' }}>
        Opti<span style={{ color: '#3b82f6' }}>Mortgage</span>
      </span>
      <span style={{ fontSize: '10px', fontWeight: '500', color: light ? '#94a3b8' : '#64748b', letterSpacing: '0.5px', marginTop: '2px' }}>
        a mortgage. with a future-vision
      </span>
    </div>
  </div>
);
export default Logo;