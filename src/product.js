import './style.css';
import * as THREE from 'three';
import { initNetworkMonitor } from './sessionState.js';
import { Analytics } from './services/Analytics.js';
import { cartStore } from './services/CartStore.js';
import { authController } from './controllers/AuthController.js';
import { calculateCartWeightKg } from './utils/shippingWeight.js';

const PRODUCTS_DATA = {
  almond: {
    id: 'almond',
    name: 'Almond Rich Cookie',
    category: 'Nutty Indulgence',
    categoryLink: 'Cookies',
    tagline: 'Whole roasted almonds & pure cow butter shortbread.',
    price: 150,
    rating: '5.0',
    reviewsCount: 128,
    badges: ['Bestseller ★', 'Nut Rich', 'Plant-Based Stevia'],
    desc: 'A timeless classic reimagined. Crafted with whole roasted premium almonds, pure cow butter, and natural plant-based Stevia. Crumbly on the outside, meltingly soft on the inside with a nutty aroma.',
    type: 'cookie',
    color: 0xD4A373,
    nutrition: {
      cal: 72.7,
      carbs: '5.1g',
      protein: '1.51g',
      fat: '5.14g',
      satFat: '3g',
      transFat: '0g',
      sugar: '3.25g',
      sodium: '89.6mg',
      potassium: '397.2mg',
      fibre: '1.5g'
    },
    ingredients: 'Whole Roasted Almonds, Unbleached Wheat Flour, Pure Cow Butter, Natural Stevia Extract, Cardamom Extract, Sea Salt.',
    reviews: [
      { name: 'Tejas', location: 'Indiranagar, Bengaluru', rating: 5, sentiment: '🤯 Mind Blowing', text: 'I went over to my friend\'s place for evening tea and had one of these Almond cookies. Honestly, I was mind blown by that flavour! The roasted whole almonds paired with real cow butter create a jaw-dropping texture that melts in the mouth. I immediately ordered 4 boxes for my family.' },
      { name: 'Pritam Roy', location: 'Whitefield, Bengaluru', rating: 5, sentiment: '👌 Chef\'s Kiss', text: 'I am usually very skeptical about packaged confectionery because of cheap palm oil, but mingmorsels Almond Rich tastes like it came fresh out of an artisan bakery oven. Generous whole almond crunch with subtle cardamom warmth. Outstanding quality!' },
      { name: 'Ananya', location: 'Koramangala, Bengaluru', rating: 5, sentiment: '😍 Loved It', text: 'Served these at our family get-together and they were the first sweet box to get completely wiped out. Crisp edges, buttery soft center, and zero artificial sweetness. Hands down the best almond shortbread in Bengaluru.' }
    ]
  },
  rose: {
    id: 'rose',
    name: 'Rose Petal Cookie',
    category: 'Floral Delicacy',
    categoryLink: 'Cookies',
    tagline: 'Infused with authentic dried rose petals and rich cow butter.',
    price: 150,
    rating: '4.9',
    reviewsCount: 96,
    badges: ['Bestseller ★', 'Real Rose Petals', '100% Pure Veg'],
    desc: 'An exquisite sensory journey. Made with naturally dried authentic rose petals, cardamom essence, and 100% cow butter. Delicately floral and irresistibly crumbly.',
    type: 'cookie',
    color: 0xE8A598,
    nutrition: {
      cal: 74.3,
      carbs: '5.3g',
      protein: '1.40g',
      fat: '4.8g',
      satFat: '3.80g',
      transFat: '0g',
      sugar: '3.2g',
      sodium: '72.3mg',
      potassium: '143.2mg',
      fibre: '1.2g'
    },
    ingredients: 'Dried Rose Petals, Cardamom Pods, Unbleached Flour, Pure Cow Butter, Cane Sugar, Rose Water Extract.',
    reviews: [
      { name: 'Sourav H.M.', location: 'Koramangala, Bengaluru', rating: 5, sentiment: '✨ Fantastic', text: 'I went to my friend\'s wedding reception last month where they had these Rose Petal cookies in the dessert lounge. I tried one out of curiosity—I am not even much of a sweet person, but it was absolutely fantastic and fabulous! The real authentic rose aroma and cardamom crunch were exquisite.' },
      { name: 'Preetham', location: 'Indiranagar, Bengaluru', rating: 5, sentiment: '👑 Royal Quality', text: 'Gifted a box to my mother for her anniversary and she couldn\'t stop praising the authentic rose essence. Unlike artificial syrups, you can literally see and taste the real dried rose petals baked into rich cow butter shortbread.' },
      { name: 'Kavita Reddy', location: 'HSR Layout, Bengaluru', rating: 5, sentiment: '🌟 Pure Bliss', text: 'Paired with Kashmiri Kahwa on a rainy afternoon, this cookie is pure poetry. Subtle, floral, luxurious, and not overly sweet. Every single bite feels royal, comforting, and memorable.' }
    ]
  },
  oatsnuts: {
    id: 'oatsnuts',
    name: 'Oats Nuts Cookie',
    category: 'Wholesome Crunch',
    categoryLink: 'Cookies',
    tagline: 'Hearty rolled oats, walnuts, and chia seeds sweetened naturally with plant-based Stevia.',
    price: 150,
    rating: '4.8',
    reviewsCount: 142,
    badges: ['High Fibre', 'Rolled Oats', 'Superfood Nutrients'],
    desc: 'Packed with nutrient-dense rolled oats, crunchy walnuts, flaxseeds, and natural Stevia. Perfect for a clean pre-workout boost or high-fibre mid-day snack.',
    type: 'cookie',
    color: 0xC59B6C,
    nutrition: {
      cal: 71.25,
      carbs: '5.2g',
      protein: '1.45g',
      fat: '4.5g',
      satFat: '4.11g',
      transFat: '0g',
      sugar: '2.32g',
      sodium: '306.1mg',
      potassium: '367.5mg',
      fibre: '2.4g'
    },
    ingredients: 'Rolled Oats, Crispy Walnuts, Chia Seeds, Natural Stevia Extract, Pure Butter, Cinnamon Spice.',
    reviews: [
      { name: 'Rahul ', location: 'Indiranagar, Bengaluru', rating: 5, sentiment: '💪 Clean Fuel', text: 'As someone who hits the gym early every morning, finding a clean snack without junk refined sugar was tough. My trainer recommended these Oats Nuts cookies—crunchy rolled oats, roasted walnuts, and chia seeds sweetened naturally. Sustained energy without any sugar crash!' },
      { name: 'Pooja ', location: 'Jayanagar, Bengaluru', rating: 5, sentiment: '😍 Loved It', text: 'My kids usually avoid healthy oat biscuits, but they devoured these with a glass of warm milk after school. The nutty walnut texture and gentle cinnamon warmth make it feel like a gourmet bakery treat.' },
      { name: 'Aditya ', location: 'Malleshwaram, Bengaluru', rating: 5, sentiment: '✨ Fantastic', text: 'Best mid-day work companion at our tech office. Wholesome, rich in fiber, and the hearty crunch of roasted seeds keeps you full for hours. Top notch recipe!' }
    ]
  },
  orange: {
    id: 'orange',
    name: 'Orange Peel Cookie',
    category: 'Zesty Refreshment',
    categoryLink: 'Cookies',
    tagline: 'Sun-ripened orange zest fused with warm ground cinnamon for a vibrant citrus crunch.',
    price: 150,
    rating: '4.5',
    reviewsCount: 84,
    badges: ['Citrus Zest', 'Warm Cinnamon', 'Fresh Baked'],
    desc: 'Bursting with natural citrus oils from cold-pressed orange peel and warm cinnamon. A refreshing twist on traditional shortbread.',
    type: 'cookie',
    color: 0xE07A5F,
    nutrition: {
      cal: 89.25,
      carbs: '9.5g',
      protein: '1.63g',
      fat: '4.95g',
      satFat: '3.40g',
      transFat: '0g',
      sugar: '3.5g',
      sodium: '45.5mg',
      potassium: '60.5mg',
      fibre: '1.4g'
    },
    ingredients: 'Fresh Orange Zest, Ground Cinnamon, Whole Grain Flour, Butter, Natural Stevia, Vanilla Bean.',
    reviews: [
      { name: 'Vikram Joshi', location: 'Sadashivanagar, Bengaluru', rating: 5, sentiment: '🍊 Zesty Perfection', text: 'Brought a box to our weekend book club meeting and everyone fell in love. The zesty burst from cold-pressed orange peel cuts right through the rich butteriness, with just the right touch of warm cinnamon. Remarkably refreshing!' },
      { name: 'Sneha ', location: 'MG Road, Bengaluru', rating: 5, sentiment: '🤯 Mind Blowing', text: 'I was skeptical about citrus in shortbread until my colleague offered me one during coffee break. Wow! It’s vibrant, aromatic, and has that golden crumbly texture that pairs beautifully with dark espresso.' },
      { name: 'Deepak', location: 'Electronic City, Bengaluru', rating: 4, sentiment: '👍 Recommended', text: 'Crisp, aromatic, and distinctly high-end. You can tell they use genuine sun-ripened orange zest rather than artificial flavoring essence. Reordering regularly now.' }
    ]
  },
  walnut: {
    id: 'walnut',
    name: 'Walnut Cookies',
    category: 'Nutrient Rich',
    categoryLink: 'Cookies',
    tagline: 'Loaded with whole roasted walnut halves & buttery brown sugar crunch.',
    price: 150,
    rating: '4.5',
    reviewsCount: 110,
    unavailable: true,
    badges: ['Currently Unavailable', 'Brain Food', 'Omega-3 Rich'],
    desc: 'Rich, hearty, and packed with crunchy whole walnut halves, brown sugar, and pure cow butter. High in Omega-3 fatty acids and natural brain nutrients.',
    type: 'cookie',
    color: 0x966035,
    nutrition: {
      cal: 76.5,
      carbs: '4.8g',
      protein: '1.65g',
      fat: '5.4g',
      satFat: '3.1g',
      transFat: '0g',
      sugar: '2.1g',
      sodium: '95.2mg',
      potassium: '345.8mg',
      fibre: '2.4g'
    },
    ingredients: 'Whole Roasted Walnut Halves, Unbleached Wheat Flour, Pure Cow Butter, Natural Stevia, Vanilla Bean Extract.',
    reviews: [
      { name: 'Rohan', location: 'Basavanagudi, Bengaluru', rating: 5, sentiment: '🤤 Jaw Dropping', text: 'Went to my cousin’s housewarming party where they served these Walnut cookies with fresh filter coffee. The deep caramelized brown sugar flavor combined with chunky roasted walnut halves is an absolute triumph. Truly melt-in-mouth.' },
      { name: 'Shreya', location: 'Richmond Town, Bengaluru', rating: 5, sentiment: '👑 Royal Quality', text: 'Huge whole walnut pieces in every single bite. The buttery crumb structure holds together beautifully without crumbling into powder in the box. Unbeatable luxury quality.' },
      { name: 'Karthik Sundaram', location: 'JP Nagar, Bengaluru', rating: 4, sentiment: '👌 Chef\'s Kiss', text: 'Ordered for my grandfather who loves traditional walnut bakes. He mentioned it reminded him of old heritage bakery shortbread from the 80s—pure butter, rich walnuts, and zero palm oil.' }
    ]
  },
  walnut_sf: {
    id: 'walnut_sf',
    name: 'Sugarfree Walnut Cookies',
    category: 'Sugar Free',
    categoryLink: 'Cookies',
    tagline: '100% Sugar-Free. Whole roasted walnuts sweetened with natural Stevia & Erythritol.',
    price: 150,
    rating: '4.5',
    reviewsCount: 88,
    unavailable: true,
    badges: ['Currently Unavailable', 'Sugar-Free', 'Keto Friendly'],
    desc: 'Delightfully guilt-free! Crafted specifically for health-conscious cookie lovers. Loaded with roasted crunchy walnuts, almond flour, and sweetened naturally with zero-calorie Stevia.',
    type: 'cookie',
    color: 0x825028,
    nutrition: {
      cal: 64.0,
      carbs: '2.8g',
      protein: '1.75g',
      fat: '5.2g',
      satFat: '2.7g',
      transFat: '0g',
      sugar: '0g',
      sodium: '92.4mg',
      potassium: '310.6mg',
      fibre: '3.8g'
    },
    ingredients: 'Roasted Walnuts, Almond Meal, Pure Butter, Stevia Leaf Extract, Erythritol, Sea Salt.',
    reviews: [
      { name: 'Dr. Sanjay Hegde', location: 'Lavelle Road, Bengaluru', rating: 5, sentiment: '🌟 Pure Bliss', text: 'As someone mindful of sugar intake who misses festive confectionery, this cookie is a genuine blessing. Made with real almond flour, roasted crunchy walnuts, and natural Stevia with zero added sugar. Tastes rich, authentic, and buttery!' },
      { name: 'Preeti', location: 'Koramangala, Bengaluru', rating: 5, sentiment: '✨ Fantastic', text: 'I am on a strict low-carb diet and finding treats that don\'t taste like artificial chemicals is nearly impossible. These sugarfree walnut cookies have an incredible crumbly bite and zero lingering aftertaste. Highly recommended!' },
      { name: 'Amitabh', location: 'Indiranagar, Bengaluru', rating: 4, sentiment: '😍 Loved It', text: 'Ordered 3 boxes for my parents. They were amazed that something 100% sugar-free could taste this decadent and nutty. The whole walnut pieces are top-grade quality.' }
    ]
  },
  strawberry: {
    id: 'strawberry',
    name: 'Strawberry Muffin',
    unavailable: true,
    category: 'Unique Muffin',
    categoryLink: 'Muffins',
    tagline: 'Delicate vanilla sponge infused with fresh farm strawberries',
    price: 45,
    rating: '4.8',
    reviewsCount: 130,
    badges: ['Real Fruit', 'Farm Fresh', 'Crumble Top'],
    desc: 'Soft, moist cake loaded with real strawberry compote and topped with a buttery streusel crumble.',
    type: 'muffin',
    color: 0xE2858E,
    nutrition: { cal: 320, carbs: '45g', protein: '5.07g', fat: '13.47g', sugar: '26.86g', fibre: '7.13g' },
    ingredients: 'Fresh Strawberry Compote, Finest Wheat Flour, Unsalted Butter, Pure Vanilla, Brown Sugar.',
    reviews: [
      { name: 'Shashank', location: 'Indiranagar, Bengaluru', rating: 5, sentiment: '👌 Chef\'s Kiss', text: 'Picked up a box of Strawberry muffins for our Sunday family brunch. The moist vanilla crumb is generously loaded with genuine farm fresh strawberry compote rather than artificial jam. The buttery streusel crumble on top is chef\'s kiss!' },
      { name: 'Sharma', location: 'Whitefield, Bengaluru', rating: 5, sentiment: '🤤 Jaw Dropping', text: 'Warmed it up in the microwave for 15 seconds as suggested on the box—the fresh strawberry aroma that filled our kitchen was unbelievable. Soft, spongy, and melt-in-the-mouth delicious.' },
      { name: 'Varun ', location: 'HSR Layout, Bengaluru', rating: 5, sentiment: '😍 Loved It', text: 'My daughter took these for her school birthday celebration and all the teachers and kids were asking where we ordered from. Truly fresh bakery quality with real fruit bits!' }
    ]
  },
  pinacolada: {
    id: 'pinacolada',
    name: 'Pinacolada Muffin',
    unavailable: true,
    category: 'Unique Muffin',
    categoryLink: 'Muffins',
    tagline: 'Juicy golden pineapple tidbits embedded in vanilla butter sponge, crowned with toasted coconut flakes.',
    price: 45,
    rating: '4.5',
    reviewsCount: 78,
    badges: ['Tropical Fruit', 'Golden Sponge', 'Toasted Coconut'],
    desc: 'Transport your palate to the tropics. Juicy golden pineapple tidbits embedded in vanilla butter sponge, crowned with toasted coconut flakes.',
    type: 'muffin',
    color: 0xF4A261,
    nutrition: { cal: 320, carbs: '45g', protein: '5.07g', fat: '13.47g', sugar: '26.86g', fibre: '7.13g' },
    ingredients: 'Golden Pineapple Cubes, Toasted Coconut Flakes, Pure Cow Milk, Whole Flour, Natural Stevia, Vanilla.',
    reviews: [
      { name: 'Sanika', location: 'Koramangala, Bengaluru', rating: 5, sentiment: '🌴 Tropical Bliss', text: 'Tried this Pinacolada muffin at a friend’s rooftop barbecue party and it was an instant mood lifter! The juicy golden pineapple chunks and toasted coconut flakes throughout the butter sponge feel like a tropical holiday in every bite.' },
      { name: 'Darshini', location: 'Indiranagar, Bengaluru', rating: 5, sentiment: '✨ Fantastic', text: 'Unique tropical concept executed to perfection. The pineapple tang balances the rich buttery sponge so nicely without being overly sugary. Pairs phenomenally with an iced latte.' },
      { name: 'Karthik Nambiar', location: 'JP Nagar, Bengaluru', rating: 4, sentiment: '👌 Chef\'s Kiss', text: 'Soft, pillowy texture with golden roasted coconut aromas. You can tell it\'s baked with pure cow milk and premium butter instead of industrial vegetable shortening.' }
    ]
  },
  butterscotch: {
    id: 'butterscotch',
    name: 'Butterscotch Muffin',
    unavailable: true,
    category: 'Unique Muffin',
    categoryLink: 'Muffins',
    tagline: 'Rich caramelized brown sugar sponge studded with crunchy butterscotch toffee and praline morsels.',
    price: 45,
    rating: '4.5',
    reviewsCount: 156,
    badges: ['Caramel Praline', 'Rich Butter', 'Baker Special'],
    desc: 'An indulgent dessert muffin. Slow-caramelized jaggery and brown sugar sponge filled with golden butterscotch crunch nuggets.',
    type: 'muffin',
    color: 0xE76F51,
    nutrition: { cal: 320, carbs: '45g', protein: '5.07g', fat: '13.47g', sugar: '26.86g', fibre: '7.13g' },
    ingredients: 'House Pineapple Praline, Caramelized Jaggery, Pure Butter, Milk, Wheat Sponge, Cinnamon.',
    reviews: [
      { name: 'Sowmya', location: 'Malleshwaram, Bengaluru', rating: 5, sentiment: '🤯 Mind Blowing', text: 'I usually find butterscotch flavors artificial in regular bakeries, but mingmorsels uses real slow-caramelized jaggery and crunchy praline toffee bits. The caramel notes are deep, nutty, and lingering. Absolutely fabulous!' },
      { name: 'Deshmukh', location: 'Jayanagar, Bengaluru', rating: 5, sentiment: '😍 Loved It', text: 'Ordered a batch for our office project launch. The crunchy praline nuggets on top stayed delightfully crispy even after delivery. My entire team was raving about it!' },
      { name: 'Vikram ', location: 'Sadashivanagar, Bengaluru', rating: 4, sentiment: '✨ Fantastic', text: 'Super moist center with golden butterscotch crunch in every single bite. Perfectly sweet and rich without feeling heavy. My go-to evening tea companion now.' }
    ]
  },
  chocochip: {
    id: 'chocochip',
    name: 'Chocochip Muffin',
    unavailable: true,
    category: 'Unique Muffin',
    categoryLink: 'Muffins',
    tagline: 'Decadent 70% dark cocoa sponge loaded with molten dark chocolate chips.',
    price: 45,
    rating: '5.0',
    reviewsCount: 210,
    badges: ['Bestseller ★', '70% Dark Cocoa', 'Dark Choco'],
    desc: 'For true chocolate lovers. Rich 70% single-origin dark cocoa sponge packed with generous dark chocolate chips that melt when warmed.',
    type: 'muffin',
    color: 0x4A2E2B,
    nutrition: { cal: 320, carbs: '45g', protein: '5.07g', fat: '13.47g', sugar: '26.86g', fibre: '6.13g' },
    ingredients: '70% Dark Chocolate Chips, Pure Cocoa Powder, Pure Butter, Raw Sugar, Whole Milk.',
    reviews: [
      { name: 'Sourav H.M.', location: 'Indiranagar, Bengaluru', rating: 5, sentiment: '🤤 Jaw Dropping', text: 'A friend brought over a box of these Chocochip muffins during movie night. We warmed them in the oven for 20 seconds and the 70% dark chocolate chips melted into a warm molten lava center. It was jaw dropping—pure chocolate ecstasy!' },
      { name: 'Preetham.R', location: 'Whitefield, Bengaluru', rating: 5, sentiment: '👑 Royal Quality', text: 'Rich dark cocoa sponge with generous gourmet chocolate chunks throughout—not just a few on top like ordinary bakery muffins. High-end confectionery at its absolute finest.' },
      { name: 'Prashanth.K', location: 'Koramangala, Bengaluru', rating: 5, sentiment: '🤯 Mind Blowing', text: 'If you love intense, decadent dark chocolate that isn\'t cloying or sickly sweet, this is the gold standard. Incredibly soft crumb and pure chocolate richness.' }
    ]
  },
  blackcurrant: {
    id: 'blackcurrant',
    name: 'Blackcurrant Muffin',
    unavailable: true,
    category: 'Unique Muffin',
    categoryLink: 'Muffins',
    tagline: 'Whole wheat sponge bursting with tangy black currants and vanilla flavour',
    price: 45,
    rating: '4.8',
    reviewsCount: 95,
    badges: ['Whole Wheat', 'Tangy Currants', 'No Margarine'],
    desc: 'A delicious whole wheat muffin bursting with tangy black currants. A perfect balance of sweetness and tartness.',
    type: 'muffin',
    color: 0x5C4B51,
    nutrition: { cal: 320, carbs: '45g', protein: '5.07g', fat: '13.47g', sugar: '26.86g', fibre: '7.13g' },
    ingredients: 'Whole Wheat Flour (Atta), Milk Solids, Sugar, Seed Oil, Black Currant Pulp, Whole Black Raisins, Vanilla Flavour.',
    reviews: [
      { name: 'Varun.R', location: 'HSR Layout, Bengaluru', rating: 5, sentiment: '🍇 Zesty Delight', text: 'Loved the balance of tangy black currant pulp with whole wheat atta sponge. It feels wholesome and fulfilling while giving that delightful berry tartness in every bite. Outstanding healthy dessert!' },
      { name: 'Vinod', location: 'Sadashivanagar, Bengaluru', rating: 5, sentiment: '😍 Loved It', text: 'Ordered for an evening tea gathering with friends. The whole black raisins and tangy currant pockets inside the soft vanilla crumb were universally loved. Zero oily residue!' },
      { name: 'Siddharth', location: 'Whitefield, Bengaluru', rating: 5, sentiment: '✨ Fantastic', text: 'Great to see a bakery use 100% whole wheat flour without making the muffin dense. Fluffy, moist, and bursting with zesty blackcurrant flavor. Highly recommended!' }
    ]
  }
};

