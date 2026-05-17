import { Product } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Stealth Snapback',
    description: 'A premium snapback crafted for the modern urban explorer. Features high-density embroidery and a durable structured crown.',
    category: 'Snapbacks',
    price: 45,
    images: [
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 10,
    sizes: ['OS'],
    colors: ['Black'],
    isNewArrival: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Vantage Trucker',
    description: 'Classic trucker silhouette with a premium mesh back for maximum breathability. Elevated with our signature minimal branding.',
    category: 'Truckers',
    price: 38,
    discountPrice: 32,
    images: [
      'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 25,
    sizes: ['OS'],
    colors: ['Navy', 'Black'],
    isBestSeller: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Nomad Bucket Hat',
    description: 'Tactical bucket hat designed for all-weather utility. Features a moisture-wicking sweatband and reinforced brim.',
    category: 'Bucket Hats',
    price: 55,
    images: [
      'https://images.unsplash.com/photo-1565463641144-8898126b91ea?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1576871337622-98d48d7ca0ad?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 15,
    sizes: ['M', 'L'],
    colors: ['Sand', 'Olive'],
    createdAt: new Date().toISOString()
  },
  {
    id: '4',
    name: 'Apex Baseball Cap',
    description: 'Refined baseball silhouette with a curved brim and adjustable strap. Crafted from premium Japanese twill.',
    category: 'Baseball Caps',
    price: 42,
    images: [
      'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1534031634522-6b94090b840e?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 30,
    sizes: ['OS'],
    colors: ['Grey', 'Black'],
    isNewArrival: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '5',
    name: 'Limited Ember Snapback',
    description: 'An exclusive drop featuring metallic thread embroidery and a premium silk lining. Individually numbered collector piece.',
    category: 'Limited Edition',
    price: 65,
    images: [
      'https://images.unsplash.com/photo-1618354713123-690a6e377461?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 5,
    sizes: ['OS'],
    colors: ['Black/Gold'],
    isFeatured: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '6',
    name: 'Horizon Flat Brim',
    description: 'Modern flat brim silhouette with a structured crown. Minimalist design for those who prefer clean lines.',
    category: 'Fashion Caps',
    price: 48,
    images: [
      'https://images.unsplash.com/photo-1514332909142-984457289b27?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 18,
    sizes: ['OS'],
    colors: ['Charcoal'],
    createdAt: new Date().toISOString()
  },
  {
    id: '7',
    name: 'Tactical Knit Beanie',
    description: 'High-performance knit beanie with a double-layered fold for maximum warmth. Low-profile aesthetic.',
    category: 'Sports Caps',
    price: 28,
    images: [
      'https://images.unsplash.com/photo-1576871337622-98d48d7ca0ad?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1631541909061-71e349d1f203?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 50,
    sizes: ['OS'],
    colors: ['Graphite', 'Crimson'],
    isNewArrival: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '8',
    name: 'Custom Vector Base',
    description: 'The blueprint for our custom program. High-quality blank canvas waiting for your organization\'s insignia.',
    category: 'Custom Caps',
    price: 30,
    images: [
      'https://images.unsplash.com/photo-1596455607563-ad6123c758bc?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 100,
    sizes: ['OS'],
    colors: ['Black', 'White', 'Navy'],
    createdAt: new Date().toISOString()
  },
  {
    id: '9',
    name: 'Deep Sea Snapback',
    description: 'Inspired by the depths of the ocean. Features a deep teal crown with oceanic gray accents. Water-resistant fabric.',
    category: 'Snapbacks',
    price: 49,
    images: [
      'https://images.unsplash.com/photo-1576871337622-98d48d7ca0ad?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 12,
    sizes: ['OS'],
    colors: ['Teal', 'Grey'],
    createdAt: new Date().toISOString()
  },
  {
    id: '10',
    name: 'Glitch Trucker',
    description: 'Cyberpunk inspired aesthetics meet classic foam trucker comfort. Digital print patterns on the front panel.',
    category: 'Truckers',
    price: 40,
    images: [
      'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1534031634522-6b94090b840e?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 20,
    sizes: ['OS'],
    colors: ['Neon Blue', 'Black'],
    isNewArrival: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '11',
    name: 'Solar Bucket',
    description: 'Lightweight, UV-protected bucket hat for maximum sun protection. Perfect for festivals and outdoor expeditions.',
    category: 'Bucket Hats',
    price: 35,
    images: [
      'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1565463641144-8898126b91ea?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 35,
    sizes: ['S/M', 'L/XL'],
    colors: ['Yellow', 'Stone'],
    createdAt: new Date().toISOString()
  },
  {
    id: '12',
    name: 'Classic Heritage Base',
    description: 'A timeless silhouette that pays homage to the history of the game. Premium wool-blend construction.',
    category: 'Baseball Caps',
    price: 38,
    images: [
      'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1514332909142-984457289b27?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 40,
    sizes: ['OS'],
    colors: ['Green', 'Tan'],
    isBestSeller: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '13',
    name: 'Raven 5-Panel',
    description: 'Low profile 5-panel design for a sleek, modern look. Lightweight canvas material with adjustable strap.',
    category: 'Fashion Caps',
    price: 52,
    images: [
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 15,
    sizes: ['OS'],
    colors: ['Black', 'Forest'],
    createdAt: new Date().toISOString()
  },
  {
    id: '14',
    name: 'Reflex Performance',
    description: 'Engineered for athletes. Moisture-wicking technology and reflective details for night-time visibility.',
    category: 'Sports Caps',
    price: 45,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 22,
    sizes: ['OS'],
    colors: ['Silver', 'Electric Blue'],
    isNewArrival: true,
    createdAt: new Date().toISOString()
  },
  {
    id: '15',
    name: 'Carbon Fiber Edition',
    description: 'The peak of luxury headwear. Synthetic carbon fiber weave panels and serialized metal authentication tag.',
    category: 'Limited Edition',
    price: 120,
    images: [
      'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=1000'
    ],
    stock: 3,
    sizes: ['OS'],
    colors: ['Carbon Black'],
    isFeatured: true,
    createdAt: new Date().toISOString()
  }
];

export const CATEGORIES = ['All', 'Snapbacks', 'Truckers', 'Bucket Hats', 'Baseball Caps', 'Fashion Caps', 'Sports Caps', 'Custom Caps', 'Limited Edition'];
