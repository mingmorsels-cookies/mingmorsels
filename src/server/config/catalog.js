// ─────────────────────────────────────────────────────────────────────────────
// Authoritative Product Catalog & Coupon Rules (Single Source of Truth)
// ─────────────────────────────────────────────────────────────────────────────

export const PRODUCT_CATALOG = {
  // Artisanal Cookies
  'almond': {
    id: 'almond',
    name: 'Almond Rich Cookie',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 120,
    rating: 4.9,
    description: 'Golden roasted whole almonds embedded in browned butter shortbread with pure vanilla.'
  },
  'almond_snack_2pcs': {
    id: 'almond_snack_2pcs',
    name: 'Almond Rich Cookie (Twin Delights - 2 Pcs)',
    category: 'cookie',
    price: 40,
    unit: 'pack (2 pcs)',
    stock: 150,
    rating: 5.0,
    description: 'Pocket Twin Delights pack containing 2 artisanal roasted almond cookies.'
  },
  'almond_classic_8pcs': {
    id: 'almond_classic_8pcs',
    name: 'Almond Rich Cookie (Classic Delights - 8 Pcs)',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 120,
    rating: 5.0,
    description: 'Standard brand box containing 8 freshly baked roasted almond cookies.'
  },
  'almond_family_12pcs': {
    id: 'almond_family_12pcs',
    name: 'Almond Rich Cookie (Dozen Delights - 12 Pcs)',
    category: 'cookie',
    price: 360,
    unit: 'box (12 pcs)',
    stock: 60,
    rating: 5.0,
    description: 'Large Dozen Delights box containing 12 freshly baked roasted almond cookies (310g).'
  },
  'rose': {
    id: 'rose',
    name: 'Rose Petal Cookie',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 85,
    rating: 4.8,
    description: 'Candied dried rose petals infused with pure cardamom and crushed pistachios.'
  },
  'rose_snack_2pcs': {
    id: 'rose_snack_2pcs',
    name: 'Rose Petal Cookie (Twin Delights - 2 Pcs)',
    category: 'cookie',
    price: 40,
    unit: 'pack (2 pcs)',
    stock: 150,
    rating: 4.8,
    description: 'Pocket Twin Delights pack containing 2 artisanal rose petal cookies.'
  },
  'rose_classic_8pcs': {
    id: 'rose_classic_8pcs',
    name: 'Rose Petal Cookie (Classic Delights - 8 Pcs)',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 85,
    rating: 4.9,
    description: 'Standard brand box containing 8 freshly baked rose petal cookies.'
  },
  'rose_family_12pcs': {
    id: 'rose_family_12pcs',
    name: 'Rose Petal Cookie (Dozen Delights - 12 Pcs)',
    category: 'cookie',
    price: 360,
    unit: 'box (12 pcs)',
    stock: 60,
    rating: 5.0,
    description: 'Large Dozen Delights box containing 12 freshly baked rose petal cookies (310g).'
  },
  'oatsnuts': {
    id: 'oatsnuts',
    name: 'Oats Nuts Cookie',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 95,
    rating: 4.95,
    description: 'Rolled oats, crunchy walnuts, chia seeds, and plant-based Stevia with pista-elaichi crunch.'
  },
  'oatsnuts_snack_2pcs': {
    id: 'oatsnuts_snack_2pcs',
    name: 'Oats Nuts Cookie (Twin Delights - 2 Pcs)',
    category: 'cookie',
    price: 40,
    unit: 'pack (2 pcs)',
    stock: 150,
    rating: 5.0,
    description: 'Pocket Twin Delights pack containing 2 nut-powered immunity booster oats cookies.'
  },
  'oatsnuts_classic_8pcs': {
    id: 'oatsnuts_classic_8pcs',
    name: 'Oats Nuts Cookie (Classic Delights - 8 Pcs)',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 95,
    rating: 5.0,
    description: 'Standard brand box containing 8 freshly baked oats & nuts cookies with pista-elaichi blend.'
  },
  'oatsnuts_family_12pcs': {
    id: 'oatsnuts_family_12pcs',
    name: 'Oats Nuts Cookie (Dozen Delights - 12 Pcs)',
    category: 'cookie',
    price: 360,
    unit: 'box (12 pcs)',
    stock: 60,
    rating: 5.0,
    description: 'Large Dozen Delights box containing 12 freshly baked oats & nuts cookies (310g).'
  },
  'orange': {
    id: 'orange',
    name: 'Orange Peel Cookie',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 90,
    rating: 4.88,
    description: 'Sun-ripened orange zest fused with warm cinnamon for a vibrant citrus crunch.'
  },
  'orange_snack_2pcs': {
    id: 'orange_snack_2pcs',
    name: 'Orange Peel Cookie (Twin Delights - 2 Pcs)',
    category: 'cookie',
    price: 40,
    unit: 'pack (2 pcs)',
    stock: 150,
    rating: 5.0,
    description: 'Pocket Twin Delights pack containing 2 soft & chewy orange peel cookies enriched with Vitamin C.'
  },
  'orange_classic_8pcs': {
    id: 'orange_classic_8pcs',
    name: 'Orange Peel Cookie (Classic Delights - 8 Pcs)',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 90,
    rating: 5.0,
    description: 'Standard brand box containing 8 freshly baked orange peel cookies (No Margarine).'
  },
  'walnut': {
    id: 'walnut',
    name: 'Walnut Cookies',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.9,
    description: 'Slow-roasted whole crunchy walnuts folded into buttery shortbread cookie dough. (Currently Unavailable)'
  },
  'walnut_snack_2pcs': {
    id: 'walnut_snack_2pcs',
    name: 'Walnut Cookies (Twin Delights - 2 Pcs)',
    category: 'cookie',
    price: 40,
    unit: 'pack (2 pcs)',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Pocket Twin Delights pack containing 2 artisanal roasted walnut cookies. (Currently Unavailable)'
  },
  'walnut_classic_8pcs': {
    id: 'walnut_classic_8pcs',
    name: 'Walnut Cookies (Classic Delights - 8 Pcs)',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Standard brand box containing 8 freshly baked roasted walnut cookies. (Currently Unavailable)'
  },
  'walnut_family_12pcs': {
    id: 'walnut_family_12pcs',
    name: 'Walnut Cookies (Dozen Delights - 12 Pcs)',
    category: 'cookie',
    price: 360,
    unit: 'box (12 pcs)',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Large Dozen Delights box containing 12 freshly baked roasted walnut cookies (310g). (Currently Unavailable)'
  },
  'walnut_sf': {
    id: 'walnut_sf',
    name: 'Sugarfree Walnut Cookies',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.9,
    description: '100% Sugar-free, sweetened with natural plant Stevia extract and roasted walnuts. (Currently Unavailable)'
  },
  'walnut_sf_snack_2pcs': {
    id: 'walnut_sf_snack_2pcs',
    name: 'Sugarfree Walnut Cookies (Twin Delights - 2 Pcs)',
    category: 'cookie',
    price: 40,
    unit: 'pack (2 pcs)',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Pocket Twin Delights pack containing 2 sugar-free walnut cookies. (Currently Unavailable)'
  },
  'walnut_sf_classic_8pcs': {
    id: 'walnut_sf_classic_8pcs',
    name: 'Sugarfree Walnut Cookies (Classic Delights - 8 Pcs)',
    category: 'cookie',
    price: 150,
    unit: 'box (8 pcs)',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Standard brand box containing 8 freshly baked sugar-free walnut cookies. (Currently Unavailable)'
  },
  'walnut_sf_family_12pcs': {
    id: 'walnut_sf_family_12pcs',
    name: 'Sugarfree Walnut Cookies (Dozen Delights - 12 Pcs)',
    category: 'cookie',
    price: 360,
    unit: 'box (12 pcs)',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Large Dozen Delights box containing 12 freshly baked sugar-free walnut cookies (310g). (Currently Unavailable)'
  },

  // Artisanal Muffins
  'strawberry': {
    id: 'strawberry',
    name: 'Strawberry Muffin',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.8,
    description: 'Fluffy whole-grain muffin crowned with homemade fresh strawberry compote. (Currently Unavailable)'
  },
  'strawberry_single': {
    id: 'strawberry_single',
    name: 'Strawberry Muffin (Single Muffin)',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.8,
    description: 'Freshly baked delicious single strawberry muffin. (Currently Unavailable)'
  },
  'pinacolada': {
    id: 'pinacolada',
    name: 'Pinacolada Muffin',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.8,
    description: 'Tropical pineapple tidbits and toasted coconut flakes in moist butter sponge. (Currently Unavailable)'
  },
  'pinacolada_single': {
    id: 'pinacolada_single',
    name: 'Pinacolada Muffin (Single Muffin)',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.8,
    description: 'Freshly baked delicious single pinacolada muffin. (Currently Unavailable)'
  },
  'pineapple': {
    id: 'pineapple',
    name: 'Pineapple Muffin',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.7,
    description: 'Juicy roasted golden pineapple morsels drizzled with warm brown sugar butter glaze. (Currently Unavailable)'
  },
  'pineapple_single': {
    id: 'pineapple_single',
    name: 'Pineapple Muffin (Single Muffin)',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.7,
    description: 'Freshly baked delicious single pineapple muffin. (Currently Unavailable)'
  },
  'butterscotch': {
    id: 'butterscotch',
    name: 'Butterscotch Muffin',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.9,
    description: 'Artisanal crunchy butterscotch toffee and praline chunks folded in velvety caramel crumb. (Currently Unavailable)'
  },
  'butterscotch_single': {
    id: 'butterscotch_single',
    name: 'Butterscotch Muffin (Single Muffin)',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.9,
    description: 'Freshly baked delicious single butterscotch muffin. (Currently Unavailable)'
  },
  'choco': {
    id: 'choco',
    name: 'Chocochip Muffin',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Rich dark cocoa sponge loaded with molten dark chocolate chips. (Currently Unavailable)'
  },
  'choco_single': {
    id: 'choco_single',
    name: 'Chocochip Muffin (Single Muffin)',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Freshly baked delicious single chocochip muffin. (Currently Unavailable)'
  },
  'chocochip': {
    id: 'chocochip',
    name: 'Chocochip Muffin',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Rich dark cocoa sponge loaded with molten dark chocolate chips. (Currently Unavailable)'
  },
  'chocochip_single': {
    id: 'chocochip_single',
    name: 'Chocochip Muffin (Single Muffin)',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 5.0,
    description: 'Freshly baked delicious single chocochip muffin. (Currently Unavailable)'
  },
  'blackcurrant': {
    id: 'blackcurrant',
    name: 'Blackcurrant Muffin',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.85,
    description: 'Whole wheat muffin bursting with tangy black currants and vanilla flavour. (Currently Unavailable)'
  },
  'blackcurrant_single': {
    id: 'blackcurrant_single',
    name: 'Blackcurrant Muffin (Single Muffin)',
    category: 'muffin',
    price: 45,
    unit: '1 Muffin',
    stock: 0,
    available: false,
    unavailable: true,
    rating: 4.85,
    description: 'Freshly baked delicious single blackcurrant muffin. (Currently Unavailable)'
  },

  // Custom Gift Box Base Tiers
  'gift_box_4': {
    id: 'gift_box_4',
    name: 'Artisanal Petite Box (4 Flavors)',
    category: 'gift_box',
    price: 680,
    stock: 200
  },
  'gift_box_6': {
    id: 'gift_box_6',
    name: 'Bespoke Connoisseur Box (6 Flavors)',
    category: 'gift_box',
    price: 980,
    stock: 200
  },
  'gift_box_9': {
    id: 'gift_box_9',
    name: 'Grand Royal Assortment (9 Flavors)',
    category: 'gift_box',
    price: 1420,
    stock: 150
  },
  'gift_box_12': {
    id: 'gift_box_12',
    name: 'Master Luxury Trunk (12 Flavors)',
    category: 'gift_box',
    price: 1850,
    stock: 100
  }
};