// Aliases for seamless routing
PRODUCTS_DATA.oats = PRODUCTS_DATA.oatsnuts;
PRODUCTS_DATA.oats_nuts = PRODUCTS_DATA.oatsnuts;
PRODUCTS_DATA.sugarfree_walnut = PRODUCTS_DATA.walnut_sf;
PRODUCTS_DATA.sugarfreewalnut = PRODUCTS_DATA.walnut_sf;
PRODUCTS_DATA.sf_walnut = PRODUCTS_DATA.walnut_sf;

// Authentic Bakery Box Sizes (Rose Petal & Roasted Almond Rich Cookies)
const COOKIE_BOX_OPTIONS = {
  rose: [
    {
      id: 'rose_snack_2pcs',
      name: 'Twin Delights',
      cookieCount: 2,
      countLabel: 'Up to 2 Cookies',
      price: 40,
      unit: '/ pack (2 freshly baked cookies)',
      img: '/rose-box-2pcs.webp',
      badge: '2 Cookies'
    },
    {
      id: 'rose_classic_8pcs',
      name: 'Classic Delights',
      cookieCount: 8,
      countLabel: 'Up to 8 Cookies',
      price: 150,
      unit: '/ box (8 freshly baked pieces)',
      img: '/rose-box-8pcs.webp',
      badge: '8 Cookies · Popular',
      default: true
    },
    {
      id: 'rose_family_12pcs',
      name: 'Dozen Delights',
      cookieCount: 12,
      countLabel: 'Up to 12 Cookies',
      price: 360,
      unit: '/ box (12 freshly baked pieces · 310g)',
      img: '/rose-box-12pcs.webp?v=2',
      badge: '12 Cookies · 310g'
    }
  ],
  almond: [
    {
      id: 'almond_snack_2pcs',
      name: 'Twin Delights',
      cookieCount: 2,
      countLabel: 'Up to 2 Cookies',
      price: 40,
      unit: '/ pack (2 freshly baked cookies)',
      img: '/almond-box-2pcs.webp?v=2',
      badge: '2 Cookies'
    },
    {
      id: 'almond_classic_8pcs',
      name: 'Classic Delights',
      cookieCount: 8,
      countLabel: 'Up to 8 Cookies',
      price: 150,
      unit: '/ box (8 freshly baked pieces)',
      img: '/almond-box-8pcs.webp',
      badge: '8 Cookies · Popular',
      default: true
    },
    {
      id: 'almond_family_12pcs',
      name: 'Dozen Delights',
      cookieCount: 12,
      countLabel: 'Up to 12 Cookies',
      price: 360,
      unit: '/ box (12 freshly baked pieces · 310g)',
      img: '/almond-box-12pcs.webp?v=2',
      badge: '12 Cookies · 310g'
    }
  ],
  orange: [
    {
      id: 'orange_snack_2pcs',
      name: 'Twin Delights',
      cookieCount: 2,
      countLabel: 'Up to 2 Cookies',
      price: 40,
      unit: '/ pack (2 freshly baked cookies)',
      img: '/orange-box-2pcs.webp',
      badge: '2 Cookies · Soft & Chewy'
    },
    {
      id: 'orange_classic_8pcs',
      name: 'Classic Delights',
      cookieCount: 8,
      countLabel: 'Up to 8 Cookies',
      price: 150,
      unit: '/ box (8 freshly baked pieces)',
      img: '/orange-box-8pcs.webp',
      badge: '8 Cookies · Popular',
      default: true
    }
  ],
  oatsnuts: [
    {
      id: 'oatsnuts_snack_2pcs',
      name: 'Twin Delights',
      cookieCount: 2,
      countLabel: 'Up to 2 Cookies',
      price: 40,
      unit: '/ pack (2 freshly baked cookies)',
      img: '/oats-box-2pcs.webp',
      badge: '2 Cookies · Immunity'
    },
    {
      id: 'oatsnuts_classic_8pcs',
      name: 'Classic Delights',
      cookieCount: 8,
      countLabel: 'Up to 8 Cookies',
      price: 150,
      unit: '/ box (8 freshly baked pieces)',
      img: '/oats-box-8pcs.webp',
      badge: '8 Cookies · Popular',
      default: true
    },
    {
      id: 'oatsnuts_family_12pcs',
      name: 'Dozen Delights',
      cookieCount: 12,
      countLabel: 'Up to 12 Cookies',
      price: 360,
      unit: '/ box (12 freshly baked pieces · 310g)',
      img: '/oats-box-12pcs.webp',
      badge: '12 Cookies · 310g'
    }
  ],
  walnut: [
    {
      id: 'walnut_snack_2pcs',
      name: 'Twin Delights',
      cookieCount: 2,
      countLabel: 'Up to 2 Cookies',
      price: 40,
      unit: '/ pack (2 freshly baked cookies)',
      img: '/box-classic.webp',
      badge: '2 Cookies'
    },
    {
      id: 'walnut_classic_8pcs',
      name: 'Classic Delights',
      cookieCount: 8,
      countLabel: 'Up to 8 Cookies',
      price: 150,
      unit: '/ box (8 freshly baked pieces)',
      img: '/box-lush.webp',
      badge: '8 Cookies · Popular',
      default: true
    },
    {
      id: 'walnut_family_12pcs',
      name: 'Dozen Delights',
      cookieCount: 12,
      countLabel: 'Up to 12 Cookies',
      price: 360,
      unit: '/ box (12 freshly baked pieces · 310g)',
      img: '/box-extra.webp',
      badge: '12 Cookies · 310g'
    }
  ],
  walnut_sf: [
    {
      id: 'walnut_sf_snack_2pcs',
      name: 'Twin Delights',
      cookieCount: 2,
      countLabel: 'Up to 2 Cookies',
      price: 40,
      unit: '/ pack (2 freshly baked cookies)',
      img: '/box-classic.webp',
      badge: '2 Cookies · Sugar-Free'
    },
    {
      id: 'walnut_sf_classic_8pcs',
      name: 'Classic Delights',
      cookieCount: 8,
      countLabel: 'Up to 8 Cookies',
      price: 150,
      unit: '/ box (8 freshly baked pieces)',
      img: '/box-lush.webp',
      badge: '8 Cookies · Popular',
      default: true
    },
    {
      id: 'walnut_sf_family_12pcs',
      name: 'Dozen Delights',
      cookieCount: 12,
      countLabel: 'Up to 12 Cookies',
      price: 360,
      unit: '/ box (12 freshly baked pieces · 310g)',
      img: '/box-extra.webp',
      badge: '12 Cookies · 310g'
    }
  ]
};

// Global State
let currentProduct = PRODUCTS_DATA.almond;
let selectedQuantity = 1;
let selectedPackaging = 'none'; // 'none' (default +0), 'classic' (+15), or 'lush' (+130)
let selectedBoxOption = null;
let cart = [];

// ----------------------------------------------------
// 2. INITIALIZATION ON DOM READY
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  // Parse Product ID from URL ?id=...
  const urlParams = new URLSearchParams(window.location.search);
  let productId = urlParams.get('id') || urlParams.get('product') || urlParams.get('flavor');
  if (productId) {
    productId = productId.toLowerCase().trim();
    if (PRODUCTS_DATA[productId]) {
      currentProduct = PRODUCTS_DATA[productId];
    }
  }

  // Update Page Title
  document.title = `${currentProduct.name} — mingmorsels`;

  // Render Product DOM Details
  renderProductDetails();

  // Initialize Pack Size Selector (Rose Petal Cookies Box Sizes)
  initPackSizeSelector();

  // Initialize Packaging Box Selector
  initPackagingSelector();

  // Initialize Product Gallery
  initProductGallery();

  // Initialize Cart & Event Handlers
  initCartSystem();

  // Render Related Products Grid
  renderRelatedProducts();
  renderPairsWellWith();

  // Initialize Live Social Proof Purchase Popup
  try { initLivePurchaseNotifications(); } catch (e) { console.error('Live purchase pop-up error:', e); }

  // Initialize Review Submission & Moderation Handlers
  try { initReviewSubmission(); } catch (e) { console.error('Review form error:', e); }

  // Initialize Network Resilience Monitor
  try { initNetworkMonitor(); } catch (e) { console.error('Network monitor error:', e); }

  // Initialize Pincode Live Estimator
  try { initPincodeChecker(); } catch (e) { console.error('Pincode checker error:', e); }

  // Initialize Auth & Account Dashboard
  try { authController.init(); } catch (e) { console.error('Auth controller error:', e); }
});

// ----------------------------------------------------
// 2B. STAR RATING HELPER
// ----------------------------------------------------
export function renderStars(rating) {
  const num = parseFloat(rating);
  let starsHtml = '';
  for (let i = 1; i <= 5; i++) {
    if (num >= i) {
      starsHtml += '★';
    } else if (num >= i - 0.5) {
      if (num >= i - 0.2) {
        starsHtml += '<span class="star-80">★</span>';
      } else {
        starsHtml += '<span class="star-half">★</span>';
      }
    } else {
      starsHtml += '<span class="star-empty">★</span>';
    }
  }
  return starsHtml;
}

