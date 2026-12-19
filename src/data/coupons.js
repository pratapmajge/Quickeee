export const coupons = [
  {
    code: 'HOME200',
    title: 'A little something for your home',
    description: 'Get ₹200 off your purchase.',
    minOrder: 1499,
    type: 'flat',
    discount: 200,
    expiry: '2027-12-31'
  },
  {
    code: 'OBJECT15',
    title: 'Make room for more',
    description: 'Get 15% off up to ₹300.',
    minOrder: 1999,
    type: 'percentage',
    discount: 15,
    maxDiscount: 300,
    expiry: '2027-12-31'
  },
  {
    code: 'FIRST10',
    title: 'A fresh start',
    description: 'Get 10% off up to ₹150.',
    minOrder: 999,
    type: 'percentage',
    discount: 10,
    maxDiscount: 150,
    expiry: '2027-12-31'
  },
  {
    code: 'DECOR300',
    title: 'Your home deserves it',
    description: 'Get ₹300 off your purchase.',
    minOrder: 2499,
    type: 'flat',
    discount: 300,
    expiry: '2027-12-31'
  },
  {
    code: 'STYLE20',
    title: 'Everyday essentials',
    description: 'Get 20% off up to ₹400.',
    minOrder: 2999,
    type: 'percentage',
    discount: 20,
    maxDiscount: 400,
    expiry: '2027-12-31'
  },
  {
    code: 'WELCOME50',
    title: 'Welcome to Objects & Co.',
    description: 'Get ₹50 off your purchase.',
    minOrder: 499,
    type: 'flat',
    discount: 50,
    expiry: '2027-12-31'
  },
  {
    code: 'SAVE100',
    title: 'Quick savings',
    description: 'Get ₹100 off your purchase.',
    minOrder: 999,
    type: 'flat',
    discount: 100,
    expiry: '2027-12-31'
  },
  {
    code: 'BIG25',
    title: 'Big discount day',
    description: 'Get 25% off up to ₹500.',
    minOrder: 3999,
    type: 'percentage',
    discount: 25,
    maxDiscount: 500,
    expiry: '2027-12-31'
  },
  {
    code: 'FLAT500',
    title: 'Flat ₹500 off',
    description: 'Get ₹500 off on orders above ₹2999.',
    minOrder: 2999,
    type: 'flat',
    discount: 500,
    expiry: '2027-12-31'
  },
  {
    code: 'NEWUSER',
    title: 'First time here',
    description: 'Get 5% off with no minimum order.',
    minOrder: 0,
    type: 'percentage',
    discount: 5,
    maxDiscount: 100,
    expiry: '2027-12-31'
  }
]
