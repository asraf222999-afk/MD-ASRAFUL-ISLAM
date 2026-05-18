import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Heart, ShoppingBag, Truck, ShieldCheck, RotateCcw, Star, Plus, Minus, Loader2, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, getDoc, collection, query, where, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Product } from '../types';
import { formatPrice, cn } from '../lib/utils';
import ProductCard from '../components/ProductCard';
import { MOCK_PRODUCTS } from '../constants';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useAuth();
  
  const [product, setProduct] = useState<Product | null>(() => {
    return MOCK_PRODUCTS.find(p => p.id === id) || null;
  });
  const [relatedProducts, setRelatedProducts] = useState<Product[]>(() => {
    const current = MOCK_PRODUCTS.find(p => p.id === id);
    if (!current) return [];
    return MOCK_PRODUCTS.filter(p => p.category === current.category && p.id !== id).slice(0, 4);
  });
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    const fetchData = async () => {
      try {
        const productSnap = await getDoc(doc(db, 'products', id));
        let productData: Product | null = null;

        if (productSnap.exists()) {
          productData = { id: productSnap.id, ...productSnap.data() } as Product;
        } else {
          // Fallback to mock data
          const mock = MOCK_PRODUCTS.find(p => p.id === id);
          if (mock) productData = mock;
        }

        if (productData) {
          setProduct(productData);
          setSelectedSize(productData.sizes[0] || '');
          setSelectedColor(productData.colors[0] || '');
          
          // Fetch related
          try {
            const q = query(
              collection(db, 'products'), 
              where('category', '==', productData.category),
              limit(5)
            );
            const relatedSnap = await getDocs(q);
            let related = relatedSnap.docs
              .map(doc => ({ id: doc.id, ...doc.data() } as Product))
              .filter(p => p.id !== id);

            if (related.length === 0) {
              related = MOCK_PRODUCTS
                .filter(p => p.category === productData?.category && p.id !== id);
            }

            setRelatedProducts(related.slice(0, 4));
          } catch (err) {
            const related = MOCK_PRODUCTS
              .filter(p => p.category === productData?.category && p.id !== id);
            setRelatedProducts(related.slice(0, 4));
          }
        }
      } catch (error) {
        console.error("Firestore error, falling back to mock data", error);
        const mock = MOCK_PRODUCTS.find(p => p.id === id);
        if (mock) {
          setProduct(mock);
          setSelectedSize(mock.sizes[0] || '');
          setSelectedColor(mock.colors[0] || '');
          const related = MOCK_PRODUCTS
            .filter(p => p.category === mock.category && p.id !== id);
          setRelatedProducts(related.slice(0, 4));
        }
      }
      setLoading(false);
    };
    
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="pt-64 pb-24 flex items-center justify-center bg-black min-h-screen">
        <Loader2 className="w-12 h-12 text-brand-yellow animate-spin" />
      </div>
    );
  }

  if (!product) return <div className="pt-32 text-center text-white bg-black min-h-screen">Product not found.</div>;

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      alert("Please select both size and color.");
      return;
    }
    addToCart(product, quantity, selectedSize, selectedColor);
  };

  const nextImage = () => {
    setSelectedImage((prev) => (prev + 1) % product.images.length);
  };

  const prevImage = () => {
    setSelectedImage((prev) => (prev - 1 + product.images.length) % product.images.length);
  };

  const handleDragEnd = (event: any, info: any) => {
    const swipeThreshold = 50;
    if (info.offset.x < -swipeThreshold) {
      nextImage();
    } else if (info.offset.x > swipeThreshold) {
      prevImage();
    }
  };

  return (
    <div className="pt-32 pb-24 bg-black text-white relative">
      <AnimatePresence>
        {isZoomed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 cursor-zoom-out"
            onClick={() => setIsZoomed(false)}
          >
            <button 
              className="absolute top-8 right-8 w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors text-white backdrop-blur-md rounded-full"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomed(false);
              }}
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              src={product.images[selectedImage]} 
              alt={product.name}
              className="max-w-full max-h-[90vh] object-contain pointer-events-none"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-screen-2xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Image Gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse lg:flex-row gap-6">
            <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-visible scrollbar-hide pb-4 lg:pb-0">
              {product.images.map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={cn(
                    "w-20 h-24 flex-shrink-0 border transition-all cursor-pointer overflow-hidden bg-zinc-900 group/thumb relative",
                    selectedImage === idx ? "border-brand-yellow scale-105 z-10" : "border-white/10"
                  )}
                >
                  {!loadedImages[img] && (
                    <div className="absolute inset-0 bg-white/5 animate-pulse flex items-center justify-center">
                      <Loader2 className="w-4 h-4 text-white/20 animate-spin" />
                    </div>
                  )}
                  <img 
                    referrerPolicy="no-referrer"
                    loading={idx === 0 ? "eager" : "lazy"}
                    src={img} 
                    alt="" 
                    onLoad={() => setLoadedImages(prev => ({ ...prev, [img]: true }))}
                    className={cn(
                      "w-full h-full object-cover transition-all duration-500",
                      selectedImage === idx ? "grayscale-0 opacity-100" : "grayscale opacity-40 group-hover/thumb:opacity-100 group-hover/thumb:grayscale-0",
                      loadedImages[img] ? "opacity-100" : "opacity-0"
                    )} 
                  />
                </button>
              ))}
            </div>
            <div className="flex-grow aspect-[3/4] bg-zinc-900 border border-white/10 overflow-hidden relative group cursor-grab active:cursor-grabbing">
              {!loadedImages[product.images[selectedImage]] && (
                <div className="absolute inset-0 bg-white/5 animate-pulse flex items-center justify-center z-0">
                  <Loader2 className="w-8 h-8 text-brand-yellow/50 animate-spin" />
                </div>
              )}
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img 
                  onClick={() => setIsZoomed(true)}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  key={selectedImage}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={handleDragEnd}
                  onLoad={() => setLoadedImages(prev => ({ ...prev, [product.images[selectedImage]]: true }))}
                  initial={{ opacity: 0, x: 300 }}
                  animate={{ opacity: loadedImages[product.images[selectedImage]] ? 1 : 0, x: 0 }}
                  exit={{ opacity: 0, x: -300 }}
                  transition={{ 
                    x: { type: "spring", stiffness: 300, damping: 30 },
                    opacity: { duration: 0.2 }
                  }}
                  src={product.images[selectedImage]} 
                  alt={product.name}
                  className="w-full h-full object-cover grayscale-hover group-hover:scale-105 duration-1000 select-none pointer-events-auto cursor-zoom-in"
                />
              </AnimatePresence>

              {/* Navigation Arrows */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 z-20 pointer-events-none">
                <button 
                  onClick={(e) => { e.stopPropagation(); prevImage(); }}
                  className="w-12 h-12 flex items-center justify-center bg-black/50 backdrop-blur-md border border-white/10 hover:bg-brand-yellow hover:border-brand-yellow group/btn transition-all opacity-0 group-hover:opacity-100 pointer-events-auto"
                >
                  <ChevronLeft className="w-6 h-6 group-hover/btn:scale-125 transition-transform" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); nextImage(); }}
                  className="w-12 h-12 flex items-center justify-center bg-black/50 backdrop-blur-md border border-white/10 hover:bg-brand-yellow hover:border-brand-yellow group/btn transition-all opacity-0 group-hover:opacity-100 pointer-events-auto"
                >
                  <ChevronRight className="w-6 h-6 group-hover/btn:scale-125 transition-transform" />
                </button>
              </div>

              {/* Progress Bar (Visual Indicator) */}
              <div className="absolute bottom-0 left-0 w-full h-1 bg-white/5">
                <motion.div 
                  className="h-full bg-brand-yellow"
                  initial={{ width: 0 }}
                  animate={{ width: `${((selectedImage + 1) / product.images.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              
              {/* Counter */}
              <div className="absolute bottom-6 left-6 px-3 py-1 bg-black/50 backdrop-blur-md border border-white/10 text-[10px] font-mono tracking-widest font-black uppercase italic">
                {String(selectedImage + 1).padStart(2, '0')} / {String(product.images.length).padStart(2, '0')}
              </div>
            </div>
          </div>

          {/* Product Info */}
          <div className="lg:col-span-5 space-y-10">
            <div>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-brand-yellow">{product.category}</span>
                <span className="text-[10px] uppercase tracking-[0.4em] font-bold text-white/30 truncate">ID: {product.id}</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase mb-6 leading-none italic">{product.name}</h1>
              <div className="flex items-center gap-6">
                <span className="text-3xl font-mono font-bold text-white">{formatPrice(product.discountPrice || product.price)}</span>
                {product.discountPrice && (
                  <span className="text-xl font-mono text-white/30 line-through">{formatPrice(product.price)}</span>
                )}
              </div>
            </div>

            <p className="text-zinc-400 text-sm leading-relaxed border-l-2 border-brand-yellow pl-6 py-2 italic font-light">
              {product.description || "A luxury piece crafted from premium materials. This signature item represents our commitment to modern urban fashion, combining durability with sophisticated design details."}
            </p>

            {/* Variations */}
            <div className="space-y-8">
              <div>
                <h4 className="text-[11px] uppercase tracking-[0.3em] font-bold mb-6 flex justify-between">
                  Size Guide
                  <span className="font-mono text-zinc-500 font-normal">S M L XL</span>
                </h4>
                <div className="flex flex-wrap gap-3">
                  {product.sizes.map(size => (
                    <button 
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "w-14 h-14 flex items-center justify-center border font-mono text-xs transition-all",
                        selectedSize === size ? "bg-white text-black border-white" : "border-white/10 hover:border-white text-white/60"
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[11px] uppercase tracking-[0.3em] font-bold mb-6 italic">Color Palette</h4>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map(color => (
                    <button 
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={cn(
                        "px-6 py-3 flex items-center justify-center border text-[9px] uppercase tracking-[0.4em] transition-all font-bold",
                        selectedColor === color ? "bg-brand-yellow text-black border-brand-yellow shadow-lg" : "bg-transparent border-white/10 hover:border-white text-zinc-400 hover:text-white"
                      )}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-6">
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
                  className="flex-grow bg-white text-black px-8 py-4 text-xs uppercase tracking-[0.3em] font-black flex items-center justify-center gap-3 hover:bg-brand-yellow hover:text-white transition-all transform active:scale-95"
                >
                  <ShoppingBag className="w-5 h-5" /> Secure One
                </button>
                <button 
                  onClick={() => product && toggleWishlist(product.id)}
                  className={cn(
                    "p-4 border transition-all flex items-center justify-center",
                    wishlist.includes(product.id) 
                      ? "bg-brand-yellow text-white border-brand-yellow" 
                      : "border-white/10 text-white/60 hover:border-white hover:text-white"
                  )}
                  title={wishlist.includes(product.id) ? "Remove from Priority List" : "Add to Priority List"}
                >
                  <Heart className={cn("w-5 h-5", wishlist.includes(product.id) && "fill-current")} />
                </button>
              </div>
            </div>

            {/* Benefits */}
            <div className="grid grid-cols-3 gap-4 pt-12 border-t border-white/10">
              <div className="flex flex-col items-center gap-2 group opacity-50 hover:opacity-100 transition-opacity">
                <Truck className="w-5 h-5 text-brand-yellow" />
                <span className="text-[8px] uppercase tracking-[0.3em] font-bold">Fast Ship</span>
              </div>
              <div className="flex flex-col items-center gap-2 group opacity-50 hover:opacity-100 transition-opacity">
                <ShieldCheck className="w-5 h-5 text-brand-yellow" />
                <span className="text-[8px] uppercase tracking-[0.3em] font-bold">Encrypted</span>
              </div>
              <div className="flex flex-col items-center gap-2 group opacity-50 hover:opacity-100 transition-opacity">
                <RotateCcw className="w-5 h-5 text-brand-yellow" />
                <span className="text-[8px] uppercase tracking-[0.3em] font-bold">14d Return</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-40">
            <div className="flex items-center justify-between mb-16 border-b border-white/10 pb-8">
              <h2 className="text-3xl font-black tracking-tighter uppercase italic">The Nomad <span className="font-serif font-light lowercase text-zinc-500">Edit</span></h2>
              <Link to="/shop" className="text-[10px] uppercase tracking-[0.4em] font-bold text-white/40 hover:text-white transition-colors">View All</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
              {relatedProducts.map((p: Product) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

