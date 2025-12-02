import React from 'react';
import '../styles/Loader.css';

const Loader = ({ message = 'Processing...' }) => {
  return (
    <div className="loader-container">
      <div className="loader"></div>
      <p className="loader-message">{message}</p>
    </div>
  );
};

export default Loader;
