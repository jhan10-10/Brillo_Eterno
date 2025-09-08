import React, { useState } from 'react';
import { sendContactMessage } from '../utils/googleSheetsService';
import './ContactForm.css';

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const { name, email, message } = formData;

    if (!name.trim()) {
      setSubmitStatus({ type: 'error', message: 'Por favor ingresa tu nombre' });
      return false;
    }

    if (!email.trim()) {
      setSubmitStatus({ type: 'error', message: 'Por favor ingresa tu email' });
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setSubmitStatus({ type: 'error', message: 'Por favor ingresa un email válido' });
      return false;
    }

    if (!message.trim()) {
      setSubmitStatus({ type: 'error', message: 'Por favor ingresa tu mensaje' });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Limpiar estado previo
    setSubmitStatus(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      console.log('🚀 Iniciando envío de formulario:', formData);
      
      const result = await sendContactMessage(formData);
      
      console.log('📋 Resultado del envío:', result);

      if (result.success) {
        setSubmitStatus({ 
          type: 'success', 
          message: '¡Mensaje enviado correctamente! Te contactaremos pronto.' 
        });
        
        // Limpiar formulario
        setFormData({
          name: '',
          email: '',
          phone: '',
          message: ''
        });
      } else {
        setSubmitStatus({ 
          type: 'error', 
          message: result.message || 'Error al enviar mensaje. Inténtalo de nuevo.' 
        });
      }
    } catch (error) {
      console.error('❌ Error al enviar formulario:', error);
      setSubmitStatus({ 
        type: 'error', 
        message: `Error de conexión: ${error.message || 'No se pudo conectar con el servidor'}` 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div  id="contacto" className="contact-form-section">
      <h2>📧 Contáctanos</h2>
      <p>¿Tienes preguntas sobre nuestros productos orgánicos? ¡Escríbenos!</p>

      <form onSubmit={handleSubmit} className="contact-form">
        <div className="form-group">
          <label htmlFor="name">Nombre *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Tu nombre completo"
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="tu@email.com"
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Teléfono</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="Tu número de teléfono"
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="message">Mensaje *</label>
          <textarea
            id="message"
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Cuéntanos en qué podemos ayudarte..."
            rows={5}
            disabled={isSubmitting}
            required
          />
        </div>

        {submitStatus && (
          <div className={`submit-status ${submitStatus.type}`}>
            {submitStatus.message}
          </div>
        )}

        <button
          type="submit"
          className="submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Enviando...' : 'Enviar Mensaje'}
        </button>
      </form>
    </div>
  );
};

export default ContactForm;