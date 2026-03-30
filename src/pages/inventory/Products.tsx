import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Package, 
  ArrowUpDown,
  Download,
  AlertCircle
} from 'lucide-react';
import { useInventory } from '../../hooks/useInventory';
import { formatUGX } from '../../utils/format';
import { cn } from '../../lib/utils';
import { NewProductModal } from '../../components/inventory/NewProductModal';

export default function Products() {
  const { products, isLoading } = useInventory();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-primary">Inventory</h1>
          <p className="text-text-muted mt-1 text-sm">Manage your products and stock levels.</p>
        </div>
        <div className="flex gap-2 sm:gap-3">
          <button className="btn btn-secondary gap-2 text-xs sm:text-sm flex-1 sm:flex-none justify-center">
            <Download size={18} />
            <span className="hidden xs:inline">Export</span>
          </button>
          <button className="btn btn-primary gap-2 text-xs sm:text-sm flex-1 sm:flex-none justify-center" onClick={() => setIsModalOpen(true)}>
            <Plus size={18} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <NewProductModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="card bg-accent/5 border-accent/20 flex items-center gap-4 p-4">
          <div className="p-3 bg-accent rounded-xl text-white shrink-0">
            <Package size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-text-muted text-xs font-medium uppercase tracking-wider">Total Products</p>
            <h3 className="text-xl sm:text-2xl font-bold text-primary truncate">{products.length}</h3>
          </div>
        </div>
        <div className="card bg-danger/5 border-danger/20 flex items-center gap-4 p-4">
          <div className="p-3 bg-danger rounded-xl text-white shrink-0">
            <AlertCircle size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-text-muted text-xs font-medium uppercase tracking-wider">Low Stock Alerts</p>
            <h3 className="text-xl sm:text-2xl font-bold text-primary truncate">
              {products.filter(p => p.currentStock <= p.minStockLevel).length}
            </h3>
          </div>
        </div>
        <div className="card bg-primary/5 border-primary/20 flex items-center gap-4 p-4 sm:col-span-2 lg:col-span-1">
          <div className="p-3 bg-primary rounded-xl text-white shrink-0">
            <ArrowUpDown size={24} />
          </div>
          <div className="min-w-0">
            <p className="text-text-muted text-xs font-medium uppercase tracking-wider">Stock Valuation</p>
            <h3 className="text-xl sm:text-2xl font-bold text-primary truncate">
              {formatUGX(products.reduce((acc, p) => acc + (p.buyingPrice * p.currentStock), 0))}
            </h3>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between bg-surface-alt/50 gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
            <input 
              type="text" 
              placeholder="Search products..." 
              className="input pl-10 w-full"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-secondary gap-2 text-sm justify-center">
            <Filter size={16} />
            Filters
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-surface-alt/50 border-b border-border">
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">SKU/Barcode</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Price</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Stock</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                      <p className="text-text-muted text-sm font-medium">Loading products...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Package size={48} className="text-text-muted opacity-20" />
                      <p className="text-text-muted font-medium">No products found</p>
                      <button className="btn btn-primary btn-sm mt-2">Add Your First Product</button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-surface-alt/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-surface-alt rounded-lg flex items-center justify-center text-primary font-bold">
                          {product.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-primary">{product.name}</p>
                          <p className="text-xs text-text-muted">{product.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-mono text-text-secondary">{product.sku || '-'}</p>
                      <p className="text-xs text-text-muted">{product.barcode || '-'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-primary">{formatUGX(product.sellingPrice)}</p>
                      <p className="text-xs text-text-muted">Buying: {formatUGX(product.buyingPrice)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "text-sm font-bold",
                          product.currentStock <= product.minStockLevel ? "text-danger" : "text-primary"
                        )}>
                          {product.currentStock}
                        </span>
                        {product.currentStock <= product.minStockLevel && (
                          <span className="px-1.5 py-0.5 bg-danger/10 text-danger text-[10px] font-bold rounded uppercase">Low</span>
                        )}
                      </div>
                      <p className="text-xs text-text-muted">Min: {product.minStockLevel}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        product.status === 'active' ? "bg-accent/10 text-accent" : "bg-text-muted/10 text-text-muted"
                      )}>
                        {product.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 text-text-muted hover:text-primary transition-colors">
                        <MoreVertical size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
