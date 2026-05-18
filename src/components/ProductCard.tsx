import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';
import { formatPrice } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import QuickViewModal from './QuickViewModal';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showQuickView, setShowQuickView] = useState(false);
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useAuth();

  const isWishlisted = wishlist.includes(product.id);

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        whileHover={{ y: -12 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="group relative bg-black border border-white/5 hover:border-brand-yellow/40 hover:shadow-[0_20px_40px_-15px_rgba(253,207,0,0.3)] transition-all duration-500"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Link to={`/product/${product.id}`}>
          <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900 border-b border-white/5">
            <div className="absolute inset-0 bg-brand-yellow/0 group-hover:bg-brand-yellow/5 transition-colors duration-700 z-1" />
            <img 
              referrerPolicy="no-referrer"
              src={product.images[0]} 
              alt={product.name}
              fetchPriority="high"
              className={cn(
                "object-cover w-full h-full grayscale-hover duration-1000 ease-out",
                isHovered ? "scale-110" : "scale-100"
              )}
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
              {product.isNewArrival && (
                <span className="bg-white text-black text-[9px] uppercase tracking-[0.2em] px-2 py-1 font-bold">New</span>
              )}
              {product.discountPrice && (
                <span className="bg-brand-yellow text-white text-[9px] uppercase tracking-[0.2em] px-2 py-1 font-bold">Sale</span>
              )}
            </div>

            {/* Transparent overlay for the whole image on hover */}
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10 pointer-events-none" />

            {/* Top Right Actions */}
            <div 
              className="absolute top-4 right-4 flex flex-col gap-2 z-20"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
            >
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => toggleWishlist(product.id)}
                className={cn(
                  "opacity-0 translate-x-4 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500 ease-out",
                  "p-2.5 rounded-full shadow-2xl",
                  isWishlisted 
                    ? "bg-brand-yellow text-black" 
                    : "bg-white text-black hover:bg-zinc-100 hover:text-brand-yellow"
                )}
                title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
              >
                <Heart className={cn("w-4 h-4", isWishlisted && "fill-current")} />
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => addToCart(product, 1, product.sizes[0], product.colors[0])}
                className="opacity-0 translate-x-4 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500 ease-out delay-75 bg-brand-yellow text-black p-2.5 rounded-full hover:bg-white hover:text-black shadow-2xl"
                title="Add to Cart"
              >
                <ShoppingBag className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Quick View Button at Bottom */}
            <div 
              className="absolute inset-x-0 bottom-0 p-4 z-20 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
            >
              <button 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowQuickView(true);
                }}
                className="w-full bg-white text-black py-3.5 text-[10px] uppercase tracking-[0.2em] font-black hover:bg-brand-yellow transition-colors flex items-center justify-center gap-2 shadow-xl"
              >
                <Eye className="w-4 h-4" />
                Quick View
              </button>
            </div>
          </div>
        </Link>


        <div className="p-4 bg-zinc-950">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-[9px] uppercase tracking-[0.2em] text-white/40 font-medium">{product.category}</h3>
          </div>
          <Link to={`/product/${product.id}`} className="block text-xs uppercase tracking-widest font-bold hover:text-brand-yellow transition-colors mb-2 truncate">
            {product.name}
          </Link>
          <div className="mt-auto">
            {product.discountPrice ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-mono font-bold text-brand-yellow">{formatPrice(product.discountPrice)}</span>
                <span className="text-[10px] font-mono text-white/30 line-through">{formatPrice(product.price)}</span>
              </div>
            ) : (
              <span className="text-sm font-mono font-bold">{formatPrice(product.price)}</span>
            )}
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showQuickView && (
          <QuickViewModal 
            product={product} 
            onClose={() => setShowQuickView(false)} 
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default ProductCard;

