import React from 'react';

const ProjectLogo = ({ className = 'w-6 h-6', accent = 'text-white' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="10" width="48" height="42" rx="12" fill="url(#apex-logo-gradient)" />
    <path d="M22 24H42" stroke={accent} strokeWidth="4" strokeLinecap="round" />
    <path d="M22 32H35" stroke={accent} strokeWidth="4" strokeLinecap="round" />
    <path d="M22 40H38" stroke={accent} strokeWidth="4" strokeLinecap="round" />
    <circle cx="44" cy="24" r="5" fill="#F8FAFC" />
    <path d="M41.5 24L43.5 26L47.5 22" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <defs>
      <linearGradient id="apex-logo-gradient" x1="12" y1="12" x2="52" y2="48" gradientUnits="userSpaceOnUse">
        <stop stopColor="#4F46E5" />
        <stop offset="1" stopColor="#0EA5E9" />
      </linearGradient>
    </defs>
  </svg>
);

export default ProjectLogo;
