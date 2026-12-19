import { Link } from 'react-router-dom'
import { ShoppingBag, Menu, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useState } from 'react'

export default function Header() {
  const { getCartCount } = useCart()
  const cartCount = getCartCount()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header style={{
      height: 'var(--header-height)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 var(--spacing-lg)',
      backgroundColor: 'var(--color-bg)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <Link to="/" style={{
        fontFamily: 'var(--font-serif)',
        fontSize: '20px',
        fontWeight: '600',
        letterSpacing: '1px',
        color: 'var(--color-text)'
      }}>
        OBJECTS & CO.
      </Link>

      <nav className={mobileMenuOpen ? 'mobile-open' : ''} style={{
        display: 'flex',
        gap: 'var(--spacing-lg)',
        alignItems: 'center'
      }}>
        <Link to="/" style={{
          fontSize: '14px',
          letterSpacing: '0.5px',
          color: 'var(--color-text)',
          opacity: 0.8,
          transition: 'opacity 0.2s'
        }}>
          Shop
        </Link>
        <Link to="/coupons" style={{
          fontSize: '14px',
          letterSpacing: '0.5px',
          color: 'var(--color-text)',
          opacity: 0.8,
          transition: 'opacity 0.2s'
        }}>
          Coupons
        </Link>
        <Link to="/bag" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '14px',
          letterSpacing: '0.5px',
          color: 'var(--color-text)',
          opacity: 0.8,
          transition: 'opacity 0.2s'
        }}>
          <ShoppingBag size={18} />
          <span style={{ display: 'none' }}>Bag</span>
          {cartCount > 0 && (
            <span style={{
              backgroundColor: 'var(--color-accent)',
              color: 'var(--color-white)',
              fontSize: '11px',
              padding: '2px 6px',
              borderRadius: '10px',
              minWidth: '18px',
              textAlign: 'center'
            }}>
              {cartCount}
            </span>
          )}
        </Link>
      </nav>

      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        style={{
          display: 'none',
          padding: '8px'
        }}
      >
        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button><style>{`
        @media (max-width: 768px) {
          nav {
            display: none !important;
          }
          button[style*="display: none"] {
            display: block !important;
          }
          nav.mobile-open {
            display: flex !important;
            position: absolute;
            top: var(--header-height);
            left: 0;
            right: 0;
            flex-direction: column;
            padding: var(--spacing-md);
            background: var(--color-bg);
            border-bottom: 1px solid var(--color-border);
            gap: var(--spacing-md) !important;
          }
          nav.mobile-open a {
            padding: var(--spacing-sm);
            border-bottom: 1px solid var(--color-border);
          }
        }
        @media (min-width: 769px) {
          span[style*="display: none"] {
            display: inline !important;
          }
        }
      `}</style>
    </header>
  )
}
