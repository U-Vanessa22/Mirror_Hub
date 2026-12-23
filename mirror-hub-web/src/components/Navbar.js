import Brand from './Brand';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';

const links = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/gallery', 'Gallery'],
  ['/seasons', 'Seasons'],
  ['/maps', 'Mirror Maps'],
  ['/contact', 'Contact'],
];

export default function Navbar({ onBook, onCart }) {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { saved } = useCart();

  return (
    <header className="header">
      <Link className="brand" to="/" onClick={() => setOpen(false)}>
        <Brand />
      </Link>
      <button
        className="menu-toggle ghost"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? 'Close navigation' : 'Open navigation'}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <nav
        aria-label="Main navigation"
        className={open ? 'nav open' : 'nav'}
      >
        {links.map(([to, label]) => (
          <NavLink
            key={to}
            end={to === '/'}
            to={to}
            onClick={() => setOpen(false)}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="nav-actions">
        <button
          className="ghost theme-button"
          onClick={toggle}
          aria-label={
            'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode'
          }
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
        <button className="button small" onClick={() => onBook()}>
          Book now
        </button>
        <button className="ghost bag-button" onClick={onCart}>
          Cart <span>{saved.length}</span>
        </button>
      </div>
    </header>
  );
}
