import { Link } from 'react-router-dom'
import { Minus, Plus, X, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { products } from '../data/products'

export default function Bag() {
  const { cart, updateQuantity, removeFromCart, updateVariant, appliedCoupon, removeCoupon } = useCart()
  const { showToast } = useToast()

  const getProductDetails = (itemId) => {
    return products.find(p => p.id === itemId)
  }

  const totalMRP = cart.reduce((sum, item) => {
    const product = getProductDetails(item.id)
    return sum + (product ? product.mrp * item.quantity : 0)
  }, 0)

  const sellingSubtotal = cart.reduce((sum, item) => {
    const product = getProductDetails(item.id)
    return sum + (product ? product.price * item.quantity : 0)
  }, 0)

  const productDiscount = totalMRP - sellingSubtotal

  const couponDiscount = appliedCoupon
    ? appliedCoupon.type === 'percentage'
      ? Math.min(Math.round(sellingSubtotal * (appliedCoupon.discount / 100)), appliedCoupon.maxDiscount || Infinity)
      : appliedCoupon.discount
    : 0

  const subtotalAfterDiscount = sellingSubtotal - couponDiscount

  const deliveryFee = subtotalAfterDiscount >= 999 ? 0 : 49

  const amountPayable = subtotalAfterDiscount + deliveryFee

  const amountForFreeDelivery = Math.max(0, 999 - subtotalAfterDiscount)

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  if (cart.length === 0) {
    return (
      <div>
        <h1 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '42px',
          fontWeight: '400',
          marginBottom: 'var(--spacing-sm)',
          letterSpacing: '-0.5px'
        }}>
          Your shopping bag
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'var(--color-text)',
          opacity: 0.7,
          marginBottom: 'var(--spacing-xl)'
        }}>
          {totalItems} items
        </p>

        <div style={{
          border: '1px solid var(--color-border)',
          padding: 'var(--spacing-xxl)',
          backgroundColor: 'var(--color-white)',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: 'var(--spacing-lg)'
          }}>
            <ShoppingBag size={64} style={{ opacity: 0.3 }} />
          </div>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '24px',
            fontWeight: '400',
            marginBottom: 'var(--spacing-sm)'
          }}>
            Your bag is empty
          </h2>
          <p style={{
            fontSize: '16px',
            color: 'var(--color-text)',
            opacity: 0.6,
            marginBottom: 'var(--spacing-xl)'
          }}>
            Looks like you haven't added anything to your bag yet
          </p>
          <Link to="/">
            <button style={{
              padding: '14px 32px',
              backgroundColor: 'var(--color-text)',
              color: 'var(--color-white)',
              fontSize: '14px',
              letterSpacing: '0.5px'
            }}>
              Continue Shopping
            </button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 style={{
        fontFamily: 'var(--font-serif)',
        fontSize: '42px',
        fontWeight: '400',
        marginBottom: 'var(--spacing-sm)',
        letterSpacing: '-0.5px'
      }}>
        Your shopping bag
      </h1>
      <p style={{
        fontSize: '16px',
        color: 'var(--color-text)',
        opacity: 0.7,
        marginBottom: 'var(--spacing-xl)'
      }}>
        {totalItems} {totalItems === 1 ? 'item' : 'items'}
      </p>

      <div className="bag-layout" style={{
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: 'var(--spacing-xl)'
      }}>
        <div>
          {cart.map((item) => {
            const product = getProductDetails(item.id)
            if (!product) return null

            return (
              <div
                key={`${item.id}-${item.variant}`}
                style={{
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-white)',
                  marginBottom: 'var(--spacing-md)',
                  display: 'grid',
                  gridTemplateColumns: '120px 1fr',
                  gap: 'var(--spacing-md)'
                }}
              >
                <div style={{
                  aspectRatio: '1',
                  overflow: 'hidden'
                }}>
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                </div>

                <div style={{
                  padding: 'var(--spacing-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: 'var(--spacing-xs)'
                    }}>
                      <div>
                        <p style={{
                          fontSize: '12px',
                          opacity: 0.6,
                          marginBottom: '4px',
                          letterSpacing: '0.5px',
                          textTransform: 'uppercase'
                        }}>
                          {product.brand}
                        </p>
                        <h3 style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '15px',
                          fontWeight: '400',
                          lineHeight: '1.4'
                        }}>
                          {product.name}
                        </h3>
                      </div>
                      <button
                        onClick={() => {
                          removeFromCart(item.id, item.variant)
                          showToast(`${product.name} removed from bag`)
                        }}
                        style={{
                          padding: '4px',
                          opacity: 0.5,
                          transition: 'opacity 0.2s'
                        }}
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div style={{
                      marginBottom: 'var(--spacing-sm)'
                    }}>
                      <p style={{
                        fontSize: '12px',
                        opacity: 0.6,
                        marginBottom: '6px'
                      }}>
                        Variant:
                      </p>
                      <div style={{
                        display: 'flex',
                        gap: '6px',
                        flexWrap: 'wrap'
                      }}>
                        {product.variants.map(variant => (
                          <button
                            key={variant}
                            onClick={() => {
                              updateVariant(item.id, item.variant, variant)
                              showToast(`Variant changed to ${variant}`)
                            }}
                            style={{
                              padding: '6px 10px',
                              border: item.variant === variant
                                ? '1px solid var(--color-text)'
                                : '1px solid var(--color-border)',
                              backgroundColor: item.variant === variant
                                ? 'var(--color-text)'
                                : 'var(--color-white)',
                              color: item.variant === variant
                                ? 'var(--color-white)'
                                : 'var(--color-text)',
                              fontSize: '11px',
                              transition: 'all 0.2s'
                            }}
                          >
                            {variant}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--spacing-sm)'
                      }}>
                        <span style={{
                          fontSize: '16px',
                          fontWeight: '500'
                        }}>
                          ₹{product.price.toLocaleString()}
                        </span>
                        <span style={{
                          fontSize: '13px',
                          opacity: 0.5,
                          textDecoration: 'line-through'
                        }}>
                          ₹{product.mrp.toLocaleString()}
                        </span>
                      </div>
                      <p style={{
                        fontSize: '12px',
                        color: 'var(--color-accent)',
                        fontWeight: '500'
                      }}>
                        {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% OFF
                      </p>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      border: '1px solid var(--color-border)',
                      padding: '4px'
                    }}>
                      <button
                        onClick={() => {
                          updateQuantity(item.id, item.variant, item.quantity - 1)
                          showToast('Quantity decreased')
                        }}
                        disabled={item.quantity <= 1}
                        style={{
                          padding: '4px 8px',
                          opacity: item.quantity <= 1 ? 0.3 : 1,
                          cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer'
                        }}
                      >
                        <Minus size={14} />
                      </button>
                      <span style={{
                        fontSize: '14px',
                        minWidth: '24px',
                        textAlign: 'center'
                      }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => {
                          updateQuantity(item.id, item.variant, item.quantity + 1)
                          showToast('Quantity increased')
                        }}
                        style={{
                          padding: '4px 8px'
                        }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="bag-summary" style={{
          border: '1px solid var(--color-border)',
          padding: 'var(--spacing-lg)',
          backgroundColor: 'var(--color-white)',
          height: 'fit-content',
          position: 'sticky',
          top: 'calc(var(--header-height) + var(--spacing-xl))'
        }}>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '20px',
            fontWeight: '400',
            marginBottom: 'var(--spacing-lg)'
          }}>
            Order Summary
          </h2>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: 'var(--spacing-sm)',
            fontSize: '14px'
          }}>
            <span style={{ opacity: 0.7 }}>Total MRP</span>
            <span>₹{totalMRP.toLocaleString()}</span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: 'var(--spacing-sm)',
            fontSize: '14px',
            color: 'var(--color-accent)'
          }}>
            <span style={{ opacity: 0.7 }}>Product discount</span>
            <span>-₹{productDiscount.toLocaleString()}</span>
          </div>

          {appliedCoupon && (
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 'var(--spacing-sm)',
              fontSize: '14px',
              color: 'var(--color-accent)'
            }}>
              <span style={{ opacity: 0.7 }}>Coupon discount ({appliedCoupon.code})</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>-₹{couponDiscount.toLocaleString()}</span>
                <button
                  onClick={removeCoupon}
                  style={{ padding: '2px' }}
                >
                  <X size={12} />
                </button>
              </div>
            </div>
          )}

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: 'var(--spacing-sm)',
            fontSize: '14px'
          }}>
            <span style={{ opacity: 0.7 }}>Delivery fee</span>
            <span>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
          </div>

          {amountForFreeDelivery > 0 ? (
            <div style={{
              padding: 'var(--spacing-sm)',
              backgroundColor: '#f5f3f0',
              fontSize: '13px',
              textAlign: 'center',
              marginBottom: 'var(--spacing-md)',
              color: 'var(--color-accent)'
            }}>
              Add ₹{amountForFreeDelivery.toLocaleString()} more for free delivery
            </div>
          ) : (
            <div style={{
              padding: 'var(--spacing-sm)',
              backgroundColor: '#f0f5f0',
              fontSize: '13px',
              textAlign: 'center',
              marginBottom: 'var(--spacing-md)',
              color: 'var(--color-accent)'
            }}>
              You've unlocked free delivery
            </div>
          )}

          <div style={{
            borderTop: '1px solid var(--color-border)',
            paddingTop: 'var(--spacing-md)',
            marginTop: 'var(--spacing-md)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '18px',
            fontWeight: '500',
            marginBottom: 'var(--spacing-lg)'
          }}>
            <span>Total</span>
            <span>₹{amountPayable.toLocaleString()}</span>
          </div>

          <div style={{
            marginBottom: 'var(--spacing-lg)',
            padding: 'var(--spacing-md)',
            border: '1px solid var(--color-border)',
            backgroundColor: '#fafafa'
          }}>
            <p style={{
              fontSize: '14px',
              marginBottom: 'var(--spacing-sm)',
              opacity: 0.7
            }}>
              Have a coupon?
            </p>
            {appliedCoupon ? (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{
                  fontSize: '13px',
                  fontWeight: '500'
                }}>
                  {appliedCoupon.code} applied
                </span>
                <button
                  onClick={removeCoupon}
                  style={{
                    fontSize: '12px',
                    color: 'var(--color-accent)',
                    textDecoration: 'underline'
                  }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <Link to="/coupons">
                <button style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: 'var(--color-white)',
                  fontSize: '13px',
                  letterSpacing: '0.5px',
                  transition: 'all 0.2s'
                }}>
                  View coupons
                </button>
              </Link>
            )}
          </div>

          <Link to="/checkout">
            <button style={{
              width: '100%',
              padding: '14px',
              backgroundColor: 'var(--color-text)',
              color: 'var(--color-white)',
              fontSize: '14px',
              letterSpacing: '0.5px'
            }}>
              Proceed to Checkout
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}
