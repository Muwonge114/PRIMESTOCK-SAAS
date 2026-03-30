import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  DollarSign, 
  Calendar, 
  Tag, 
  MoreVertical,
  Download,
  Filter,
  ArrowDownCircle,
  X
} from 'lucide-react';
import { useExpenses } from '../../hooks/useExpenses';
import { formatUGX, formatDate } from '../../utils/format';
import { cn } from '../../lib/utils';

export default function Expenses() {
  const { expenses, isLoading, addExpense } = useExpenses();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: 0,
    category: 'General',
    paymentMethod: 'Cash',
    expenseDate: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addExpense(newExpense);
      setIsModalOpen(false);
      setNewExpense({
        description: '',
        amount: 0,
        category: 'General',
        paymentMethod: 'Cash',
        expenseDate: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      console.error('Failed to record expense:', error);
    }
  };

  const filteredExpenses = expenses.filter(e => 
    e.description.toLowerCase().includes(search.toLowerCase()) || 
    e.category.toLowerCase().includes(search.toLowerCase())
  );

  const topCategory = useMemo(() => {
    if (expenses.length === 0) return 'N/A';
    const categories: Record<string, number> = {};
    expenses.forEach(e => {
      categories[e.category] = (categories[e.category] || 0) + e.amount;
    });
    return Object.entries(categories).sort((a, b) => b[1] - a[1])[0][0];
  }, [expenses]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Expenses</h1>
          <p className="text-text-muted mt-1">Track your business spending and overheads.</p>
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
            Record Expense
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-danger rounded-xl text-white">
            <ArrowDownCircle size={24} />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Total Expenses (Month)</p>
            <h3 className="text-2xl font-bold text-primary">
              {formatUGX(expenses.reduce((acc, e) => acc + e.amount, 0))}
            </h3>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-primary rounded-xl text-white">
            <Tag size={24} />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Top Category</p>
            <h3 className="text-2xl font-bold text-primary">{topCategory}</h3>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="p-3 bg-accent rounded-xl text-white">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-text-muted text-sm font-medium">Pending Approvals</p>
            <h3 className="text-2xl font-bold text-primary">0</h3>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between bg-surface-alt/50">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
              <input 
                type="text" 
                placeholder="Search expenses..." 
                className="input pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-secondary gap-2 text-sm">
              <Filter size={16} />
              Filters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto hidden sm:block">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-surface-alt/50 border-b border-border">
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Description</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Method</th>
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
              ) : filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-text-muted">
                    No expenses recorded yet
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-surface-alt/30 transition-colors">
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {formatDate(expense.expenseDate)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-primary/10 text-primary text-[10px] font-bold rounded uppercase">
                        {expense.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-primary">{expense.description}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-danger">{formatUGX(expense.amount)}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {expense.paymentMethod}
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
          ) : filteredExpenses.length === 0 ? (
            <div className="p-12 text-center text-text-muted">
              No expenses recorded yet
            </div>
          ) : (
            filteredExpenses.map((expense) => (
              <div key={expense.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-[9px] font-bold rounded uppercase">
                      {expense.category}
                    </span>
                    <span className="text-[10px] text-text-muted">{formatDate(expense.expenseDate)}</span>
                  </div>
                  <button className="p-2 text-text-muted">
                    <MoreVertical size={18} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-primary truncate flex-1 mr-4">{expense.description}</p>
                  <p className="text-sm font-bold text-danger shrink-0">{formatUGX(expense.amount)}</p>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-text-muted font-medium">
                  <DollarSign size={12} />
                  {expense.paymentMethod}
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
              <div className="flex items-center gap-3">
                <ArrowDownCircle size={24} />
                <h3 className="text-xl font-bold">Record Expense</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="hover:bg-white/10 p-1 rounded-lg">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-primary mb-1">Description *</label>
                <input 
                  required
                  type="text" 
                  className="input w-full"
                  placeholder="e.g. Rent Payment"
                  value={newExpense.description}
                  onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-primary mb-1">Amount (UGX) *</label>
                  <input 
                    required
                    type="number" 
                    className="input w-full"
                    placeholder="0"
                    value={newExpense.amount}
                    onChange={e => setNewExpense({...newExpense, amount: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-primary mb-1">Date *</label>
                  <input 
                    required
                    type="date" 
                    className="input w-full"
                    value={newExpense.expenseDate}
                    onChange={e => setNewExpense({...newExpense, expenseDate: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-primary mb-1">Category</label>
                <select 
                  className="input w-full"
                  value={newExpense.category}
                  onChange={e => setNewExpense({...newExpense, category: e.target.value})}
                >
                  <option value="General">General</option>
                  <option value="Rent">Rent</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Salaries">Salaries</option>
                  <option value="Supplies">Supplies</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-primary mb-1">Payment Method</label>
                <select 
                  className="input w-full"
                  value={newExpense.paymentMethod}
                  onChange={e => setNewExpense({...newExpense, paymentMethod: e.target.value})}
                >
                  <option value="Cash">Cash</option>
                  <option value="Mobile Money">Mobile Money</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Credit Card">Credit Card</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary flex-1 py-3">Cancel</button>
                <button type="submit" className="btn btn-primary flex-1 py-3">Save Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
