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

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchParams] = useSearchParams();
  const filterParam = searchParams.get('v');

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
    const fetchProducts = async () => {
      setLoading(true);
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

  return (
    <div className="pt-32 pb-24 min-h-screen bg-black text-white">
      <div className="max-w-screen-2xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <h1 className="text-5xl font-bold tracking-tighter uppercase mb-4 italic">The <span className="font-serif font-light text-zinc-500 lowercase">Collection</span></h1>
            <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-medium">Curated Gear for the Modern Nomad / {filteredProducts.length} Results</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative group/search">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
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
                className="pl-10 pr-4 py-3 bg-zinc-900 border border-white/10 text-[10px] uppercase tracking-widest w-full md:w-64 focus:border-white transition-all outline-none"
              />

              {/* Search Suggestions Dropdown */}
              <AnimatePresence>
                {showSuggestions && searchSuggestions.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 w-full bg-zinc-900 border border-white/10 z-50 mt-1 shadow-2xl overflow-hidden"
                  >
                    {searchSuggestions.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => {
                          setSearchQuery(product.name);
                          setShowSuggestions(false);
                        }}
                        className="w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0 group/item"
                      >
                        <div className="w-10 h-10 bg-black border border-white/10 overflow-hidden flex-shrink-0">
                          <img src={product.images[0]} alt="" className="w-full h-full object-cover grayscale group-hover/item:grayscale-0 transition-all" />
                        </div>
                        <div className="text-left">
                          <div className="text-[10px] font-black uppercase tracking-widest leading-none mb-1 group-hover/item:text-brand-yellow transition-colors">{product.name}</div>
                          <div className="text-[8px] uppercase tracking-[0.2em] text-zinc-500">{product.category}</div>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="flex items-center gap-2 bg-zinc-900 border border-white/10 px-4 py-3 cursor-pointer hover:border-white transition-colors">
              <span className="text-[10px] uppercase tracking-widest font-bold text-zinc-500">Sort:</span>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none text-[10px] uppercase tracking-widest font-bold outline-none cursor-pointer text-white"
              >
                <option value="newest" className="bg-zinc-900">New arrivals</option>
                <option value="price-low" className="bg-zinc-900">Price low-high</option>
                <option value="price-high" className="bg-zinc-900">Price high-low</option>
              </select>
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
            <div className="border-b border-white/5 pb-6">
              <button 
                onClick={() => toggleSection('categories')}
                className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.3em] font-black italic mb-4"
              >
                Category
                {openSections.categories ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              <AnimatePresence>
                {openSections.categories && (
                  <motion.ul 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-3 overflow-hidden"
                  >
                    {CATEGORIES.map(cat => (
                      <li key={cat}>
                        <button 
                          onClick={() => setSelectedCategory(cat)}
                          className={cn(
                            "text-[10px] uppercase tracking-[0.2em] transition-all w-full text-left py-1",
                            selectedCategory === cat ? "text-brand-yellow font-bold" : "text-white/40 hover:text-white"
                          )}
                        >
                          {cat}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* Price Range */}
            <div className="border-b border-white/5 pb-8">
              <button 
                onClick={() => toggleSection('price')}
                className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.3em] font-black italic mb-6"
              >
                Budget
                {openSections.price ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              <AnimatePresence>
                {openSections.price && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="space-y-6 overflow-hidden"
                  >
                    <input 
                      type="range" 
                      min="0"
                      max="10000"
                      step="500"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                      className="w-full accent-brand-yellow h-1 bg-zinc-900 rounded-lg appearance-none cursor-pointer" 
                    />
                    <div className="flex justify-between text-[10px] font-bold tracking-widest text-zinc-500 uppercase">
                      <span>৳{priceRange[0]}</span>
                      <span>৳{priceRange[1]}{priceRange[1] === 10000 && '+'}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Colors */}
            {availableColors.length > 0 && (
              <div className="border-b border-white/5 pb-8">
                <button 
                  onClick={() => toggleSection('colors')}
                  className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.3em] font-black italic mb-6"
                >
                  Colors
                  {openSections.colors ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
                <AnimatePresence>
                  {openSections.colors && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="flex flex-wrap gap-3 overflow-hidden"
                    >
                      {availableColors.map(color => (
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
                            "px-3 py-2 text-[9px] uppercase tracking-widest border transition-all",
                            selectedColors.includes(color)
                              ? "bg-brand-yellow border-brand-yellow text-white"
                              : "border-white/10 text-white/40 hover:border-white/30 hover:text-white"
                          )}
                        >
                          {color}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Availability */}
            <div className="border-b border-white/5 pb-8">
              <button 
                onClick={() => toggleSection('availability')}
                className="w-full flex items-center justify-between text-[11px] uppercase tracking-[0.3em] font-black italic mb-6"
              >
                Inventory
                {openSections.availability ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              <AnimatePresence>
                {openSections.availability && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="space-y-3 overflow-hidden"
                  >
                    {[
                      { id: 'all', label: 'All Gear' },
                      { id: 'in-stock', label: 'Ready to Ship' },
                      { id: 'out-of-stock', label: 'Backordered' }
                    ].map(type => (
                      <button
                        key={type.id}
                        onClick={() => setAvailability(type.id as any)}
                        className={cn(
                          "w-full text-left text-[10px] uppercase tracking-[0.2em] transition-all",
                          availability === type.id ? "text-brand-yellow font-bold" : "text-white/40 hover:text-white"
                        )}
                      >
                        {type.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={resetFilters}
              className="w-full py-4 border border-white/10 text-[9px] uppercase tracking-[0.4em] font-black hover:bg-white hover:text-black transition-all"
            >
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {filteredProducts.map((product: Product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="py-24 text-center bg-zinc-900 border border-white/5 rounded-sm">
                <h3 className="text-xl font-light uppercase tracking-tighter text-zinc-500 mb-6">No matches found for your search criteria.</h3>
                <button 
                  onClick={resetFilters}
                  className="bg-white text-black px-8 py-3 text-[10px] uppercase tracking-widest font-bold hover:bg-zinc-200 transition-all"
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

