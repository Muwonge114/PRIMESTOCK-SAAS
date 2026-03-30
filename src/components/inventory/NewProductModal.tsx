import React, { useState } from 'react';
import { X, Package, Barcode, Tag, DollarSign, Layers } from 'lucide-react';
import { useInventory } from '../../hooks/useInventory';
import toast from 'react-hot-toast';

interface NewProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NewProductModal({ isOpen, onClose }: NewProductModalProps) {
  const { addProduct } = useInventory();
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    barcode: '',
    category: 'General',
    buyingPrice: 0,
    sellingPrice: 0,
    currentStock: 0,
    minStockLevel: 5,
    unit: 'pcs',
    status: 'active' as const
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.sellingPrice <= 0) {
      toast.error("Please fill in required fields");
      return;
    }

    const result = await addProduct(formData);
    if (result) {
      onClose();
      setFormData({
        name: '',
        sku: '',
        barcode: '',
        category: 'General',
        buyingPrice: 0,
        sellingPrice: 0,
        currentStock: 0,
        minStockLevel: 5,
        unit: 'pcs',
        status: 'active'
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-primary/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-border flex items-center justify-between bg-primary text-white">
          <div className="flex items-center gap-3">
            <Package size={24} />
            <h3 className="text-xl font-bold">Add New Product</h3>
          </div>
          <button onClick={onClose} className="hover:bg-white/10 p-1 rounded-lg">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-full">
              <label className="block text-sm font-bold text-primary mb-1.5">Product Name *</label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Posho Flour 2kg" 
                  className="input pl-10"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-primary mb-1.5">SKU / Code</label>
              <input 
                type="text" 
                placeholder="PROD-001" 
                className="input"
                value={formData.sku}
                onChange={e => setFormData({...formData, sku: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-primary mb-1.5">Barcode</label>
              <div className="relative">
                <Barcode className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <input 
                  type="text" 
                  placeholder="Scan or enter barcode" 
                  className="input pl-10"
                  value={formData.barcode}
                  onChange={e => setFormData({...formData, barcode: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-primary mb-1.5">Buying Price (UGX)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <input 
                  type="number" 
                  placeholder="0" 
                  className="input pl-10"
                  value={formData.buyingPrice}
                  onChange={e => setFormData({...formData, buyingPrice: Number(e.target.value)})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-primary mb-1.5">Selling Price (UGX) *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <input 
                  type="number" 
                  required
                  placeholder="0" 
                  className="input pl-10"
                  value={formData.sellingPrice}
                  onChange={e => setFormData({...formData, sellingPrice: Number(e.target.value)})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-primary mb-1.5">Initial Stock</label>
              <div className="relative">
                <Layers className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
                <input 
                  type="number" 
                  placeholder="0" 
                  className="input pl-10"
                  value={formData.currentStock}
                  onChange={e => setFormData({...formData, currentStock: Number(e.target.value)})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-primary mb-1.5">Min Stock Alert</label>
              <input 
                type="number" 
                placeholder="5" 
                className="input"
                value={formData.minStockLevel}
                onChange={e => setFormData({...formData, minStockLevel: Number(e.target.value)})}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn btn-secondary flex-1 py-3">Cancel</button>
            <button type="submit" className="btn btn-primary flex-1 py-3">Save Product</button>
          </div>
        </form>
      </div>
    </div>
  );
}
