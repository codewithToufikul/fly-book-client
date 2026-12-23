import logo from "../assets/logo.png";

const FlyBookLoading = ({ label = "Loading…", compact = false }) => (
  <div
    className={`fb-loading${compact ? " fb-loading-compact" : ""}`}
    role="status"
    aria-live="polite"
    aria-label={label}
  >
    <div className="fb-loading-blob fb-loading-blob-a" aria-hidden="true" />
    <div className="fb-loading-blob fb-loading-blob-b" aria-hidden="true" />
    <div className="fb-loading-card">
      <img className="fb-logo-light fb-loading-logo" src={logo} alt="FlyBook" />
      <img className="fb-logo-dark fb-loading-logo" src={logo} alt="" aria-hidden="true" />
      <p className="fb-loading-tagline">READ · LEARN · FLY</p>
      <div className="fb-progress fb-loading-progress" aria-hidden="true">
        <i />
      </div>
      <div className="fb-loading-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className="fb-loading-label">{label}</p>
    </div>
  </div>
);

export default FlyBookLoading;
