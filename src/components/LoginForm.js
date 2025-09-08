import React, { useState } from "react";
import "./LoginForm.css";

const LoginForm = ({ onLogin, onSwitchToRegister }) => {
  const [formData, setFormData] = useState({ 
    email: "", 
    password: "" 
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const validateForm = () => {
    const { email, password } = formData;

    if (!email.trim()) {
      setError("Por favor ingresa tu correo electrónico");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Por favor ingresa un correo electrónico válido");
      return false;
    }

    if (!password) {
      setError("Por favor ingresa tu contraseña");
      return false;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    setError("");

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Usuarios demo fijos
      const validUsers = [
        { email: "eliduena11@demo.com", password: "jhanbb", role: "admin", name: "Administrador" },
        { email: "user@demo.com", password: "123456", role: "user", name: "Usuario Demo" }
      ];

      // Usuarios registrados en localStorage
      const registeredUsers = JSON.parse(localStorage.getItem("registeredUsers") || "[]");

      const allUsers = [...validUsers, ...registeredUsers];

      const user = allUsers.find(
        u => u.email === formData.email && u.password === formData.password
      );

      if (user) {
        localStorage.setItem('currentUser', JSON.stringify({
          email: user.email,
          role: user.role || "customer",
          name: user.name || "",
          loginTime: new Date().toISOString()
        }));
        onLogin(user);
      } else {
        setError("Correo electrónico o contraseña incorrectos ❌");
      }
    } catch (err) {
      console.error("❌ ERROR en login:", err);
      setError("Error interno: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = (userType) => {
    const demoUsers = {
      admin: { email: "eliduena11@demo.com", password: "jhanbb" },
      user: { email: "user@demo.com", password: "123456" }
    };

    const demoUser = demoUsers[userType];
    setFormData(demoUser);
    setError("");
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>🌱 Bienvenido</h2>
          <p>Inicia sesión en tu cuenta</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Correo Electrónico</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="tu@email.com"
              value={formData.email}
              onChange={handleChange}
              disabled={isLoading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="password-input-container">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                placeholder="Tu contraseña"
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">
              <span>⚠️</span>
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="auth-button primary"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="loading-spinner"></span>
                Iniciando sesión...
              </>
            ) : (
              "Iniciar Sesión"
            )}
          </button>
        </form>

        <div className="demo-section">
          <p className="demo-text">Prueba con usuarios de demostración:</p>
          <div className="demo-buttons">
            <button 
              type="button"
              className="demo-button admin"
              onClick={() => handleDemoLogin('admin')}
              disabled={isLoading}
            >
              👨‍💼 Admin Demo
            </button>
            <button 
              type="button"
              className="demo-button user"
              onClick={() => handleDemoLogin('user')}
              disabled={isLoading}
            >
              👤 Usuario Demo
            </button>
          </div>
        </div>

        <div className="auth-footer">
          <p>
            ¿Eres nuevo aquí?{" "}
            <button 
              type="button"
              className="link-button"
              onClick={onSwitchToRegister}
              disabled={isLoading}
            >
              Crea tu cuenta gratis
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