// ----------------------------------------------------
// 3. DOM POPULATION FUNCTION
// ----------------------------------------------------
function renderProductDetails() {
  const p = currentProduct;

  // Track GA4 view_item event
  try { Analytics.trackViewItem(p); } catch (e) { }

  // Breadcrumbs
  document.getElementById('bc-product-name').textContent = p.name;
  const catLink = document.getElementById('bc-category-link');
  if (catLink) {
    catLink.textContent = p.categoryLink;
    catLink.href = p.type === 'muffin' ? '/#muffins' : '/#products';
  }

  // Hero Section
  document.getElementById('p-category').textContent = p.category;
  document.getElementById('p-title').textContent = p.name;
  document.getElementById('p-tagline').textContent = p.tagline;
  document.getElementById('p-stars').innerHTML = renderStars(p.rating);
  document.getElementById('p-rating').textContent = `${p.rating} (${p.reviewsCount} Verified Reviews)`;
  document.getElementById('p-price').textContent = p.price;

  const priceUnitEl = document.querySelector('.p-price-card .price-unit');
  if (priceUnitEl) {
    if (p.type === 'muffin') {
      priceUnitEl.textContent = '/ piece (freshly baked single muffin)';
    } else {
      // Default for cookies before pack selection kicks in
      priceUnitEl.textContent = '/ box (6 freshly baked pieces)';
    }
  }

  document.getElementById('p-desc').textContent = p.desc;
  document.getElementById('p-btn-total-price').textContent = `₹${p.price * selectedQuantity}`;

  // WhatsApp Order Link update
  const waBtn = document.getElementById('btn-whatsapp-order');
  if (waBtn) {
    const text = encodeURIComponent(`Hi mingmorsels! I would like to order "${p.name}" (₹${p.price}) freshly baked.`);
    waBtn.href = `https://wa.me/918884102020?text=${text}`;
  }

  // Badges
  const badgesContainer = document.getElementById('p-badges');
  if (badgesContainer) {
    badgesContainer.innerHTML = p.badges.map(b => `<span class="badge"${b.includes('Unavailable') ? ' style="background:#C0392B; color:#fff; font-weight:700;"' : ''}>${b}</span>`).join('');
  }

  const btnAddCartMain = document.getElementById('btn-add-cart-main');
  const btnQtyMinus = document.getElementById('p-qty-minus');
  const btnQtyPlus = document.getElementById('p-qty-plus');
  const oldNotice = document.getElementById('p-unavailable-notice');
  if (oldNotice) oldNotice.remove();

  if (p.unavailable) {
    if (btnAddCartMain) {
      btnAddCartMain.disabled = true;
      btnAddCartMain.innerHTML = '<span>Currently Unavailable</span>';
      btnAddCartMain.style.background = '#BDC3C7';
      btnAddCartMain.style.color = '#5D6D7E';
      btnAddCartMain.style.cursor = 'not-allowed';
      btnAddCartMain.style.opacity = '0.75';
    }
    if (btnQtyMinus) btnQtyMinus.disabled = true;
    if (btnQtyPlus) btnQtyPlus.disabled = true;
    const priceCard = document.querySelector('.p-price-card');
    if (priceCard) {
      const notice = document.createElement('div');
      notice.id = 'p-unavailable-notice';
      notice.style.cssText = 'background:rgba(231,76,60,0.12); color:#C0392B; border:1px solid rgba(231,76,60,0.3); padding:10px 14px; border-radius:10px; font-weight:700; font-size:13px; margin:12px 0; display:flex; align-items:center; gap:8px;';
      notice.innerHTML = '⚠️ <strong>Currently Unavailable:</strong> This flavour is temporarily out of stock. Fresh batch baking soon!';
      priceCard.insertAdjacentElement('afterend', notice);
    }
  } else {
    if (btnAddCartMain) {
      btnAddCartMain.disabled = false;
      btnAddCartMain.style.background = '';
      btnAddCartMain.style.color = '';
      btnAddCartMain.style.cursor = '';
      btnAddCartMain.style.opacity = '';
    }
    if (btnQtyMinus) btnQtyMinus.disabled = false;
    if (btnQtyPlus) btnQtyPlus.disabled = false;
  }

  // Top Verified Review Spotlight near Buy button
  const spotlightAuthor = document.getElementById('spotlight-author');
  const spotlightText = document.getElementById('spotlight-text');
  if (p.reviews && p.reviews.length > 0) {
    const topReview = p.reviews[0];
    if (spotlightAuthor) {
      spotlightAuthor.textContent = `${topReview.name ? topReview.name + ' • ' : ''}${topReview.location || 'Verified Buyer'}`;
    }
    if (spotlightText) {
      spotlightText.textContent = `"${topReview.text}"`;
    }
  }



  // Nutrition Grid
  if (document.getElementById('p-nut-cal')) document.getElementById('p-nut-cal').textContent = p.nutrition.cal;
  if (document.getElementById('p-nut-carbs')) document.getElementById('p-nut-carbs').textContent = p.nutrition.carbs;
  if (document.getElementById('p-nut-protein')) document.getElementById('p-nut-protein').textContent = p.nutrition.protein;
  if (document.getElementById('p-nut-fat')) document.getElementById('p-nut-fat').textContent = p.nutrition.fat;
  if (document.getElementById('p-nut-satfat')) document.getElementById('p-nut-satfat').textContent = p.nutrition.satFat || '2.8g';
  if (document.getElementById('p-nut-transfat')) document.getElementById('p-nut-transfat').textContent = p.nutrition.transFat || '0g';
  if (document.getElementById('p-nut-sugar')) document.getElementById('p-nut-sugar').textContent = p.nutrition.sugar;
  if (document.getElementById('p-nut-sodium')) document.getElementById('p-nut-sodium').textContent = p.nutrition.sodium || '139.4mg';
  if (document.getElementById('p-nut-potassium')) document.getElementById('p-nut-potassium').textContent = p.nutrition.potassium || '268.4mg';
  if (document.getElementById('p-nut-fibre')) document.getElementById('p-nut-fibre').textContent = p.nutrition.fibre || '1.1g';

  // Reviews Summary & AI Sentiment Classification
  document.getElementById('p-avg-score').textContent = p.rating;

  // Call AI Sentiment Classifier API
  fetch('/api/sentiment/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reviews: p.reviews })
  }).then(res => res.json()).then(data => {
    if (data.success) {
      const summaryBadge = document.getElementById('p-avg-score');
      if (summaryBadge) {
        summaryBadge.innerHTML = `${p.rating} <span style="font-size:12px; background:rgba(200,150,12,0.15); border:1px solid rgba(200,150,12,0.3); color:#C8960C; padding:3px 10px; border-radius:50px; margin-left:8px;">${data.summary_badge}</span>`;
      }
    }
  }).catch(() => { });

  // Reviews List
  renderProductReviewsList(p);

  // Fetch dynamically approved customer reviews from backend
  fetch(`/api/reviews/${p.id}`)
    .then(res => res.json())
    .then(data => {
      if (data.success && Array.isArray(data.reviews) && data.reviews.length > 0) {
        const combined = [...data.reviews, ...(p.reviews || [])];
        renderProductReviewsList({ ...p, reviews: combined });
      }
    })
    .catch(() => { });
}

function getSentimentBadgeStyle(sentiment = '') {
  const s = sentiment.toLowerCase();
  if (s.includes('mind blow') || s.includes('jaw drop')) {
    return 'background: rgba(231, 76, 60, 0.12); color: #C0392B; border: 1px solid rgba(231, 76, 60, 0.35);';
  }
  if (s.includes('fantastic') || s.includes('fabulous') || s.includes('magic')) {
    return 'background: rgba(142, 68, 173, 0.12); color: #8E44AD; border: 1px solid rgba(142, 68, 173, 0.35);';
  }
  if (s.includes('royal') || s.includes('artisan') || s.includes('chef') || s.includes('gold')) {
    return 'background: rgba(212, 175, 55, 0.18); color: #8A6006; border: 1px solid rgba(212, 175, 55, 0.45);';
  }
  if (s.includes('bliss') || s.includes('tropical') || s.includes('zesty') || s.includes('delight')) {
    return 'background: rgba(230, 126, 34, 0.12); color: #D35400; border: 1px solid rgba(230, 126, 34, 0.35);';
  }
  if (s.includes('fuel') || s.includes('clean') || s.includes('loved') || s.includes('recommended')) {
    return 'background: rgba(46, 204, 113, 0.12); color: #27AE60; border: 1px solid rgba(46, 204, 113, 0.35);';
  }
  return 'background: rgba(52, 152, 219, 0.12); color: #2980B9; border: 1px solid rgba(52, 152, 219, 0.35);';
}

function renderProductReviewsList(p) {
  const reviewsContainer = document.getElementById('p-reviews-list');
  if (reviewsContainer && p.reviews && p.reviews.length > 0) {
    reviewsContainer.innerHTML = p.reviews.map((r, idx) => `
      <div class="review-card">
        <div class="review-header">
          <div class="review-author">
            <div class="avatar-circle" style="background: ${getAvatarColor(idx)};">${(r.name || 'C').charAt(0)}</div>
            <div>
              <h5 style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span>${r.name}</span>
                <span class="badge" style="font-size:10.5px; padding:3px 10px; border-radius:50px; font-weight:700; letter-spacing:0.3px; ${getSentimentBadgeStyle(r.sentiment || '😍 Loved It')}">${r.sentiment || '😍 Loved It'}</span>
              </h5>
              <span class="review-date">${r.location || 'Bengaluru'} • Verified Buyer</span>
            </div>
          </div>
          <div class="stars-gold">${'★'.repeat(r.rating || 5)}</div>
        </div>
        <p class="review-text">"${r.text}"</p>
      </div>
    `).join('');
  }
}

function initReviewSubmission() {
  const form = document.getElementById('form-submit-review');
  const feedbackBox = document.getElementById('review-form-feedback');
  const submitBtn = document.getElementById('btn-submit-review-action');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('review-name');
    const locInput = document.getElementById('review-location');
    const ratingInput = document.getElementById('review-rating');
    const sentimentInput = document.getElementById('review-sentiment');
    const textInput = document.getElementById('review-text');

    const name = nameInput ? nameInput.value.trim() : '';
    const location = locInput && locInput.value.trim() ? locInput.value.trim() : 'Bengaluru';
    const rating = ratingInput ? parseInt(ratingInput.value, 10) : 5;
    const sentiment = sentimentInput && sentimentInput.value.trim() ? sentimentInput.value.trim() : '😍 Loved It';
    const text = textInput ? textInput.value.trim() : '';

    if (!name || !text) {
      alert('Please fill out your name and review comments.');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting Feedback...';
    }

    try {
      const res = await fetch('/api/reviews/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: currentProduct.id,
          name,
          location,
          rating,
          sentiment,
          text
        })
      });

      const data = await res.json();
      if (feedbackBox) {
        feedbackBox.style.display = 'block';
        if (data.success) {
          feedbackBox.style.background = 'rgba(46, 204, 113, 0.12)';
          feedbackBox.style.border = '1px solid rgba(46, 204, 113, 0.35)';
          feedbackBox.style.color = '#27ae60';
          const safeName = String(name).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
          feedbackBox.innerHTML = `✨ <strong>Thank you, ${safeName}!</strong> Your review means more to us than you know. Thank you for making our moments matter.`;
          form.reset();
        } else {
          feedbackBox.style.background = 'rgba(231, 76, 60, 0.12)';
          feedbackBox.style.border = '1px solid rgba(231, 76, 60, 0.35)';
          feedbackBox.style.color = '#e74c3c';
          feedbackBox.innerHTML = `⚠️ ${data.error || 'Failed to submit review. Please try again.'}`;
        }
      }
    } catch (err) {
      if (feedbackBox) {
        feedbackBox.style.display = 'block';
        feedbackBox.style.background = 'rgba(231, 76, 60, 0.12)';
        feedbackBox.style.border = '1px solid rgba(231, 76, 60, 0.35)';
        feedbackBox.style.color = '#e74c3c';
        feedbackBox.innerHTML = '⚠️ Network connection issue. Please try again shortly.';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Verified Review';
      }
    }
  });
}

function getAvatarColor(index) {
  const colors = ['#C8963E', '#4A6B5D', '#8C533E', '#2B4C7E', '#7E2B54'];
  return colors[index % colors.length];
}

// ----------------------------------------------------
// 4. PRODUCT MEDIA GALLERY (PHOTOS & VIDEO PLAYBACK)
// ----------------------------------------------------
let scene, camera, renderer, productGroup;
let isDragging = false;

const PRODUCT_MEDIA = {
  orange: {
    images: [
      { src: '/orange-peel/1.webp', alt: 'Orange Peel Cookies Image 1' },
      { src: '/orange-peel/2.webp', alt: 'Orange Peel Cookies Image 2' },
      { src: '/orange-peel/3.webp', alt: 'Orange Peel Cookies Image 3' },
      { src: '/orange-peel/4.webp', alt: 'Orange Peel Cookies Image 4' }
    ],
    video: {
      src: '/orange-peel/orange-video.mp4',
      poster: '/orange-peel/1.webp',
      title: 'Orange Peel Cookies Artisanal Crafting'
    }
  },
  oatsnuts: {
    images: [
      { src: '/oats-nuts/1.webp', alt: 'Oats Nuts Cookies Image 1' },
      { src: '/oats-nuts/2.webp', alt: 'Oats Nuts Cookies Image 2' },
      { src: '/oats-nuts/3.webp', alt: 'Oats Nuts Cookies Image 3' },
      { src: '/oats-nuts/4.webp', alt: 'Oats Nuts Cookies Image 4' }
    ],
    video: {
      src: '/oats-nuts/oats-video.mp4',
      poster: '/oats-nuts/1.webp',
      title: 'Oats & Nuts Cookies Artisanal Process'
    }
  },
  rose: {
    images: [
      { src: '/rose-petal/1.webp', alt: 'Rose Petal Cookies Image 1' },
      { src: '/rose-petal/2.webp', alt: 'Rose Petal Cookies Image 2' },
      { src: '/rose-petal/3.webp', alt: 'Rose Petal Cookies Image 3' },
      { src: '/rose-petal/4.webp', alt: 'Rose Petal Cookies Image 4' },
      { src: '/rose-petal/5.webp', alt: 'Rose Petal Cookies Image 5' }
    ],
    video: {
      src: '/rose-petal/rose-video.mp4',
      poster: '/rose-petal/1.webp',
      title: 'Rose Petal Cookies Floral Delight'
    }
  },
  almond: {
    images: [
      { src: '/almond/1.webp', alt: 'Almond Rich Cookies Image 1' },
      { src: '/almond/2.webp', alt: 'Almond Rich Cookies Image 2' },
      { src: '/almond/3.webp', alt: 'Almond Rich Cookies Image 3' },
      { src: '/almond/4.webp', alt: 'Almond Rich Cookies Image 4' }
    ],
    video: {
      src: '/almond/almond-video.mp4',
      poster: '/almond/1.webp',
      title: 'Almond Rich Cookies Texture & Crunch'
    }
  },
  walnut: {
    images: [],
    video: null
  },
  walnut_sf: {
    images: [],
    video: null
  },
  chocochip: {
    images: [
      { src: '/img-chocochip.webp?v=4', alt: 'Chocochip Muffin' },
      { src: '/box-chocochip-1.webp', alt: 'Chocochip Snack Pack' },
      { src: '/box-chocochip-2.webp', alt: 'Chocochip Box' }
    ],
    video: {
      src: '/muffins/chocochip.mp4',
      poster: '/img-chocochip.webp?v=4',
      title: 'Chocochip Gourmet Muffin Slow-Baked'
    }
  },
  blackcurrant: {
    images: [
      { src: '/img-blackcurrant.webp', alt: 'Blackcurrant Muffin' },
      { src: '/box-blackcurrant-1.webp', alt: 'Blackcurrant Snack Pack' },
      { src: '/box-blackcurrant-2.webp', alt: 'Blackcurrant Box' }
    ],
    video: {
      src: 'https://assets.mixkit.co/videos/preview/mixkit-close-up-of-a-baker-arranging-cookies-on-a-tray-43308-large.mp4',
      poster: '/img-blackcurrant.webp',
      title: 'Blackcurrant Muffin Reveal'
    }
  },
  pinacolada: {
    images: [
      { src: '/img-pinacolada.webp', alt: 'Pinacolada Muffin' },
      { src: '/box-pinacolada-1.webp', alt: 'Pinacolada Snack Pack' },
      { src: '/box-pinacolada-2.webp', alt: 'Pinacolada Box' }
    ],
    video: {
      src: 'https://assets.mixkit.co/videos/preview/mixkit-baking-cookies-in-the-oven-43309-large.mp4',
      poster: '/img-pinacolada.webp',
      title: 'Pinacolada Exotic Muffin'
    }
  },
  butterscotch: {
    images: [
      { src: '/img-butterscotch.webp', alt: 'Butterscotch Muffin' },
      { src: '/box-butterscotch-1.webp', alt: 'Butterscotch Snack Pack' },
      { src: '/box-butterscotch-2.webp', alt: 'Butterscotch Box' }
    ],
    video: {
      src: 'https://assets.mixkit.co/videos/preview/mixkit-slow-motion-of-freshly-baked-cookies-43306-large.mp4',
      poster: '/img-butterscotch.webp',
      title: 'Butterscotch Muffin'
    }
  },
  strawberry: {
    images: [
      { src: '/img-strawberry.webp', alt: 'Strawberry Muffin' },
      { src: '/box-strawberry-1.webp', alt: 'Strawberry Snack Pack' },
      { src: '/box-strawberry-2.webp', alt: 'Strawberry Box' }
    ],
    video: {
      src: 'https://assets.mixkit.co/videos/preview/mixkit-close-up-of-a-baker-arranging-cookies-on-a-tray-43308-large.mp4',
      poster: '/img-strawberry.webp',
      title: 'Strawberry Soft-Baked Muffin'
    }
  }
};

