import { useAuth } from '../context/AuthContext';
import { ShoppingBag, Heart, LogOut, Package, User as UserIcon, Shield, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';

export default function Profile() {
  const { user, isAdmin, wishlist, signInWithGoogle, logout, loading } = useAuth();
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      if (wishlist.length === 0) {
        setWishlistProducts([]);
        return;
      }

      setWishlistLoading(true);
      try {
        const productPromises = wishlist.map(id => getDoc(doc(db, 'products', id)));
        const productSnaps = await Promise.all(productPromises);
        const products = productSnaps
          .filter(snap => snap.exists())
          .map(snap => ({ id: snap.id, ...snap.data() } as Product));
        setWishlistProducts(products);
      } catch (error) {
        console.error("Error fetching wishlist products:", error);
      }
      setWishlistLoading(false);
    };

    if (user) {
      fetchWishlistProducts();
    }
  }, [wishlist, user]);

  if (loading) {
    return <div className="pt-32 text-center text-[10px] uppercase tracking-widest">Loading Account...</div>;
  }

  if (!user) {
    return (
      <div className="pt-32 pb-24 min-h-[80vh] flex flex-col items-center justify-center px-6 text-white bg-black">
        <div className="text-center max-w-md">
          <h1 className="text-4xl font-bold tracking-tighter uppercase mb-6">Your Account</h1>
          <p className="text-zinc-500 text-sm mb-12 leading-relaxed uppercase tracking-widest text-[10px]">
            Join the HATTRIX tribe to track orders, manage your wishlist, and get priority access to drops.
          </p>
          <button 
            onClick={signInWithGoogle}
            className="w-full bg-white text-black px-8 py-5 h-16 text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-4 hover:bg-zinc-200 transition-all mb-4"
          >
            <img src="https://www.google.com/favicon.ico" className="w-4 h-4" alt="" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 bg-black text-white min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6">
        <div className="flex flex-col md:flex-row gap-20">
          {/* Sidebar */}
          <aside className="w-full md:w-80 space-y-4">
            <div className="mb-16 bg-zinc-950 p-10 border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <UserIcon className="w-24 h-24" />
              </div>
              <div className="relative z-10">
                <div className="w-24 h-24 bg-zinc-900 border border-white/10 mb-8 overflow-hidden grayscale hover:grayscale-0 transition-all cursor-crosshair">
                  <img src={user.photoURL || ''} alt="" className="w-full h-full object-cover" />
                </div>
                <h2 className="text-2xl font-black tracking-tighter uppercase italic mb-2">{user.displayName || 'Member'}</h2>
                <p className="text-[10px] text-white/30 uppercase tracking-[0.3em] font-mono">{user.email}</p>
                {isAdmin && (
                  <Link to="/admin" className="inline-flex items-center gap-3 mt-8 text-[9px] uppercase tracking-[0.4em] font-black bg-brand-yellow text-white px-4 py-2 hover:bg-white hover:text-black transition-all">
                    <Shield className="w-3 h-3" /> System Admin
                  </Link>
                )}
              </div>
            </div>

            <nav className="space-y-2">
              {[
                { name: 'Mission Log', icon: Package },
                { name: 'Acquisitions', icon: ShoppingBag },
                { name: 'Secured Items', icon: Heart },
                { name: 'ID Protocol', icon: UserIcon },
              ].map((item) => (
                <button 
                  key={item.name}
                  className="w-full flex items-center gap-6 p-5 text-[10px] uppercase tracking-[0.3em] font-bold hover:bg-white hover:text-black transition-all text-left bg-zinc-900 border border-white/5"
                >
                  <item.icon className="w-4 h-4" /> {item.name}
                </button>
              ))}
              <button 
                onClick={logout}
                className="w-full flex items-center gap-6 p-5 text-[10px] uppercase tracking-[0.4em] font-black text-brand-yellow hover:bg-brand-yellow hover:text-white transition-all text-left bg-zinc-900 border border-white/5 mt-8"
              >
                <LogOut className="w-4 h-4" /> Terminate Session
              </button>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-grow">
            <div className="grid grid-cols-1 gap-10">
              <div className="bg-zinc-950 p-10 border border-white/5 group hover:border-brand-yellow transition-colors">
                <h3 className="text-[11px] uppercase tracking-[0.3em] font-black mb-12 italic border-b border-white/5 pb-4">Priority List (Secured Items)</h3>
                
                {wishlistLoading ? (
                  <div className="py-20 flex justify-center">
                    <Loader2 className="w-8 h-8 text-brand-yellow animate-spin" />
                  </div>
                ) : wishlistProducts.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    {wishlistProducts.map(product => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                ) : (
                  <div className="py-16 text-center">
                    <Heart className="w-10 h-10 text-white/5 mx-auto mb-6 group-hover:text-brand-yellow transition-colors" />
                    <p className="text-[9px] uppercase tracking-[0.3em] text-white/20 font-bold">Priority list is currently void.</p>
                    <Link to="/shop" className="inline-block mt-8 text-[9px] uppercase tracking-[0.3em] text-brand-yellow border-b border-brand-yellow pb-1 font-black">Scout for Gear</Link>
                  </div>
                )}
              </div>

              <div className="bg-zinc-950 border border-white/5 overflow-hidden">
                <div className="p-10 border-b border-white/5 bg-zinc-900/50">
                  <h3 className="text-[11px] uppercase tracking-[0.4em] font-black italic">Verification Profile</h3>
                </div>
                <div className="p-10 space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div>
                      <label className="block text-[9px] uppercase tracking-[0.3em] text-brand-yellow font-bold mb-3">Operator Alias</label>
                      <div className="text-sm font-black uppercase tracking-widest italic font-mono">{user.displayName}</div>
                    </div>
                    <div>
                      <label className="block text-[9px] uppercase tracking-[0.3em] text-brand-yellow font-bold mb-3">Communication Link</label>
                      <div className="text-sm font-black uppercase tracking-widest italic font-mono">{user.email}</div>
                    </div>
                  </div>
                  <div className="pt-10 border-t border-white/5">
                    <label className="block text-[9px] uppercase tracking-[0.3em] text-brand-yellow font-bold mb-4">Membership Tier</label>
                    <div className="text-sm font-black uppercase tracking-[0.2em] italic bg-brand-yellow text-white inline-block px-4 py-2">Artistic Flair Exclusive Member</div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}


