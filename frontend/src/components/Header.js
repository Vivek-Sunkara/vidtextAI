import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/Header.css';

const Header = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <Link to="/">
            <h1>VidText AI</h1>
          </Link>
        </div>
        <nav className="nav">
          <Link to="/" className={`nav-link ${isActive('/')}`}>
            Home
          </Link>
          <Link to="/video-to-text" className={`nav-link ${isActive('/video-to-text')}`}>
            Video to Text
          </Link>
          <Link to="/summarization" className={`nav-link ${isActive('/summarization')}`}>
            Summarization
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
