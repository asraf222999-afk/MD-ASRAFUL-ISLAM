import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../lib/utils';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { CheckCircle2, ChevronRight, CreditCard, Truck } from 'lucide-react';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: user?.displayName || '',
    address: '',
    city: '',
    country: 'USA',
    zipCode: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please sign in to place an order.");
      return;
    }
    
    setLoading(true);
    try {
      await addDoc(collection(db, 'orders'), {
        userId: user.uid,
        customerEmail: user.email,
        items: cart,
        total: cartTotal,
        status: 'pending',
        shippingAddress: formData,
        createdAt: new Date().toISOString()
      });
      
      setOrderPlaced(true);
      clearCart();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'orders');
      console.error("Error creating order:", error);
      alert("Failed to place order. Please try again.");
    }
    setLoading(false);
  };

  if (orderPlaced) {
    return (
      <div className="pt-32 pb-24 text-center min-h-[70vh] flex flex-col items-center justify-center px-6">
        <CheckCircle2 className="w-16 h-16 text-green-500 mb-8" />
        <h2 className="text-4xl font-bold tracking-tighter uppercase mb-4">Order Confirmed</h2>
        <p className="text-zinc-500 max-w-sm mb-12 uppercase text-[10px] tracking-widest leading-relaxed">
          Your order has been placed successfully. You will receive a confirmation email shortly with your tracking details.
        </p>
        <button 
          onClick={() => navigate('/profile')}
          className="bg-black text-white px-12 py-5 text-xs uppercase tracking-widest font-bold hover:bg-zinc-800 transition-all"
        >
          View My Orders
        </button>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 bg-black text-white min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-7">
            <h1 className="text-4xl font-black tracking-tighter uppercase mb-16 italic">
              Checkout <span className="font-serif font-light lowercase text-zinc-500 mx-2">/</span> <span className="text-zinc-600 font-normal">Vault</span>
            </h1>
            
            <form onSubmit={handleSubmit} className="space-y-16">
              <section>
                <h3 className="text-[10px] uppercase tracking-[0.4em] font-bold mb-10 flex items-center gap-4 text-brand-orange">
                  <Truck className="w-5 h-5" /> 01 // Shipment Protocols
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="md:col-span-2">
                    <label className="block text-[9px] uppercase tracking-[0.3em] font-bold mb-3 text-white/40">Consignee Name</label>
                    <input 
                      required 
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900 border border-white/5 px-6 py-4 text-xs tracking-widest focus:border-brand-orange outline-none transition-colors uppercase font-mono" 
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[9px] uppercase tracking-[0.3em] font-bold mb-3 text-white/40">Delivery Endpoint</label>
                    <input 
                      required 
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900 border border-white/5 px-6 py-4 text-xs tracking-widest focus:border-brand-orange outline-none transition-colors uppercase font-mono" 
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase tracking-[0.3em] font-bold mb-3 text-white/40">City Cluster</label>
                    <input 
                      required 
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900 border border-white/5 px-6 py-4 text-xs tracking-widest focus:border-brand-orange outline-none transition-colors uppercase font-mono" 
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase tracking-[0.3em] font-bold mb-3 text-white/40">Zip / Area Code</label>
                    <input 
                      required 
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900 border border-white/5 px-6 py-4 text-xs tracking-widest focus:border-brand-orange outline-none transition-colors uppercase font-mono" 
                    />
                  </div>
                </div>
              </section>

              <section>
                <h3 className="text-[10px] uppercase tracking-[0.4em] font-bold mb-10 flex items-center gap-4 text-brand-orange">
                  <CreditCard className="w-5 h-5" /> 02 // Financial Transaction
                </h3>
                <div className="p-8 border border-white/5 rounded-sm bg-zinc-950 flex items-center justify-between group hover:border-brand-orange transition-colors cursor-pointer">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-9 bg-zinc-900 border border-white/10 rounded-xs flex items-center justify-center">
                      <div className="w-8 h-5 bg-white/10 rounded-xs"></div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] italic">Encrypted Secure Pay</p>
                      <p className="text-[9px] text-white/20 uppercase tracking-[0.3em] font-mono mt-1">Status: Ready to link</p>
                    </div>
                  </div>
                  <CheckCircle2 className="w-6 h-6 text-brand-orange" />
                </div>
              </section>

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-white text-black py-6 text-[10px] uppercase tracking-[0.4em] font-black hover:bg-brand-orange hover:text-white transition-all disabled:opacity-30 transform active:scale-[0.98]"
              >
                {loading ? 'Transmitting Data...' : `Finalize Order • ${formatPrice(cartTotal)}`}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-zinc-950 border border-white/5 p-10 sticky top-32">
              <h2 className="text-[11px] uppercase tracking-[0.3em] font-bold mb-10 border-b border-white/5 pb-6 italic">Inventory Review</h2>
              <div className="space-y-8 mb-10 max-h-[40vh] overflow-y-auto pr-4 scrollbar-hide">
                {cart.map((item) => (
                  <div key={`${item.id}-${item.selectedSize}`} className="flex gap-6 group">
                    <div className="w-16 h-20 bg-zinc-900 border border-white/5 flex-shrink-0 overflow-hidden relative">
                      <img src={item.images[0]} alt="" className="w-full h-full object-cover grayscale opacity-60 group-hover:opacity-100 group-hover:grayscale-0 transition-all" />
                    </div>
                    <div className="flex-grow">
                      <h4 className="text-[10px] font-bold uppercase tracking-widest italic">{item.name}</h4>
                      <p className="text-[9px] text-white/30 uppercase tracking-[0.2em] mt-2 font-mono">SZ: {item.selectedSize} / QTY: {item.quantity}</p>
                      <p className="text-[10px] font-mono font-bold mt-2 text-brand-orange">{formatPrice((item.discountPrice || item.price) * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-6 pt-8 border-t border-white/5">
                <div className="flex justify-between text-[10px] uppercase tracking-[0.3em] text-white/40">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-[10px] uppercase tracking-[0.3em] text-white/40">
                  <span>Logistics</span>
                  <span className="font-bold text-brand-orange italic">WAIVED</span>
                </div>
                <div className="flex justify-between text-lg font-black uppercase tracking-widest pt-8 border-t border-white/10 italic">
                  <span>Grand Total</span>
                  <span className="font-mono text-white underline decoration-brand-orange decoration-2 underline-offset-8">{formatPrice(cartTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