function initProductGallery() {
  const mainImage = document.getElementById('product-main-image');
  const videoContainer = document.getElementById('product-main-video-container');
  const mainVideo = document.getElementById('product-main-video');
  const thumbsContainer = document.querySelector('.product-thumbnails');
  const modeSwitcher = document.getElementById('media-mode-switch');
  const btnShowPhotos = document.getElementById('btn-show-photos');
  const btnShowVideo = document.getElementById('btn-show-video');

  if (!mainImage || !thumbsContainer) return;

  thumbsContainer.innerHTML = ''; // clear existing
  const mediaData = PRODUCT_MEDIA[currentProduct.id] || { images: [], video: null };
  const images = mediaData.images || [];
  const videoData = mediaData.video || null;

  const mainImageWrapper = document.querySelector('.product-main-image-wrapper');

  // Helper: Switch to Photo View
  function activatePhoto(imgSrc, targetThumb) {
    if (mainVideo) {
      try { mainVideo.pause(); } catch (e) { }
    }
    if (videoContainer) videoContainer.style.display = 'none';
    mainImage.style.display = 'block';
    mainImage.src = imgSrc;

    if (btnShowPhotos) btnShowPhotos.classList.add('active');
    if (btnShowVideo) btnShowVideo.classList.remove('active');

    document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
    if (targetThumb) targetThumb.classList.add('active');
  }

  // Helper: Switch to Video View (Plays in place of photos)
  function activateVideo(targetThumb) {
    if (!videoData || !mainVideo || !videoContainer) return;

    mainImage.style.display = 'none';
    videoContainer.style.display = 'flex';

    if (mainVideo.src !== videoData.src && !mainVideo.src.endsWith(videoData.src)) {
      mainVideo.src = videoData.src;
      if (videoData.poster) mainVideo.poster = videoData.poster;
      try { mainVideo.load(); } catch (e) { }
    }
    mainVideo.muted = true;
    mainVideo.playsInline = true;
    mainVideo.loop = true;

    try {
      const playPromise = mainVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay fallback (e.g. if user interaction is needed)
          mainVideo.muted = true;
          mainVideo.play().catch(() => { });
        });
      }
    } catch (e) { }

    if (btnShowPhotos) btnShowPhotos.classList.remove('active');
    if (btnShowVideo) btnShowVideo.classList.add('active');

    document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
    if (targetThumb) targetThumb.classList.add('active');
  }

  // Setup Media Mode Switch Buttons
  if (btnShowPhotos) {
    btnShowPhotos.onclick = () => {
      const firstImg = images[0]?.src || mainImage.src;
      const firstThumb = thumbsContainer.querySelector('.gallery-thumb-photo');
      activatePhoto(firstImg, firstThumb);
    };
  }

  if (btnShowVideo && videoData) {
    btnShowVideo.onclick = () => {
      const videoThumb = thumbsContainer.querySelector('.gallery-thumb-video');
      activateVideo(videoThumb);
    };
  }

  // Show mode switch pill if both video and photos exist
  if (modeSwitcher) {
    modeSwitcher.style.display = (videoData && images.length > 0) ? 'inline-flex' : 'none';
  }

  if (images.length > 0 || videoData) {
    if (mainImageWrapper) mainImageWrapper.style.display = 'flex';
    if (images.length > 0) mainImage.src = images[0].src;

    let videoThumbEl = null;

    // 1. Render Video Thumbnail first (if available) so user can see it right next to photos
    if (videoData) {
      videoThumbEl = document.createElement('div');
      videoThumbEl.className = 'gallery-thumb gallery-thumb-video';
      videoThumbEl.title = `Watch ${currentProduct.name} Video`;
      videoThumbEl.innerHTML = `
        <div class="video-thumb-overlay">
          <span class="video-thumb-play-btn">▶</span>
          <span class="video-thumb-tag">Video</span>
        </div>
        <img src="${videoData.poster || images[0]?.src || '/logo.webp'}" alt="Video Thumbnail" />
      `;

      videoThumbEl.addEventListener('click', function () {
        activateVideo(this);
      });

      thumbsContainer.appendChild(videoThumbEl);
    }

    // 2. Render Photo Thumbnails
    images.forEach((imgObj, idx) => {
      const img = document.createElement('img');
      img.src = imgObj.src;
      img.alt = imgObj.alt;
      img.className = 'gallery-thumb gallery-thumb-photo';
      if (idx === 0 && !videoData) img.classList.add('active');

      img.addEventListener('click', function () {
        activatePhoto(this.src, this);
      });

      thumbsContainer.appendChild(img);
    });

    thumbsContainer.style.display = 'flex';

    // 3. Autoplay video immediately when user opens any cookie with a video
    if (videoData && videoThumbEl) {
      activateVideo(videoThumbEl);
    }
  } else {
    // Hide everything if no images or video are defined
    if (mainImageWrapper) mainImageWrapper.style.display = 'none';
    if (mainImage) mainImage.src = '';
    thumbsContainer.style.display = 'none';
  }
}

// ----------------------------------------------------
// 4A. PACK SIZE / BOX SELECTOR (FOR ROSE PETAL & ALMOND COOKIES)
// ----------------------------------------------------
function initPackSizeSelector() {
  const container = document.getElementById('product-pack-size-selector-box');
  const grid = document.getElementById('pack-size-cards-grid');
  if (!container || !grid) return;

  const boxOptions = COOKIE_BOX_OPTIONS[currentProduct.id];
  if (!boxOptions || boxOptions.length === 0) {
    container.style.display = 'none';
    return;
  }

  container.style.display = 'block';
  if (currentProduct.id === 'rose') {
    container.classList.add('rose-theme');
    container.classList.remove('almond-theme', 'orange-theme', 'oats-theme');
  } else if (currentProduct.id === 'orange') {
    container.classList.add('orange-theme');
    container.classList.remove('rose-theme', 'almond-theme', 'oats-theme');
  } else if (currentProduct.id === 'oatsnuts') {
    container.classList.add('oats-theme');
    container.classList.remove('rose-theme', 'almond-theme', 'orange-theme');
  } else {
    container.classList.add('almond-theme');
    container.classList.remove('rose-theme', 'orange-theme', 'oats-theme');
  }

  selectedBoxOption = boxOptions.find(o => o.default) || boxOptions[0];
  currentProduct.price = selectedBoxOption.price;

  const priceValEl = document.getElementById('p-price');
  if (priceValEl) priceValEl.textContent = selectedBoxOption.price;

  const priceUnitEl = document.querySelector('.p-price-card .price-unit');
  if (priceUnitEl) priceUnitEl.textContent = selectedBoxOption.unit;

  grid.innerHTML = boxOptions.map(opt => `
    <div class="pack-size-card ${opt.id === selectedBoxOption.id ? 'active' : ''}" data-pack-id="${opt.id}">
      <div class="pack-img-wrapper">
        <img src="${opt.img}" alt="${opt.name}" class="pack-card-img" />
        <button type="button" class="btn-pkg-zoom" data-box-preview="${opt.id}" title="Click to view full box photo">🔍 View Box</button>
      </div>
      <span class="pack-card-name">${opt.name}</span>
      <span class="pack-card-count">${opt.countLabel}</span>
      <span class="pack-card-price">₹${opt.price}</span>
    </div>
  `).join('');

  grid.querySelectorAll('.pack-size-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-box-preview]')) return;
      const packId = card.getAttribute('data-pack-id');
      const found = boxOptions.find(o => o.id === packId);
      if (!found) return;

      selectedBoxOption = found;
      currentProduct.price = found.price;

      grid.querySelectorAll('.pack-size-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');

      // Update unit price in hero card
      if (priceValEl) priceValEl.textContent = found.price;
      if (priceUnitEl) priceUnitEl.textContent = found.unit;

      updatePriceDisplay();
    });
  });

  // Attach lightbox preview to newly rendered pack zoom buttons
  grid.querySelectorAll('[data-box-preview]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const previewKey = btn.getAttribute('data-box-preview');
      openProductBoxLightbox(previewKey);
    });
  });
}

function updatePriceDisplay() {
  let boxExtra = 0;
  let boxCapacity = 0;
  if (selectedPackaging === 'classic') { boxExtra = 15; boxCapacity = 10; }
  else if (selectedPackaging === 'lush') { boxExtra = 130; boxCapacity = 4; }

  const boxOptions = COOKIE_BOX_OPTIONS[currentProduct.id];
  const basePrice = (boxOptions && selectedBoxOption) ? selectedBoxOption.price : (currentProduct.price || 150);

  const itemCountPerUnit = (currentProduct.type === 'muffin') ? 1 : (selectedBoxOption ? (selectedBoxOption.cookieCount || 1) : 1);
  const totalItems = selectedQuantity * itemCountPerUnit;

  let totalBoxPrice = 0;
  if (boxCapacity > 0) {
    totalBoxPrice = Math.ceil(totalItems / boxCapacity) * boxExtra;
  }

  const btnTotal = document.getElementById('p-btn-total-price');
  if (btnTotal) btnTotal.textContent = `₹${(basePrice * selectedQuantity) + totalBoxPrice}`;

  const deselectContainer = document.getElementById('pkg-deselect-container');
  if (deselectContainer) {
    deselectContainer.style.display = (selectedPackaging !== 'none') ? 'block' : 'none';
  }
}

// ----------------------------------------------------
// 4B. PACKAGING GIFT BOX SELECTOR (OPTIONAL & DE-SELECTABLE)
// ----------------------------------------------------
function openProductBoxLightbox(boxKey) {
  const modal = document.getElementById('product-box-lightbox-modal') || document.getElementById('packaging-lightbox-modal') || document.getElementById('box-image-lightbox-modal');
  const img = document.getElementById('pkg-lightbox-img') || document.getElementById('lightbox-box-img');
  const title = document.getElementById('pkg-lightbox-title') || document.getElementById('lightbox-box-title');
  const desc = document.getElementById('pkg-lightbox-desc') || document.getElementById('lightbox-box-desc');
  if (!modal || !img) return;

  if (boxKey === 'snack_2pcs' || boxKey === 'rose_snack_2pcs') {
    img.src = '/rose-box-2pcs.webp';
    img.alt = 'Rose Petal Cookies - Twin Delights (Up to 2 Cookies)';
    if (title) title.textContent = 'Rose Petal Cookies — Twin Delights (Up to 2 Cookies)';
    if (desc) desc.textContent = 'Compact pocket-sized pink packaging designed for fresh tea-time indulgence. Holds up to 2 freshly baked Rose Petal Cookies.';
  } else if (boxKey === 'classic_8pcs' || boxKey === 'rose_classic_8pcs') {
    img.src = '/rose-box-8pcs.webp';
    img.alt = 'Rose Petal Cookies - Classic Delights (Up to 8 Cookies)';
    if (title) title.textContent = 'Rose Petal Cookies — Classic Delights (Up to 8 Cookies)';
    if (desc) desc.textContent = 'Standard authentic bakery box with signature rose artwork and nutritional facts. Holds up to 8 freshly baked Rose Petal Cookies.';
  } else if (boxKey === 'family_12pcs' || boxKey === 'rose_family_12pcs') {
    img.src = '/rose-box-12pcs.webp?v=2';
    img.alt = 'Rose Petal Cookies - Dozen Delights (Up to 12 Cookies · 310g)';
    if (title) title.textContent = 'Rose Petal Cookies — Dozen Delights (Up to 12 Cookies · 310g)';
    if (desc) desc.textContent = 'Large rectangular party box (Net Weight: 310g) with protective seals. Holds up to 12 freshly baked Rose Petal Cookies.';
  } else if (boxKey === 'almond_snack_2pcs') {
    img.src = '/almond-box-2pcs.webp?v=2';
    img.alt = 'Almond Rich Cookies - Twin Delights (Up to 2 Cookies)';
    if (title) title.textContent = 'Almond Rich Cookies — Twin Delights (Up to 2 Cookies)';
    if (desc) desc.textContent = 'Pocket Twin Delights pack with rich roasted almonds artwork, source of dietary fiber. Holds up to 2 freshly baked almond cookies.';
  } else if (boxKey === 'almond_classic_8pcs') {
    img.src = '/almond-box-8pcs.webp';
    img.alt = 'Almond Rich Cookies - Classic Delights (Up to 8 Cookies)';
    if (title) title.textContent = 'Almond Rich Cookies — Classic Delights (Up to 8 Cookies)';
    if (desc) desc.textContent = 'Standard authentic bakery box with crunchy almond meets soft butter guarantee (no margarine). Holds up to 8 freshly baked almond cookies.';
  } else if (boxKey === 'almond_family_12pcs') {
    img.src = '/almond-box-12pcs.webp?v=2';
    img.alt = 'Almond Rich Cookies - Dozen Delights (Up to 12 Cookies · 310g)';
    if (title) title.textContent = 'Almond Rich Cookies — Dozen Delights (Up to 12 Cookies · 310g)';
    if (desc) desc.textContent = 'Large festive party box with genuine cow butter & roasted almond recipe. Holds up to 12 freshly baked almond cookies.';
  } else if (boxKey === 'orange_snack_2pcs') {
    img.src = '/orange-box-2pcs.webp';
    img.alt = 'Orange Peel Cookies - Twin Delights (Up to 2 Cookies)';
    if (title) title.textContent = 'Orange Peel Cookies — Twin Delights (Up to 2 Cookies)';
    if (desc) desc.textContent = 'Pocket Twin Delights pack with soft & chewy cookies made with sun-ripened orange peel and Vitamin C. Holds up to 2 freshly baked cookies.';
  } else if (boxKey === 'orange_classic_8pcs') {
    img.src = '/orange-box-8pcs.webp';
    img.alt = 'Orange Peel Cookies - Classic Delights (Up to 8 Cookies)';
    if (title) title.textContent = 'Orange Peel Cookies — Classic Delights (Up to 8 Cookies)';
    if (desc) desc.textContent = 'Standard authentic bakery box crafted with the zest of real orange peel (No Margarine) and Vitamin C. Holds up to 8 freshly baked cookies.';
  } else if (boxKey === 'oatsnuts_snack_2pcs') {
    img.src = '/oats-box-2pcs.webp';
    img.alt = 'Oats & Nuts Cookies - Twin Delights (Up to 2 Cookies)';
    if (title) title.textContent = 'Oats & Nuts Cookies — Twin Delights (Up to 2 Cookies)';
    if (desc) desc.textContent = 'Pocket Twin Delights pack featuring superhero cookie mascot — naturally nut powered immunity booster with rolled oats and pista-elaichi.';
  } else if (boxKey === 'oatsnuts_classic_8pcs') {
    img.src = '/oats-box-8pcs.webp';
    img.alt = 'Oats & Nuts Cookies - Classic Delights (Up to 8 Cookies)';
    if (title) title.textContent = 'Oats & Nuts Cookies — Classic Delights (Up to 8 Cookies)';
    if (desc) desc.textContent = 'Standard authentic bakery box with delightfully flavourful pista-elaichi combo, immunity booster goodness, and zero margarine.';
  } else if (boxKey === 'oatsnuts_family_12pcs') {
    img.src = '/oats-box-12pcs.webp';
    img.alt = 'Oats & Nuts Cookies - Dozen Delights (Up to 12 Cookies · 310g)';
    if (title) title.textContent = 'Oats & Nuts Cookies — Dozen Delights (Up to 12 Cookies · 310g)';
    if (desc) desc.textContent = 'Large luxury Dozen Delights pack (Net Weight: 310g) baked with nutrient-rich rolled oats, roasted walnuts, and natural plant-based Stevia.';
  } else if (boxKey === 'lush') {
    img.src = '/box-lush.webp';
    img.alt = 'Lush Luxury Box';
    if (title) title.textContent = 'Lush Luxury Box (+₹130 extra)';
    if (desc) desc.textContent = 'Exquisite blush floral keepsake gift box with gold-foil accents. Fits 4 artisanal cookies and includes a gourmet pouch of roasted dry fruits.';
  } else {
    img.src = '/box-classic.webp';
    img.alt = 'Signature Treat Box';
    if (title) title.textContent = 'Signature Treat Box (+₹15 extra)';
    if (desc) desc.textContent = 'Artisanal gable handle box in signature orange & cream design with secure easy-carry fold. Holds up to 10 fresh bakery treats.';
  }

  modal.classList.add('open');
}

