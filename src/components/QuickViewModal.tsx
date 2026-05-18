import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Heart, Star, Minus, Plus } from 'lucide-react';
import { Product } from '../types';
import { formatPrice, cn } from '../lib/utils';
import { useCart } from '../context/CartContext';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();

  // Reset state when product changes
  React.useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0]);
      setSelectedColor(product.colors[0]);
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedSize, selectedColor);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/90 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative w-full max-w-5xl bg-black border border-white/10 overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
        >
          {/* Close Button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-50 p-2 bg-black border border-white/10 hover:border-white transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          {/* Left Content: Image Gallery Section */}
          <div className="w-full md:w-1/2 h-[40vh] md:h-auto relative bg-zinc-900 border-r border-white/10">
            <img 
              referrerPolicy="no-referrer"
              src={product.images[0]} 
              alt={product.name} 
              fetchPriority="high"
              className="w-full h-full object-cover grayscale-hover duration-1000"
            />
            <div className="absolute top-6 left-6 flex flex-col gap-2">
              {product.isNewArrival && (
                <span className="bg-white text-black text-[9px] uppercase tracking-[0.4em] px-3 py-1 font-black">Limited</span>
              )}
              {product.discountPrice && (
                <span className="bg-brand-yellow text-white text-[9px] uppercase tracking-[0.4em] px-3 py-1 font-black">Release</span>
              )}
            </div>
          </div>

          {/* Right Content: Product Details Section */}
          <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto scrollbar-hide">
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-brand-yellow">{product.category}</span>
                <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-white/30">Quick Access</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tighter uppercase italic mb-6 leading-none">
                {product.name}
              </h2>
              <div className="flex items-center gap-6">
                <span className="text-2xl font-mono font-bold text-white">
                  {formatPrice(product.discountPrice || product.price)}
                </span>
                {product.discountPrice && (
                  <span className="text-lg font-mono text-white/30 line-through">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-8">
              {/* Size Selection */}
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.4em] font-bold mb-4 text-white/50">Spec: Dimension</h4>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button 
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "w-12 h-12 flex items-center justify-center border font-mono text-[10px] transition-all",
                        selectedSize === size ? "bg-white text-black border-white" : "border-white/10 hover:border-white text-white/60"
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div>
                <h4 className="text-[10px] uppercase tracking-[0.4em] font-bold mb-4 text-white/50">Spec: Tone</h4>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <button 
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={cn(
                        "px-4 py-2 border text-[9px] uppercase tracking-[0.3em] font-black transition-all",
                        selectedColor === color ? "bg-brand-yellow text-black border-brand-yellow shadow-lg" : "bg-transparent border-white/10 hover:border-white text-zinc-400 hover:text-white"
                      )}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity and CTA */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <div className="flex items-center bg-zinc-900 border border-white/10">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-4 hover:bg-white/5 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-mono font-bold leading-none">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-4 hover:bg-white/5 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button 
                  onClick={handleAddToCart}
                  className="flex-grow bg-white text-black px-8 py-4 text-[10px] uppercase tracking-[0.4em] font-black flex items-center justify-center gap-3 hover:bg-brand-yellow hover:text-white transition-all transform active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4" /> Secure Order
                </button>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-white/5">
              <p className="text-zinc-500 text-[11px] leading-relaxed italic">
                Direct entry from the vault. This signature item features premium composite materials and our trademark artisan finish. Limited stock availability for the current season.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
