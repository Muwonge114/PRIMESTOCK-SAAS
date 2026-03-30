import React, { useState, useMemo } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  User, 
  CreditCard,
  X,
  Receipt,
  Package,
  Tag,
  Filter,
  ChevronRight,
  Banknote,
  Smartphone
} from 'lucide-react';
import { useInventory } from '../../hooks/useInventory';
import { usePOS } from '../../hooks/usePOS';
import { formatUGX } from '../../utils/format';
import { cn } from '../../lib/utils';
import { PAYMENT_METHODS } from '../../constants';

export default function POS() {
  const { products, isLoading } = useInventory();
  const { 
    cart, 
    addToCart, 
    removeFromCart, 
    updateQuantity, 
    subtotal, 
    total, 
    discount, 
    setDiscount, 
    processSale,
    clearCart
  } = usePOS();

  const [search, setSearch] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'cart'>('products');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category || 'Uncategorized'));
    return ['All', ...Array.from(cats)];
  }, [products]);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || (p.category || 'Uncategorized') === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCompleteSale = async (method: string) => {
    const sale = await processSale(method);
    if (sale) {
      setShowPayment(false);
      setActiveTab('products');
    }
  };

  const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] lg:h-[calc(100vh-160px)] overflow-hidden">
      {/* Mobile Tabs */}
      <div className="lg:hidden flex border-b border-border bg-white sticky top-0 z-10">
        <button 
          onClick={() => setActiveTab('products')}
          className={cn(
            "flex-1 py-4 font-bold text-sm transition-colors relative",
            activeTab === 'products' ? "text-accent" : "text-text-muted"
          )}
        >
          Products
          {activeTab === 'products' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-accent" />}
        </button>
        <button 
          onClick={() => setActiveTab('cart')}
          className={cn(
            "flex-1 py-4 font-bold text-sm transition-colors relative flex items-center justify-center gap-2",
            activeTab === 'cart' ? "text-accent" : "text-text-muted"
          )}
        >
          Cart
          {cartItemCount > 0 && (
            <span className="bg-accent text-white text-[10px] px-1.5 py-0.5 rounded-full">
              {cartItemCount}
            </span>
          )}
          {activeTab === 'cart' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-accent" />}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden p-4 lg:p-0">
        {/* Product Grid Section */}
        <div className={cn(
          "flex-1 flex flex-col gap-4 min-h-0",
          activeTab !== 'products' && "hidden lg:flex"
        )}>
          {/* Search and Filters */}
          <div className="space-y-4">
            <div className="card p-3 flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <input 
                  type="text" 
                  placeholder="Search products..." 
                  className="input pl-10 py-2.5 text-base w-full"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button className="btn btn-secondary py-2.5 px-4 gap-2 w-full sm:w-auto text-sm">
                <User size={18} />
                <span className="hidden sm:inline">Select Customer</span>
                <span className="sm:hidden">Customer</span>
              </button>
            </div>

            {/* Category Filter */}
            <div className="flex overflow-x-auto pb-2 gap-2 no-scrollbar">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border",
                    selectedCategory === cat 
                      ? "bg-accent border-accent text-white shadow-md shadow-accent/20" 
                      : "bg-white border-border text-text-muted hover:border-accent/50"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Products Scrollable Area */}
          <div className="flex-1 overflow-y-auto pr-1">
            {isLoading ? (
              <div className="h-full flex items-center justify-center py-20">
                <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-text-muted opacity-50 py-20">
                <Package size={48} className="mb-4" />
                <p className="font-bold">No products found</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {filteredProducts.map(product => (
                  <button 
                    key={product.id}
                    onClick={() => addToCart(product)}
                    className="card p-3 sm:p-4 text-left hover:border-accent hover:shadow-lg transition-all group relative overflow-hidden flex flex-col h-full"
                  >
                    <div className="w-full aspect-square bg-surface-alt rounded-lg mb-3 flex items-center justify-center text-primary font-bold text-xl sm:text-2xl group-hover:scale-105 transition-transform shrink-0">
                      {product.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-primary truncate text-sm sm:text-base leading-tight">{product.name}</p>
                      <p className="text-accent font-bold mt-1 text-sm sm:text-base">{formatUGX(product.sellingPrice)}</p>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                      <span className={cn(
                        "text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded",
                        product.currentStock <= product.minStock ? "bg-danger/10 text-danger" : "bg-accent/10 text-accent"
                      )}>
                        {product.currentStock} in stock
                      </span>
                      <span className="text-[9px] sm:text-[10px] text-text-muted font-bold uppercase">{product.unit}</span>
                    </div>
                    
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex">
                      <div className="w-8 h-8 bg-accent text-white rounded-full flex items-center justify-center shadow-lg">
                        <Plus size={18} />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Cart / Checkout Section */}
        <div className={cn(
          "w-full lg:w-[380px] xl:w-[420px] flex flex-col min-h-0",
          activeTab !== 'cart' && "hidden lg:flex"
        )}>
          <div className="card flex-1 flex flex-col p-0 overflow-hidden border-accent/20">
            <div className="p-4 border-b border-border flex items-center justify-between bg-primary text-white shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingCart size={20} />
                <h3 className="font-bold">Current Cart</h3>
              </div>
              <span className="bg-accent text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                {cartItemCount} Items
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-text-muted opacity-30 py-20">
                  <ShoppingCart size={64} className="mb-4" />
                  <p className="font-bold text-lg">Cart is empty</p>
                  <p className="text-sm">Add products to start a sale</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex items-center gap-3 group animate-in slide-in-from-right-2 duration-200">
                    <div className="w-10 h-10 bg-surface-alt rounded-lg flex items-center justify-center text-primary font-bold shrink-0 text-sm">
                      {item.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-primary truncate">{item.name}</p>
                      <p className="text-xs text-text-muted">{formatUGX(item.sellingPrice)}</p>
                    </div>
                    <div className="flex items-center gap-1 bg-surface-alt rounded-lg p-0.5">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-white rounded transition-colors text-text-muted hover:text-primary"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-bold w-6 text-center text-primary">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-white rounded transition-colors text-text-muted hover:text-primary"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="p-2 text-text-muted hover:text-danger transition-colors lg:opacity-0 lg:group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="p-5 bg-surface-alt border-t border-border space-y-3 shrink-0">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Subtotal</span>
                  <span className="font-bold text-primary">{formatUGX(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Discount</span>
                  <button 
                    onClick={() => setDiscount(5000)} // Example discount
                    className="text-accent font-bold hover:underline flex items-center gap-1"
                  >
                    <Tag size={12} />
                    -{formatUGX(discount)}
                  </button>
                </div>
              </div>
              
              <div className="pt-3 border-t border-border flex items-center justify-between">
                <span className="font-bold text-primary uppercase tracking-wider text-xs">Total Amount</span>
                <span className="text-2xl font-bold text-accent">{formatUGX(total)}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  onClick={clearCart}
                  className="btn btn-secondary py-3 text-sm font-bold"
                >
                  Clear
                </button>
                <button 
                  onClick={() => setShowPayment(true)}
                  disabled={cart.length === 0}
                  className="btn btn-primary py-3 text-sm font-bold gap-2 shadow-lg shadow-accent/20"
                >
                  <CreditCard size={18} />
                  Checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Summary Bar */}
      {activeTab === 'products' && cartItemCount > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-primary text-white p-4 flex items-center justify-between shadow-2xl animate-in slide-in-from-bottom duration-300 z-40">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-white/60 tracking-widest">Total Amount</span>
            <span className="text-xl font-bold text-accent">{formatUGX(total)}</span>
          </div>
          <button 
            onClick={() => setActiveTab('cart')}
            className="btn btn-accent py-2.5 px-6 gap-2 font-bold text-sm"
          >
            <ShoppingCart size={18} />
            View Cart ({cartItemCount})
          </button>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-primary/60 backdrop-blur-md z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md sm:rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom sm:zoom-in duration-300 flex flex-col max-h-[90vh] sm:max-h-none">
            <div className="p-5 border-b border-border flex items-center justify-between bg-primary text-white shrink-0">
              <h3 className="text-lg font-bold">Complete Payment</h3>
              <button onClick={() => setShowPayment(false)} className="hover:bg-white/10 p-2 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 sm:p-8 space-y-6 overflow-y-auto">
              <div className="text-center p-6 bg-surface-alt rounded-2xl border border-border/50">
                <p className="text-text-muted font-bold mb-1 uppercase tracking-widest text-[10px]">Total Amount Due</p>
                <h2 className="text-4xl font-black text-primary">{formatUGX(total)}</h2>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-black text-primary uppercase tracking-widest">Select Payment Method</p>
                <div className="grid grid-cols-1 gap-3">
                  {PAYMENT_METHODS.map(method => (
                    <button 
                      key={method}
                      onClick={() => handleCompleteSale(method)}
                      className="flex items-center justify-between p-4 border border-border rounded-xl hover:border-accent hover:bg-accent/5 transition-all group text-left"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-surface-alt rounded-xl flex items-center justify-center text-primary group-hover:bg-accent group-hover:text-white transition-all shadow-sm">
                          <CreditCard size={24} />
                        </div>
                        <div>
                          <span className="font-bold text-primary block">{method}</span>
                          <span className="text-[10px] text-text-muted uppercase font-bold">Instant Confirmation</span>
                        </div>
                      </div>
                      <div className="w-6 h-6 rounded-full border-2 border-border group-hover:border-accent group-hover:bg-accent flex items-center justify-center transition-all">
                        <div className="w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-5 bg-surface-alt border-t border-border flex gap-3 shrink-0">
              <button onClick={() => setShowPayment(false)} className="btn btn-secondary flex-1 py-3 font-bold">Cancel</button>
              <button className="btn btn-primary flex-1 py-3 gap-2 font-bold shadow-lg shadow-primary/20">
                <Receipt size={18} />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
