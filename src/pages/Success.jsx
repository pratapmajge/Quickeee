import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronDown, ChevronUp, MapPin, Calendar } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

export default function Success() {
  const navigate = useNavigate()
  const { clearCart } = useCart()
  const { showToast } = useToast()
  const [orderData, setOrderData] = useState(null)
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    const savedOrder = localStorage.getItem('lastOrder')
    if (savedOrder) {
      setOrderData(JSON.parse(savedOrder))
    }
  }, [])

  const handleContinueShopping = () => {
    clearCart()
    localStorage.removeItem('lastOrder')
    localStorage.removeItem('address')
    showToast('Cart cleared. Happy shopping!')
    navigate('/')
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  const getPaymentMethodName = (method) => {
    const names = {
      upi: 'UPI',
      card: 'Credit / Debit Card',
      netbanking: 'Net Banking',
      cod: 'Cash on Delivery'
    }
    return names[method] || method
  }

  if (!orderData) {
    return (
      <div style={{
        textAlign: 'center',
        padding: 'var(--spacing-xxl) 0'
      }}>
        <h1 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '32px',
          fontWeight: '400',
          marginBottom: 'var(--spacing-md)'
        }}>
          No order found
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'var(--color-text)',
          opacity: 0.7,
          marginBottom: 'var(--spacing-xl)'
        }}>
          You don't have any recent orders.
        </p>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '14px 32px',
            backgroundColor: 'var(--color-text)',
            color: 'var(--color-white)',
            fontSize: '14px',
            letterSpacing: '0.5px'
          }}
        >
          Continue Shopping
        </button>
      </div>
    )
  }

  return (
    <div>
      <div style={{
        textAlign: 'center',
        marginBottom: 'var(--spacing-xxl)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: 'var(--spacing-lg)'
        }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'scaleIn 0.5s ease-out'
          }}>
            <Check size={40} color="white" />
          </div>
        </div>
        <h1 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '42px',
          fontWeight: '400',
          marginBottom: 'var(--spacing-sm)',
          letterSpacing: '-0.5px'
        }}>
          Your order is confirmed.
        </h1>
        <p style={{
          fontSize: '16px',
          color: 'var(--color-text)',
          opacity: 0.7,
          maxWidth: '500px',
          margin: '0 auto'
        }}>
          Thank you for choosing Objects & Co. Your order is being prepared.
        </p>
      </div>

      <div className="success-layout" style={{
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: 'var(--spacing-xl)'
      }}>
        <div>
          <div style={{
            border: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-white)',
            marginBottom: 'var(--spacing-lg)'
          }}>
            <div style={{
              padding: 'var(--spacing-lg)',
              borderBottom: '1px solid var(--color-border)'
            }}>
              <h2 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '20px',
                fontWeight: '400',
                marginBottom: 'var(--spacing-md)'
              }}>
                Order Details
              </h2>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 'var(--spacing-md)'
              }}>
                <div>
                  <p style={{
                    fontSize: '12px',
                    opacity: 0.6,
                    marginBottom: '4px'
                  }}>
                    Order ID
                  </p>
                  <p style={{
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>
                    {orderData.orderId}
                  </p>
                </div>
                <div>
                  <p style={{
                    fontSize: '12px',
                    opacity: 0.6,
                    marginBottom: '4px'
                  }}>
                    Total Paid
                  </p>
                  <p style={{
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>
                    ₹{orderData.amountPayable.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p style={{
                    fontSize: '12px',
                    opacity: 0.6,
                    marginBottom: '4px'
                  }}>
                    Payment Method
                  </p>
                  <p style={{
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>
                    {getPaymentMethodName(orderData.paymentMethod)}
                  </p>
                </div>
                <div>
                  <p style={{
                    fontSize: '12px',
                    opacity: 0.6,
                    marginBottom: '4px'
                  }}>
                    Order Date
                  </p>
                  <p style={{
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>
                    {formatDate(orderData.orderDate)}
                  </p>
                </div>
              </div>
            </div>

            <div style={{
              padding: 'var(--spacing-lg)',
              borderBottom: '1px solid var(--color-border)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: 'var(--spacing-md)'
              }}>
                <MapPin size={18} />
                <h3 style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '16px',
                  fontWeight: '400'
                }}>
                  Delivery Address
                </h3>
              </div>
              <p style={{
                fontSize: '14px',
                opacity: 0.7
              }}>
                {orderData.address.name}
              </p>
              <p style={{
                fontSize: '14px',
                opacity: 0.7
              }}>
                {orderData.address.phone}
              </p>
              <p style={{
                fontSize: '14px',
                opacity: 0.7
              }}>
                {orderData.address.address}
              </p>
              <p style={{
                fontSize: '14px',
                opacity: 0.7
              }}>
                {orderData.address.city}, {orderData.address.state} - {orderData.address.pincode}
              </p>
            </div>

            <div style={{
              padding: 'var(--spacing-lg)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: 'var(--spacing-md)'
              }}>
                <Calendar size={18} />
                <h3 style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '16px',
                  fontWeight: '400'
                }}>
                  Estimated Delivery
                </h3>
              </div>
              <p style={{
                fontSize: '14px',
                opacity: 0.7
              }}>
                {formatDate(orderData.estimatedDelivery)}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowDetails(!showDetails)}
            style={{
              width: '100%',
              padding: '14px',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-white)',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            {showDetails ? 'Hide' : 'View'} Order Details
            {showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showDetails && (
            <div style={{
              marginTop: 'var(--spacing-lg)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-white)',
              padding: 'var(--spacing-lg)'
            }}>
              <h3 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '18px',
                fontWeight: '400',
                marginBottom: 'var(--spacing-md)'
              }}>
                Items ({orderData.items.length})
              </h3>
              {orderData.items.map((item, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    gap: 'var(--spacing-md)',
                    padding: 'var(--spacing-md) 0',
                    borderBottom: index < orderData.items.length - 1 ? '1px solid var(--color-border)' : 'none'
                  }}
                >
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    style={{
                      width: '80px',
                      height: '80px',
                      objectFit: 'cover'
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <p style={{
                      fontSize: '12px',
                      opacity: 0.6,
                      marginBottom: '4px'
                    }}>
                      {item.productBrand}
                    </p>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      marginBottom: '4px'
                    }}>
                      {item.productName}
                    </p>
                    <p style={{
                      fontSize: '12px',
                      opacity: 0.7,
                      marginBottom: '4px'
                    }}>
                      {item.variant} × {item.quantity}
                    </p>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '500'
                    }}>
                      ₹{(item.productPrice * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
              <div style={{
                marginTop: 'var(--spacing-lg)',
                paddingTop: 'var(--spacing-md)',
                borderTop: '1px solid var(--color-border)'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 'var(--spacing-sm)',
                  fontSize: '14px'
                }}>
                  <span style={{ opacity: 0.7 }}>Total MRP</span>
                  <span>₹{orderData.totalMRP.toLocaleString()}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 'var(--spacing-sm)',
                  fontSize: '14px',
                  color: 'var(--color-accent)'
                }}>
                  <span style={{ opacity: 0.7 }}>Product discount</span>
                  <span>-₹{orderData.productDiscount.toLocaleString()}</span>
                </div>
                {orderData.couponDiscount > 0 && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: 'var(--spacing-sm)',
                    fontSize: '14px',
                    color: 'var(--color-accent)'
                  }}>
                    <span style={{ opacity: 0.7 }}>Coupon discount</span>
                    <span>-₹{orderData.couponDiscount.toLocaleString()}</span>
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 'var(--spacing-sm)',
                  fontSize: '14px'
                }}>
                  <span style={{ opacity: 0.7 }}>Delivery fee</span>
                  <span>{orderData.deliveryFee === 0 ? 'FREE' : `₹${orderData.deliveryFee}`}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '18px',
                  fontWeight: '500',
                  marginTop: 'var(--spacing-md)'
                }}>
                  <span>Total</span>
                  <span>₹{orderData.amountPayable.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={{
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-white)',
          padding: 'var(--spacing-lg)',
          height: 'fit-content'
        }}>
          <h2 style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '20px',
            fontWeight: '400',
            marginBottom: 'var(--spacing-lg)'
          }}>
            Order Summary
          </h2>
          <div style={{ marginBottom: 'var(--spacing-lg)' }}>
            {orderData.items.slice(0, 3).map((item, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  gap: 'var(--spacing-sm)',
                  marginBottom: 'var(--spacing-md)',
                  paddingBottom: 'var(--spacing-md)',
                  borderBottom: index < Math.min(3, orderData.items.length) - 1 ? '1px solid var(--color-border)' : 'none'
                }}
              >
                <img
                  src={item.productImage}
                  alt={item.productName}
                  style={{
                    width: '60px',
                    height: '60px',
                    objectFit: 'cover'
                  }}
                />
                <div style={{ flex: 1 }}>
                  <p style={{
                    fontSize: '13px',
                    opacity: 0.6,
                    marginBottom: '2px'
                  }}>
                    {item.productBrand}
                  </p>
                  <p style={{
                    fontSize: '14px',
                    fontWeight: '500',
                    marginBottom: '2px'
                  }}>
                    {item.productName}
                  </p>
                  <p style={{
                    fontSize: '12px',
                    opacity: 0.7
                  }}>
                    {item.variant} × {item.quantity}
                  </p>
                </div>
                <p style={{
                  fontSize: '14px',
                  fontWeight: '500'
                }}>
                  ₹{(item.productPrice * item.quantity).toLocaleString()}
                </p>
              </div>
            ))}
            {orderData.items.length > 3 && (
              <p style={{
                fontSize: '13px',
                opacity: 0.7,
                textAlign: 'center'
              }}>
                +{orderData.items.length - 3} more items
              </p>
            )}
          </div>
          <button
            onClick={handleContinueShopping}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: 'var(--color-text)',
              color: 'var(--color-white)',
              fontSize: '14px',
              letterSpacing: '0.5px'
            }}
          >
            Continue Shopping
          </button>
        </div>
      </div>

      <style>{`
        @keyframes scaleIn {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  )
}
