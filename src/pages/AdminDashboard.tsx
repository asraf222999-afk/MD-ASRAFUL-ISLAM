import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, 
  Package, ShoppingCart, 
  Users, BarChart3, 
  Settings, Database,
  Trash2, Edit3, CheckCircle2,
  X, Image as ImageIcon,
  Upload, Loader2,
  Clock, Truck, AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, getDocs, addDoc, deleteDoc, doc, setDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { toast } from 'react-hot-toast';
import { db, storage } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreUtils';
import { MOCK_PRODUCTS, CATEGORIES } from '../constants';
import { Product, Order } from '../types';
import { formatPrice, cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { isAdmin, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'customers' | 'stats'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const productsSnap = await getDocs(collection(db, 'products'));
      const productsData = productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(productsData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      const ordersSnap = await getDocs(collection(db, 'orders'));
      const ordersData = ordersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setOrders(ordersData);
    } catch (error) {
      console.error("Error fetching admin data:", error);
      // We don't throw here to ensure setLoading(false) runs
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingImage(true);
    const fileList = Array.from(files);
    const newUrls: string[] = [];

    try {
      for (const file of fileList) {
        const fileObj = file as File;
        const fileExt = fileObj.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const storageRef = ref(storage, `products/${fileName}`);
        
        await uploadBytes(storageRef, fileObj);
        const downloadUrl = await getDownloadURL(storageRef);
        newUrls.push(downloadUrl);
      }

      setEditingProduct(prev => ({
        ...prev,
        images: [...(prev?.images || []), ...newUrls]
      }));
    } catch (error) {
      console.error("Error uploading images:", error);
      alert("Failed to upload images. Check Firebase Storage rules.");
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (index: number) => {
    setEditingProduct(prev => ({
      ...prev,
      images: prev?.images?.filter((_, i) => i !== index) || []
    }));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    
    const loadingToast = toast.loading(editingProduct.id ? "Updating product..." : "Creating product...");
    setIsSaving(true);
    try {
      const { id, ...restOfProduct } = editingProduct;
      const productData = {
        ...restOfProduct,
        price: Number(editingProduct.price),
        stock: Number(editingProduct.stock),
        discountPrice: editingProduct.discountPrice ? Number(editingProduct.discountPrice) : undefined,
        images: editingProduct.images || [],
        sizes: editingProduct.sizes || ['OS'],
        colors: editingProduct.colors || ['Black'],
        createdAt: editingProduct.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (id) {
        await setDoc(doc(db, 'products', id), productData);
      } else {
        await addDoc(collection(db, 'products'), productData);
      }
      
      setIsModalOpen(false);
      setEditingProduct(null);
      fetchData();
      toast.success(id ? "Product updated" : "Product created", { id: loadingToast });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${editingProduct.id || 'new'}`);
      console.error("Error saving product:", error);
      toast.error("Failed to save product", { id: loadingToast });
    }
    setIsSaving(false);
  };

  const seedData = async () => {
    setIsSeeding(true);
    try {
      for (const product of MOCK_PRODUCTS) {
        const productRef = doc(db, 'products', product.id);
        await setDoc(productRef, product);
      }
      alert("Database seeded successfully!");
      fetchData();
    } catch (error) {
      console.error("Error seeding data:", error);
      alert("Failed to seed data.");
    }
    setIsSeeding(false);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteDoc(doc(db, 'products', id));
        fetchData();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
      }
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    const loadingToast = toast.loading("Updating status...");
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      toast.success(`Order #${orderId.slice(0, 8)} mark as ${newStatus}`, { id: loadingToast });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      console.error("Error updating order status:", error);
      toast.error("Failed to update status", { id: loadingToast });
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-amber-500/10 text-amber-600 border-amber-200/50';
      case 'processing': return 'bg-sky-500/10 text-sky-600 border-sky-200/50';
      case 'shipped': return 'bg-indigo-500/10 text-indigo-600 border-indigo-200/50';
      case 'delivered': return 'bg-emerald-500/10 text-emerald-600 border-emerald-200/50';
      case 'cancelled': return 'bg-rose-500/10 text-rose-600 border-rose-200/50';
      default: return 'bg-zinc-100 text-zinc-600 border-zinc-200';
    }
  };

  const getStatusIcon = (status: Order['status']) => {
    const iconClass = "w-3.5 h-3.5";
    switch (status) {
      case 'pending': return <Clock className={iconClass} />;
      case 'processing': return <Loader2 className={cn(iconClass, "animate-spin")} />;
      case 'shipped': return <Truck className={iconClass} />;
      case 'delivered': return <CheckCircle2 className={iconClass} />;
      case 'cancelled': return <AlertCircle className={iconClass} />;
      default: return null;
    }
  };

  if (authLoading) return <div className="pt-32 text-center">Checking credentials...</div>;
  if (!isAdmin) return <div className="pt-32 text-center text-red-500 font-bold">ACCESS DENIED. ADMIN ONLY.</div>;

  return (
    <div className="pt-20 min-h-screen bg-zinc-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-black text-white p-8 flex flex-col gap-8 flex-shrink-0">
        <h2 className="text-xl font-bold tracking-tighter uppercase mb-8">ADMIN PORTAL</h2>
        <nav className="space-y-4">
          <button 
            onClick={() => setActiveTab('stats')}
            className={cn(
              "w-full flex items-center gap-4 text-[10px] uppercase tracking-widest p-4 transition-all",
              activeTab === 'stats' ? "bg-white text-black font-bold" : "hover:bg-zinc-900"
            )}
          >
            <BarChart3 className="w-4 h-4" /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={cn(
              "w-full flex items-center gap-4 text-[10px] uppercase tracking-widest p-4 transition-all",
              activeTab === 'products' ? "bg-white text-black font-bold" : "hover:bg-zinc-900"
            )}
          >
            <Package className="w-4 h-4" /> Products
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={cn(
              "w-full flex items-center gap-4 text-[10px] uppercase tracking-widest p-4 transition-all",
              activeTab === 'orders' ? "bg-white text-black font-bold" : "hover:bg-zinc-900"
            )}
          >
            <ShoppingCart className="w-4 h-4" /> Orders
          </button>
        </nav>

        <div className="mt-auto space-y-4">
          <button 
            onClick={seedData}
            disabled={isSeeding}
            className="w-full flex items-center gap-4 text-[10px] uppercase tracking-widest p-4 border border-zinc-800 hover:border-white transition-all disabled:opacity-50"
          >
            <Database className="w-4 h-4" /> {isSeeding ? 'Seeding...' : 'Seed Data'}
          </button>
          <button className="w-full flex items-center gap-4 text-[10px] uppercase tracking-widest p-4 border border-zinc-800 hover:border-white transition-all">
            <Settings className="w-4 h-4" /> Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-12 overflow-y-auto">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-bold tracking-tighter uppercase mb-2">
              {activeTab === 'products' && 'Product Inventory'}
              {activeTab === 'orders' && 'Order Management'}
              {activeTab === 'stats' && 'Performance Overview'}
            </h1>
            <p className="text-zinc-400 text-xs uppercase tracking-widest font-medium">Administrator Dashboard</p>
          </div>
          {activeTab === 'products' && (
            <button 
              onClick={() => {
                setEditingProduct({
                  name: '',
                  description: '',
                  price: 0,
                  category: CATEGORIES[1],
                  images: [],
                  stock: 0,
                  sizes: ['OS'],
                  colors: ['Black']
                });
                setIsModalOpen(true);
              }}
              className="bg-black text-white px-8 py-4 text-xs uppercase tracking-widest font-bold flex items-center gap-2 hover:bg-zinc-800 transition-colors"
            >
              <Plus className="w-4 h-4" /> Add New Product
            </button>
          )}
        </header>

        {activeTab === 'products' && (
          <div className="bg-white rounded-sm border border-zinc-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
              <div className="relative w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input 
                  type="text" 
                  placeholder="SEARCH INVENTORY..." 
                  className="pl-10 pr-4 py-2 bg-white border border-zinc-200 text-[10px] uppercase tracking-widest w-full outline-none focus:border-black"
                />
              </div>
              <div className="flex gap-4">
                <select className="bg-white border border-zinc-200 text-[10px] uppercase tracking-widest font-bold px-4 py-2 outline-none">
                  <option>All Categories</option>
                </select>
              </div>
            </div>
            <table className="w-full text-left">
              <thead className="bg-zinc-50 border-b border-zinc-100 italic">
                <tr>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Product</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Category</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Price</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Stock</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Status</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {products.length > 0 ? products.map(product => (
                  <tr key={product.id} className="hover:bg-zinc-50/50">
                    <td className="p-6 flex items-center gap-4">
                      <div className="w-12 h-16 bg-zinc-100 rounded-sm overflow-hidden flex-shrink-0">
                        <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <div className="text-sm font-bold uppercase tracking-tight">{product.name}</div>
                        <div className="text-[10px] text-zinc-400 uppercase tracking-widest">ID: {product.id}</div>
                      </div>
                    </td>
                    <td className="p-6 text-[10px] uppercase tracking-widest font-bold text-zinc-500">{product.category}</td>
                    <td className="p-6 font-bold">{formatPrice(product.price)}</td>
                    <td className="p-6">
                      <span className={cn(
                        "text-[10px] font-bold uppercase py-1 px-2 rounded-sm",
                        product.stock < 5 ? "bg-red-50 text-red-600" : "bg-zinc-100 text-zinc-600"
                      )}>
                        {product.stock} in stock
                      </span>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-[10px] uppercase tracking-widest font-bold">Active</span>
                      </div>
                    </td>
                    <td className="p-6 text-right space-x-4">
                      <button 
                        onClick={() => {
                          setEditingProduct(product);
                          setIsModalOpen(true);
                        }}
                        className="text-zinc-400 hover:text-black transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-zinc-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="p-24 text-center text-zinc-400 uppercase tracking-widest text-xs">
                      {loading ? 'Fetching products...' : 'No products found. Seed the database to start.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white rounded-sm border border-zinc-200 overflow-hidden shadow-sm">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
              <div className="relative w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input 
                  type="text" 
                  placeholder="SEARCH ORDERS..." 
                  className="pl-10 pr-4 py-2 bg-white border border-zinc-200 text-[10px] uppercase tracking-widest w-full outline-none focus:border-black"
                />
              </div>
              <div className="flex gap-4">
                <select className="bg-white border border-zinc-200 text-[10px] uppercase tracking-widest font-bold px-4 py-2 outline-none">
                  <option>All Statuses</option>
                </select>
              </div>
            </div>
            <table className="w-full text-left">
              <thead className="bg-zinc-50 border-b border-zinc-100 italic">
                <tr>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Order ID</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Customer</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Items</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Total</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold">Status</th>
                  <th className="p-6 text-[10px] uppercase tracking-widest font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {orders.length > 0 ? orders.map(order => (
                  <tr key={order.id} className="hover:bg-zinc-50/50">
                    <td className="p-6">
                      <div className="text-[10px] font-black uppercase tracking-widest">#{order.id.slice(0, 8)}</div>
                      <div className="text-[8px] text-zinc-400 uppercase tracking-widest">{new Date(order.createdAt).toLocaleString()}</div>
                    </td>
                    <td className="p-6">
                      <div className="text-sm font-bold uppercase tracking-tight">{order.shippingAddress.fullName}</div>
                      <div className="text-[10px] text-zinc-400 lowercase tracking-widest">{order.customerEmail}</div>
                    </td>
                    <td className="p-6">
                      <div className="text-[10px] uppercase tracking-widest font-bold">
                        {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
                      </div>
                      <div className="text-[8px] text-zinc-400 uppercase tracking-widest truncate max-w-[150px]">
                        {order.items.map(i => i.name).join(', ')}
                      </div>
                    </td>
                    <td className="p-6 font-bold">{formatPrice(order.total)}</td>
                    <td className="p-6">
                      <div className={cn(
                        "inline-flex items-center gap-2.5 px-4 py-2 rounded-full border text-[9px] font-black uppercase tracking-widest shadow-sm",
                        getStatusColor(order.status)
                      )}>
                        {getStatusIcon(order.status)}
                        {order.status}
                      </div>
                    </td>
                    <td className="p-6 text-right">
                      <select 
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as Order['status'])}
                        className="bg-zinc-100 border border-zinc-200 text-[8px] uppercase tracking-widest font-black px-3 py-2 rounded-sm outline-none focus:border-black cursor-pointer"
                      >
                        <option value="pending">Mark Pending</option>
                        <option value="processing">Mark Processing</option>
                        <option value="shipped">Mark Shipped</option>
                        <option value="delivered">Mark Delivered</option>
                        <option value="cancelled">Mark Cancelled</option>
                      </select>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="p-24 text-center text-zinc-400 uppercase tracking-widest text-xs">
                      {loading ? 'Fetching orders...' : 'No orders found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { label: 'Total Revenue', value: '$12,450', change: '+12%', icon: BarChart3 },
              { label: 'Active Orders', value: '48', change: '+5', icon: ShoppingCart },
              { label: 'Total Customers', value: '1,240', change: '+82', icon: Users },
              { label: 'Average Order', value: '$245', change: '-3%', icon: Package },
            ].map((stat, i) => (
              <div key={i} className="bg-white p-8 border border-zinc-200 rounded-sm">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-zinc-50 rounded-sm">
                    <stat.icon className="w-5 h-5 text-black" />
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-1 rounded",
                    stat.change.startsWith('+') ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                  )}>{stat.change}</span>
                </div>
                <h3 className="text-xs uppercase tracking-widest font-bold text-zinc-400 mb-2">{stat.label}</h3>
                <p className="text-3xl font-bold tracking-tighter uppercase">{stat.value}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Product Management Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl max-h-full bg-white shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 border-b border-zinc-100 flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold tracking-tighter uppercase italic">{editingProduct?.id ? 'Edit Product' : 'Add New Product'}</h2>
                  <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">System Inventory Entry</p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="flex-grow overflow-y-auto p-8 lg:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-400">Product Designation</label>
                      <input 
                        required
                        type="text" 
                        value={editingProduct?.name || ''}
                        onChange={(e) => setEditingProduct(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full bg-zinc-50 border-b-2 border-zinc-200 focus:border-black py-4 px-2 text-sm font-bold uppercase tracking-tight outline-none transition-colors"
                        placeholder="EX: STEALTH SNAPBACK"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-400">Category</label>
                        <select 
                          value={editingProduct?.category || ''}
                          onChange={(e) => setEditingProduct(prev => ({ ...prev, category: e.target.value }))}
                          className="w-full bg-zinc-50 border-b-2 border-zinc-200 focus:border-black py-4 px-2 text-sm font-bold uppercase tracking-tight outline-none transition-colors"
                        >
                          {CATEGORIES.slice(1).map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-400">Supply Count (Stock)</label>
                        <input 
                          required
                          type="number" 
                          value={editingProduct?.stock || 0}
                          onChange={(e) => setEditingProduct(prev => ({ ...prev, stock: Number(e.target.value) }))}
                          className="w-full bg-zinc-50 border-b-2 border-zinc-200 focus:border-black py-4 px-2 text-sm font-bold uppercase tracking-tight outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-400">Price (৳)</label>
                        <input 
                          required
                          type="number" 
                          value={editingProduct?.price || 0}
                          onChange={(e) => setEditingProduct(prev => ({ ...prev, price: Number(e.target.value) }))}
                          className="w-full bg-zinc-50 border-b-2 border-zinc-200 focus:border-black py-4 px-2 text-sm font-bold uppercase tracking-tight outline-none transition-colors"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-400">Sale Price (Optional)</label>
                        <input 
                          type="number" 
                          value={editingProduct?.discountPrice || ''}
                          onChange={(e) => setEditingProduct(prev => ({ ...prev, discountPrice: Number(e.target.value) || undefined }))}
                          className="w-full bg-zinc-50 border-b-2 border-zinc-200 focus:border-black py-4 px-2 text-sm font-bold uppercase tracking-tight outline-none transition-colors"
                          placeholder="EX: 40"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-400">Intel Summary (Description)</label>
                      <textarea 
                        required
                        rows={4}
                        value={editingProduct?.description || ''}
                        onChange={(e) => setEditingProduct(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full bg-zinc-50 border-2 border-zinc-100 p-4 text-xs font-medium leading-relaxed outline-none focus:border-black transition-colors resize-none"
                        placeholder="ENTER PRODUCT DETAILS..."
                      />
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="space-y-4">
                      <label className="text-[10px] uppercase tracking-[0.3em] font-black text-zinc-400">Visual Assets (Images)</label>
                      
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        {editingProduct?.images?.map((img, idx) => (
                          <div key={idx} className="relative aspect-[3/4] group">
                            <img src={img} alt="" className="w-full h-full object-cover rounded-sm border border-zinc-100" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              {idx === 0 && <span className="absolute top-1 left-1 bg-brand-red text-white text-[6px] px-1 py-0.5 rounded-sm uppercase font-bold">Main</span>}
                              <button 
                                type="button"
                                onClick={() => removeImage(idx)}
                                className="p-1.5 bg-brand-red text-white rounded-full hover:scale-110 transition-transform"
                                title="Remove Image"
                              >
                                <Trash2 className="w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                        {(editingProduct?.images?.length || 0) < 6 && (
                          <label className={cn(
                            "aspect-[3/4] border-2 border-dashed border-zinc-200 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all rounded-sm",
                            uploadingImage ? "bg-zinc-50 border-zinc-300" : "hover:border-black hover:bg-zinc-50"
                          )}>
                            <input 
                              type="file" 
                              multiple 
                              accept="image/*" 
                              className="hidden" 
                              onChange={handleImageUpload}
                              disabled={uploadingImage}
                            />
                            {uploadingImage ? (
                              <div className="flex flex-col items-center gap-2">
                                <Loader2 className="w-6 h-6 animate-spin text-brand-red" />
                                <span className="text-[8px] uppercase tracking-widest font-black text-brand-red">Syncing...</span>
                              </div>
                            ) : (
                              <>
                                <Upload className="w-6 h-6 text-zinc-400" />
                                <span className="text-[8px] uppercase tracking-widest font-black text-zinc-400">Add Assets</span>
                              </>
                            )}
                          </label>
                        )}
                      </div>
                      <p className="text-[8px] text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                        <Database className="w-3 h-3" /> External Cloud Storage Interface 
                        <span className="text-zinc-300 ml-auto">{(editingProduct?.images?.length || 0)} / 6</span>
                      </p>
                    </div>

                    <div className="pt-8 border-t border-zinc-100 flex gap-4">
                      <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="flex-grow bg-zinc-100 text-zinc-500 py-5 text-[10px] uppercase tracking-[0.4em] font-black hover:bg-zinc-200 transition-all"
                      >
                        Abort
                      </button>
                      <button 
                        type="submit"
                        disabled={isSaving || uploadingImage}
                        className="flex-grow bg-black text-white py-5 text-[10px] uppercase tracking-[0.4em] font-black hover:bg-zinc-800 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {isSaving && <Loader2 className="w-3 h-3 animate-spin" />}
                        {editingProduct?.id ? 'Deploy Update' : 'Initialize Product'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

