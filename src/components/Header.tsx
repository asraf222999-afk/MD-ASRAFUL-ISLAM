import { ShoppingBag, Heart, Search, User, Menu, X, ChevronDown, Zap, Flame, Sparkles, ChevronRight, Plus, Truck, LogIn, UserPlus, Info, ShieldCheck, FileText, Grid } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

import Logo from './Logo';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const { itemCount } = useCart();
  const { user, signInWithGoogle } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
    setOpenAccordion(null);
  }, [location]);

  const navLinks = [
    { name: 'HOME', path: '/' },
    { name: 'NEW IN!', path: '/shop?v=new' },
    { name: 'ALL CAPS', path: '/shop?v=caps', color: 'text-brand-red' },
    { name: 'LIMITED EDITION', path: '/shop?v=limited', color: 'text-brand-yellow' },
    { name: 'TOP SELLING', path: '/shop?v=top' },
    { name: 'COLLECTIONS', path: '/shop?v=collections', hasDropdown: true },
    { name: 'TRACK ORDER', path: '/profile', color: 'text-brand-green' },
  ];

  const toggleAccordion = (id: string) => {
    setOpenAccordion(openAccordion === id ? null : id);
  };

  const isActive = (path: string) => {
    const currentPath = location.pathname + location.search;
    if (path === '/') return location.pathname === '/';
    return currentPath === path;
  };

  const collectionsData = [
    {
      id: 'style',
      label: 'STYLE WISE CAPS',
      items: ['BASEBALL CAPS', 'DAD CAPS', 'TRUCKER CAP', 'SNAPBACK CAPS', 'BUCKET HAT']
    },
    {
      id: 'series',
      label: 'EXPLORE CAP SERIES',
      items: ['TRULY CLASSIC', 'HIGH CROWN', 'HG CORE', 'DIGNIFIED', 'ACTI FLEX', 'HOMELAND SERIES', 'ELEGANTE ZERO', 'MISMATCH CAPS', 'DENIM FUSE', 'EDGE CAP', 'ROYAL MARK']
    },
    {
      id: 'category',
      label: 'CAPS CATEGORY',
      items: ['STRUCTURE WISE', 'FLAT VISOR', 'BUCKET HAT', 'KIDS CAP', 'COMBO']
    }
  ];

  return (
    <>
      <header 
        className={cn(
          "fixed top-0 left-0 right-0 z-[50] transition-all duration-300 px-8 py-0 flex flex-col border-b border-white/10",
          isScrolled ? "bg-black/95 backdrop-blur-md h-28" : "bg-black/90 backdrop-blur-md h-32"
        )}
      >
        {/* Top Row: Menu, Logo, Icons */}
        <div className="w-full flex items-center justify-between h-1/2">
          <div className="flex items-center">
            <button 
              className="text-white hover:text-brand-red transition-colors"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>

          {/* Logo Centered */}
          <Link to="/" className="flex flex-col items-center gap-1 group">
            <div className="w-16 h-16 flex items-center justify-center transition-transform group-hover:scale-110">
              <Logo className="w-full h-full" />
            </div>
          </Link>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSearchOpen(true)}
              className="hover:text-brand-red text-white transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
            <Link to="/cart" className="relative hover:text-brand-red text-white transition-colors">
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-brand-red text-white text-[8px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                  {itemCount}
                </span>
              )}
            </Link>
            <Link to="/profile" className="hidden sm:block">
              {user ? (
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center overflow-hidden border border-white/20">
                  <img referrerPolicy="no-referrer" src={user.photoURL || ''} alt="" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div 
                  onClick={signInWithGoogle}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center overflow-hidden border border-white/20 cursor-pointer hover:bg-white/20 transition-colors"
                >
                  <User className="w-4 h-4 text-white/70" />
                </div>
              )}
            </Link>
          </div>
        </div>

        {/* Bottom Row: Navigation Links */}
        <div className="w-full h-1/2 hidden lg:flex items-center justify-center border-t border-white/5">
          <nav className="flex items-center gap-8 h-full">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <div key={link.name} className="relative group/nav h-full flex items-center">
                  <Link 
                    to={link.path}
                    className={cn(
                      "text-[13px] uppercase tracking-[0.1em] font-black transition-all flex items-center gap-1.5 h-full relative group",
                      link.color || "text-white"
                    )}
                  >
                    {link.name}
                    {link.hasDropdown && <ChevronDown className="w-3 h-3 text-white/40 group-hover:text-white transition-colors" />}
                    {active && (
                      <motion.div 
                        layoutId="activeNav"
                        className="absolute bottom-[2px] left-0 right-0 h-[2px] bg-white"
                      />
                    )}
                  </Link>
                  
                  {link.hasDropdown && (
                    <div className="absolute top-[calc(100%)] left-1/2 -translate-x-1/2 pt-0 opacity-0 invisible group-hover/nav:opacity-100 group-hover/nav:visible transition-all duration-300 pointer-events-none group-hover/nav:pointer-events-auto z-[200]">
                      <div className="bg-[#f2f2f2] text-black w-max min-w-[850px] border border-black/10 shadow-2xl flex p-12 gap-16 text-left">
                        {collectionsData.map((section) => (
                          <div key={section.id} className="flex-1">
                            <h3 className="text-[13px] uppercase font-black tracking-widest mb-8">{section.label}</h3>
                            <ul className="flex flex-col gap-4">
                              {section.items.map((item) => (
                                <li key={item}>
                                  <Link to={`/shop?q=${item}`} className="text-[11px] font-bold text-zinc-600 hover:text-black uppercase tracking-wider transition-colors inline-block">{item}</Link>
                                </li>
                              ))}
                              <li className="mt-2">
                                <Link to={`/shop?c=${section.id}`} className="text-[10px] font-black uppercase tracking-widest border-b border-black hover:border-transparent pb-0.5 inline-block transition-colors">See More</Link>
                              </li>
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-black flex flex-col p-8 md:p-24"
          >
            <div className="flex justify-between items-center mb-12">
              <span className="text-[10px] uppercase tracking-[0.4em] font-black text-brand-yellow">Accessing Database...</span>
              <button onClick={() => setIsSearchOpen(false)} className="text-white hover:rotate-90 transition-transform">
                <X className="w-8 h-8" />
              </button>
            </div>
            <div className="max-w-4xl w-full mx-auto">
              <input 
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ENTER SEARCH PARAMETERS..."
                className="w-full bg-transparent border-b-2 border-white/20 focus:border-brand-yellow py-8 text-3xl md:text-6xl font-black uppercase tracking-tighter outline-none text-white italic transition-colors"
              />
              <div className="mt-12">
                <h3 className="text-[10px] uppercase tracking-[0.4em] text-white/20 font-black mb-8">Suggested Vectors</h3>
                <div className="flex flex-wrap gap-4">
                  {['Snapbacks', 'Truckers', 'Limited', 'New Arrivals', 'Exclusive'].map(tag => (
                    <button 
                      key={tag}
                      onClick={() => setSearchQuery(tag)}
                      className="px-6 py-2 border border-white/5 bg-zinc-900/50 hover:bg-brand-yellow hover:text-black hover:border-brand-yellow transition-all text-[9px] uppercase tracking-[0.2em] font-black"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence mode="wait">
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[100] flex">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            {/* Sidebar */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-[320px] h-full bg-white text-zinc-900 flex flex-col overflow-y-auto"
            >
              {/* Header */}
              <div className="p-6 flex justify-between items-center border-b border-zinc-100">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-black flex items-center justify-center p-1">
                    <Logo className="w-full h-full" />
                  </div>
                  <span className="text-sm font-black tracking-tighter uppercase italic">HATTRIX</span>
                </Link>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Primary Links */}
              <div className="px-6 py-4 flex flex-col gap-1">
                <Link to="/shop?v=new" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 py-3 group">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-black uppercase tracking-wider">New Arrival!</span>
                </Link>
                <Link to="/shop?v=caps" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 py-3 group">
                  <div className="w-8 h-8 rounded-lg bg-red-50 text-brand-red flex items-center justify-center group-hover:bg-brand-red group-hover:text-white transition-all">
                    <Grid className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-black uppercase tracking-wider text-brand-red">All Caps</span>
                </Link>
                <Link to="/shop?v=limited" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 py-3 group">
                  <div className="w-8 h-8 rounded-lg bg-yellow-50 text-yellow-600 flex items-center justify-center group-hover:bg-yellow-600 group-hover:text-white transition-all">
                    <Zap className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-black uppercase tracking-wider">Flash Sale</span>
                </Link>
                <Link to="/shop?v=top" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-4 py-3 group">
                  <div className="w-8 h-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center group-hover:bg-orange-600 group-hover:text-white transition-all">
                    <Flame className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-black uppercase tracking-wider">Top Selling</span>
                </Link>
              </div>

              {/* Accordion Sections */}
              <div className="px-6 py-2 border-t border-zinc-100">
                {collectionsData.map((section) => (
                  <div key={section.id} className="border-b border-zinc-50 last:border-0">
                    <button 
                      onClick={() => toggleAccordion(section.id)}
                      className="w-full flex items-center justify-between py-4 group"
                    >
                      <span className="text-xs font-black uppercase tracking-widest text-zinc-600 group-hover:text-black">{section.label}</span>
                      <Plus className={cn("w-4 h-4 text-zinc-400 transition-transform", openAccordion === section.id && "rotate-45")} />
                    </button>
                    <AnimatePresence>
                      {openAccordion === section.id && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden bg-zinc-50 rounded-lg mb-2"
                        >
                          <div className="p-4 flex flex-col gap-3">
                            {section.items.map(item => (
                              <Link 
                                key={item} 
                                to={`/shop?q=${item}`} 
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="text-[10px] font-bold text-zinc-500 hover:text-black uppercase tracking-wider"
                              >
                                {item}
                              </Link>
                            ))}
                            <Link 
                                to={`/shop?c=${section.id}`} 
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="text-[10px] font-black text-black/60 hover:text-black uppercase tracking-widest mt-2 border-b border-black w-max pb-0.5"
                              >
                                See More
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="p-6 mt-4">
                <Link 
                  to="/profile" 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full h-12 border-2 border-brand-green text-brand-green flex items-center justify-center gap-3 rounded-lg hover:bg-brand-green hover:text-white transition-all font-black uppercase tracking-widest text-xs"
                >
                  <Truck className="w-5 h-5" />
                  Track Order
                </Link>
              </div>

              {/* Utility Links */}
              <div className="px-6 pb-12 flex flex-col gap-4 mt-auto">
                <div className="flex flex-col gap-4">
                  {user ? (
                    <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="text-xs font-black uppercase tracking-widest flex items-center gap-3">
                      <User className="w-4 h-4" /> My Profile
                    </Link>
                  ) : (
                    <>
                      <button onClick={() => {signInWithGoogle(); setIsMobileMenuOpen(false);}} className="text-xs font-black uppercase tracking-widest flex items-center gap-3">
                        <LogIn className="w-4 h-4" /> Log In
                      </button>
                      <button onClick={() => {signInWithGoogle(); setIsMobileMenuOpen(false);}} className="text-xs font-black uppercase tracking-widest flex items-center gap-3">
                        <UserPlus className="w-4 h-4" /> Create Account
                      </button>
                    </>
                  )}
                </div>
                
                <div className="h-px bg-zinc-100 my-2" />
                
                <div className="flex flex-col gap-4 text-zinc-400">
                  <Link to="/about" onClick={() => setIsMobileMenuOpen(false)} className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-3">
                    <Info className="w-4 h-4" /> About Us
                  </Link>
                  <Link to="/legal" onClick={() => setIsMobileMenuOpen(false)} className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-3">
                    <ShieldCheck className="w-4 h-4" /> Our Policies
                  </Link>
                  <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)} className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-3">
                    <FileText className="w-4 h-4" /> Blogs
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

