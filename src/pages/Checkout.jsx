import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, CreditCard, Smartphone, Building2, Package } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { products } from '../data/products'

export default function Checkout() {
  const navigate = useNavigate()
  const { cart, appliedCoupon, clearCart } = useCart()
  const { showToast } = useToast()
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [errors, setErrors] = useState({})

  const defaultAddress = {
    name: 'Pratap Majge',
    phone: '9876543210',
    address: '24, Main Road, Pune',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411001'
  }

  const [address, setAddress] = useState(() => {
    const saved = localStorage.getItem('address')
    return saved ? JSON.parse(saved) : defaultAddress
  })

  const [newAddress, setNewAddress] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  })

  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  })

  const [upiDetails, setUpiDetails] = useState({
    app: '',
    upiId: ''
  })

  const [selectedBank, setSelectedBank] = useState('')

  const banks = [
    'SBI',
    'HDFC Bank',
    'ICICI Bank',
    'Axis Bank',
    'Kotak Mahindra Bank',
    'Bank of Baroda',
    'Punjab National Bank',
    'Union Bank of India',
    'Canara Bank',
    'IndusInd Bank',
    'IDFC First Bank',
    'Yes Bank'
  ]

  useEffect(() => {
    if (cart.length === 0) {
      navigate('/')
    }
  }, [cart, navigate])

  useEffect(() => {
    localStorage.setItem('address', JSON.stringify(address))
  }, [address])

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

  const codAvailable = amountPayable < 5000

  const detectCardType = (number) => {
    if (number.startsWith('4')) return 'Visa'
    if (number.startsWith('5') || number.startsWith('2')) return 'Mastercard'
    if (number.startsWith('6') || number.startsWith('508') || number.startsWith('60') || number.startsWith('65')) return 'RuPay'
    return ''
  }

  const formatCardNumber = (value) => {
    const cleaned = value.replace(/\D/g, '')
    const groups = cleaned.match(/.{1,4}/g)
    setCardDetails(prev => ({ ...prev, number: groups ? groups.join(' ') : '' }))
  }

  const validateAddress = (addr) => {
    const newErrors = {}
    if (!addr.name) newErrors.name = 'Name is required'
    if (!addr.phone) newErrors.phone = 'Phone number is required'
    else if (!/^\d{10}$/.test(addr.phone)) newErrors.phone = 'Invalid phone number'
    if (!addr.address) newErrors.address = 'Address is required'
    if (!addr.city) newErrors.city = 'City is required'
    if (!addr.state) newErrors.state = 'State is required'
    if (!addr.pincode) newErrors.pincode = 'Pincode is required'
    else if (!/^\d{6}$/.test(addr.pincode)) newErrors.pincode = 'Invalid pincode'
    return newErrors
  }

  const handleSaveAddress = () => {
    const validationErrors = validateAddress(newAddress)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setAddress(newAddress)
    setShowAddressForm(false)
    setErrors({})
  }

  const validatePayment = () => {
    if (!selectedPayment) return 'Please select a payment method'

    if (selectedPayment === 'upi') {
      if (!upiDetails.app && !upiDetails.upiId) return 'Select a UPI app or enter UPI ID'
      if (upiDetails.upiId && !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(upiDetails.upiId)) {
        return 'Invalid UPI ID format'
      }
    }

    if (selectedPayment === 'card') {
      if (!cardDetails.number || cardDetails.number.replace(/\s/g, '').length < 16) {
        return 'Invalid card number'
      }
      if (!cardDetails.expiry || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardDetails.expiry)) {
        return 'Invalid expiry date'
      }
      const [month, year] = cardDetails.expiry.split('/')
      const expiryDate = new Date(2000 + parseInt(year), parseInt(month) - 1)
      if (expiryDate < new Date()) return 'Card has expired'
      if (!cardDetails.cvv || cardDetails.cvv.length < 3) return 'Invalid CVV'
      if (!cardDetails.name) return 'Cardholder name is required'
    }

    if (selectedPayment === 'netbanking') {
      if (!selectedBank) return 'Please select a bank'
    }

    return ''
  }

  const handlePayment = () => {
    const paymentError = validatePayment()
    if (paymentError) {
      setErrors({ payment: paymentError })
      return
    }

    const orderData = {
      orderId: 'ORD' + Date.now().toString().slice(-8),
      items: cart.map(item => {
        const product = getProductDetails(item.id)
        return {
          ...item,
          productName: product ? product.name : '',
          productImage: product ? product.image : '',
          productBrand: product ? product.brand : '',
          productPrice: product ? product.price : 0
        }
      }),
      totalMRP,
      sellingSubtotal,
      productDiscount,
      couponDiscount,
      deliveryFee,
      amountPayable,
      paymentMethod: selectedPayment,
      address,
      orderDate: new Date().toISOString(),
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
    }

    localStorage.setItem('lastOrder', JSON.stringify(orderData))

    setIsProcessing(true)
    showToast('Payment successful!')
    setTimeout(() => {
      navigate('/success')
    }, 2000)
  }

  const isFormValid = address.name && selectedPayment

  if (cart.length === 0) {
    return null
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: 'var(--spacing-sm)'
      }}>
        <h1 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '42px',
          fontWeight: '400',
          letterSpacing: '-0.5px',
          margin: 0
        }}>
          Almost yours.
        </h1>
        <Lock size={20} style={{ opacity: 0.5 }} />
      </div>
      <p style={{
        fontSize: '16px',
        color: 'var(--color-text)',
        opacity: 0.7,
        marginBottom: 'var(--spacing-xl)'
      }}>
        Confirm your details and complete your order.
      </p>

      <div className="checkout-layout" style={{
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: 'var(--spacing-xl)'
      }}>
        <div>
          <div style={{
            border: '1px solid var(--color-border)',
            padding: 'var(--spacing-lg)',
            backgroundColor: 'var(--color-white)',
            marginBottom: 'var(--spacing-lg)'
          }}>
            <h2 style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '20px',
              fontWeight: '400',
              marginBottom: 'var(--spacing-md)'
            }}>
              Delivery Address
            </h2>

            {!showAddressForm ? (
              <div>
                <div style={{
                  padding: 'var(--spacing-md)',
                  backgroundColor: '#fafafa',
                  marginBottom: 'var(--spacing-md)'
                }}>
                  <p style={{
                    fontSize: '16px',
                    fontWeight: '500',
                    marginBottom: '4px'
                  }}>
                    {address.name}
                  </p>
                  <p style={{
                    fontSize: '14px',
                    opacity: 0.7,
                    marginBottom: '4px'
                  }}>
                    {address.phone}
                  </p>
                  <p style={{
                    fontSize: '14px',
                    opacity: 0.7,
                    marginBottom: '4px'
                  }}>
                    {address.address}
                  </p>
                  <p style={{
                    fontSize: '14px',
                    opacity: 0.7
                  }}>
                    {address.city}, {address.state} - {address.pincode}
                  </p>
                </div>
                <div style={{
                  display: 'flex',
                  gap: 'var(--spacing-sm)'
                }}>
                  <button
                    onClick={() => setShowAddressForm(true)}
                    style={{
                      padding: '10px 20px',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'transparent',
                      fontSize: '13px'
                    }}
                  >
                    Change Address
                  </button>
                  <button
                    onClick={() => {
                      setNewAddress({ ...defaultAddress, name: '', phone: '' })
                      setShowAddressForm(true)
                    }}
                    style={{
                      padding: '10px 20px',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'transparent',
                      fontSize: '13px'
                    }}
                  >
                    Add New Address
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{
                  display: 'grid',
                  gap: 'var(--spacing-sm)'
                }}>
                  <div>
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={newAddress.name}
                      onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: errors.name ? '1px solid #d32f2f' : '1px solid var(--color-border)',
                        fontSize: '14px',
                        fontFamily: 'var(--font-sans)',
                        outline: 'none'
                      }}
                    />
                    {errors.name && <p style={{ fontSize: '12px', color: '#d32f2f', marginTop: '4px' }}>{errors.name}</p>}
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Phone Number"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value.replace(/\D/g, '') })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: errors.phone ? '1px solid #d32f2f' : '1px solid var(--color-border)',
                        fontSize: '14px',
                        fontFamily: 'var(--font-sans)',
                        outline: 'none'
                      }}
                    />
                    {errors.phone && <p style={{ fontSize: '12px', color: '#d32f2f', marginTop: '4px' }}>{errors.phone}</p>}
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="House Number and Street"
                      value={newAddress.address}
                      onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: errors.address ? '1px solid #d32f2f' : '1px solid var(--color-border)',
                        fontSize: '14px',
                        fontFamily: 'var(--font-sans)',
                        outline: 'none'
                      }}
                    />
                    {errors.address && <p style={{ fontSize: '12px', color: '#d32f2f', marginTop: '4px' }}>{errors.address}</p>}
                  </div>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 'var(--spacing-sm)'
                  }}>
                    <div>
                      <input
                        type="text"
                        placeholder="City"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: errors.city ? '1px solid #d32f2f' : '1px solid var(--color-border)',
                          fontSize: '14px',
                          fontFamily: 'var(--font-sans)',
                          outline: 'none'
                        }}
                      />
                      {errors.city && <p style={{ fontSize: '12px', color: '#d32f2f', marginTop: '4px' }}>{errors.city}</p>}
                    </div>
                    <div>
                      <input
                        type="text"
                        placeholder="State"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px',
                          border: errors.state ? '1px solid #d32f2f' : '1px solid var(--color-border)',
                          fontSize: '14px',
                          fontFamily: 'var(--font-sans)',
                          outline: 'none'
                        }}
                      />
                      {errors.state && <p style={{ fontSize: '12px', color: '#d32f2f', marginTop: '4px' }}>{errors.state}</p>}
                    </div>
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Pincode"
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value.replace(/\D/g, '') })}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: errors.pincode ? '1px solid #d32f2f' : '1px solid var(--color-border)',
                        fontSize: '14px',
                        fontFamily: 'var(--font-sans)',
                        outline: 'none'
                      }}
                    />
                    {errors.pincode && <p style={{ fontSize: '12px', color: '#d32f2f', marginTop: '4px' }}>{errors.pincode}</p>}
                  </div>
                </div>
                <div style={{
                  display: 'flex',
                  gap: 'var(--spacing-sm)',
                  marginTop: 'var(--spacing-md)'
                }}>
                  <button
                    onClick={handleSaveAddress}
                    style={{
                      padding: '10px 20px',
                      backgroundColor: 'var(--color-text)',
                      color: 'var(--color-white)',
                      fontSize: '13px'
                    }}
                  >
                    Save Address
                  </button>
                  <button
                    onClick={() => {
                      setShowAddressForm(false)
                      setErrors({})
                    }}
                    style={{
                      padding: '10px 20px',
                      border: '1px solid var(--color-border)',
                      backgroundColor: 'transparent',
                      fontSize: '13px'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <div style={{
            border: '1px solid var(--color-border)',
            padding: 'var(--spacing-lg)',
            backgroundColor: 'var(--color-white)',
            marginBottom: 'var(--spacing-lg)'
          }}>
            <h2 style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '20px',
              fontWeight: '400',
              marginBottom: 'var(--spacing-md)'
            }}>
              Payment Method
            </h2>

            <div style={{
              display: 'grid',
              gap: 'var(--spacing-sm)',
              marginBottom: 'var(--spacing-lg)'
            }}>
              <button
                onClick={() => setSelectedPayment('upi')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  border: selectedPayment === 'upi' ? '1px solid var(--color-text)' : '1px solid var(--color-border)',
                  backgroundColor: selectedPayment === 'upi' ? '#fafafa' : 'var(--color-white)',
                  fontSize: '14px',
                  textAlign: 'left'
                }}
              >
                <Smartphone size={20} />
                <span>UPI</span>
              </button>

              <button
                onClick={() => setSelectedPayment('card')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  border: selectedPayment === 'card' ? '1px solid var(--color-text)' : '1px solid var(--color-border)',
                  backgroundColor: selectedPayment === 'card' ? '#fafafa' : 'var(--color-white)',
                  fontSize: '14px',
                  textAlign: 'left'
                }}
              >
                <CreditCard size={20} />
                <span>Credit / Debit Card</span>
              </button>

              <button
                onClick={() => setSelectedPayment('netbanking')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  border: selectedPayment === 'netbanking' ? '1px solid var(--color-text)' : '1px solid var(--color-border)',
                  backgroundColor: selectedPayment === 'netbanking' ? '#fafafa' : 'var(--color-white)',
                  fontSize: '14px',
                  textAlign: 'left'
                }}
              >
                <Building2 size={20} />
                <span>Net Banking</span>
              </button>

              <button
                onClick={() => codAvailable && setSelectedPayment('cod')}
                disabled={!codAvailable}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  border: selectedPayment === 'cod' ? '1px solid var(--color-text)' : '1px solid var(--color-border)',
                  backgroundColor: selectedPayment === 'cod' ? '#fafafa' : 'var(--color-white)',
                  fontSize: '14px',
                  textAlign: 'left',
                  opacity: codAvailable ? 1 : 0.5,
                  cursor: codAvailable ? 'pointer' : 'not-allowed'
                }}
              >
                <Package size={20} />
                <span>Cash on Delivery</span>
              </button>
            </div>

            {!codAvailable && (
              <p style={{
                fontSize: '13px',
                color: '#d32f2f',
                marginBottom: 'var(--spacing-md)'
              }}>
                Cash on Delivery is not available for orders above ₹5,000
              </p>
            )}

            {selectedPayment === 'upi' && (
              <div>
                <p style={{
                  fontSize: '14px',
                  marginBottom: 'var(--spacing-sm)',
                  opacity: 0.7
                }}>
                  Select UPI App
                </p>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 'var(--spacing-sm)',
                  marginBottom: 'var(--spacing-md)'
                }}>
                  {['Google Pay', 'PhonePe', 'Paytm'].map(app => (
                    <button
                      key={app}
                      onClick={() => setUpiDetails({ ...upiDetails, app })}
                      style={{
                        padding: '12px',
                        border: upiDetails.app === app ? '1px solid var(--color-text)' : '1px solid var(--color-border)',
                        backgroundColor: upiDetails.app === app ? '#fafafa' : 'var(--color-white)',
                        fontSize: '13px'
                      }}
                    >
                      {app}
                    </button>
                  ))}
                </div>
                <p style={{
                  fontSize: '14px',
                  marginBottom: 'var(--spacing-sm)',
                  opacity: 0.7
                }}>
                  Or enter UPI ID
                </p>
                <input
                  type="text"
                  placeholder="name@bank"
                  value={upiDetails.upiId}
                  onChange={(e) => setUpiDetails({ ...upiDetails, upiId: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid var(--color-border)',
                    fontSize: '14px',
                    fontFamily: 'var(--font-sans)',
                    outline: 'none'
                  }}
                />
              </div>
            )}

            {selectedPayment === 'card' && (
              <div>
                <div style={{
                  display: 'grid',
                  gap: 'var(--spacing-sm)'
                }}>
                  <div>
                    <input
                      type="text"
                      placeholder="Card Number"
                      value={cardDetails.number}
                      onChange={(e) => formatCardNumber(e.target.value)}
                      maxLength={19}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid var(--color-border)',
                        fontSize: '14px',
                        fontFamily: 'var(--font-sans)',
                        outline: 'none'
                      }}
                    />
                    {detectCardType(cardDetails.number.replace(/\s/g, '')) && (
                      <p style={{
                        fontSize: '12px',
                        color: 'var(--color-accent)',
                        marginTop: '4px'
                      }}>
                        {detectCardType(cardDetails.number.replace(/\s/g, ''))}
                      </p>
                    )}
                  </div>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 'var(--spacing-sm)'
                  }}>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardDetails.expiry}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, '')
                        if (value.length >= 2) {
                          value = value.slice(0, 2) + '/' + value.slice(2, 4)
                        }
                        setCardDetails({ ...cardDetails, expiry: value })
                      }}
                      maxLength={5}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid var(--color-border)',
                        fontSize: '14px',
                        fontFamily: 'var(--font-sans)',
                        outline: 'none'
                      }}
                    />
                    <input
                      type="password"
                      placeholder="CVV"
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '') })}
                      maxLength={4}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid var(--color-border)',
                        fontSize: '14px',
                        fontFamily: 'var(--font-sans)',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Cardholder Name"
                    value={cardDetails.name}
                    onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid var(--color-border)',
                      fontSize: '14px',
                      fontFamily: 'var(--font-sans)',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            )}

            {selectedPayment === 'netbanking' && (
              <div>
                <p style={{
                  fontSize: '14px',
                  marginBottom: 'var(--spacing-sm)',
                  opacity: 0.7
                }}>
                  Select your bank
                </p>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 'var(--spacing-sm)',
                  marginBottom: 'var(--spacing-md)'
                }}>
                  {banks.slice(0, 5).map(bank => (
                    <button
                      key={bank}
                      onClick={() => setSelectedBank(bank)}
                      style={{
                        padding: '12px',
                        border: selectedBank === bank ? '1px solid var(--color-text)' : '1px solid var(--color-border)',
                        backgroundColor: selectedBank === bank ? '#fafafa' : 'var(--color-white)',
                        fontSize: '13px'
                      }}
                    >
                      {bank}
                    </button>
                  ))}
                </div>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid var(--color-border)',
                    fontSize: '14px',
                    fontFamily: 'var(--font-sans)',
                    outline: 'none'
                  }}
                >
                  <option value="">Select other banks</option>
                  {banks.slice(5).map(bank => (
                    <option key={bank} value={bank}>{bank}</option>
                  ))}
                </select>
              </div>
            )}

            {errors.payment && (
              <p style={{
                fontSize: '13px',
                color: '#d32f2f',
                marginTop: 'var(--spacing-md)'
              }}>
                {errors.payment}
              </p>
            )}
          </div>
        </div>

        <div className="checkout-summary" style={{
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

          <div style={{ marginBottom: 'var(--spacing-lg)', maxHeight: '300px', overflowY: 'auto' }}>
            {cart.map(item => {
              const product = getProductDetails(item.id)
              if (!product) return null

              return (
                <div
                  key={`${item.id}-${item.variant}`}
                  style={{
                    display: 'flex',
                    gap: 'var(--spacing-sm)',
                    marginBottom: 'var(--spacing-md)',
                    paddingBottom: 'var(--spacing-md)',
                    borderBottom: '1px solid var(--color-border)'
                  }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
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
                      {product.brand}
                    </p>
                    <p style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      marginBottom: '2px'
                    }}>
                      {product.name}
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
                    ₹{(product.price * item.quantity).toLocaleString()}
                  </p>
                </div>
              )
            })}
          </div>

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
              <span style={{ opacity: 0.7 }}>Coupon discount</span>
              <span>-₹{couponDiscount.toLocaleString()}</span>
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

          <button
            onClick={handlePayment}
            disabled={!isFormValid || isProcessing}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: isFormValid && !isProcessing ? 'var(--color-text)' : 'var(--color-border)',
              color: 'var(--color-white)',
              fontSize: '14px',
              letterSpacing: '0.5px',
              opacity: isFormValid && !isProcessing ? 1 : 0.5,
              cursor: isFormValid && !isProcessing ? 'pointer' : 'not-allowed'
            }}
          >
            {isProcessing ? 'Processing...' : `Pay ₹${amountPayable.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  )
}
