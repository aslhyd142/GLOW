import { useState } from 'react';
import { Link } from 'react-router-dom';
import GlowGirlLogo from '../components/common/GlowGirlLogo.jsx';
import fotoCabello from '../assets/176735.png';
import fotoFacial from '../assets/176736.png';
import fotoMaquillaje from '../assets/176739.png';
import fotoManicure from '../assets/176734.png';

const SALONES = [
  { id: 1, departamento: 'antioquia', municipio: 'Medellín', nombre: 'Studio Elite Poblado', direccion: 'Cra. 43A # 10-21' },
  { id: 2, departamento: 'antioquia', municipio: 'Envigado', nombre: 'Salón Envigado Glow', direccion: 'Calle 37 Sur # 43-12' },
  { id: 3, departamento: 'antioquia', municipio: 'Bello', nombre: 'Bello Estilo', direccion: 'Cra. 50 # 52-18' },
  { id: 4, departamento: 'bogota', municipio: 'Bogotá', nombre: 'Luxury Hair Norte', direccion: 'Calle 93 # 15-42' },
  { id: 5, departamento: 'bogota', municipio: 'Bogotá', nombre: 'Glow Girl Chapinero', direccion: 'Cra. 13 # 63-24' },
  { id: 6, departamento: 'cundinamarca', municipio: 'Soacha', nombre: 'Soacha Beauty', direccion: 'Calle 13 # 7-40' },
  { id: 7, departamento: 'cundinamarca', municipio: 'Chía', nombre: 'Chía Estética', direccion: 'Cra. 11 # 12-30' },
  { id: 8, departamento: 'cundinamarca', municipio: 'Zipaquirá', nombre: 'Zipaquirá Studio', direccion: 'Cra. 8 # 5-19' },
  { id: 9, departamento: 'valle', municipio: 'Cali', nombre: 'Sensación Cali Centro', direccion: 'Calle 5 # 38-10' },
  { id: 10, departamento: 'valle', municipio: 'Palmira', nombre: 'Palmira Glow', direccion: 'Cra. 28 # 30-15' },
  { id: 11, departamento: 'valle', municipio: 'Jamundí', nombre: 'Jamundí Belleza', direccion: 'Calle 10 # 11-08' },
];

function HomePage({ children }) {
  const [departamento, setDepartamento] = useState('');
  const [municipio, setMunicipio] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [resultados, setResultados] = useState([]);

  function buscarSalones(evento) {
    evento.preventDefault();
    if (!departamento) {
      setResultados([]);
      setMensaje('Selecciona un departamento.');
      return;
    }

    const filtrados = SALONES.filter((salon) => {
      const mismoDepto = salon.departamento === departamento;
      const mismoMuni = !municipio || salon.municipio === municipio;
      return mismoDepto && mismoMuni;
    });

    setResultados(filtrados);
    setMensaje(
      filtrados.length > 0
        ? `Salones encontrados: ${filtrados.length}`
        : 'No hay salones para esa selección.'
    );
  }

  return (
    <div className="gg-home">
      <header className="gg-site-header">
        <div className="gg-site-header-inner">
          <Link className="gg-site-logo" to="/" aria-label="Glow Girl, inicio">
            <GlowGirlLogo />
          </Link>
          <nav className="gg-site-nav" aria-label="Navegación principal">
            <a href="#buscar-salones">Buscar salones</a>
            <a href="#como-funciona">Cómo funciona</a>
            <Link to="/login?tipo=propietario">Ingresar como Salon Manager</Link>
          </nav>
          <div className="gg-site-actions">
            <Link className="gg-login-link" to="/login">Iniciar sesión</Link>
            <Link className="gg-register-link" to="/register">Registrarse</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="gg-home-hero">
          <div className="gg-home-hero-inner">
            <div className="gg-home-copy">
              <span className="gg-home-badge"><span aria-hidden="true">✨</span> La plataforma de belleza de Colombia</span>
              <h1>Tu belleza,<br /><em>tu momento.</em></h1>
              <p>Descubre y reserva en los mejores salones de belleza de Colombia.<br className="gg-desktop-break" /> Encuentra el salón perfecto para ti.</p>

              <form className="gg-search-card" id="buscar-salones" onSubmit={buscarSalones}>
                <label className="gg-search-title" htmlFor="gg-departamento">Busca salones cerca de ti</label>
                <div className="gg-search-fields">
                  <select
                    id="gg-departamento"
                    value={departamento}
                    onChange={(evento) => {
                      setDepartamento(evento.target.value);
                      setMunicipio('');
                      setMensaje('');
                      setResultados([]);
                    }}
                  >
                    <option value="">Selecciona departamento</option>
                    <option value="antioquia">Antioquia</option>
                    <option value="bogota">Bogotá D.C.</option>
                    <option value="cundinamarca">Cundinamarca</option>
                    <option value="valle">Valle del Cauca</option>
                  </select>
                  <select
                    aria-label="Municipio"
                    value={municipio}
                    onChange={(evento) => setMunicipio(evento.target.value)}
                    disabled={!departamento}
                  >
                    <option value="">Selecciona municipio</option>
                    {(departamento === 'antioquia'
                      ? ['Medellín', 'Envigado', 'Bello']
                      : departamento === 'bogota'
                        ? ['Bogotá']
                        : departamento === 'cundinamarca'
                          ? ['Soacha', 'Chía', 'Zipaquirá']
                          : departamento === 'valle'
                            ? ['Cali', 'Palmira', 'Jamundí']
                            : []
                    ).map((ciudad) => <option key={ciudad} value={ciudad}>{ciudad}</option>)}
                  </select>
                </div>
                <button className="gg-search-submit" type="submit">
                  <i className="bi bi-search" aria-hidden="true" />
                  Buscar salones
                </button>
                {mensaje && <span className="gg-search-message" role="status">{mensaje}</span>}

                {resultados.length > 0 && (
                  <div className="gg-search-results">
                    {resultados.map((salon) => (
                      <div key={salon.id} className="gg-salon-item">
                        <strong>{salon.nombre}</strong> — {salon.municipio} ({salon.direccion})
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>

            <div className="gg-home-collage" aria-label="Servicios de belleza Glow Girl">
              <div className="gg-home-photo gg-home-photo-facial">
                <img src={fotoFacial} alt="Tratamiento facial en salón" />
              </div>
              <div className="gg-home-photo gg-home-photo-hair">
                <img src={fotoCabello} alt="Peinado profesional" />
              </div>
              <div className="gg-home-photo gg-home-photo-makeup">
                <img src={fotoMaquillaje} alt="Maquillaje profesional" />
              </div>
              <div className="gg-home-photo gg-home-photo-nails">
                <img src={fotoManicure} alt="Manicure profesional" />
              </div>
            </div>
          </div>
        </section>

        <section className="gg-how-it-works" id="como-funciona">
          <div className="gg-how-inner">
            <span className="gg-eyebrow">TU MOMENTO EMPIEZA AQUÍ</span>
            <h2>Un espacio para sentirte bien</h2>
            <div className="gg-how-steps">
              <article><span>01</span><h3>Encuentra</h3><p>Explora salones y servicios de belleza cerca de ti.</p></article>
              <article><span>02</span><h3>Elige</h3><p>Compara opciones y encuentra el momento ideal para tu cita.</p></article>
              <article><span>03</span><h3>Disfruta</h3><p>Visita tu salón y dedica un momento para ti.</p></article>
            </div>
          </div>
        </section>
      </main>
      {children}
    </div>
  );
}

export default HomePage;
