import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { ArrowRight, Star, Instagram, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { Product } from '../types';
import { cn, formatPrice } from '../lib/utils';
import { MOCK_PRODUCTS } from '../constants';

const CATEGORIES_DATA = [
  { name: 'Snapbacks', count: '42 Products', image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=600' },
  { name: 'Truckers', count: '18 Products', image: 'https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&q=80&w=1000' },
  { name: 'Bucket Hats', count: '12 Products', image: 'https://images.unsplash.com/photo-1565463641144-8898126b91ea?auto=format&fit=crop&q=80&w=600' },
  { name: 'Baseball', count: '24 Products', image: 'https://images.unsplash.com/photo-1534031634522-6b94090b840e?auto=format&fit=crop&q=80&w=600' },
];

export default function Home() {
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArrivals = async () => {
      try {
        const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(4));
        const snap = await getDocs(q);
        let products = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        
        // Fallback to mock data for demo
        if (products.length === 0) {
          products = MOCK_PRODUCTS.filter(p => p.isNewArrival).slice(0, 4);
        }
        
        setNewArrivals(products);
      } catch (error) {
        console.error("Firestore error, falling back to mock data", error);
        setNewArrivals(MOCK_PRODUCTS.filter(p => p.isNewArrival).slice(0, 4));
      }
      setLoading(false);
    };
    fetchArrivals();
  }, []);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-brand-yellow selection:text-black">
      {/* Hero Section: Editorial / Magazine Layout */}
      <section className="relative h-screen flex flex-col overflow-hidden">
        {/* Background Image with Parallax-esque feel */}
        <div className="absolute inset-0 z-0">
          <motion.div 
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.6 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="w-full h-full bg-cover bg-center grayscale-hover"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=2000&auto=format&fit=crop')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 flex-grow flex flex-col justify-end pb-24 px-6 md:px-12 max-w-screen-2xl mx-auto w-full">
          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="flex items-center gap-4 mb-8"
            >
              <div className="w-12 h-[1px] bg-brand-yellow"></div>
              <span className="text-[10px] uppercase tracking-[0.6em] text-brand-yellow font-black">Collection SS/24</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 1 }}
              className="text-[14vw] md:text-[10vw] font-black leading-[0.85] tracking-tighter uppercase mb-12 italic"
            >
              Street <br />
              <span className="text-brand-yellow">Culture</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.8 }}
              className="flex flex-wrap gap-6 items-center"
            >
              <Link 
                to="/shop" 
                className="group relative px-10 py-5 bg-white text-black overflow-hidden transition-all hover:pr-14"
              >
                <span className="relative z-10 text-[11px] uppercase tracking-[0.3em] font-black italic">Explore Drop</span>
                <ArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all w-5 h-5" />
              </Link>
              <Link 
                to="/about" 
                className="text-[11px] uppercase tracking-[0.3em] font-black border-b border-white/20 pb-1 hover:border-brand-yellow transition-colors italic"
              >
                Manifesto
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Vertical Socials Tracking */}
        <div className="absolute right-8 bottom-24 hidden lg:flex flex-col items-center gap-12 z-20">
          <div className="w-[1px] h-24 bg-white/10"></div>
          <div className="flex flex-col gap-6 text-[10px] uppercase tracking-[0.4em] font-bold text-white/40 rotate-180" style={{ writingMode: 'vertical-rl' }}>
            <a href="#" className="hover:text-brand-yellow transition-colors">Instagram</a>
            <a href="#" className="hover:text-brand-yellow transition-colors">Discord</a>
            <a href="#" className="hover:text-brand-yellow transition-colors">Spotify</a>
          </div>
        </div>
      </section>

      {/* Category Grid: Refined Layout */}
      <section className="py-24 px-6 md:px-12 max-w-screen-2xl mx-auto w-full border-b border-white/5">
        <div className="flex justify-between items-end mb-16">
          <div>
            <span className="text-[10px] uppercase tracking-[0.6em] text-white/30 font-black block mb-4">Gear Categories</span>
            <h2 className="text-4xl md:text-6xl font-black tracking-tight uppercase italic">The Armory</h2>
          </div>
          <Link to="/shop" className="text-[10px] uppercase tracking-[0.4em] text-brand-yellow font-black border-b border-brand-yellow pb-2 hover:opacity-70 transition-opacity">
            View All Series
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {CATEGORIES_DATA.map((cat, idx) => (
            <motion.div 
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="group relative aspect-[4/5] overflow-hidden bg-zinc-900 border border-white/5"
            >
              <div 
                className="absolute inset-0 bg-cover bg-center grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
                style={{ backgroundImage: `url('${cat.image}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-90 transition-opacity"></div>
              
              <div className="absolute inset-0 flex flex-col justify-end p-8">
                <span className="text-[9px] uppercase tracking-[0.4em] text-brand-yellow font-bold mb-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                  {cat.count}
                </span>
                <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-4 group-hover:text-white transition-colors">{cat.name}</h3>
                <Link to="/shop" className="text-[10px] uppercase tracking-[0.4em] font-bold text-white/40 group-hover:text-white transition-colors">
                  Investigate →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* New Arrivals: Horizontal Flow */}
      <section className="py-32 bg-zinc-950/50">
        <div className="px-6 md:px-12 max-w-screen-2xl mx-auto w-full">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div className="max-w-xl">
              <span className="text-[10px] uppercase tracking-[0.6em] text-brand-red font-black block mb-4">Latest Operations</span>
              <h2 className="text-4xl md:text-6xl font-black tracking-tight uppercase italic mb-6 leading-tight">Fresh <span className="text-outline-white">Intel</span> Released</h2>
              <p className="text-zinc-500 text-sm uppercase tracking-widest leading-loose text-[11px] max-w-sm">
                The latest tactical gear integration has arrived. Limited stock available for first wave responders.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {loading ? (
              <div className="col-span-full py-24 flex justify-center">
                <Loader2 className="w-10 h-10 text-brand-yellow animate-spin" />
              </div>
            ) : newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
            
            {/* CTA Card */}
            <Link 
              to="/shop" 
              className="group relative flex flex-col items-center justify-center border border-dashed border-white/10 hover:border-white/40 transition-all p-12 min-h-[400px]"
            >
              <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center mb-6 group-hover:bg-brand-yellow group-hover:border-brand-yellow transition-all">
                <ArrowRight className="w-6 h-6 group-hover:text-black transition-colors" />
              </div>
              <span className="text-[10px] uppercase tracking-[0.4em] font-black text-center">Execute Full Series Scan</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Brands Scrolling Marquee */}
      <section className="py-20 border-y border-white/5 overflow-hidden">
        <div className="flex whitespace-nowrap">
          <motion.div 
            animate={{ x: [0, -1000] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="flex gap-24 items-center shrink-0 pr-24"
          >
            {['REBEL', 'OATH', 'VAULT', 'MODRN', 'NOMAD', 'ELITE', 'STARK', 'CYBER'].map(brand => (
              <span key={brand} className="text-4xl md:text-7xl font-black italic tracking-tighter opacity-10 hover:opacity-100 transition-opacity cursor-default uppercase">
                {brand}
              </span>
            ))}
          </motion.div>
          <motion.div 
            animate={{ x: [0, -1000] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="flex gap-24 items-center shrink-0 pr-24"
          >
            {['REBEL', 'OATH', 'VAULT', 'MODRN', 'NOMAD', 'ELITE', 'STARK', 'CYBER'].map(brand => (
              <span key={brand} className="text-4xl md:text-7xl font-black italic tracking-tighter opacity-10 hover:opacity-100 transition-opacity cursor-default uppercase">
                {brand}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Philosophy / About Quick Look */}
      <section className="py-32 relative overflow-hidden">
        <div className="px-6 md:px-12 max-w-screen-2xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              className="aspect-[4/5] bg-zinc-900 overflow-hidden"
            >
              <img 
                src="https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&q=80&w=1000" 
                alt="Craftsmanship" 
                className="w-full h-full object-cover grayscale opacity-50"
              />
            </motion.div>
            <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-brand-yellow/10 backdrop-blur-3xl rounded-full z-0"></div>
          </div>

          <div className="space-y-10 relative z-10">
            <span className="text-[10px] uppercase tracking-[0.6em] text-brand-yellow font-black">Our DNA</span>
            <h2 className="text-5xl md:text-7xl font-black tracking-tight uppercase italic leading-none">Not Just <br /> Headwear. <br /> <span className="text-brand-yellow">Headspace.</span></h2>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-md uppercase tracking-widest text-[11px]">
              We don't manufacture caps. We engineer urban artifacts. Each piece is a testament to the modern nomad, the digital renegade, and the creative spirit.
            </p>
            <Link to="/about" className="inline-block px-12 py-5 border border-white/20 text-[11px] uppercase tracking-[0.4em] font-black hover:bg-white hover:text-black hover:border-white transition-all italic">
              Read the Code
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter: Split CTA */}
      <section className="bg-brand-yellow text-black">
        <div className="max-w-screen-2xl mx-auto flex flex-col md:flex-row">
          <div className="md:w-1/2 p-12 md:p-24 border-b md:border-b-0 md:border-r border-black/10">
            <span className="text-[10px] uppercase tracking-[0.6em] font-black block mb-4">Network Sync</span>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic mb-8">Join the inner circle.</h2>
            <p className="text-sm font-medium uppercase tracking-[0.2em] mb-12 max-w-xs opacity-70">
              Secure early access to drops and exclusive digital assets.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input 
                type="email" 
                placeholder="EMAIL_LINK" 
                className="bg-black/5 border border-black/10 px-6 py-4 text-[10px] uppercase font-bold tracking-widest focus:outline-none focus:border-black transition-colors placeholder:text-black/30 flex-grow"
              />
              <button className="bg-black text-white px-8 py-4 text-[10px] uppercase font-black tracking-[0.3em] hover:bg-neutral-800 transition-colors">
                Sync
              </button>
            </div>
          </div>
          <div className="md:w-1/2 p-12 md:p-24 flex flex-col justify-center bg-black text-white">
            <div className="flex gap-4 mb-8">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                <Instagram className="w-5 h-5 text-brand-yellow" />
              </div>
              <div>
                <h4 className="text-[11px] uppercase tracking-[0.3em] font-black">@hattrix.gear</h4>
                <p className="text-[9px] uppercase tracking-[0.2em] text-white/40">Visual Feed / Live Updates</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="aspect-square bg-zinc-900 overflow-hidden">
                  <img src={`https://images.unsplash.com/photo-15${i}88850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=300`} alt="" className="w-full h-full object-cover grayscale opacity-50 hover:opacity-100 hover:grayscale-0 transition-all duration-500 cursor-pointer" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}


