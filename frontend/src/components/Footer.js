import React from 'react';
import '../styles/Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p>&copy; 2024 VidText AI. All rights reserved.</p>
        <p>Powered by Whisper, Pyannote, and BART</p>
      </div>
    </footer>
  );
};

export default Footer;
