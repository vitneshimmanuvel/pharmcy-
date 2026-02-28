import React, { useState, useMemo } from 'react';
import { 
  ShoppingCart, Search, Plus, Minus, Trash2, X, Package, Pill, 
  ChevronRight, CheckCircle2, Download, Share2, Phone, Mail, 
  MapPin, LayoutDashboard, Receipt, Boxes, AlertTriangle, 
  TrendingUp, Users, Menu, Bell, Printer, Home, ChevronLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ALL_PRODUCTS, Product } from './data/products';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface CartItem extends Product {
  quantity: number;
}

interface InvoiceData {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  gst: number;
  total: number;
}

type View = 'home' | 'billing' | 'inventory' | 'dashboard';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | 'Medicine' | 'Surgical'>('All');
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=600';
  };

  // Billing Logic
  const filteredProducts = useMemo(() => {
    return ALL_PRODUCTS.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const product = ALL_PRODUCTS.find(p => p.id === id);
        const newQty = Math.max(0, Math.min(item.quantity + delta, product?.stock || 999));
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    const subtotal = cartTotal;
    const gst = subtotal * 0.12;
    const total = subtotal + gst;
    
    const newInvoice: InvoiceData = {
      id: `INV-${Math.floor(Math.random() * 90000) + 10000}`,
      date: new Date().toLocaleString('en-IN'),
      items: [...cart],
      subtotal,
      gst,
      total
    };

    setInvoice(newInvoice);
    setCart([]);
    setIsCartOpen(false);
  };

  const generatePDF = () => {
    if (!invoice) return;
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(5, 150, 105);
    doc.text('SHIV PHARMACEUTICALS', 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Premium Medical & Surgical Supplies', 105, 28, { align: 'center' });
    doc.text('123 Pharma Street, Medical Hub, India', 105, 33, { align: 'center' });
    doc.text('Phone: +91 98765 43210 | Email: billing@shivpharma.com', 105, 38, { align: 'center' });
    doc.line(20, 45, 190, 45);
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Invoice ID: ${invoice.id}`, 20, 55);
    doc.text(`Date: ${invoice.date}`, 190, 55, { align: 'right' });
    const tableData = invoice.items.map(item => [item.name, item.unit, `Rs. ${item.price}`, item.quantity, `Rs. ${item.price * item.quantity}`]);
    
    autoTable(doc, {
      startY: 65,
      head: [['Item Name', 'Unit', 'Price', 'Qty', 'Total']],
      body: tableData,
      headStyles: { fillColor: [5, 150, 105] },
    });
    
    const finalY = (doc as any).lastAutoTable?.finalY || 150;
    doc.text(`Subtotal: Rs. ${invoice.subtotal.toLocaleString()}`, 190, finalY + 10, { align: 'right' });
    doc.text(`GST (12%): Rs. ${invoice.gst.toLocaleString()}`, 190, finalY + 17, { align: 'right' });
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`Grand Total: Rs. ${invoice.total.toLocaleString()}`, 190, finalY + 25, { align: 'right' });
    doc.save(`Invoice_${invoice.id}.pdf`);
  };

  const shareInvoice = async () => {
    if (!invoice) return;
    const shareText = `Shiv Pharmaceuticals Invoice ${invoice.id}\nTotal: Rs. ${invoice.total.toLocaleString()}\nDate: ${invoice.date}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Shiv Pharmaceuticals Invoice',
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Invoice details copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-emerald-500 p-2 rounded-xl">
            <Pill className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">Shiv Pharma</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <SidebarLink icon={<Home />} label="Home" active={view === 'home'} onClick={() => setView('home')} />
          <SidebarLink icon={<LayoutDashboard />} label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
          <SidebarLink icon={<Receipt />} label="Billing POS" active={view === 'billing'} onClick={() => setView('billing')} />
          <SidebarLink icon={<Boxes />} label="Inventory" active={view === 'inventory'} onClick={() => setView('inventory')} />
        </nav>

        <div className="p-6 border-t border-slate-800">
          <div className="flex items-center gap-3 text-sm text-slate-400">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 font-bold">A</div>
            <div>
              <p className="text-white font-medium">Admin User</p>
              <p className="text-xs">Pharmacy Manager</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-white border-b border-slate-200 p-4 sticky top-0 z-50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Pill className="text-emerald-600 w-6 h-6" />
          <span className="font-bold text-slate-900">Shiv Pharma</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setIsCartOpen(true)} className="relative p-2 text-slate-600">
            <ShoppingCart className="w-6 h-6" />
            {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">{cartCount}</span>}
          </button>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden fixed inset-x-0 top-16 bg-white z-40 border-b border-slate-200 shadow-xl p-4 space-y-2"
          >
            <SidebarLink icon={<Home />} label="Home" active={view === 'home'} onClick={() => { setView('home'); setIsMobileMenuOpen(false); }} light />
            <SidebarLink icon={<LayoutDashboard />} label="Dashboard" active={view === 'dashboard'} onClick={() => { setView('dashboard'); setIsMobileMenuOpen(false); }} light />
            <SidebarLink icon={<Receipt />} label="Billing POS" active={view === 'billing'} onClick={() => { setView('billing'); setIsMobileMenuOpen(false); }} light />
            <SidebarLink icon={<Boxes />} label="Inventory" active={view === 'inventory'} onClick={() => { setView('inventory'); setIsMobileMenuOpen(false); }} light />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex bg-white border-b border-slate-200 h-16 items-center justify-between px-8 sticky top-0 z-30">
          <h2 className="text-xl font-bold text-slate-900 capitalize">{view}</h2>
          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search anything..." 
                className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm w-64 focus:ring-2 focus:ring-emerald-500 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="p-2 text-slate-400 hover:text-emerald-600 transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <button onClick={() => setIsCartOpen(true)} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100">
              <ShoppingCart className="w-4 h-4" />
              <span>Cart ({cartCount})</span>
            </button>
          </div>
        </header>

        <main className="p-4 md:p-8 flex-1">
          {view === 'home' && <HomeView onStartBilling={() => setView('billing')} />}
          {view === 'dashboard' && <DashboardView />}
          {view === 'billing' && (
            <div className="space-y-8">
              <div className="flex flex-wrap gap-2">
                {(['All', 'Medicine', 'Surgical'] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                      activeCategory === cat ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-white text-slate-600 border border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product) => (
                    <motion.div layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} key={product.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col">
                      <div className="aspect-video relative overflow-hidden">
                        <img src={product.image} alt={product.name} onError={handleImageError} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
                        <div className="absolute top-3 right-3">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg shadow-sm ${product.category === 'Medicine' ? 'bg-emerald-500 text-white' : 'bg-blue-500 text-white'}`}>{product.category}</span>
                        </div>
                        {product.stock < 20 && (
                          <div className="absolute bottom-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Low Stock
                          </div>
                        )}
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-slate-900 line-clamp-2 leading-tight">{product.name}</h3>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mb-4">
                          <span>{product.unit}</span>
                          <span>•</span>
                          <span className={product.stock > 0 ? 'text-emerald-600 font-medium' : 'text-red-500 font-bold'}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}</span>
                        </div>
                        <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                          <span className="text-xl font-black text-slate-900">₹{product.price}</span>
                          <button 
                            disabled={product.stock <= 0}
                            onClick={() => addToCart(product)} 
                            className={`p-2 rounded-xl transition-all shadow-sm ${product.stock > 0 ? 'bg-slate-900 text-white hover:bg-emerald-600' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}
                          >
                            <Plus className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
          {view === 'inventory' && <InventoryView />}
        </main>
      </div>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsCartOpen(false)} className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-50 shadow-2xl flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3"><ShoppingCart className="w-6 h-6 text-emerald-600" /><h2 className="text-xl font-bold text-slate-900">Billing Cart</h2></div>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X className="w-6 h-6 text-slate-400" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mb-4"><ShoppingCart className="text-slate-300 w-10 h-10" /></div>
                    <h3 className="text-lg font-medium text-slate-900">Cart is empty</h3>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        <div className="w-16 h-16 bg-slate-50 rounded-xl overflow-hidden shrink-0"><img src={item.image} alt={item.name} onError={handleImageError} className="w-full h-full object-cover" referrerPolicy="no-referrer" /></div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{item.name}</h4>
                          <p className="text-xs text-slate-500 mb-2">₹{item.price} / {item.unit}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 bg-slate-50 rounded-lg p-1">
                              <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-white rounded shadow-sm"><Minus className="w-3 h-3" /></button>
                              <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-white rounded shadow-sm"><Plus className="w-3 h-3" /></button>
                            </div>
                            <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {cart.length > 0 && (
                <div className="p-6 border-t border-slate-100 bg-slate-50">
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-sm text-slate-500"><span>Subtotal</span><span>₹{cartTotal.toLocaleString()}</span></div>
                    <div className="flex justify-between text-sm text-slate-500"><span>GST (12%)</span><span>₹{(cartTotal * 0.12).toLocaleString()}</span></div>
                    <div className="flex justify-between text-xl font-bold text-slate-900 pt-2 border-t border-slate-200"><span>Total</span><span>₹{(cartTotal * 1.12).toLocaleString()}</span></div>
                  </div>
                  <button onClick={handleCheckout} className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2">
                    Generate Bill & Invoice <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Invoice Modal */}
      <AnimatePresence>
        {invoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setInvoice(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 bg-emerald-600 text-white flex justify-between items-center">
                <div className="flex items-center gap-3"><CheckCircle2 className="w-8 h-8" /><div><h2 className="text-xl font-bold">Billing Complete</h2><p className="text-emerald-100 text-xs">Invoice {invoice.id} generated</p></div></div>
                <button onClick={() => setInvoice(null)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-6 h-6" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-8">
                <div className="flex justify-between mb-8">
                  <div><h3 className="text-2xl font-bold text-emerald-600 mb-1">SHIV PHARMACEUTICALS</h3><p className="text-slate-500 text-sm">Premium Medical & Surgical Supplies</p></div>
                  <div className="text-right"><p className="font-bold text-slate-900">{invoice.id}</p><p className="text-slate-500 text-xs">{invoice.date}</p></div>
                </div>
                <table className="w-full mb-8">
                  <thead><tr className="border-b border-slate-100 text-left text-xs font-bold text-slate-400 uppercase tracking-wider"><th className="py-3">Item</th><th className="py-3 text-center">Qty</th><th className="py-3 text-right">Price</th><th className="py-3 text-right">Total</th></tr></thead>
                  <tbody className="text-sm">
                    {invoice.items.map((item) => (
                      <tr key={item.id} className="border-b border-slate-50">
                        <td className="py-4 font-medium text-slate-900">{item.name}</td>
                        <td className="py-4 text-center text-slate-500">{item.quantity}</td>
                        <td className="py-4 text-right text-slate-500">₹{item.price}</td>
                        <td className="py-4 text-right font-bold text-slate-900">₹{(item.price * item.quantity).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex justify-end">
                  <div className="w-full max-w-xs space-y-3">
                    <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>₹{invoice.subtotal.toLocaleString()}</span></div>
                    <div className="flex justify-between text-slate-500"><span>GST (12%)</span><span>₹{invoice.gst.toLocaleString()}</span></div>
                    <div className="flex justify-between text-xl font-bold text-slate-900 pt-3 border-t border-slate-100"><span>Grand Total</span><span>₹{invoice.total.toLocaleString()}</span></div>
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-wrap gap-3 justify-end">
                <button onClick={shareInvoice} className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold hover:bg-slate-50 transition-all">
                  <Share2 className="w-4 h-4" /> Share
                </button>
                <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold hover:bg-slate-50"><Printer className="w-4 h-4" /> Print</button>
                <button onClick={generatePDF} className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800"><Download className="w-4 h-4" /> PDF</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarLink({ icon, label, active, onClick, light = false }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void, light?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
        active 
          ? (light ? 'bg-emerald-50 text-emerald-600' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20') 
          : (light ? 'text-slate-600 hover:bg-slate-50' : 'text-slate-400 hover:bg-slate-800 hover:text-white')
      }`}
    >
      {React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5' })}
      <span>{label}</span>
    </button>
  );
}

function HomeView({ onStartBilling }: { onStartBilling: () => void }) {
  const slides = [
    {
      image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbbb88?auto=format&fit=crop&q=80&w=1200',
      title: 'Advanced Pharmaceutical Solutions',
      desc: 'Leading the way in medical distribution with precision and care.'
    },
    {
      image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200',
      title: 'Premium Surgical Equipment',
      desc: 'High-quality instruments for modern healthcare facilities.'
    },
    {
      image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1200',
      title: 'Trusted Medical Partner',
      desc: 'Supporting healthcare professionals across the nation.'
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(s => (s + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-12">
      {/* Hero Carousel */}
      <div className="relative h-[400px] md:h-[500px] rounded-3xl overflow-hidden shadow-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0"
          >
            <img 
              src={slides[currentSlide].image} 
              alt={slides[currentSlide].title} 
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1587854692152-cbe660dbbb88?auto=format&fit=crop&q=80&w=1200';
              }}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/40 to-transparent flex items-center px-8 md:px-16">
              <div className="max-w-xl">
                <motion.h1 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight"
                >
                  {slides[currentSlide].title}
                </motion.h1>
                <motion.p 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="text-lg text-slate-200 mb-8"
                >
                  {slides[currentSlide].desc}
                </motion.p>
                <motion.button
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  onClick={onStartBilling}
                  className="bg-emerald-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-900/20 flex items-center gap-2"
                >
                  Start Billing Now <ChevronRight className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        
        {/* Carousel Controls */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, i) => (
            <button 
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-2 rounded-full transition-all ${currentSlide === i ? 'w-8 bg-emerald-500' : 'w-2 bg-white/50'}`}
            />
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-6">
          <div className="bg-emerald-100 p-4 rounded-2xl text-emerald-600"><TrendingUp className="w-8 h-8" /></div>
          <div><h3 className="text-2xl font-black text-slate-900">15k+</h3><p className="text-slate-500 text-sm font-bold uppercase tracking-wider">Orders Fulfilled</p></div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-6">
          <div className="bg-blue-100 p-4 rounded-2xl text-blue-600"><Users className="w-8 h-8" /></div>
          <div><h3 className="text-2xl font-black text-slate-900">500+</h3><p className="text-slate-500 text-sm font-bold uppercase tracking-wider">Hospitals Served</p></div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-6">
          <div className="bg-purple-100 p-4 rounded-2xl text-purple-600"><Boxes className="w-8 h-8" /></div>
          <div><h3 className="text-2xl font-black text-slate-900">2000+</h3><p className="text-slate-500 text-sm font-bold uppercase tracking-wider">Product SKUs</p></div>
        </div>
      </div>

      {/* About Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h2 className="text-3xl font-black text-slate-900">Why Shiv Pharmaceuticals?</h2>
          <p className="text-slate-600 leading-relaxed">
            With over two decades of experience in the medical supply chain, Shiv Pharmaceuticals stands as a pillar of reliability. We specialize in the distribution of critical care medicines, surgical instruments, and life-saving equipment.
          </p>
          <ul className="space-y-4">
            <li className="flex items-center gap-3 text-slate-700 font-bold"><CheckCircle2 className="text-emerald-500 w-5 h-5" /> 24/7 Emergency Support</li>
            <li className="flex items-center gap-3 text-slate-700 font-bold"><CheckCircle2 className="text-emerald-500 w-5 h-5" /> Temperature Controlled Logistics</li>
            <li className="flex items-center gap-3 text-slate-700 font-bold"><CheckCircle2 className="text-emerald-500 w-5 h-5" /> Certified Medical Grade Products</li>
          </ul>
        </div>
        <div className="rounded-3xl overflow-hidden shadow-xl">
          <img 
            src="https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=800" 
            alt="Medical Facility" 
            onError={(e) => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=800';
            }}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </div>
  );
}

function DashboardView() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<TrendingUp className="text-emerald-600" />} label="Total Sales Today" value="₹45,280" trend="+12.5%" />
        <StatCard icon={<Boxes className="text-blue-600" />} label="Inventory Items" value="1,240" trend="+2" />
        <StatCard icon={<AlertTriangle className="text-red-600" />} label="Low Stock Alerts" value="14" trend="-3" />
        <StatCard icon={<Users className="text-purple-600" />} label="Active Customers" value="84" trend="+5.2%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-emerald-600" /> Sales Overview</h3>
          <div className="h-64 flex items-end gap-2">
            {[40, 70, 45, 90, 65, 80, 55].map((h, i) => (
              <div key={i} className="flex-1 bg-emerald-100 rounded-t-lg relative group transition-all hover:bg-emerald-500">
                <div style={{ height: `${h}%` }} className="w-full bg-emerald-500 rounded-t-lg transition-all" />
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">₹{h * 100}</div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-red-600" /> Critical Stock Alerts</h3>
          <div className="space-y-4">
            <StockAlertItem name="Hemo Dialyser F6" stock={5} />
            <StockAlertItem name="GCSF INJ 300 MCG" stock={8} />
            <StockAlertItem name="INJ. COLISTIN 1M IU" stock={12} />
            <StockAlertItem name="BUDESONIDE INHALER" stock={15} />
          </div>
        </div>
      </div>
    </div>
  );
}

function InventoryView() {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-bold text-slate-900">Stock Management</h3>
        <button className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all">Add New Item</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <tr>
              <th className="px-6 py-4">Product Name</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Stock Level</th>
              <th className="px-6 py-4">Unit Price</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-slate-50">
            {ALL_PRODUCTS.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-bold text-slate-900">{p.name}</td>
                <td className="px-6 py-4 text-slate-500">{p.category}</td>
                <td className="px-6 py-4 font-mono">{p.stock}</td>
                <td className="px-6 py-4">₹{p.price}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                    p.stock > 50 ? 'bg-emerald-100 text-emerald-700' : p.stock > 0 ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {p.stock > 50 ? 'In Stock' : p.stock > 0 ? 'Low Stock' : 'Out of Stock'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button className="text-emerald-600 font-bold hover:underline">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, trend }: { icon: React.ReactNode, label: string, value: string, trend: string }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-slate-50 rounded-2xl">{icon}</div>
        <span className={`text-xs font-bold ${trend.startsWith('+') ? 'text-emerald-600' : 'text-red-500'}`}>{trend}</span>
      </div>
      <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{label}</p>
      <h4 className="text-2xl font-black text-slate-900">{value}</h4>
    </div>
  );
}

function StockAlertItem({ name, stock }: { name: string, stock: number }) {
  return (
    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
      <div>
        <p className="font-bold text-slate-900 text-sm">{name}</p>
        <p className="text-xs text-slate-500">Only {stock} units remaining</p>
      </div>
      <button className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-[10px] font-bold text-emerald-600 hover:bg-emerald-50 transition-all uppercase">Restock</button>
    </div>
  );
}