function initPackagingSelector() {
  const classicCard = document.getElementById('pkg-card-classic');
  const lushCard = document.getElementById('pkg-card-lush');
  const warningMsg = document.getElementById('pkg-warning-msg');
  const deselectContainer = document.getElementById('pkg-deselect-container');
  const btnDeselect = document.getElementById('btn-deselect-box');
  const packagingGrid = document.querySelector('.packaging-cards-grid');

  // If viewing a muffin, completely remove the Lush Luxury Box option
  if (currentProduct.type === 'muffin') {
    if (lushCard) lushCard.style.display = 'none';
    if (packagingGrid) {
      packagingGrid.style.gridTemplateColumns = '1fr';
      packagingGrid.style.maxWidth = '320px';
    }
  } else {
    if (lushCard) lushCard.style.display = 'flex';
    if (packagingGrid) {
      packagingGrid.style.gridTemplateColumns = '1fr 1fr';
      packagingGrid.style.maxWidth = 'none';
    }
  }

  function deselectAllBoxes() {
    selectedPackaging = 'none';
    classicCard?.classList.remove('active');
    lushCard?.classList.remove('active');
    if (warningMsg) warningMsg.style.display = 'none';
    updatePriceDisplay();
  }

  function closeProductBoxLightbox() {
    const modal = document.getElementById('product-box-lightbox-modal');
    if (modal) modal.classList.remove('open');
  }

  document.getElementById('btn-close-pkg-lightbox')?.addEventListener('click', closeProductBoxLightbox);
  const pkgLightboxModal = document.getElementById('product-box-lightbox-modal');
  pkgLightboxModal?.addEventListener('click', (e) => {
    if (e.target === pkgLightboxModal) closeProductBoxLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProductBoxLightbox();
      closeCartDrawer();
      const shipModal = document.getElementById('shipping-details-modal');
      if (shipModal) shipModal.style.display = 'none';
    }
  });

  // Delegated click handler for any box preview button across the page
  document.addEventListener('click', (e) => {
    const previewBtn = e.target.closest('[data-box-preview]');
    if (previewBtn) {
      e.preventDefault();
      e.stopPropagation();
      const boxKey = previewBtn.getAttribute('data-box-preview');
      openProductBoxLightbox(boxKey);
    }
  });

  classicCard?.addEventListener('click', (e) => {
    if (e.target.closest('[data-box-preview]')) return;
    if (selectedPackaging === 'classic') {
      deselectAllBoxes();
      return;
    }
    selectedPackaging = 'classic';
    classicCard.classList.add('active');
    lushCard?.classList.remove('active');
    if (warningMsg) warningMsg.style.display = 'none';
    updatePriceDisplay();
  });

  lushCard?.addEventListener('click', (e) => {
    if (e.target.closest('[data-box-preview]')) return;
    if (selectedPackaging === 'lush') {
      deselectAllBoxes();
      return;
    }
    if (currentProduct.type === 'muffin') {
      if (warningMsg) {
        warningMsg.innerHTML = `<span>⚠️ Muffins can't fit in this box, select another box.</span>`;
        warningMsg.style.display = 'block';
      } else {
        alert("Muffins can't fit in this box, select another box.");
      }
      return;
    }
    selectedPackaging = 'lush';
    lushCard.classList.add('active');
    classicCard?.classList.remove('active');
    if (warningMsg) warningMsg.style.display = 'none';
    updatePriceDisplay();
  });

  btnDeselect?.addEventListener('click', (e) => {
    e.preventDefault();
    deselectAllBoxes();
  });

  deselectAllBoxes();
}

// ----------------------------------------------------
// 5. QUANTITY SELECTOR & CART SYSTEM INTEGRATION
// ----------------------------------------------------
function initCartSystem() {
  // Quantity Buttons
  const btnMinus = document.getElementById('p-qty-minus');
  const btnPlus = document.getElementById('p-qty-plus');
  const qtyDisplay = document.getElementById('p-qty');
  const btnTotal = document.getElementById('p-btn-total-price');

  if (btnMinus && btnPlus && qtyDisplay) {
    btnMinus.addEventListener('click', () => {
      if (selectedQuantity > 1) {
        selectedQuantity--;
        qtyDisplay.textContent = selectedQuantity;
        updatePriceDisplay();
      }
    });

    btnPlus.addEventListener('click', () => {
      selectedQuantity++;
      qtyDisplay.textContent = selectedQuantity;
      updatePriceDisplay();
    });
  }

  // Add to Cart Button
  const btnAddCart = document.getElementById('btn-add-cart-main');
  if (btnAddCart) {
    btnAddCart.addEventListener('click', () => {
      try { Analytics.trackAddToCart(currentProduct, selectedQuantity); } catch (e) { }
      addToCart(currentProduct, selectedQuantity);
      openCartDrawer();
    });
  }

  // Cart Drawer Elements
  const btnCartHeader = document.getElementById('btn-cart');
  const btnCartClose = document.getElementById('btn-cart-close');
  const drawerBackdrop = document.getElementById('cart-drawer-backdrop');

  if (btnCartHeader) btnCartHeader.addEventListener('click', openCartDrawer);
  if (btnCartClose) btnCartClose.addEventListener('click', closeCartDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeCartDrawer);

  // Load Saved Cart from localStorage
  loadCartFromStorage();

  window.addEventListener('storage', (e) => {
    if (e.key === 'ming_morsels_cart') {
      loadCartFromStorage();
      updateCartBadge();
    }
  });

  window.addEventListener('pageshow', () => {
    loadCartFromStorage();
    updateCartBadge();
  });
}

const PRODUCT_NAMES = {
  almond: 'Almond Rich Cookie',
  rose: 'Rose Petal Cookie',
  oatsnuts: 'Oats Nuts Cookie',
  orange: 'Orange Peel Cookie',
  walnut: 'Walnut Cookies',
  walnut_sf: 'Sugarfree Walnut Cookies',
  strawberry: 'Strawberry Muffin',
  pinacolada: 'Pinacolada Muffin',
  butterscotch: 'Butterscotch Muffin',
  chocochip: 'Chocochip Muffin',
  blackcurrant: 'Blackcurrant Muffin'
};

const PRODUCT_PRICES = {
  almond: 150, rose: 150, oatsnuts: 150, orange: 150, walnut: 150, walnut_sf: 150,
  strawberry: 45, pinacolada: 45, butterscotch: 45, chocochip: 45, blackcurrant: 45
};

function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem('ming_morsels_cart');
    const rawList = saved ? JSON.parse(saved) : [];
    if (Array.isArray(rawList)) {
      cart = rawList.map(item => {
        if (!item || typeof item !== 'object') return null;
        const key = String(item.id || item.key || '').trim();
        if (!key) return null;
        const qty = Math.max(1, parseInt(item.quantity ?? item.qty ?? 1, 10) || 1);
        const name = item.name || item.customName || PRODUCT_NAMES[key] || 'Artisanal Cookie Box';
        const price = Number(item.price || item.customPrice || PRODUCT_PRICES[key] || 180);
        return {
          ...item,
          id: key,
          name: name,
          price: isNaN(price) || price <= 0 ? 180 : price,
          quantity: qty,
          qty: qty
        };
      }).filter(Boolean);
    } else {
      cart = [];
    }
  } catch (e) { cart = []; }
  updateCartBadge();
}

function addToCart(product, qty) {
  if (product.unavailable || product.id === 'walnut' || product.id === 'walnut_sf') {
    alert('⚠️ This flavour is currently unavailable. Fresh batch baking soon!');
    return;
  }
  let boxExtra = 0;
  let boxCapacity = 0;
  let boxName = 'Standard Brand Box';
  let boxImg = null;

  if (selectedPackaging === 'classic') {
    boxExtra = 15;
    boxCapacity = 10;
    boxName = 'Signature Treat Box (+₹15)';
    boxImg = '/box-classic.webp';
  } else if (selectedPackaging === 'lush') {
    boxExtra = 130;
    boxCapacity = 4;
    boxName = 'Lush Luxury Box (+₹130)';
    boxImg = '/box-lush.webp';
  }

  let cartItemId = product.id;
  let cartItemName = product.name;
  let cartItemImg = `/img-${product.id}.png`;
  let unitPrice = Number(product.price || 150);
  let itemCountPerUnit = product.type === 'muffin' ? 1 : 1;

  const boxOptions = COOKIE_BOX_OPTIONS[product.id];
  if (boxOptions && selectedBoxOption) {
    unitPrice = selectedBoxOption.price;
    cartItemId = selectedBoxOption.id;
    cartItemName = `${product.name} (${selectedBoxOption.name} - ${selectedBoxOption.countLabel})`;
    cartItemImg = selectedBoxOption.img;
    itemCountPerUnit = selectedBoxOption.cookieCount || 1;
  }

  if (selectedPackaging !== 'none') {
    cartItemId = `${cartItemId}_${selectedPackaging}`;
    cartItemName = `${cartItemName} + ${boxName}`;
  }

  cartStore.addItem({
    id: cartItemId,
    productId: product.id,
    name: cartItemName,
    price: unitPrice,
    quantity: qty,
    packaging: selectedPackaging !== 'none' ? boxName : 'Standard Packaging',
    image: cartItemImg,
    boxImage: boxImg,
    boxPrice: boxExtra,
    boxCapacity: boxCapacity,
    itemCountPerUnit: itemCountPerUnit
  });

  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count-badge');
  if (!badge) return;
  const totalItems = cartStore.getTotalCount();
  if (totalItems > 0) {
    badge.textContent = totalItems;
    badge.style.display = 'flex';
  } else {
    badge.style.display = 'none';
  }
}

function openCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-drawer-backdrop');
  if (drawer && backdrop) {
    renderCartDrawerBody();
    drawer.classList.add('active');
    backdrop.classList.add('active');
  }
}

function closeCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-drawer-backdrop');
  if (drawer && backdrop) {
    drawer.classList.remove('active');
    backdrop.classList.remove('active');
  }
}

function renderCartDrawerBody() {
  const body = document.getElementById('cart-drawer-body');
  const footer = document.getElementById('cart-drawer-footer');
  const subtotalEl = document.getElementById('cart-subtotal-price');
  const btnRazorpay = document.getElementById('btn-cart-razorpay');

  if (!body) return;

  const cart = cartStore.getItems();
  updateCartBadge();

  if (cart.length === 0) {
    body.innerHTML = `
      <div class="cart-empty-message">
        <span class="cart-empty-icon">🍪</span>
        <p>Your basket is currently empty.</p>
        <a href="/#products" class="btn-card-action">Explore Flavours</a>
      </div>
    `;
    if (footer) footer.style.display = 'none';
    return;
  }

  const PRODUCT_IMAGE_MAP = {
    almond: '/almond/1.webp',
    rose: '/rose-petal/1.webp',
    oatsnuts: '/oats-nuts/1.webp',
    orange: '/orange-peel/1.webp',
    walnut: '',
    walnut_sf: '',
    strawberry: '/img-strawberry.webp',
    pinacolada: '/img-pinacolada.webp',
    butterscotch: '/img-butterscotch.webp',
    chocochip: '/img-chocochip.webp?v=4',
    blackcurrant: '/img-blackcurrant.webp'
  };

  let subtotal = 0;
  body.innerHTML = cart.map(item => {
    const price = Number(item.price) || 180;
    const qty = Number(item.quantity) || 1;
    let lineTotal = price * qty;

    const boxPrice = Number(item.boxPrice) || 0;
    const boxCapacity = Number(item.boxCapacity) || 0;
    const itemCountPerUnit = Number(item.itemCountPerUnit) || 1;

    let boxesNeeded = 0;
    if (boxPrice > 0 && boxCapacity > 0) {
      const totalItems = qty * itemCountPerUnit;
      boxesNeeded = Math.ceil(totalItems / boxCapacity);
      lineTotal += boxesNeeded * boxPrice;
    }

    subtotal += lineTotal;
    const baseKey = String(item.productId || item.id || '').split('_')[0].toLowerCase();
    const imgSrc = item.image || item.img || PRODUCT_IMAGE_MAP[baseKey] || '/almond/1.webp';

    let priceDetailsHTML = `₹${price} × ${qty}`;
    if (boxesNeeded > 0) {
      priceDetailsHTML += ` <br><span style="font-size: 11px; color: #a38c75;">+ Packaging: ₹${boxPrice} × ${boxesNeeded}</span>`;
    }
    priceDetailsHTML += `<br><strong>Total: ₹${lineTotal}</strong>`;

    return `
      <div class="cart-item-row" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(0,0,0,0.06);">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 48px; height: 48px; min-width: 48px; border-radius: 8px; overflow: hidden; background: #FFFDF9; border: 1px solid rgba(61, 32, 0, 0.10); display: flex; align-items: center; justify-content: center;">
            <img src="${imgSrc}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='/almond/1.webp'" />
          </div>
          <div class="cart-item-info">
            <h5 style="margin: 0 0 4px 0; font-size: 14px; font-weight: 600; color: #3D2000;">${item.name}</h5>
            <span class="cart-item-price" style="font-size: 13px; color: #705840; line-height: 1.4; display: inline-block;">${priceDetailsHTML}</span>
          </div>
        </div>
        <div class="cart-item-actions" style="display: flex; align-items: center; gap: 8px;">
          <button class="btn-cart-qty-sub" data-id="${item.id}" style="width: 24px; height: 24px; border-radius: 50%; border: 1px solid #ccc; background: #fff; cursor: pointer;">-</button>
          <span style="font-size: 14px; font-weight: 600;">${item.quantity}</span>
          <button class="btn-cart-qty-add" data-id="${item.id}" style="width: 24px; height: 24px; border-radius: 50%; border: 1px solid #ccc; background: #fff; cursor: pointer;">+</button>
        </div>
      </div>
    `;
  }).join('');

  const gst = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + gst;

  if (subtotalEl) subtotalEl.textContent = `₹${subtotal}`;
  const pGstEl = document.getElementById('cart-p-gst-price');
  if (pGstEl) pGstEl.textContent = `+₹${gst}`;
  const pGrandEl = document.getElementById('cart-p-grand-total');
  if (pGrandEl) pGrandEl.textContent = `₹${grandTotal}`;

  if (footer) footer.style.display = 'block';

  if (btnRazorpay && !btnRazorpay.hasListener) {
    btnRazorpay.hasListener = true;
    btnRazorpay.addEventListener('click', startProductCheckout);
  }

  // Radio button logic for Checkout options
  const deliveryRadios = document.querySelectorAll('input[name="delivery_method"]');
  const pickupHint = document.getElementById('pickup-address-hint');
  const lblShipping = document.getElementById('lbl-method-shipping-p');
  const lblPickup = document.getElementById('lbl-method-pickup-p');
  const deliveryPillTag = document.getElementById('delivery-mode-pill-tag-p');

  const updateCheckoutUI = () => {
    const isPickup = document.querySelector('input[name="delivery_method"]:checked')?.value === 'pickup';
    if (pickupHint) pickupHint.style.display = isPickup ? 'block' : 'none';

    if (lblShipping && lblPickup) {
      if (isPickup) {
        lblPickup.style.background = '#2E6B1A';
        lblPickup.style.color = '#FFF';
        lblPickup.style.fontWeight = '700';
        lblPickup.style.boxShadow = '0 2px 6px rgba(46,107,26,0.25)';

        lblShipping.style.background = 'transparent';
        lblShipping.style.color = '#705840';
        lblShipping.style.fontWeight = '600';
        lblShipping.style.boxShadow = 'none';

        if (deliveryPillTag) {
          deliveryPillTag.textContent = 'FREE ₹0';
          deliveryPillTag.style.color = '#2E6B1A';
          deliveryPillTag.style.background = 'rgba(46,107,26,0.12)';
        }
      } else {
        lblShipping.style.background = '#C6960C';
        lblShipping.style.color = '#FFF';
        lblShipping.style.fontWeight = '700';
        lblShipping.style.boxShadow = '0 2px 6px rgba(198,150,12,0.25)';

        lblPickup.style.background = 'transparent';
        lblPickup.style.color = '#705840';
        lblPickup.style.fontWeight = '600';
        lblPickup.style.boxShadow = 'none';

        if (deliveryPillTag) {
          deliveryPillTag.textContent = 'Pan-India / Bengaluru';
          deliveryPillTag.style.color = '#C6960C';
          deliveryPillTag.style.background = 'rgba(198,150,12,0.12)';
        }
      }
    }

    // Update Delivery Destination Widget
    const addrLabel = document.getElementById('cart-p-delivery-address-label');
    const changeBtn = document.getElementById('btn-cart-p-change-address');
    const destinationBar = document.getElementById('cart-p-destination-bar');

    if (addrLabel && changeBtn) {
      if (isPickup) {
        addrLabel.textContent = '🏪 Nayanda Halli Studio (Bengaluru 560039)';
        changeBtn.textContent = 'Change';
      } else {
        const savedAddr = localStorage.getItem('ming_morsels_address') || '';
        const savedPin = localStorage.getItem('ming_morsels_pincode') || '';
        if (savedAddr) {
          addrLabel.textContent = savedAddr.length > 34 ? `${savedAddr.substring(0, 34)}...` : savedAddr;
          changeBtn.textContent = 'Change';
        } else if (savedPin) {
          addrLabel.textContent = `Pincode: ${savedPin}`;
          changeBtn.textContent = 'Change';
        } else {
          addrLabel.textContent = 'Tap to set Pincode & Address';
          changeBtn.textContent = '+ Add Location';
        }
      }

      if (!changeBtn.hasClickListener) {
        changeBtn.hasClickListener = true;
        changeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          promptForShippingDetails(() => {
            renderCartDrawerBody();
          });
        });
      }
      if (destinationBar && !destinationBar.hasClickListener) {
        destinationBar.hasClickListener = true;
        destinationBar.style.cursor = 'pointer';
        destinationBar.addEventListener('click', (e) => {
          if (e.target.id !== 'btn-cart-p-change-address') {
            promptForShippingDetails(() => {
              renderCartDrawerBody();
            });
          }
        });
      }
    }

    if (btnRazorpay) {
      btnRazorpay.innerHTML = '<span>Pay & Checkout (Razorpay / UPI / Cards)</span>';
    }
  };

  deliveryRadios.forEach(radio => radio.addEventListener('change', updateCheckoutUI));
  updateCheckoutUI(); // Initialize


  // Attach inline quantity listeners inside cart drawer
  body.querySelectorAll('.btn-cart-qty-sub').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-id') || e.target.getAttribute('data-id');
      if (id) {
        cartStore.decrementItem(id);
        renderCartDrawerBody();
        updateCartBadge();
      }
    });
  });

  body.querySelectorAll('.btn-cart-qty-add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.getAttribute('data-id') || e.target.getAttribute('data-id');
      if (id) {
        cartStore.incrementItem(id);
        renderCartDrawerBody();
        updateCartBadge();
      }
    });
  });
}

