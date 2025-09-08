import React from 'react';
import './SobreNosotros.css';

const SobreNosotros = () => {
  return (
    <section id="nosotros" className="sobre-nosotros-section">
      <div className="container">
        <h2>✨ Sobre Nosotros</h2>
        <p className="intro">
          En <strong>Brillo Eterno</strong> nos dedicamos a crear anillos que cuentan historias y celebran momentos únicos. 
          Cada pieza refleja elegancia, cuidado artesanal y un diseño que perdura en el tiempo.
        </p>

        <p className="mission">
          Nuestra misión es ofrecer joyas de alta calidad, combinando tradición artesanal, innovación en diseño y compromiso con la sostenibilidad.
          Cada cliente merece una experiencia única al elegir su joya especial.
        </p>

        <div className="sobre-nosotros-grid">
          <div className="nosotros-card">
            <div className="card-icon">💎</div>
            <h3>Calidad Premium</h3>
            <p>Utilizamos materiales de primera, asegurando brillo, resistencia y durabilidad en cada pieza.</p>
          </div>

          <div className="nosotros-card">
            <div className="card-icon">🌿</div>
            <h3>Sostenibilidad</h3>
            <p>Nuestros procesos respetan el medio ambiente y priorizan prácticas éticas en toda la producción.</p>
          </div>

          <div className="nosotros-card">
            <div className="card-icon">🤝</div>
            <h3>Cercanía</h3>
            <p>Brindamos atención personalizada y asesoramiento experto para cada ocasión especial.</p>
          </div>

          <div className="nosotros-card">
            <div className="card-icon">🏆</div>
            <h3>Excelencia</h3>
            <p>Más de 10 años de experiencia creando piezas únicas que perduran como recuerdos eternos.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SobreNosotros;
