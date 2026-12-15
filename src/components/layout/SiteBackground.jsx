import './SiteBackground.css';

export default function SiteBackground() {
  return (
    <div className="site-background" aria-hidden="true">
      <span className="site-background__light site-background__light--left" />
      <span className="site-background__light site-background__light--right" />
      <span className="site-background__light site-background__light--low" />
    </div>
  );
}
