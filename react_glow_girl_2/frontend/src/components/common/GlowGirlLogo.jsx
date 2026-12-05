import logoGlowGirl from '../../assets/175300.jpg';

function GlowGirlLogo({ className = '', alt = 'Glow Girl' }) {
  return (
    <span className={`gg-logo-crop ${className}`.trim()}>
      <img src={logoGlowGirl} alt={alt} />
    </span>
  );
}

export default GlowGirlLogo;
