import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  User, 
  Phone, 
  CreditCard, 
  MoreVertical,
  Download,
  Filter,
  TrendingUp,
  X
} from 'lucide-react';
import { useCustomers } from '../../hooks/useCustomers';
import { formatUGX } from '../../utils/format';
import { cn } from '../../lib/utils';
import { Customer } from '../../types';

export default function Customers() {
  const { customers, isLoading, addCustomer } = useCustomers();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState<Partial<Customer>>({
    name: '',
    phone: '',
    email: '',
    type: 'Individual',
    creditLimit: 0,
    currentBalance: 0,
    loyaltyPoints: 0
  });

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.phone.includes(search)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addCustomer(newCustomer as Omit<Customer, 'id' | 'tenantId' | 'createdAt'>);
      setIsModalOpen(false);
      setNewCustomer({
        name: '',
        phone: '',
        email: '',
        type: 'Individual',
        creditLimit: 0,
        currentBalance: 0,
        loyaltyPoints: 0
      });
    } catch (error) {
      console.error('Failed to add customer:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Customers</h1>
          <p className="text-text-muted mt-1">Manage your customer relationships and credit.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button className="btn btn-secondary gap-2 flex-1 sm:flex-none">
            <Download size={18} />
            Export
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary gap-2 flex-1 sm:flex-none"
          >
            <Plus size={18} />
            Add Customer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-primary rounded-xl text-white">
            <User size={24} />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Total Customers</p>
            <h3 className="text-xl sm:text-2xl font-bold text-primary">{customers.length}</h3>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-danger rounded-xl text-white">
            <CreditCard size={24} />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Total Debt</p>
            <h3 className="text-xl sm:text-2xl font-bold text-primary">
              {formatUGX(customers.reduce((acc, c) => acc + c.currentBalance, 0))}
            </h3>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-accent rounded-xl text-white">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Loyalty Points</p>
            <h3 className="text-xl sm:text-2xl font-bold text-primary">
              {customers.reduce((acc, c) => acc + c.loyaltyPoints, 0).toLocaleString()}
            </h3>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-border flex flex-col sm:flex-row items-center justify-between bg-surface-alt/50 gap-4">
          <div className="flex items-center gap-4 w-full sm:flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <input 
                type="text" 
                placeholder="Search customers..." 
                className="input pl-10 w-full"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-secondary gap-2 text-sm hidden sm:flex">
              <Filter size={16} />
              Filters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto hidden sm:block">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-surface-alt/50 border-b border-border">
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Balance</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Points</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    No customers found
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-surface-alt/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold">
                          {customer.name.charAt(0)}
                        </div>
                        <p className="text-sm font-bold text-primary">{customer.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-text-secondary">
                        <Phone size={14} />
                        {customer.phone}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-surface-alt text-text-secondary text-[10px] font-bold rounded uppercase">
                        {customer.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className={cn(
                        "text-sm font-bold",
                        customer.currentBalance > 0 ? "text-danger" : "text-accent"
                      )}>
                        {formatUGX(customer.currentBalance)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-primary">{customer.loyaltyPoints.toLocaleString()}</p>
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

        {/* Mobile List View */}
        <div className="sm:hidden divide-y divide-border">
          {isLoading ? (
            <div className="p-12 text-center">
              <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-12 text-center text-text-muted">
              No customers found
            </div>
          ) : (
            filteredCustomers.map((customer) => (
              <div key={customer.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center font-bold">
                      {customer.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">{customer.name}</p>
                      <span className="px-1.5 py-0.5 bg-surface-alt text-text-secondary text-[9px] font-bold rounded uppercase">
                        {customer.type}
                      </span>
                    </div>
                  </div>
                  <button className="p-2 text-text-muted">
                    <MoreVertical size={18} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Contact</p>
                    <p className="text-xs text-text-secondary flex items-center gap-1 mt-0.5">
                      <Phone size={12} />
                      {customer.phone}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider">Balance</p>
                    <p className={cn(
                      "text-xs font-bold mt-0.5",
                      customer.currentBalance > 0 ? "text-danger" : "text-accent"
                    )}>
                      {formatUGX(customer.currentBalance)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-primary/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-border flex items-center justify-between bg-primary text-white">
              <h3 className="text-xl font-bold">Add New Customer</h3>
              <button onClick={() => setIsModalOpen(false)} className="hover:bg-white/10 p-1 rounded-lg">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-primary mb-1">Full Name *</label>
                <input 
                  required
                  type="text" 
                  className="input w-full"
                  placeholder="e.g. John Doe"
                  value={newCustomer.name}
                  onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-primary mb-1">Phone Number *</label>
                <input 
                  required
                  type="tel" 
                  className="input w-full"
                  placeholder="e.g. 0770000000"
                  value={newCustomer.phone}
                  onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-primary mb-1">Email Address</label>
                <input 
                  type="email" 
                  className="input w-full"
                  placeholder="e.g. john@example.com"
                  value={newCustomer.email}
                  onChange={e => setNewCustomer({...newCustomer, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-primary mb-1">Customer Type</label>
                <select 
                  className="input w-full"
                  value={newCustomer.type}
                  onChange={e => setNewCustomer({...newCustomer, type: e.target.value as any})}
                >
                  <option value="Individual">Individual</option>
                  <option value="Business">Business</option>
                  <option value="Wholesale">Wholesale</option>
                  <option value="VIP">VIP</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary flex-1 py-3">Cancel</button>
                <button type="submit" className="btn btn-primary flex-1 py-3">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
