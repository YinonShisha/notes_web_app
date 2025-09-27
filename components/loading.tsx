'use client'

import React from 'react';
import './loading.css'; // Import the CSS file

const Loading = () => {
  return (
    <div className="spinner-container">
      {/* The div below acts as the circular spinner itself */}
      <div className="loading-spinner"></div>
    </div>
  );
};

export default Loading;
