import { useState, useMemo, useEffect } from 'react';
import { Filter, ChevronDown, SlidersHorizontal, Search, Loader2, X, ChevronUp } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { CATEGORIES } from '../constants';
import { Product } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_PRODUCTS } from '../constants';
import * as Slider from '@radix-ui/react-slider';

export default function Shop() {
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchParams] = useSearchParams();
  const filterParam = searchParams.get('v');
  const queryParam = searchParams.get('q');

  // New Filters
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [availability, setAvailability] = useState<'all' | 'in-stock' | 'out-of-stock'>('all');
  
  // Collapsible sections
  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
    colors: true,
    availability: true
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  useEffect(() => {
    if (queryParam) {
      setSearchQuery(queryParam);
    }
  }, [queryParam]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const snap = await getDocs(collection(db, 'products'));
        let data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        
        // Fallback to mock data for demo
        if (data.length === 0) {
          data = MOCK_PRODUCTS;
        }
        
        setProducts(data);
      } catch (error) {
        console.error("Firestore error, falling back to mock data", error);
        setProducts(MOCK_PRODUCTS);
      }
      setLoading(false);
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    if (filterParam) {
      if (filterParam === 'caps') {
        setSelectedCategory('All');
        setSortBy('newest');
      } else if (filterParam === 'limited') {
        setSelectedCategory('Limited Edition');
      } else if (filterParam === 'top') {
        setSortBy('price-high');
        setSelectedCategory('All');
      } else if (filterParam === 'new') {
        setSortBy('newest');
        setSelectedCategory('All');
      }
    }
  }, [filterParam]);

  const availableColors = useMemo(() => {
    const colors = new Set<string>();
    products.forEach(p => p.colors?.forEach(c => colors.add(c)));
    return Array.from(colors).sort();
  }, [products]);

  const searchSuggestions = useMemo(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) return [];
    return products
      .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 5);
  }, [products, searchQuery]);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           product.category.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
      const matchesColor = selectedColors.length === 0 || product.colors?.some(c => selectedColors.includes(c));
      const matchesAvailability = availability === 'all' || 
                                (availability === 'in-stock' && product.stock > 0) ||
                                (availability === 'out-of-stock' && product.stock <= 0);

      // Handle special parameters
      if (filterParam === 'new' && !product.isNewArrival) return false;
      
      return matchesCategory && matchesSearch && matchesPrice && matchesColor && matchesAvailability;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [selectedCategory, sortBy, searchQuery, priceRange, selectedColors, availability]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setPriceRange([0, 10000]);
    setSelectedColors([]);
    setAvailability('all');
  };

  const getTitle = () => {
    if (filterParam === 'new') return { main: 'New', sub: 'Arrivals' };
    if (filterParam === 'caps') return { main: 'All', sub: 'Caps' };
    if (filterParam === 'limited') return { main: 'Limited', sub: 'Edition' };
    if (filterParam === 'top') return { main: 'Top', sub: 'Selling' };
    return { main: 'The', sub: 'Collection' };
  };

  const title = getTitle();

  return (
    <div className="pt-32 pb-24 min-h-screen bg-black text-white">
      <div className="max-w-screen-2xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <h1 className="text-5xl font-bold tracking-tighter uppercase mb-4 italic">
              {title.main} <span className="font-serif font-light text-zinc-500 lowercase">{title.sub}</span>
            </h1>
            <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-medium">Curated Gear for the Modern Nomad / {filteredProducts.length} Results</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
            <div className="flex-grow md:flex-grow-0 relative group/search">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within/search:text-brand-yellow transition-colors" />
              <input 
                type="text" 
                placeholder="SEARCH INVENTORY..."
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                className="pl-12 pr-4 py-4 bg-zinc-900 border border-white/10 text-[10px] uppercase tracking-widest w-full md:w-72 focus:border-brand-yellow/50 focus:bg-zinc-800 focus:ring-1 focus:ring-brand-yellow/50 transition-all outline-none font-bold placeholder:text-zinc-600"
              />

              {/* Search Suggestions Dropdown */}
              <AnimatePresence>
                {showSuggestions && searchSuggestions.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full left-0 w-full bg-black border border-white/10 z-50 mt-2 shadow-2xl overflow-hidden"
                  >
                    {searchSuggestions.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => {
                          setSearchQuery(product.name);
                          setShowSuggestions(false);
                        }}
                        className="w-full flex items-center gap-4 p-4 hover:bg-zinc-900 transition-colors border-b border-white/5 last:border-0 group/item"
                      >
                        <div className="w-12 h-12 bg-zinc-900 border border-white/10 overflow-hidden flex-shrink-0">
                          <img src={product.images[0]} alt="" className="w-full h-full object-cover grayscale group-hover/item:grayscale-0 transition-all duration-500" />
                        </div>
                        <div className="text-left">
                          <div className="text-[10px] font-black uppercase tracking-widest leading-tight mb-1 group-hover/item:text-brand-yellow transition-colors">{product.name}</div>
                          <div className="text-[8px] uppercase tracking-[0.2em] text-zinc-500">{product.category}</div>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => setShowFilters(true)}
                className="md:hidden flex items-center gap-2 bg-zinc-900 border border-white/10 px-5 py-4 cursor-pointer hover:border-brand-yellow hover:text-brand-yellow transition-colors text-[10px] uppercase tracking-widest font-black"
              >
                <Filter className="w-4 h-4" />
                Filters
              </button>
              <div className="flex items-center gap-3 bg-zinc-900 border border-white/10 px-5 py-4 cursor-pointer hover:border-white transition-colors relative group/sort">
                <SlidersHorizontal className="w-4 h-4 text-zinc-400 group-hover/sort:text-white transition-colors" />
                <span className="text-[10px] uppercase tracking-widest font-black text-zinc-500 hidden sm:inline">Sort:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent border-none text-[10px] uppercase tracking-widest font-black outline-none cursor-pointer text-white appearance-none pr-4"
                >
                  <option value="newest" className="bg-zinc-900">New arrivals</option>
                  <option value="price-low" className="bg-zinc-900">Price low-high</option>
                  <option value="price-high" className="bg-zinc-900">Price high-low</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-500 pointer-events-none group-hover/sort:text-white transition-colors" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Sidebar Filters */}
          <aside className={cn(
            "md:col-span-3 space-y-8",
            showFilters ? "fixed inset-0 z-50 bg-black p-8 md:relative md:inset-auto md:bg-transparent md:p-0 md:block" : "hidden md:block"
          )}>
            <div className="flex md:hidden justify-between items-center mb-8">
              <h2 className="text-xl font-bold uppercase italic">Filters</h2>
              <button onClick={() => setShowFilters(false)}>
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Categories */}
            <div className="border border-white/5 bg-zinc-900/30 p-6 rounded-sm">
              <button 
                onClick={() => toggleSection('categories')}
                className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.3em] font-black group/btn"
              >
                Category
                <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center group-hover/btn:border-brand-yellow transition-colors">
                  {openSections.categories ? <ChevronUp className="w-3 h-3 group-hover/btn:text-brand-yellow" /> : <ChevronDown className="w-3 h-3 group-hover/btn:text-brand-yellow" />}
                </div>
              </button>
              <AnimatePresence>
                {openSections.categories && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-6 space-y-3">
                      {CATEGORIES.map(cat => (
                        <button 
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className="w-full flex items-center gap-4 group/cat text-left"
                        >
                          <div className={cn(
                            "w-4 h-4 border flex items-center justify-center transition-all",
                            selectedCategory === cat ? "border-brand-yellow bg-brand-yellow" : "border-white/20 group-hover/cat:border-white/50"
                          )}>
                            {selectedCategory === cat && <div className="w-2 h-2 bg-black" />}
                          </div>
                          <span className={cn(
                            "text-[10px] uppercase tracking-[0.2em] transition-colors font-bold",
                            selectedCategory === cat ? "text-white" : "text-zinc-500 group-hover/cat:text-zinc-300"
                          )}>
                            {cat}
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Price Range */}
            <div className="border border-white/5 bg-zinc-900/30 p-6 rounded-sm">
              <button 
                onClick={() => toggleSection('price')}
                className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.3em] font-black group/btn"
              >
                Budget
                <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center group-hover/btn:border-brand-yellow transition-colors">
                  {openSections.price ? <ChevronUp className="w-3 h-3 group-hover/btn:text-brand-yellow" /> : <ChevronDown className="w-3 h-3 group-hover/btn:text-brand-yellow" />}
                </div>
              </button>
              <AnimatePresence>
                {openSections.price && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-6 space-y-6 px-1">
                      <Slider.Root 
                        className="relative flex items-center select-none touch-none w-full h-5"
                        defaultValue={[0, 10000]} 
                        value={priceRange}
                        max={10000} 
                        step={100} 
                        onValueChange={(val: [number, number]) => setPriceRange(val)}
                      >
                        <Slider.Track className="bg-black border border-white/10 relative grow rounded-none h-1.5">
                          <Slider.Range className="absolute bg-brand-yellow h-full" />
                        </Slider.Track>
                        <Slider.Thumb className="block w-4 h-4 bg-brand-yellow rounded-full cursor-grab active:cursor-grabbing border-2 border-black focus:outline-none focus:ring-1 focus:ring-brand-yellow focus:ring-offset-1 focus:ring-offset-black transition-colors" />
                        <Slider.Thumb className="block w-4 h-4 bg-brand-yellow rounded-full cursor-grab active:cursor-grabbing border-2 border-black focus:outline-none focus:ring-1 focus:ring-brand-yellow focus:ring-offset-1 focus:ring-offset-black transition-colors" />
                      </Slider.Root>
                      <div className="flex justify-between items-center text-[10px] font-black tracking-widest text-zinc-500 uppercase bg-black px-4 py-3 border border-white/5">
                        <span>৳{priceRange[0]}</span>
                        <div className="w-4 h-[1px] bg-white/20"></div>
                        <span>৳{priceRange[1]}{priceRange[1] === 10000 && '+'}</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Colors */}
            {availableColors.length > 0 && (
              <div className="border border-white/5 bg-zinc-900/30 p-6 rounded-sm">
                <button 
                  onClick={() => toggleSection('colors')}
                  className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.3em] font-black group/btn"
                >
                  Colors
                  <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center group-hover/btn:border-brand-yellow transition-colors">
                    {openSections.colors ? <ChevronUp className="w-3 h-3 group-hover/btn:text-brand-yellow" /> : <ChevronDown className="w-3 h-3 group-hover/btn:text-brand-yellow" />}
                  </div>
                </button>
                <AnimatePresence>
                  {openSections.colors && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-6 grid grid-cols-2 lg:grid-cols-3 gap-2">
                        {availableColors.map(color => {
                          const colorMap: Record<string, string> = {
                            'Black': '#000000',
                            'Navy': '#1e3a8a',
                            'Sand': '#e5e5f7',
                            'Olive': '#4d7c0f',
                            'Grey': '#71717a',
                            'Black/Gold': 'linear-gradient(to right, black 50%, #ca8a04 50%)',
                            'Charcoal': '#3f3f46',
                            'Graphite': '#27272a',
                            'Crimson': '#be123c',
                            'White': '#ffffff',
                            'Teal': '#0f766e',
                            'Neon Blue': '#2563eb',
                            'Yellow': '#eab308',
                            'Stone': '#a8a29e',
                            'Green': '#15803d',
                            'Tan': '#d6d3d1',
                            'Forest': '#166534',
                            'Silver': '#d4d4d8',
                            'Electric Blue': '#0ea5e9',
                            'Carbon Black': '#09090b',
                          };
                          
                          const backgroundStyle = colorMap[color] 
                            ? colorMap[color].includes('gradient') 
                              ? { background: colorMap[color] }
                              : { backgroundColor: colorMap[color] }
                            : { backgroundColor: '#333' };

                          return (
                            <button
                              key={color}
                              onClick={() => {
                                setSelectedColors(prev => 
                                  prev.includes(color) 
                                    ? prev.filter(c => c !== color) 
                                    : [...prev, color]
                                );
                              }}
                              className={cn(
                                "flex items-center gap-2 p-2 border transition-all text-left",
                                selectedColors.includes(color)
                                  ? "bg-zinc-800 border-white text-white"
                                  : "bg-black border-white/10 text-zinc-500 hover:border-white/30 hover:text-zinc-300"
                              )}
                            >
                              <span 
                                className="w-4 h-4 rounded-full border border-white/20 shadow-inner block"
                                style={backgroundStyle}
                                aria-hidden="true"
                              />
                              <span className="text-[10px] uppercase font-bold tracking-wider truncate" title={color}>
                                {color}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Availability */}
            <div className="border border-white/5 bg-zinc-900/30 p-6 rounded-sm">
              <button 
                onClick={() => toggleSection('availability')}
                className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.3em] font-black group/btn"
              >
                Inventory
                <div className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center group-hover/btn:border-brand-yellow transition-colors">
                  {openSections.availability ? <ChevronUp className="w-3 h-3 group-hover/btn:text-brand-yellow" /> : <ChevronDown className="w-3 h-3 group-hover/btn:text-brand-yellow" />}
                </div>
              </button>
              <AnimatePresence>
                {openSections.availability && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-6 space-y-3">
                      {[
                        { id: 'all', label: 'All Gear' },
                        { id: 'in-stock', label: 'Ready to Ship' },
                        { id: 'out-of-stock', label: 'Backordered' }
                      ].map(type => (
                        <button
                          key={type.id}
                          onClick={() => setAvailability(type.id as any)}
                          className="w-full flex items-center gap-4 group/cat text-left"
                        >
                          <div className={cn(
                            "w-4 h-4 rounded-full border flex items-center justify-center transition-all",
                            availability === type.id ? "border-brand-yellow bg-transparent" : "border-white/20 group-hover/cat:border-white/50 bg-black"
                          )}>
                            {availability === type.id && <div className="w-2 h-2 rounded-full bg-brand-yellow" />}
                          </div>
                          <span className={cn(
                            "text-[10px] uppercase tracking-[0.2em] transition-colors font-bold",
                            availability === type.id ? "text-white" : "text-zinc-500 group-hover/cat:text-zinc-300"
                          )}>
                            {type.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={resetFilters}
              className="w-full py-4 bg-zinc-900 border border-white/10 text-[9px] uppercase tracking-[0.4em] font-black text-zinc-400 hover:bg-brand-yellow hover:text-black hover:border-brand-yellow transition-all flex justify-center gap-2 items-center group/reset"
            >
              <X className="w-3 h-3 group-hover/reset:rotate-90 transition-transform" />
              Purge Filters
            </button>
          </aside>

          {/* Product Grid */}
          <div className="md:col-span-9">
            {loading ? (
              <div className="h-[50vh] flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-brand-yellow animate-spin" />
              </div>
            ) : filteredProducts.length > 0 ? (
              <motion.div 
                initial="hidden"
                animate="show"
                variants={{
                  hidden: { opacity: 0 },
                  show: {
                    opacity: 1,
                    transition: { staggerChildren: 0.1 }
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
              >
                {filteredProducts.map((product: Product) => (
                  <motion.div
                    key={product.id}
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
                    }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <div className="py-24 text-center bg-zinc-900 border border-white/5 rounded-sm">
                <h3 className="text-xl font-light uppercase tracking-tighter text-zinc-500 mb-6">No matches found for your search criteria.</h3>
                <button 
                  onClick={resetFilters}
                  className="bg-white text-black px-8 py-4 text-[10px] uppercase tracking-widest font-black hover:bg-brand-yellow hover:text-black transition-all"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