// Luxury Packaging Add-on Pricing (in INR)
export const PACKAGING_RATES = {
  'none': 0,
  'classic': 15,
  'lush': 130,
  'wooden': 120,
  'tin': 80,
  'velvet': 50
};

// Verified Coupon Rules
export const ACTIVE_COUPONS = {
  'FIRSTBITE': {
    code: 'FIRSTBITE',
    type: 'percentage',
    value: 15, // 15% discount
    maxDiscount: 100,
    minOrderValue: 300,
    description: '15% OFF for new connoisseurs (Max ₹100)'
  },
  'LUXURY50': {
    code: 'LUXURY50',
    type: 'flat',
    value: 50, // ₹50 flat discount
    maxDiscount: 50,
    minOrderValue: 400,
    description: 'Flat ₹50 OFF on orders above ₹400'
  },
  'SWEETDEAL': {
    code: 'SWEETDEAL',
    type: 'percentage',
    value: 10, // 10% discount
    maxDiscount: 75,
    minOrderValue: 250,
    description: '10% OFF on all baked goods (Max ₹75)'
  },
  'VIP20': {
    code: 'VIP20',
    type: 'percentage',
    value: 20, // 20% discount
    maxDiscount: 250,
    minOrderValue: 800,
    description: '20% Royal Connoisseur Discount (Max ₹250)'
  }
};
