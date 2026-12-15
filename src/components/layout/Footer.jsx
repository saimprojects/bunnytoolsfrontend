import { Link } from 'react-router-dom';
import bunnyLogo from '../../../logo.ico';
import { useWhatsApp } from '../../context/WhatsAppContext';
import './Footer.css';

const chatMessage = encodeURIComponent('Hello Bunny Tools! I need help choosing a subscription.');

export default function Footer() {
  const { whatsappNumber, error } = useWhatsApp();
  const digits = error ? '' : whatsappNumber?.replace(/\D/g, '');

  return (
    <footer className="store-footer">
      <div className="store-footer__inner">
        <div className="store-footer__top">
          <div className="store-footer__intro">
            <Link className="store-footer__brand" to="/" aria-label="Bunny Tools home">
              <img src={bunnyLogo} alt="" width="30" height="30" />
              Bunny Tools
            </Link>
            <p>Digital subscriptions for AI, design, and video.</p>
          </div>

          <nav className="store-footer__nav" aria-label="Footer">
            <div>
              <h2>Shop</h2>
              <ul>
                <li><Link to="/products">Subscriptions</Link></li>
                <li><Link to="/about">About</Link></li>
                <li><Link to="/reviews">Reviews</Link></li>
              </ul>
            </div>
            <div>
              <h2>Support</h2>
              <ul>
                <li><Link to="/track-order">Track order</Link></li>
                <li><Link to="/contact">Contact</Link></li>
                <li><Link to="/refund-policy">Refund policy</Link></li>
                {digits && (
                  <li><a href={`https://wa.me/${digits}?text=${chatMessage}`} target="_blank" rel="noreferrer">WhatsApp</a></li>
                )}
              </ul>
            </div>
          </nav>
        </div>

        <div className="store-footer__bottom">
          <p>© {new Date().getFullYear()} Bunny Tools</p>
          <div className="store-footer__social">
            <a href="https://www.instagram.com/bunny_toolss/" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.facebook.com/Usmanecom3" target="_blank" rel="noreferrer">Facebook</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
