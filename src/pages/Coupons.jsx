import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { coupons } from '../data/coupons'
import { products } from '../data/products'

export default function Coupons() {
  const navigate = useNavigate()
  const { cart, appliedCoupon, applyCoupon, removeCoupon } = useCart()
  const { showToast } = useToast()
  const [manualCode, setManualCode] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const getProductDetails = (itemId) => {
    return products.find(p => p.id === itemId)
  }

  const orderSubtotal = cart.reduce((sum, item) => {
    const product = getProductDetails(item.id)
    return sum + (product ? product.price * item.quantity : 0)
  }, 0)

  const isExpired = (expiryDate) => {
    return new Date(expiryDate) < new Date()
  }

  const availableCoupons = coupons.filter(coupon => {
    if (isExpired(coupon.expiry)) return false
    return orderSubtotal >= coupon.minOrder
  })

  const unavailableCoupons = coupons.filter(coupon => {
    if (isExpired(coupon.expiry)) return false
    return orderSubtotal < coupon.minOrder
  })

  const expiredCoupons = coupons.filter(coupon => isExpired(coupon.expiry))

  const handleApplyCoupon = (coupon) => {
    setError('')
    setSuccess('')

    if (appliedCoupon && appliedCoupon.code === coupon.code) {
      setError('This coupon is already applied')
      return
    }

    applyCoupon(coupon, orderSubtotal)
    setSuccess(`Coupon ${coupon.code} applied successfully`)
    showToast(`Coupon ${coupon.code} applied successfully`)
    setTimeout(() => {
      navigate('/bag')
    }, 1000)
  }

  const handleManualApply = () => {
    setError('')
    setSuccess('')

    const trimmedCode = manualCode.trim().toUpperCase()

    if (!trimmedCode) {
      setError('Please enter a coupon code')
      return
    }

    const coupon = coupons.find(c => c.code.toUpperCase() === trimmedCode)

    if (!coupon) {
      setError('Invalid coupon code')
      return
    }

    if (isExpired(coupon.expiry)) {
      setError('This coupon has expired')
      return
    }

    if (orderSubtotal < coupon.minOrder) {
      setError(`Minimum order value is ₹${coupon.minOrder.toLocaleString()}`)
      return
    }

    if (appliedCoupon && appliedCoupon.code === coupon.code) {
      setError('This coupon is already applied')
      return
    }

    applyCoupon(coupon, orderSubtotal)
    setSuccess(`Coupon ${coupon.code} applied successfully`)
    showToast(`Coupon ${coupon.code} applied successfully`)
    setManualCode('')
    setTimeout(() => {
      navigate('/bag')
    }, 1000)
  }

  const handleRemoveCoupon = () => {
    removeCoupon()
    setSuccess('Coupon removed')
    showToast('Coupon removed')
  }

  const calculateDiscount = (coupon) => {
    if (coupon.type === 'percentage') {
      const calculated = Math.round(orderSubtotal * (coupon.discount / 100))
      return Math.min(calculated, coupon.maxDiscount || Infinity)
    }
    return coupon.discount
  }

  const getAmountNeeded = (coupon) => {
    return Math.max(0, coupon.minOrder - orderSubtotal)
  }

  return (
    <div>
      <Link to="/bag" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '14px',
        color: 'var(--color-text)',
        opacity: 0.7,
        marginBottom: 'var(--spacing-lg)'
      }}>
        <ArrowLeft size={16} />
        Back to bag
      </Link>

      <h1 style={{
        fontFamily: 'var(--font-serif)',
        fontSize: '42px',
        fontWeight: '400',
        marginBottom: 'var(--spacing-sm)',
        letterSpacing: '-0.5px'
      }}>
        Find your better deal
      </h1>
      <p style={{
        fontSize: '16px',
        color: 'var(--color-text)',
        opacity: 0.7,
        marginBottom: 'var(--spacing-xl)'
      }}>
        Choose an offer and make your order a little more rewarding.
      </p>

      {appliedCoupon && (
        <div style={{
          border: '1px solid var(--color-accent)',
          backgroundColor: '#fff8f5',
          padding: 'var(--spacing-md)',
          marginBottom: 'var(--spacing-xl)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <p style={{
              fontSize: '13px',
              fontWeight: '500',
              marginBottom: '4px'
            }}>
              {appliedCoupon.code} applied
            </p>
            <p style={{
              fontSize: '14px',
              opacity: 0.7
            }}>
              You're saving ₹{appliedCoupon.discount.toLocaleString()}
            </p>
          </div>
          <button
            onClick={handleRemoveCoupon}
            style={{
              padding: '8px 16px',
              border: '1px solid var(--color-accent)',
              backgroundColor: 'transparent',
              color: 'var(--color-accent)',
              fontSize: '13px'
            }}
          >
            Remove
          </button>
        </div>
      )}

      <div style={{
        marginBottom: 'var(--spacing-xl)',
        padding: 'var(--spacing-lg)',
        border: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-white)'
      }}>
        <p style={{
          fontSize: '14px',
          marginBottom: 'var(--spacing-sm)',
          opacity: 0.7
        }}>
          Have a code?
        </p>
        <div style={{
          display: 'flex',
          gap: 'var(--spacing-sm)'
        }}>
          <input
            type="text"
            placeholder="Enter coupon code"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            style={{
              flex: 1,
              padding: '12px',
              border: '1px solid var(--color-border)',
              fontSize: '14px',
              fontFamily: 'var(--font-sans)',
              outline: 'none',
              textTransform: 'uppercase'
            }}
          />
          <button
            onClick={handleManualApply}
            style={{
              padding: '12px 24px',
              backgroundColor: 'var(--color-text)',
              color: 'var(--color-white)',
              fontSize: '14px',
              letterSpacing: '0.5px'
            }}
          >
            Apply
          </button>
        </div>
        {error && (
          <p style={{
            fontSize: '13px',
            color: '#d32f2f',
            marginTop: 'var(--spacing-sm)'
          }}>
            {error}
          </p>
        )}
        {success && (
          <p style={{
            fontSize: '13px',
            color: 'var(--color-accent)',
            marginTop: 'var(--spacing-sm)'
          }}>
            {success}
          </p>
        )}
      </div>

      {availableCoupons.length > 0 && (
        <div style={{ marginBottom: 'var(--spacing-xl)' }}>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '20px',
            fontWeight: '400',
            marginBottom: 'var(--spacing-md)'
          }}>
            Available offers
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {availableCoupons.map(coupon => {
              const discount = calculateDiscount(coupon)
              const isApplied = appliedCoupon && appliedCoupon.code === coupon.code

              return (
                <div
                  key={coupon.code}
                  style={{
                    border: isApplied ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
                    backgroundColor: isApplied ? '#fff8f5' : 'var(--color-white)',
                    padding: 'var(--spacing-md)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--spacing-sm)',
                      marginBottom: 'var(--spacing-xs)'
                    }}>
                      <span style={{
                        fontSize: '18px',
                        fontWeight: '600',
                        letterSpacing: '1px',
                        color: 'var(--color-accent)'
                      }}>
                        {coupon.code}
                      </span>
                      {isApplied && (
                        <span style={{
                          fontSize: '11px',
                          padding: '2px 8px',
                          backgroundColor: 'var(--color-accent)',
                          color: 'var(--color-white)',
                          borderRadius: '4px'
                        }}>
                          Applied
                        </span>
                      )}
                    </div>
                    <p style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '16px',
                      fontWeight: '400',
                      marginBottom: '4px'
                    }}>
                      {coupon.title}
                    </p>
                    <p style={{
                      fontSize: '14px',
                      opacity: 0.6,
                      marginBottom: 'var(--spacing-xs)'
                    }}>
                      {coupon.description}
                    </p>
                    <p style={{
                      fontSize: '12px',
                      opacity: 0.5
                    }}>
                      Expires on {new Date(coupon.expiry).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div style={{ marginLeft: 'var(--spacing-md)', textAlign: 'right' }}>
                    {isApplied ? (
                      <button
                        onClick={handleRemoveCoupon}
                        style={{
                          padding: '10px 20px',
                          border: '1px solid var(--color-accent)',
                          backgroundColor: 'transparent',
                          color: 'var(--color-accent)',
                          fontSize: '13px'
                        }}
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApplyCoupon(coupon)}
                        style={{
                          padding: '10px 20px',
                          backgroundColor: 'var(--color-text)',
                          color: 'var(--color-white)',
                          fontSize: '13px'
                        }}
                      >
                        Apply
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {unavailableCoupons.length > 0 && (
        <div style={{ marginBottom: 'var(--spacing-xl)' }}>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '20px',
            fontWeight: '400',
            marginBottom: 'var(--spacing-md)'
          }}>
            Unavailable offers
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {unavailableCoupons.map(coupon => {
              const amountNeeded = getAmountNeeded(coupon)

              return (
                <div
                  key={coupon.code}
                  style={{
                    border: '1px solid var(--color-border)',
                    backgroundColor: '#fafafa',
                    padding: 'var(--spacing-md)',
                    opacity: 0.7
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--spacing-sm)',
                    marginBottom: 'var(--spacing-xs)'
                  }}>
                    <span style={{
                      fontSize: '18px',
                      fontWeight: '600',
                      letterSpacing: '1px',
                      color: 'var(--color-text)'
                    }}>
                      {coupon.code}
                    </span>
                  </div>
                  <p style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '16px',
                    fontWeight: '400',
                    marginBottom: '4px'
                  }}>
                    {coupon.title}
                  </p>
                  <p style={{
                    fontSize: '14px',
                    opacity: 0.6,
                    marginBottom: 'var(--spacing-xs)'
                  }}>
                    {coupon.description}
                  </p>
                  <p style={{
                    fontSize: '13px',
                    color: 'var(--color-accent)',
                    fontWeight: '500'
                  }}>
                    Add ₹{amountNeeded.toLocaleString()} more to unlock this offer
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {expiredCoupons.length > 0 && (
        <div>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '20px',
            fontWeight: '400',
            marginBottom: 'var(--spacing-md)'
          }}>
            Expired offers
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {expiredCoupons.map(coupon => (
              <div
                key={coupon.code}
                style={{
                  border: '1px solid var(--color-border)',
                  backgroundColor: '#fafafa',
                  padding: 'var(--spacing-md)',
                  opacity: 0.5
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--spacing-sm)',
                  marginBottom: 'var(--spacing-xs)'
                }}>
                  <span style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    letterSpacing: '1px',
                    color: 'var(--color-text)'
                  }}>
                    {coupon.code}
                  </span>
                  <span style={{
                    fontSize: '11px',
                    padding: '2px 8px',
                    backgroundColor: 'var(--color-border)',
                    borderRadius: '4px'
                  }}>
                    Expired
                  </span>
                </div>
                <p style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '16px',
                  fontWeight: '400',
                  marginBottom: '4px'
                }}>
                  {coupon.title}
                </p>
                <p style={{
                  fontSize: '14px',
                  opacity: 0.6,
                  marginBottom: 'var(--spacing-xs)'
                }}>
                  {coupon.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
