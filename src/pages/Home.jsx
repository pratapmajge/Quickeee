import { useState, useEffect } from 'react'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { products, categories } from '../data/products'

export default function Home() {
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('default')
  const [selectedVariants, setSelectedVariants] = useState({})
  const { addToCart } = useCart()
  const { showToast } = useToast()

  useEffect(() => {
    setTimeout(() => setLoading(false), 500)
  }, [])

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory)

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price
    if (sortBy === 'price-high') return b.price - a.price
    if (sortBy === 'discount') {
      const discountA = ((a.mrp - a.price) / a.mrp) * 100
      const discountB = ((b.mrp - b.price) / b.mrp) * 100
      return discountB - discountA
    }
    return 0
  })

  const handleVariantSelect = (productId, variant) => {
    setSelectedVariants(prev => ({
      ...prev,
      [productId]: variant
    }))
  }

  const handleAddToBag = (product) => {
    const selectedVariant = selectedVariants[product.id]
    if (!selectedVariant) return
    addToCart(product, selectedVariant)
    showToast(`${product.name} added to bag`)
  }

  const getDiscount = (product) => {
    return Math.round(((product.mrp - product.price) / product.mrp) * 100)
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--spacing-xxl)' }}>
        <p style={{ opacity: 0.6 }}>Loading...</p>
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
        Objects for better living.
      </h1>
      <p style={{
        fontSize: '16px',
        color: 'var(--color-text)',
        opacity: 0.7,
        marginBottom: 'var(--spacing-xs)'
      }}>
        Discover our curated collection of premium home and lifestyle objects
      </p>
      <p style={{
        fontSize: '14px',
        color: 'var(--color-text)',
        opacity: 0.5,
        marginBottom: 'var(--spacing-xl)'
      }}>
        {filteredProducts.length} products
      </p>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--spacing-md)',
        marginBottom: 'var(--spacing-xl)',
        alignItems: 'center'
      }}>
        <div style={{
          display: 'flex',
          gap: 'var(--spacing-sm)',
          flexWrap: 'wrap'
        }}>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: '8px 16px',
                border: selectedCategory === category
                  ? '1px solid var(--color-text)'
                  : '1px solid var(--color-border)',
                backgroundColor: selectedCategory === category
                  ? 'var(--color-text)'
                  : 'var(--color-white)',
                color: selectedCategory === category
                  ? 'var(--color-white)'
                  : 'var(--color-text)',
                fontSize: '13px',
                letterSpacing: '0.5px',
                transition: 'all 0.2s'
              }}
            >
              {category}
            </button>
          ))}
        </div>

        <div style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--spacing-sm)'
        }}>
          <span style={{ fontSize: '13px', opacity: 0.7 }}>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: '8px 12px',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-white)',
              fontSize: '13px',
              fontFamily: 'var(--font-sans)',
              cursor: 'pointer'
            }}
          >
            <option value="default">Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="discount">Highest Discount</option>
          </select>
        </div>
      </div>

      {sortedProducts.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: 'var(--spacing-xxl)',
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-white)'
        }}>
          <p style={{ opacity: 0.6, marginBottom: 'var(--spacing-md)' }}>
            No products found in this category
          </p>
          <button
            onClick={() => setSelectedCategory('All')}
            style={{
              padding: '10px 20px',
              backgroundColor: 'var(--color-text)',
              color: 'var(--color-white)',
              fontSize: '13px',
              letterSpacing: '0.5px'
            }}
          >
            View All Products
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {sortedProducts.map(product => {
            const discount = getDiscount(product)
            const selectedVariant = selectedVariants[product.id]

            return (
              <div key={product.id} style={{
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-white)',
                transition: 'border-color 0.2s'
              }}>
                <div style={{
                  aspectRatio: '1',
                  overflow: 'hidden',
                  marginBottom: 'var(--spacing-md)'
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

                <div style={{ padding: '0 var(--spacing-md) var(--spacing-md)' }}>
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
                    marginBottom: 'var(--spacing-sm)',
                    lineHeight: '1.4'
                  }}>
                    {product.name}
                  </h3>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--spacing-sm)',
                    marginBottom: 'var(--spacing-sm)'
                  }}>
                    <span style={{
                      fontSize: '16px',
                      fontWeight: '500',
                      color: 'var(--color-text)'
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
                    <span style={{
                      fontSize: '12px',
                      color: 'var(--color-accent)',
                      fontWeight: '500'
                    }}>
                      {discount}% OFF
                    </span>
                  </div>

                  <div style={{
                    marginBottom: 'var(--spacing-sm)'
                  }}>
                    <p style={{
                      fontSize: '12px',
                      opacity: 0.6,
                      marginBottom: '6px'
                    }}>
                      Select variant:
                    </p>
                    <div style={{
                      display: 'flex',
                      gap: '6px',
                      flexWrap: 'wrap'
                    }}>
                      {product.variants.map(variant => (
                        <button
                          key={variant}
                          onClick={() => handleVariantSelect(product.id, variant)}
                          style={{
                            padding: '6px 10px',
                            border: selectedVariant === variant
                              ? '1px solid var(--color-text)'
                              : '1px solid var(--color-border)',
                            backgroundColor: selectedVariant === variant
                              ? 'var(--color-text)'
                              : 'var(--color-white)',
                            color: selectedVariant === variant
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

                  <button
                    onClick={() => handleAddToBag(product)}
                    disabled={!selectedVariant}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: selectedVariant
                        ? 'var(--color-text)'
                        : 'var(--color-border)',
                      color: selectedVariant
                        ? 'var(--color-white)'
                        : 'var(--color-text)',
                      opacity: selectedVariant ? 1 : 0.5,
                      fontSize: '13px',
                      letterSpacing: '0.5px',
                      transition: 'all 0.2s',
                      cursor: selectedVariant ? 'pointer' : 'not-allowed'
                    }}
                  >
                    Add to Bag
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
