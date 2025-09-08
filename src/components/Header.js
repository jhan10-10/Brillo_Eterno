import React, { useState } from 'react';
import './Header.css';

const Header = ({ currentUser, onLogout, onShowSobreNosotros, onShowHome, isSobreNosotros }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = () => {
    setShowUserMenu(false);
    if (window.confirm('¿Estás seguro que deseas cerrar sesión?')) {
      onLogout();
    }
  };

  const getUserInitials = (user) => {
    if (user.name) {
      return user.name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    return user.email[0].toUpperCase();
  };

  // Función para hacer scroll suave a secciones
  const handleScroll = (id) => (e) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="app-header">
      <div className="header-content">
        <h1 className="header-title">💍 Brillo Eterno</h1>

        {/* Navegación */}
        <nav className="header-nav">
          <a 
  href="#inicio" 
  onClick={(e) => {
    e.preventDefault();
    if (isSobreNosotros) {
      onShowHome(); // vuelve a la vista normal
    } else {
      const element = document.getElementById('inicio');
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    }
  }}
>
  Inicio
</a>

          {!isSobreNosotros && (
            <>
              <a href="#productos" onClick={handleScroll('productos')}>Productos</a>
              <a href="#contacto" onClick={handleScroll('contacto')}>Contacto</a>
              <a href="#nosotros" onClick={onShowSobreNosotros}>Sobre Nosotros</a>
            </>
          )}
        </nav>

        {/* Información del usuario */}
        {currentUser && (
          <div className="header-user-section">
            <div className="user-info">
              <span className="user-greeting">
                Hola, {currentUser.name || currentUser.email.split('@')[0]}
              </span>
            </div>

            <div className="user-menu-container">
              <button
                className="user-avatar"
                onClick={() => setShowUserMenu(!showUserMenu)}
                title={currentUser.email}
              >
                {getUserInitials(currentUser)}
              </button>

              {showUserMenu && (
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    <div className="dropdown-avatar">
                      {getUserInitials(currentUser)}
                    </div>
                    <div className="dropdown-info">
                      <strong>{currentUser.name || 'Usuario'}</strong>
                      <small>{currentUser.email}</small>
                    </div>
                  </div>

                  <div className="dropdown-divider"></div>

                  <div className="dropdown-menu">
                    <button className="dropdown-item">👤 Mi Perfil</button>
                    <button className="dropdown-item">🛒 Mis Pedidos</button>
                    <button className="dropdown-item">📊 Dashboard</button>
                    <button className="dropdown-item">⚙️ Configuración</button>

                    <div className="dropdown-divider"></div>

                    <button 
                      className="dropdown-item logout"
                      onClick={handleLogout}
                    >
                      🚪 Cerrar Sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {showUserMenu && (
        <div 
          className="menu-overlay"
          onClick={() => setShowUserMenu(false)}
        ></div>
      )}
    </header>
  );
};

export default Header;