async function ensureRazorpayScript() {
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    let script = Array.from(document.scripts).find(s => s.src && s.src.includes('razorpay'));
    if (!script) {
      script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      document.head.appendChild(script);
    }
    script.onload = () => resolve(!!window.Razorpay);
    script.onerror = () => resolve(false);
    setTimeout(() => resolve(!!window.Razorpay), 1500);
  });
}

function getCustomerDetails() {
  const user = JSON.parse(localStorage.getItem('user_profile') || '{}');
  const phone = (localStorage.getItem('ming_morsels_phone') || user.phone || '').replace(/\D/g, '');
  const address = localStorage.getItem('ming_morsels_address') || user.address || '';
  const pincode = localStorage.getItem('ming_morsels_pincode') || user.pincode || '';
  const name = user.name || localStorage.getItem('ming_morsels_name') || '';
  const email = user.email || localStorage.getItem('ming_morsels_email') || '';

  return { name, phone, email, address, pincode };
}

function promptForShippingDetails(onComplete) {
  let modal = document.getElementById('shipping-details-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'shipping-details-modal';
    modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.7); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 9999999; font-family: "Outfit", sans-serif;';
    modal.innerHTML = `
      <div class="modal-card" style="max-width: 460px; width: 90%; background: #FAF6F0; color: #3D2000; border-radius: 16px; padding: 24px; box-shadow: 0 20px 50px rgba(0,0,0,0.5); position: relative;">
        <button id="close-shipping-modal" style="position: absolute; top: 16px; right: 16px; background: none; border: none; font-size: 22px; cursor: pointer; color: #8C533E;">✕</button>
        <div style="display:flex; align-items:center; gap: 12px; margin-bottom: 12px;">
          <span style="font-size:28px;">📦</span>
          <div>
            <h3 style="font-family: 'Cormorant Garamond', serif; font-size: 24px; margin: 0; color: #3D2000; font-weight: 700;">How would you like to receive your order?</h3>
            <p style="font-size: 12.5px; color: #666; margin: 2px 0 0 0;">Choose between doorstep courier or self-pickup from store.</p>
          </div>
        </div>

        <!-- Delivery Mode Switcher -->
        <div style="display: flex; gap: 8px; margin-bottom: 14px; background: rgba(61,32,0,0.06); padding: 4px; border-radius: 10px;">
          <button type="button" id="p-tab-delivery-courier" style="flex: 1; padding: 9px 6px; border: none; border-radius: 8px; font-weight: 700; font-size: 12.5px; cursor: pointer; background: #C6960C; color: #FFF; transition: all 0.2s;">🚚 Doorstep Delivery</button>
          <button type="button" id="p-tab-delivery-pickup" style="flex: 1; padding: 9px 6px; border: none; border-radius: 8px; font-weight: 600; font-size: 12.5px; cursor: pointer; background: transparent; color: #705840; transition: all 0.2s;">🏪 Store Self-Pickup (₹0)</button>
        </div>

        <form id="shipping-details-form" style="display:flex; flex-direction:column; gap: 11px;">
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #8C533E; display:block; margin-bottom:4px;">Full Name *</label>
            <input type="text" id="ship-modal-name" placeholder="e.g. Ananya Roy" required style="width: 100%; padding: 10px 12px; border: 1px solid #D5C4B3; border-radius: 8px; font-size: 14px; background: #FFF; color: #3D2000; box-sizing: border-box;" />
          </div>
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #8C533E; display:block; margin-bottom:4px;">Mobile Phone (10 Digits for Updates &amp; Pickup OTP) *</label>
            <input type="tel" id="ship-modal-phone" placeholder="e.g. 9876543210" maxlength="10" required style="width: 100%; padding: 10px 12px; border: 1px solid #D5C4B3; border-radius: 8px; font-size: 14px; background: #FFF; color: #3D2000; box-sizing: border-box;" />
          </div>
          <div>
            <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #8C533E; display:block; margin-bottom:4px;">Email Address (for Order Confirmation &amp; Invoice) *</label>
            <input type="email" id="ship-modal-email" placeholder="e.g. yourname@gmail.com" required style="width: 100%; padding: 10px 12px; border: 1px solid #D5C4B3; border-radius: 8px; font-size: 14px; background: #FFF; color: #3D2000; box-sizing: border-box;" />
          </div>

          <!-- Doorstep Fields Container -->
          <div id="p-ship-courier-fields" style="display:flex; flex-direction:column; gap: 11px;">
            <div>
              <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #8C533E; display:block; margin-bottom:4px;">Delivery Address (House/Street/Area) *</label>
              <textarea id="ship-modal-address" rows="2" placeholder="e.g. Flat 4B, Rose Apartments, HSR Layout" required style="width: 100%; padding: 10px 12px; border: 1px solid #D5C4B3; border-radius: 8px; font-size: 14px; background: #FFF; color: #3D2000; font-family: inherit; box-sizing: border-box;"></textarea>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #8C533E; display:block; margin-bottom:4px;">City / State *</label>
                <input type="text" id="ship-modal-city" placeholder="e.g. Bengaluru" value="Bengaluru" required style="width: 100%; padding: 10px 12px; border: 1px solid #D5C4B3; border-radius: 8px; font-size: 14px; background: #FFF; color: #3D2000; box-sizing: border-box;" />
              </div>
              <div>
                <label style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #8C533E; display:block; margin-bottom:4px;">Pincode (6 Digits) *</label>
                <input type="text" id="ship-modal-pincode" placeholder="e.g. 560102" maxlength="6" required style="width: 100%; padding: 10px 12px; border: 1px solid #D5C4B3; border-radius: 8px; font-size: 14px; background: #FFF; color: #3D2000; box-sizing: border-box;" />
              </div>
            </div>
            <div id="p-ship-modal-pin-status" style="font-size: 12px; line-height: 1.4; display: none;"></div>
            <div id="p-ship-bengaluru-options" style="display: none; margin-top: 8px; padding: 10px; background: #FFFDF9; border: 1px solid #E8DAC8; border-radius: 10px;">
              <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #8C533E; margin-bottom: 8px;">Select Bengaluru Delivery Speed</div>
              <div id="p-ship-bengaluru-options-list" style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;"></div>
            </div>
          </div>

          <!-- Store Pickup Info Box (Visible when Store Pickup is selected) -->
          <div id="p-ship-pickup-info" style="display: none; background: rgba(46, 107, 26, 0.08); border: 1px solid rgba(46, 107, 26, 0.25); border-radius: 10px; padding: 12px 14px;">
            <div style="font-weight: 700; color: #2E6B1A; font-size: 13.5px; display: flex; align-items: center; justify-content: space-between;">
              <span>🏪 Self-Pickup Location</span>
              <span style="font-size: 10.5px; background: #2E6B1A; color: #FFF; padding: 2px 7px; border-radius: 10px;">₹0 Delivery Fee</span>
            </div>
            <p style="margin: 6px 0 4px; color: #3D2000; font-size: 12.5px; line-height: 1.4;">
              <strong>mingmorsels Production House</strong><br/>
              1st A, Main Road, mingmorsels, 1st Cross Rd, SLV layout, Phase 3, Nayanda Halli, Bengaluru, Karnataka 560039
            </p>

            <!-- Dynamic Store Pickup Hours & Sunday Notice -->
            <div id="p-ship-pickup-schedule-notice">
              ${(new Date().getDay() === 0) ? `
                <div style="background: #FFF3CD; border: 1.5px solid #FFEBAA; border-radius: 8px; padding: 10px 12px; margin-top: 8px; text-align: left;">
                  <div style="font-weight: 700; color: #856404; font-size: 12.5px; display: flex; align-items: center; gap: 6px;">
                    <span>⚠️</span> <span>Sunday Holiday Notice</span>
                  </div>
                  <p style="margin: 4px 0 0; color: #664D03; font-size: 12px; line-height: 1.45;">
                    Sunday is a weekly holiday for store pickup. Since you are ordering today, your fresh cookies will be baked and ready for collection <strong>tomorrow on Monday between 10:00 AM and 4:00 PM</strong>.
                  </p>
                </div>
                <div style="font-size: 11px; color: #705840; margin-top: 6px;">
                  🕒 <strong>Regular Store Pickup Hours:</strong> 10:00 AM – 4:00 PM (Monday – Saturday).
                </div>
              ` : `
                <div style="background: rgba(46, 107, 26, 0.08); border: 1px solid rgba(46, 107, 26, 0.2); border-radius: 8px; padding: 8px 12px; margin-top: 8px; text-align: left;">
                  <div style="font-weight: 700; color: #2E6B1A; font-size: 12px; display: flex; align-items: center; gap: 6px;">
                    <span>🕒</span> <span>Store Pickup Hours: 10:00 AM – 4:00 PM</span>
                  </div>
                  <p style="margin: 3px 0 0; color: #2E6B1A; font-size: 11.5px; line-height: 1.4;">
                    Available daily <strong>Monday – Saturday (10:00 AM to 4:00 PM)</strong>. Ready in 2–3 hours with collection PIN. <em>(Sunday is a weekly holiday).</em>
                  </p>
                </div>
              `}
            </div>
          </div>

          <!-- Live Price & Charges Breakdown Card -->
          <div id="p-checkout-charges-breakdown" style="background: #FFF; border: 1.5px solid #E8DFD5; border-radius: 12px; padding: 12px 14px; margin-top: 4px;">
            <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #8C533E; letter-spacing: 0.5px; margin-bottom: 8px; display: flex; align-items: center; justify-content: space-between;">
              <span>🧾 Bill Details &amp; Charges</span>
              <span style="font-size: 10px; color: #2E6B1A; font-weight: 600;">100% Transparent</span>
            </div>
            
            <div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #5A4033;">
              <div style="display: flex; justify-content: space-between;">
                <span>Cookies Subtotal:</span>
                <strong id="p-chk-subtotal" style="color: #3D2000;">₹0</strong>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span>GST (5% Confectionery Tax):</span>
                <span id="p-chk-gst" style="color: #3D2000;">+₹0</span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>Delivery Charges:</span>
                <span id="p-chk-delivery" style="color: #3D2000; font-weight: 600;">+₹49</span>
              </div>
              <div style="height: 1px; background: rgba(61,32,0,0.1); margin: 4px 0;"></div>
              <div style="display: flex; justify-content: space-between; font-size: 15px; font-weight: 800; color: #2C1810;">
                <span>Total Amount to Pay:</span>
                <span id="p-chk-total" style="color: #C6960C;">₹0</span>
              </div>
            </div>
          </div>

          <button type="submit" style="margin-top: 8px; padding: 13px; background: linear-gradient(135deg, #C6960C 0%, #A67C00 100%); color: #FFF; border: none; border-radius: 10px; font-weight: 700; font-size: 15px; cursor: pointer; box-shadow: 0 4px 14px rgba(198,150,12,0.3); display: flex; align-items: center; justify-content: center; gap: 8px;">
            <span>Proceed to Secure Payment →</span>
          </button>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
  } else {
    modal.style.display = 'flex';
    modal.classList.add('active');
  }

  const drawerDeliveryMode = document.querySelector('input[name="delivery_method"]:checked')?.value || 'courier';
  let activeDeliveryMode = drawerDeliveryMode === 'pickup' ? 'pickup' : 'courier';

  const tabCourier = document.getElementById('p-tab-delivery-courier');
  const tabPickup = document.getElementById('p-tab-delivery-pickup');
  const courierFields = document.getElementById('p-ship-courier-fields');
  const pickupInfo = document.getElementById('p-ship-pickup-info');
  const pincodeInput = document.getElementById('ship-modal-pincode');
  const cityInput = document.getElementById('ship-modal-city');
  const pinStatusEl = document.getElementById('p-ship-modal-pin-status');

  const blrOptionsWrap = document.getElementById('p-ship-bengaluru-options');
  const blrOptionsList = document.getElementById('p-ship-bengaluru-options-list');
  let selectedShippingSpeed = localStorage.getItem('ming_morsels_shipping_speed') || 'standard';
  let liveShippingQuote = null;

  const renderBengaluruSpeedOptions = (pin, options) => {
    if (!blrOptionsWrap || !blrOptionsList) return;
    if (!options || options.length === 0 || activeDeliveryMode === 'pickup') {
      blrOptionsWrap.style.display = 'none';
      return;
    }
    if (!['standard', 'express'].includes(selectedShippingSpeed)) selectedShippingSpeed = 'standard';
    const cartSubtotal = cartStore.getItems().reduce((sum, i) => sum + ((i.price || 150) * (i.quantity || 1)), 0);
    const isFreeDelivery = cartSubtotal >= 1000;
    blrOptionsWrap.style.display = 'block';
    blrOptionsList.innerHTML = options.map(opt => {
      const isSel = opt.id === selectedShippingSpeed;
      const icon = opt.id === 'express' ? '🛵' : '📦';
      const priceHtml = isFreeDelivery
        ? `<span style="color:#2E6B1A;">FREE</span> <span style="text-decoration:line-through; color:#999; font-size:10.5px;">₹${opt.deliveryFee}</span>`
        : `₹${opt.deliveryFee}`;
      return `
        <button type="button" class="p-blr-speed-opt" data-speed="${opt.id}" data-fee="${opt.deliveryFee}" style="text-align:left; padding:9px 10px; border-radius:8px; cursor:pointer; border:${isSel ? '2px solid #C6960C' : '1px solid #D5C4B3'}; background:${isSel ? '#FFF8E6' : '#FFF'}; color:#3D2000;">
          <div style="font-size:12px; font-weight:800;">${icon} ${opt.id === 'express' ? 'Express ~1 Hr' : 'Standard (1–2 Days)'}</div>
          <div style="font-size:11px; color:#705840; margin-top:2px;">${opt.id === 'express' ? 'Shiprocket Quick' : 'NimbusPost'}</div>
          <div style="font-size:12.5px; font-weight:800; color:#8C5803; margin-top:4px;">${priceHtml}</div>
        </button>
      `;
    }).join('');

    const activeOpt = options.find(o => o.id === selectedShippingSpeed) || options[0];
    liveShippingQuote = {
      pincode: pin,
      deliveryFee: activeOpt.deliveryFee,
      estTime: activeOpt.estTime,
      provider: activeOpt.provider
    };
    if (pinStatusEl) {
      pinStatusEl.innerHTML = `✅ <strong>Bengaluru</strong> · ${activeOpt.estTime}`;
    }

    blrOptionsList.querySelectorAll('.p-blr-speed-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedShippingSpeed = btn.getAttribute('data-speed') || 'standard';
        localStorage.setItem('ming_morsels_shipping_speed', selectedShippingSpeed);
        renderBengaluruSpeedOptions(pin, options);
        updatePPriceBreakdown();
      });
    });
  };

  const checkPincodeService = async (pin) => {
    if (!pin || pin.length !== 6) {
      liveShippingQuote = null;
      if (pinStatusEl) pinStatusEl.style.display = 'none';
      if (blrOptionsWrap) blrOptionsWrap.style.display = 'none';
      return;
    }
    try {
      const items = cartStore.getItems();
      const weightKg = calculateCartWeightKg(items);
      const subtotal = items.reduce((sum, i) => sum + ((i.price || 150) * (i.quantity || 1)), 0);
      const res = await fetch(`/api/pincode/check?pincode=${pin}&weight=${weightKg}&subtotal=${subtotal}`);
      const data = await res.json();
      if (pinStatusEl) {
        pinStatusEl.style.display = 'block';
        if (data.serviceable) {
          if (data.isBengaluru && Array.isArray(data.deliveryOptions) && data.deliveryOptions.length > 0) {
            renderBengaluruSpeedOptions(pin, data.deliveryOptions);
          } else {
            if (blrOptionsWrap) blrOptionsWrap.style.display = 'none';
            selectedShippingSpeed = 'standard';
            liveShippingQuote = {
              pincode: pin,
              deliveryFee: data.deliveryFee,
              estTime: data.estTime,
              provider: data.logistics_provider
            };
            pinStatusEl.innerHTML = `✅ <strong>${data.area || 'Serviceable Area'}</strong> · ${data.estTime}`;
          }
          pinStatusEl.style.color = '#2E6B1A';
          if (cityInput && (!cityInput.value || cityInput.value === 'Bengaluru')) {
            cityInput.value = data.area || 'Bengaluru';
          }
          updatePPriceBreakdown();
        } else {
          liveShippingQuote = null;
          if (blrOptionsWrap) blrOptionsWrap.style.display = 'none';
          pinStatusEl.style.color = '#B22222';
          pinStatusEl.innerHTML = `⚠️ ${data.error || 'Delivery not serviceable for this pincode.'}`;
        }
      }
    } catch (e) {}
  };

  const updatePPriceBreakdown = () => {
    const items = cartStore.getItems();
    const subtotal = items.reduce((sum, i) => sum + ((i.price || 180) * (i.quantity || 1)), 0);
    const gst = Math.round(subtotal * 0.05);

    const pin = pincodeInput ? pincodeInput.value.trim().replace(/\D/g, '') : '';
    let deliveryFee = 49;
    let isFree = false;

    if (activeDeliveryMode === 'pickup') {
      deliveryFee = 0;
      isFree = true;
    } else {
      if (subtotal >= 1000) {
        deliveryFee = 0;
        isFree = true;
      } else if (liveShippingQuote && liveShippingQuote.pincode === pin && liveShippingQuote.deliveryFee !== undefined) {
        deliveryFee = Number(liveShippingQuote.deliveryFee);
        isFree = deliveryFee === 0;
      } else {
        if (pin.startsWith('560')) {
          deliveryFee = 49;
        } else if (['561', '562', '563', '57', '58', '59'].some(p => pin.startsWith(p))) {
          deliveryFee = 69;
        } else if (['50', '51', '52', '53', '60', '61', '62', '63', '64', '67', '68', '69'].some(p => pin.startsWith(p))) {
          deliveryFee = 89;
        } else if (pin.length === 6) {
          deliveryFee = 119;
        } else {
          deliveryFee = 49;
        }
        isFree = false;
      }
    }

    const total = subtotal + gst + deliveryFee;

    const elSubtotal = document.getElementById('p-chk-subtotal');
    const elGst = document.getElementById('p-chk-gst');
    const elDelivery = document.getElementById('p-chk-delivery');
    const elTotal = document.getElementById('p-chk-total');

    if (elSubtotal) elSubtotal.textContent = `₹${subtotal}`;
    if (elGst) elGst.textContent = `+₹${gst}`;
    if (elDelivery) {
      if (activeDeliveryMode === 'pickup') {
        elDelivery.innerHTML = '<span style="color:#2E6B1A;">₹0 (FREE Store Pickup)</span>';
      } else if (isFree) {
        elDelivery.innerHTML = '<span style="color:#2E6B1A;">FREE (Orders ₹1,000+)</span>';
      } else {
        elDelivery.textContent = `+₹${deliveryFee}`;
      }
    }
    if (elTotal) elTotal.textContent = `₹${total}`;
  };

  pincodeInput?.addEventListener('input', () => {
    const pin = pincodeInput.value.trim().replace(/\D/g, '');
    if (pin.length === 6) checkPincodeService(pin);
    else if (pinStatusEl) pinStatusEl.style.display = 'none';
    updatePPriceBreakdown();
  });
  pincodeInput?.addEventListener('blur', () => {
    const pin = pincodeInput.value.trim().replace(/\D/g, '');
    if (pin.length === 6) checkPincodeService(pin);
  });

  function setDeliveryMode(mode) {
    activeDeliveryMode = mode;
    if (mode === 'pickup') {
      if (tabPickup) { tabPickup.style.background = '#C6960C'; tabPickup.style.color = '#FFF'; tabPickup.style.fontWeight = '700'; }
      if (tabCourier) { tabCourier.style.background = 'transparent'; tabCourier.style.color = '#705840'; tabCourier.style.fontWeight = '600'; }
      if (courierFields) courierFields.style.display = 'none';
      if (pickupInfo) pickupInfo.style.display = 'block';
    } else {
      if (tabCourier) { tabCourier.style.background = '#C6960C'; tabCourier.style.color = '#FFF'; tabCourier.style.fontWeight = '700'; }
      if (tabPickup) { tabPickup.style.background = 'transparent'; tabPickup.style.color = '#705840'; tabPickup.style.fontWeight = '600'; }
      if (courierFields) courierFields.style.display = 'flex';
      if (pickupInfo) pickupInfo.style.display = 'none';
    }
    updatePPriceBreakdown();
  }

  if (tabCourier) tabCourier.onclick = () => setDeliveryMode('courier');
  if (tabPickup) tabPickup.onclick = () => setDeliveryMode('pickup');

  setDeliveryMode(activeDeliveryMode);

  const current = getCustomerDetails();
  if (current.name) document.getElementById('ship-modal-name').value = current.name;
  if (current.phone) document.getElementById('ship-modal-phone').value = current.phone;
  if (current.email) document.getElementById('ship-modal-email').value = current.email;
  if (current.address && !current.address.includes('Store Pickup:')) {
    const cleanAddr = current.address.replace(/,?\s*Pincode:\s*\d{6}/gi, '').replace(/,?\s*Bengaluru\s*-\s*\d{6}/gi, '').trim();
    document.getElementById('ship-modal-address').value = cleanAddr;
  }
  const savedCity = localStorage.getItem('ming_morsels_city') || 'Bengaluru';
  if (cityInput) cityInput.value = savedCity;
  if (current.pincode) {
    document.getElementById('ship-modal-pincode').value = current.pincode;
    checkPincodeService(current.pincode);
  }

  updatePPriceBreakdown();

  document.getElementById('close-shipping-modal').onclick = () => {
    modal.style.display = 'none';
  };

  document.getElementById('shipping-details-form').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('ship-modal-name').value.trim();
    const phone = document.getElementById('ship-modal-phone').value.replace(/\D/g, '');
    const email = document.getElementById('ship-modal-email').value.trim();

    if (phone.length < 10) {
      alert("Please enter a valid 10-digit mobile number for order updates & pickup notification.");
      return;
    }
    if (!email || !email.includes('@') || !email.includes('.')) {
      alert("Please enter a valid email address so we can send your order confirmation and invoice.");
      return;
    }

    let address = '';
    let pincode = '';
    let city = 'Bengaluru';

    if (activeDeliveryMode === 'pickup') {
      address = 'Store Pickup: mingmorsels Production House, 1st A, Main Road, 1st Cross Rd, SLV layout, Phase 3, Nayanda Halli, Bengaluru, Karnataka 560039';
      pincode = '560039';
    } else {
      const rawAddr = document.getElementById('ship-modal-address').value.trim();
      city = (document.getElementById('ship-modal-city')?.value || 'Bengaluru').trim();
      pincode = document.getElementById('ship-modal-pincode').value.trim().replace(/\D/g, '');

      if (!rawAddr || rawAddr.length < 4) {
        alert("Please enter your doorstep delivery address.");
        return;
      }
      if (pincode.length !== 6) {
        alert("Please enter a valid 6-digit destination pincode.");
        return;
      }

      const cleanStreet = rawAddr.replace(/,?\s*Pincode:\s*\d{6}/gi, '').trim();
      address = `${cleanStreet}, ${city} - ${pincode}`;
    }

    localStorage.setItem('ming_morsels_name', name);
    localStorage.setItem('ming_morsels_phone', phone);
    localStorage.setItem('ming_morsels_email', email);
    localStorage.setItem('ming_morsels_address', address);
    localStorage.setItem('ming_morsels_pincode', pincode);
    localStorage.setItem('ming_morsels_city', city);
    localStorage.setItem('ming_morsels_delivery_mode', activeDeliveryMode);
    localStorage.setItem('ming_morsels_shipping_speed', pincode.startsWith('560') ? selectedShippingSpeed : 'standard');
    localStorage.setItem('ming_morsels_pay_method', 'PREPAID');

    const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
    userProfile.name = name;
    userProfile.phone = phone;
    userProfile.email = email || userProfile.email || 'customer@mingmorsels.com';
    userProfile.address = address;
    userProfile.pincode = pincode;
    userProfile.city = city;
    userProfile.delivery_mode = activeDeliveryMode;
    userProfile.shipping_speed = pincode.startsWith('560') ? selectedShippingSpeed : 'standard';
    userProfile.payment_method = 'PREPAID';
    localStorage.setItem('user_profile', JSON.stringify(userProfile));

    modal.style.display = 'none';
    if (onComplete) {
      setTimeout(() => onComplete(), 50);
    }
  };
}

function startProductCheckout() {
  const items = cartStore.getItems();
  if (items.length === 0) {
    alert("Your basket is empty. Add some delicious cookies first!");
    return;
  }
  
  const isPickup = document.querySelector('input[name="delivery_method"]:checked')?.value === 'pickup';
  const details = getCustomerDetails();
  const hasPhone = details.phone && details.phone.length >= 10;
  const hasAddress = isPickup || (details.address && details.address.length >= 5);
  const hasEmail = details.email && details.email.includes('@') && !details.email.includes('customer@mingmorsels');

  if (!hasPhone || !hasAddress || !hasEmail) {
    promptForShippingDetails(() => {
      handleRazorpayProductCheckout();
    });
    return;
  }

  handleRazorpayProductCheckout();
}

async function handleRazorpayProductCheckout() {
  const items = cartStore.getItems();
  if (items.length === 0) {
    alert("Your basket is empty. Add some delicious cookies first!");
    return;
  }

  const isPickup = document.querySelector('input[name="delivery_method"]:checked')?.value === 'pickup';
  const details = getCustomerDetails();

  // Check if details are missing or incomplete
  const hasPhone = details.phone && details.phone.length >= 10;
  const hasAddress = isPickup || (details.address && details.address.length >= 5);
  const hasEmail = details.email && details.email.includes('@') && !details.email.includes('customer@mingmorsels');

  if (!hasPhone || !hasAddress || !hasEmail) {
    promptForShippingDetails(() => {
      handleRazorpayProductCheckout();
    });
    return;
  }

  const payBtn = document.getElementById('btn-cart-razorpay');
  const origBtnText = payBtn ? payBtn.innerHTML : '';
  if (payBtn) {
    payBtn.disabled = true;
    payBtn.innerHTML = '<span>⏳ Preparing Razorpay Gateway...</span>';
  }

  try {
    const COOKIE_PRICES = {
      almond: 150, rose: 150, oatsnuts: 150, orange: 150,
      walnut: 150, walnut_sf: 150,
      strawberry: 45, pinacolada: 45, butterscotch: 45, chocochip: 45, blackcurrant: 45
    };

    const normalizedCart = items.map(item => {
      if (!item || typeof item !== 'object') return null;
      const key = String(item.id || item.productId || '').trim();
      const baseKey = key.split('_')[0].toLowerCase();
      const qty = Math.max(1, parseInt(item.quantity ?? 1, 10) || 1);
      const price = Number(item.price || COOKIE_PRICES[baseKey] || 180);
      return {
        id: key,
        name: item.name || 'Artisanal Cookie Box',
        price: isNaN(price) || price <= 0 ? 180 : price,
        quantity: qty
      };
    }).filter(Boolean);

    const subtotal = normalizedCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    let shippingAddress = details.address || '';
    if (isPickup) {
      shippingAddress = 'Store Pickup: mingmorsels Production House, 1st A, Main Road, 1st Cross Rd, SLV layout, Phase 3, Nayanda Halli, Bengaluru, Karnataka 560039';
    } else if (!shippingAddress || shippingAddress.length < 5) {
      shippingAddress = 'Bengaluru Urban';
    }

    const email = details.email && details.email.includes('@') ? details.email.trim() : 'customer@mingmorsels.com';
    const name = details.name ? details.name.trim() : 'Valued Customer';
    const phone = details.phone ? details.phone.replace(/\D/g, '') : '9876543210';

    const apiUrl = '/api/payment/create-order';
    let res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: normalizedCart,
        total_amount: subtotal,
        user_email: email,
        user_name: name,
        user_phone: phone,
        shipping_address: shippingAddress,
        delivery_mode: details.delivery_mode || localStorage.getItem('ming_morsels_delivery_mode') || 'courier',
        shipping_speed: details.shipping_speed || localStorage.getItem('ming_morsels_shipping_speed') || 'standard',
        payment_method: 'PREPAID'
      })
    });
    const text = await res.text();
    if (!text) {
      alert("⚠️ Empty response from server. Please try again.");
      if (payBtn) { payBtn.disabled = false; payBtn.innerHTML = origBtnText; }
      return;
    }
    const orderData = JSON.parse(text);
    if (!orderData.success) {
      alert("Failed to create order: " + (orderData.error || 'Server error'));
      if (payBtn) { payBtn.disabled = false; payBtn.innerHTML = origBtnText; }
      return;
    }

    const hasScript = await ensureRazorpayScript();
    if (!hasScript || !window.Razorpay) {
      alert("⚠️ Could not load Razorpay Payment Gateway. Please check your internet connection and try again.");
      if (payBtn) { payBtn.disabled = false; payBtn.innerHTML = origBtnText; }
      return;
    }

    const keyId = String(import.meta.env.VITE_RAZORPAY_KEY_ID || orderData.key_id || 'rzp_live_TWhbRJrmflFAZO').trim();

    const options = {
      key: keyId,
      amount: Number(orderData.amount),
      currency: "INR",
      name: "mingmorsels",
      description: "Artisanal Confectionery - Fresh Daily Batch",
      image: "/logo.webp?v=2",
      prefill: {
        name: details.name || 'Guest Customer',
        email: details.email || 'customer@mingmorsels.com',
        contact: details.phone || ''
      },
      theme: {
        color: "#C8960C"
      },
      handler: async function (response) {
        try {
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              order_id: orderData.order_id,
              razorpay_order_id: response.razorpay_order_id || orderData.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            })
          });

          const verifyData = await verifyRes.json();
          const shippedOrder = verifyData.order || {};
          const awb = shippedOrder.shipway_awb || `SW_IN_${(orderData.order_id || '').replace(/\D/g, '') || Date.now().toString().slice(-6)}`;

          cartStore.clear();
          updateCartBadge();
          renderCartDrawerBody();

          const activePin = shippedOrder.pickup_pin || orderData.pickup_pin || '';
          if (activePin) {
            localStorage.setItem('ming_morsels_pickup_pin', activePin);
          }
          const pinParam = activePin ? `&pin=${encodeURIComponent(activePin)}` : '';
          const modeParam = isPickup ? '&mode=pickup' : '';

          window.location.href = `/order-confirmation.html?order_id=${encodeURIComponent(orderData.order_id)}&payment_id=${encodeURIComponent(response.razorpay_payment_id || 'Completed')}${pinParam}${modeParam}`;
        } catch (err) {
          console.error('Payment verification error:', err);
          const activePin = orderData.pickup_pin || '';
          const pinParam = activePin ? `&pin=${encodeURIComponent(activePin)}` : '';
          const modeParam = isPickup ? '&mode=pickup' : '';
          window.location.href = `/order-confirmation.html?order_id=${encodeURIComponent(orderData.order_id)}&payment_id=${encodeURIComponent(response.razorpay_payment_id || 'Completed')}${pinParam}${modeParam}`;
        }
      }
    };

    if (orderData.razorpay_order_id) {
      options.order_id = String(orderData.razorpay_order_id).trim();
    }

    if (window.Razorpay) {
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (resp) {
        alert('❌ Payment Failed: ' + (resp.error?.description || 'Transaction declined by bank.'));
        if (payBtn) { payBtn.disabled = false; payBtn.innerHTML = origBtnText; }
      });
      if (payBtn) { payBtn.disabled = false; payBtn.innerHTML = origBtnText; }
      rzp.open();
    } else {
      alert('⚠️ Razorpay checkout could not load. Please check your internet connection.');
      if (payBtn) { payBtn.disabled = false; payBtn.innerHTML = origBtnText; }
    }
  } catch (e) {
    console.error('Checkout error:', e);
    if (payBtn) { payBtn.disabled = false; payBtn.innerHTML = origBtnText; }
    alert('Failed to process payment: ' + (e.message || 'Server error'));
  }
}

// ----------------------------------------------------
// 6. RELATED PRODUCTS GRID
// ----------------------------------------------------
function renderRelatedProducts() {
  const container = document.getElementById('p-related-grid');
  if (!container) return;

  const otherProducts = Object.values(PRODUCTS_DATA).filter(p => p.id !== currentProduct.id).slice(0, 4);

  container.innerHTML = otherProducts.map(prod => `
    <div class="product-card" onclick="window.location.href='/product.html?id=${prod.id}'" style="cursor: pointer;">
      <div class="product-badge">${prod.badges[0]}</div>
      <div class="card-icon-preview">${prod.type === 'muffin' ? '🧁' : '🍪'}</div>
      <h3 class="product-card-title">${prod.name}</h3>
      <p class="product-card-desc">${prod.tagline}</p>
      <div class="product-card-bottom">
        <span class="product-price">₹${prod.price} <small>/ box</small></span>
        <a href="/product.html?id=${prod.id}" class="btn-view-details">View Details</a>
      </div>
    </div>
  `).join('');
}

// ----------------------------------------------------
// 6B. PAIRS WELL WITH STRIP (Below Gallery Thumbnails)
// ----------------------------------------------------
function renderPairsWellWith() {
  const strip = document.getElementById('pairs-well-strip');
  const cardsContainer = document.getElementById('pairs-well-cards');
  if (!strip || !cardsContainer || !currentProduct) return;

  // Do not show in cookie section as requested
  if (currentProduct.type === 'cookie') {
    strip.style.display = 'none';
    return;
  }

  // For other products (muffins), show cookie pairings if available
  const suggestions = Object.values(PRODUCTS_DATA)
    .filter(p => p.type === 'cookie')
    .slice(0, 3);

  if (suggestions.length === 0) {
    strip.style.display = 'none';
    return;
  }

  cardsContainer.innerHTML = suggestions.map(prod => `
    <a href="/product.html?id=${prod.id}" style="
      flex: 1; min-width: 90px; max-width: 130px;
      background: #fff;
      border: 1px solid rgba(61,32,0,0.1);
      border-radius: 10px;
      padding: 10px 8px;
      text-decoration: none;
      display: flex; flex-direction: column; align-items: center; gap: 6px;
      transition: box-shadow 0.2s, transform 0.2s;
      cursor: pointer;
    "
    onmouseover="this.style.boxShadow='0 4px 16px rgba(200,150,12,0.18)'; this.style.transform='translateY(-2px)'"
    onmouseout="this.style.boxShadow='none'; this.style.transform='translateY(0)'"
    >
      <span style="font-size: 24px;">🍪</span>
      <span style="font-size: 10.5px; font-weight: 700; color: #3D2000; text-align: center; line-height: 1.3;">${prod.name}</span>
      <span style="font-size: 10px; color: #C8960C; font-weight: 600;">₹${prod.price}</span>
    </a>
  `).join('');

  strip.style.display = 'block';
}

// ═══════════════════════════════════════════════════════════════
// LIVE SOCIAL PROOF PURCHASE NOTIFICATION POPUP (Bottom-Left)
// ═══════════════════════════════════════════════════════════════
function initLivePurchaseNotifications() {
  // 15 Users within Karnataka & Pan-India location distribution
  const customerProfiles = [
    // Karnataka & Bengaluru Locations
    { name: 'Sourav', location: 'Mysuru, KA' },
    { name: 'Preetham', location: 'Mangaluru, KA' },
    { name: 'Prashanth', location: 'Hubballi, KA' },
    { name: 'Sanika', location: 'Belagavi, KA' },
    { name: 'Tejas', location: 'Shivamogga, KA' },
    { name: 'Shreyas', location: 'Davanagere, KA' },
    { name: 'Varun', location: 'Tumakuru, KA' },
    { name: 'Manoj', location: 'Indiranagar, Bengaluru' },
    { name: 'Shashank', location: 'Koramangala, Bengaluru' },
    { name: 'Manjunath', location: 'Jayanagar, Bengaluru' },
    { name: 'Anitha', location: 'Whitefield, Bengaluru' },
    { name: 'Manjunath S.', location: 'HSR Layout, Bengaluru' },
    { name: 'Rajamma', location: 'Malleshwaram, Bengaluru' },
    { name: 'Rakshitha', location: 'Rajajinagar, Bengaluru' },
    { name: 'Bavitha', location: 'Nayanda Halli, Bengaluru' },

    // Pan-India Locations
    { name: 'Ramanna', location: 'Hyderabad' },
    { name: 'Krishnamurthy', location: 'Chennai' },
    { name: 'Purushotham', location: 'Mumbai' },
    { name: 'Ajay', location: 'Pune' },
    { name: 'Nitish', location: 'Delhi' },
    { name: 'Manasa', location: 'Kochi' },
    { name: 'Sanjana', location: 'Kolkata' }
  ];

  const products = [
    { name: 'Almond Rich Cookies', img: '/thumbs/almond.webp' },
    { name: 'Rose Petal Cookies', img: '/thumbs/rose.webp' },
    { name: 'Oats & Nuts Cookies', img: '/thumbs/oatsnuts.webp' },
    { name: 'Orange Peel Cookies', img: '/thumbs/orange.webp' },
    { name: 'Strawberry Muffin', img: '/thumbs/strawberry.webp' },
    { name: 'Pinacolada Muffins', img: '/thumbs/pinacolada.webp' },
    { name: 'Butterscotch Muffins', img: '/thumbs/butterscotch.webp' },
    { name: 'Chocochip Muffins', img: '/thumbs/chocochip.webp' },
    { name: 'Black Currant Muffin', img: '/thumbs/blackcurrant.webp' }
  ];

  const timesAgo = ['Just now', '1 min ago', '2 mins ago', '3 mins ago'];

  let profileIdx = Math.floor(Math.random() * customerProfiles.length);
  let prodIdx = Math.floor(Math.random() * products.length);

  let popupEl = document.getElementById('live-purchase-popup');
  if (!popupEl) {
    popupEl = document.createElement('div');
    popupEl.id = 'live-purchase-popup';
    popupEl.className = 'live-purchase-popup';
    popupEl.innerHTML = `
      <div class="live-purchase-accent"></div>
      <div class="live-purchase-img-wrap">
        <img id="live-purchase-img" src="/thumbs/rose.webp" alt="Product" width="48" height="48" loading="lazy" decoding="async" />
      </div>
      <div class="live-purchase-content">
        <div class="live-purchase-header">
          <span id="live-purchase-name">Sourav</span>
          <span id="live-purchase-loc" class="live-purchase-loc">from Mysuru, KA</span>
        </div>
        <div class="live-purchase-text">
          just bought <strong id="live-purchase-item">Rose Petal Cookies</strong>
        </div>
        <div class="live-purchase-time">
          <span class="live-purchase-dot"></span> <span id="live-purchase-time-text">Verified Purchase · 2m ago</span>
        </div>
      </div>
      <button id="live-purchase-close" class="live-purchase-close" aria-label="Close">&times;</button>
    `;
    document.body.appendChild(popupEl);

    document.getElementById('live-purchase-close')?.addEventListener('click', () => {
      popupEl.classList.remove('show');
    });
  }

  function triggerPopup() {
    const profile = customerProfiles[profileIdx % customerProfiles.length];
    const prod = products[prodIdx % products.length];
    const timeAgo = timesAgo[Math.floor(Math.random() * timesAgo.length)];

    profileIdx++;
    prodIdx++;

    const nameEl = document.getElementById('live-purchase-name');
    const locEl = document.getElementById('live-purchase-loc');
    const itemEl = document.getElementById('live-purchase-item');
    const imgEl = document.getElementById('live-purchase-img');
    const timeEl = document.getElementById('live-purchase-time-text');

    if (nameEl) nameEl.textContent = profile.name;
    if (locEl) locEl.textContent = `from ${profile.location}`;
    if (itemEl) itemEl.textContent = prod.name;
    if (imgEl) imgEl.src = prod.img;
    if (timeEl) timeEl.textContent = `Verified Purchase · ${timeAgo}`;

    popupEl.classList.add('show');

    // Auto-hide popup after 7 seconds
    setTimeout(() => {
      popupEl.classList.remove('show');
    }, 7000);
  }

  // Initial popup preview 5 seconds after page load
  setTimeout(triggerPopup, 5000);

  // Every 3 minutes (180,000 ms) as specified by user
  setInterval(triggerPopup, 3 * 60 * 1000);
}

// ----------------------------------------------------
// 12. LIVE PINCODE DELIVERY ESTIMATOR
// ----------------------------------------------------
function initPincodeChecker() {
  const pinInput = document.getElementById('p-pincode-input');
  const btnCheck = document.getElementById('btn-check-pincode');
  const resultMsg = document.getElementById('pincode-result-msg');

  if (!pinInput || !btnCheck || !resultMsg) return;

  const savedPin = localStorage.getItem('ming_morsels_pincode') || '';
  if (savedPin && savedPin.length === 6) {
    pinInput.value = savedPin;
  }

  async function checkPin() {
    const pin = pinInput.value.trim().replace(/\D/g, '');
    if (pin.length !== 6) {
      resultMsg.style.display = 'block';
      resultMsg.style.color = '#B22222';
      resultMsg.textContent = '⚠️ Please enter a valid 6-digit Indian pincode.';
      return;
    }

    btnCheck.disabled = true;
    btnCheck.textContent = 'Checking...';

    try {
      const res = await fetch(`/api/pincode/check?pincode=${pin}`);
      const data = await res.json();

      resultMsg.style.display = 'block';
      if (data.serviceable) {
        localStorage.setItem('ming_morsels_pincode', pin);
        if (data.area) localStorage.setItem('ming_morsels_city', data.area);
        try {
          const userProfile = JSON.parse(localStorage.getItem('user_profile') || '{}');
          userProfile.pincode = pin;
          localStorage.setItem('user_profile', JSON.stringify(userProfile));
        } catch (e) {}

        resultMsg.style.color = '#2E6B1A';
        resultMsg.innerHTML = `
          <div style="background: rgba(46, 107, 26, 0.08); border: 1px solid rgba(46, 107, 26, 0.25); border-radius: 8px; padding: 10px 14px; margin-top: 8px;">
            <div style="font-weight: 700; color: #2E6B1A; font-size: 13.5px; display: flex; align-items: center; justify-content: space-between;">
              <span>📍 ${data.area || 'Pincode ' + pin}</span>
              <span style="font-size: 11px; background: #2E6B1A; color: #FFF; padding: 2px 8px; border-radius: 10px;">${data.badge || 'Shipway Verified'}</span>
            </div>
            <div style="font-size: 13px; color: #3D2000; margin-top: 5px;">
              Estimated Delivery: <strong>${data.estTime}</strong>
            </div>
            <div style="font-size: 12.5px; color: #8C533E; font-weight: 600; margin-top: 4px;">
              🚚 Shipping: ₹${data.deliveryFee ?? 49} <span style="font-weight: 400; color: #2E6B1A;">(Free on orders above ₹${data.freeDeliveryAbove ?? 1000})</span>
            </div>
            <div style="font-size: 11.5px; color: #705840; margin-top: 3px;">
              Dispatched via <em>${data.courier || 'BlueDart Air Express (Shipway Partner)'}</em> • Fresh Batch Sealed
            </div>
          </div>
        `;
      } else {
        resultMsg.style.color = '#B22222';
        resultMsg.innerHTML = `<strong>❌ Unavailable:</strong> Delivery is currently unavailable for PIN code ${pin}.`;
      }
    } catch (e) {
      localStorage.setItem('ming_morsels_pincode', pin);
      resultMsg.style.display = 'block';
      resultMsg.style.color = '#2E6B1A';
      resultMsg.innerHTML = `<strong>✅ Deliverable to ${pin}:</strong> Fresh artisanal batch ships via Shipway Air Express!`;
    } finally {
      btnCheck.disabled = false;
      btnCheck.textContent = 'Check';
    }
  }

  btnCheck.addEventListener('click', checkPin);
  pinInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      checkPin();
    }
  });
}
