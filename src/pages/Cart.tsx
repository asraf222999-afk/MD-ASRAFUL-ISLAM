import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/utils';
import { motion } from 'motion/react';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal, itemCount } = useCart();

  if (itemCount === 0) {
    return (
      <div className="pt-32 pb-24 text-center min-h-[70vh] flex flex-col items-center justify-center px-6">
        <div className="w-24 h-24 bg-zinc-50 rounded-full flex items-center justify-center mb-8">
          <ShoppingBag className="w-10 h-10 text-zinc-300" />
        </div>
        <h2 className="text-3xl font-bold tracking-tighter uppercase mb-4">Your Bag is Empty</h2>
        <p className="text-zinc-500 max-w-xs mb-8 uppercase text-[10px] tracking-widest">
          Looks like you haven't added anything to your cart yet.
        </p>
        <Link 
          to="/shop" 
          className="bg-black text-white px-12 py-5 text-xs uppercase tracking-widest font-bold hover:bg-zinc-800 transition-all"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 bg-black text-white min-h-screen">
      <div className="max-w-screen-2xl mx-auto px-6">
        <h1 className="text-5xl font-black tracking-tighter uppercase mb-20 italic">Shopping <span className="font-serif font-light lowercase text-zinc-500">Cart</span></h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-8 space-y-12">
            {cart.map((item) => (
              <motion.div 
                layout
                key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                className="flex gap-8 pb-12 border-b border-white/5 last:border-0"
              >
                <div className="w-24 h-32 md:w-40 md:h-52 bg-zinc-900 border border-white/5 overflow-hidden flex-shrink-0 relative group">
                  <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover grayscale-hover group-hover:scale-105 duration-1000" />
                </div>
                <div className="flex-grow flex flex-col pt-2">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-[9px] uppercase tracking-[0.4em] text-brand-yellow font-bold mb-2">{item.category}</h3>
                      <Link to={`/product/${item.id}`} className="text-xl font-bold uppercase tracking-tight hover:text-brand-yellow transition-colors italic">
                        {item.name}
                      </Link>
                    </div>
                    <span className="font-mono text-lg font-bold">{formatPrice(item.discountPrice || item.price)}</span>
                  </div>
                  
                  <div className="flex gap-4 mb-8">
                    <span className="text-[9px] uppercase tracking-[0.2em] bg-zinc-900 px-3 py-1.5 border border-white/5 text-white/60 font-mono">Size: {item.selectedSize}</span>
                    <span className="text-[9px] uppercase tracking-[0.2em] bg-zinc-900 px-3 py-1.5 border border-white/5 text-white/60 font-mono italic">Tone: {item.selectedColor}</span>
                  </div>

                  <div className="mt-auto flex justify-between items-center">
                    <div className="flex items-center bg-zinc-900 border border-white/5">
                      <button 
                        onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                        className="p-3 hover:bg-white/5 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-12 text-center text-xs font-mono font-bold">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                        className="p-3 hover:bg-white/5 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id, item.selectedSize, item.selectedColor)}
                      className="text-white/20 hover:text-red-500 transition-colors p-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-4 lg:sticky lg:top-32 h-fit space-y-10 bg-zinc-950 border border-white/5 p-10 rounded-sm">
            <h2 className="text-xl font-black uppercase tracking-widest mb-10 italic">Summary</h2>
            <div className="space-y-6">
              <div className="flex justify-between text-white/40 text-[10px] uppercase tracking-[0.3em] font-medium">
                <span>Subtotal ({itemCount} items)</span>
                <span className="font-mono">{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-white/40 text-[10px] uppercase tracking-[0.3em] font-medium">
                <span>Shipping</span>
                <span className="text-brand-yellow font-bold font-mono italic">FREE</span>
              </div>
              <div className="pt-8 border-t border-white/5 flex justify-between items-end">
                <span className="text-xs uppercase tracking-[0.3em] font-black italic">Total Due</span>
                <span className="text-3xl font-mono font-black text-white">{formatPrice(cartTotal)}</span>
              </div>
            </div>

            <div className="space-y-6 pt-6">
              <Link 
                to="/checkout" 
                className="w-full bg-white text-black py-5 text-[10px] uppercase tracking-[0.4em] font-black flex items-center justify-center gap-2 hover:bg-brand-yellow hover:text-white transition-all transform active:scale-95"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-[8px] text-white/20 text-center uppercase tracking-[0.3em] leading-relaxed font-medium">
                Duties calculated at shipping. Secure vault encryption enabled.
              </p>
            </div>
            
            <div className="pt-10 border-t border-white/5">
              <div className="flex items-center gap-4 text-[9px] text-white/30 uppercase tracking-[0.3em] font-bold mb-6">
                <ShoppingBag className="w-4 h-4 text-brand-yellow" /> Vault Secure Payment
              </div>
              <div className="grid grid-cols-4 gap-3 opacity-30 group-hover:opacity-60 transition-opacity">
                <div className="aspect-[3/2] bg-zinc-900 border border-white/10 rounded-xs"></div>
                <div className="aspect-[3/2] bg-zinc-900 border border-white/10 rounded-xs"></div>
                <div className="aspect-[3/2] bg-zinc-900 border border-white/10 rounded-xs"></div>
                <div className="aspect-[3/2] bg-zinc-900 border border-white/10 rounded-xs"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

