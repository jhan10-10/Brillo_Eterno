import React, { useState, useEffect } from 'react';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import GoogleSheetIntegration from './components/GoogleSheetIntegration';
import ContactForm from './components/ContactFrom';
import Cart from './components/Cart';
import Footer from './components/Footer';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import SobreNosotros from './components/SobreNosotros';

import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' o 'register'
  const [showSobreNosotros, setShowSobreNosotros] = useState(false);

  // Verificar si hay usuario logueado al cargar la app
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setCurrentUser(userData);
        setIsLoggedIn(true);
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
        localStorage.removeItem('currentUser');
      }
    }
  }, []);

  const handleLogin = (userData) => {
    setCurrentUser(userData);
    setIsLoggedIn(true);
    console.log('Usuario logueado:', userData);
  };

  const handleRegister = (userData) => {
    setCurrentUser(userData);
    setIsLoggedIn(true);
    console.log('Usuario registrado y logueado:', userData);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem('currentUser');
    console.log('Usuario deslogueado');
  };

  const switchToRegister = () => setAuthMode('register');
  const switchToLogin = () => setAuthMode('login');

  // Mostrar la vista normal (inicio/productos/contacto)
  const handleShowHome = () => setShowSobreNosotros(false);

  // Mostrar la sección Sobre Nosotros
  const handleShowSobreNosotros = () => setShowSobreNosotros(true);

  return (
    <CartProvider>
      <div className="app">
        {!isLoggedIn ? (
          <div className="auth-section">
            {authMode === 'register' ? (
              <RegisterForm onRegister={handleRegister} onSwitchToLogin={switchToLogin} />
            ) : (
              <LoginForm onLogin={handleLogin} onSwitchToRegister={switchToRegister} />
            )}
          </div>
        ) : (
          <>
            {/* Header */}
            <Header
              currentUser={currentUser}
              onLogout={handleLogout}
              onShowSobreNosotros={handleShowSobreNosotros}
              onShowHome={handleShowHome}
              isSobreNosotros={showSobreNosotros}
            />

            {/* Contenido */}
            {showSobreNosotros ? (
              <>
                <SobreNosotros />
                <Footer />
              </>
            ) : (
              <>
                <main className="main-content" id="inicio">
                  {/* Mensaje de bienvenida */}
                  {currentUser && (
                    <div className="welcome-section">
                      <h2>¡Bienvenido, {currentUser.name || currentUser.email}! 💍</h2>
                      <p>Descubre nuestra colección exclusiva de anillos</p>
                    </div>
                  )}

                  {/* Sección de productos */}
                  <GoogleSheetIntegration />
                </main>

                <ContactForm />
                <Cart />
                <Footer />
              </>
            )}
          </>
        )}
      </div>
    </CartProvider>
  );
}

export default App;
