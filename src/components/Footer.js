import React from 'react';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="footer-bottom">
        <p>© {currentYear} BrilloEterno. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
};

export default Footer;
