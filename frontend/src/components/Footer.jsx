import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <p>&copy; {currentYear} ShopSphere. All rights reserved. Made for portfolio showcase.</p>
      </div>
    </footer>
  );
};

export default Footer;
