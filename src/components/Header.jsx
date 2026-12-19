import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function Header() {
  const { getCartCount } = useCart()
  const cartCount = getCartCount()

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
        fontSize: '24px',
        fontWeight: '600',
        letterSpacing: '1px',
        color: 'var(--color-text)'
      }}>
        OBJECTS & CO.
      </Link>

      <nav style={{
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
          Bag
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
    </header>
  )
}
