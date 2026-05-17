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
        whileHover={{ y: -10 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="group relative bg-black border border-white/5 hover:border-brand-yellow/30 transition-colors duration-500"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Link to={`/product/${product.id}`}>
          <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900 border-b border-white/5">
            <div className="absolute inset-0 bg-brand-yellow/0 group-hover:bg-brand-yellow/5 transition-colors duration-700 z-1" />
            <img 
              src={product.images[0]} 
              alt={product.name}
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

            {/* Quick Actions overlay */}
            <div 
              className={cn(
                "absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-4",
                "z-10"
              )}
              onClick={(e) => e.preventDefault()}
            >
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowQuickView(true)}
                className="bg-white text-black p-3 rounded-full hover:bg-white hover:text-brand-yellow transition-colors"
                title="Quick View"
              >
                <Eye className="w-5 h-5" />
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => addToCart(product, 1, product.sizes[0], product.colors[0])}
                className="bg-white text-black p-3 rounded-full hover:bg-brand-yellow hover:text-white transition-colors"
                title="Add to Cart"
              >
                <ShoppingBag className="w-5 h-5" />
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => toggleWishlist(product.id)}
                className={cn(
                  "p-3 rounded-full transition-colors",
                  isWishlisted 
                    ? "bg-brand-yellow text-white" 
                    : "bg-white text-black hover:bg-zinc-200"
                )}
                title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
              >
                <Heart className={cn("w-5 h-5", isWishlisted && "fill-current")} />
              </motion.button>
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

