import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Package, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight,
  Calendar,
  Download,
  Filter,
  ArrowRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { useInventory } from '../../hooks/useInventory';
import { usePOS } from '../../hooks/usePOS';
import { useExpenses } from '../../hooks/useExpenses';
import { useCustomers } from '../../hooks/useCustomers';
import { format } from 'date-fns';
import { formatUGX } from '../../utils/format';
import { cn } from '../../lib/utils';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Reports() {
  const { products } = useInventory();
  const { sales } = usePOS();
  const { expenses } = useExpenses();
  const { customers } = useCustomers();

  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalRevenue - totalExpenses;
    const totalStockValue = products.reduce((sum, p) => sum + (p.buyingPrice * p.currentStock), 0);

    return [
      { 
        label: 'Total Revenue', 
        value: totalRevenue, 
        icon: DollarSign, 
        color: 'text-accent', 
        bg: 'bg-accent/10',
        trend: '+12.5%',
        trendUp: true
      },
      { 
        label: 'Total Expenses', 
        value: totalExpenses, 
        icon: TrendingDown, 
        color: 'text-danger', 
        bg: 'bg-danger/10',
        trend: '+4.2%',
        trendUp: false
      },
      { 
        label: 'Net Profit', 
        value: netProfit, 
        icon: TrendingUp, 
        color: 'text-primary', 
        bg: 'bg-primary/10',
        trend: '+18.3%',
        trendUp: true
      },
      { 
        label: 'Inventory Value', 
        value: totalStockValue, 
        icon: Package, 
        color: 'text-warning', 
        bg: 'bg-warning/10',
        trend: '-2.1%',
        trendUp: false
      }
    ];
  }, [sales, expenses, products]);

  const revenueVsExpensesData = useMemo(() => {
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      return format(d, 'MMM');
    }).reverse();

    return last6Months.map(month => {
      const monthSales = sales.filter(s => format(new Date(s.createdAt), 'MMM') === month);
      const monthExpenses = expenses.filter(e => format(new Date(e.expenseDate), 'MMM') === month);
      
      return {
        name: month,
        revenue: monthSales.reduce((sum, s) => sum + s.total, 0),
        expenses: monthExpenses.reduce((sum, e) => sum + e.amount, 0)
      };
    });
  }, [sales, expenses]);

  const inventoryDistribution = useMemo(() => {
    const categories: Record<string, number> = {};
    products.forEach(p => {
      const cat = p.category || 'Uncategorized';
      categories[cat] = (categories[cat] || 0) + 1;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [products]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Reports & Analytics</h1>
          <p className="text-text-muted mt-1">Comprehensive overview of your business performance</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button className="btn btn-secondary gap-2 flex-1 sm:flex-none">
            <Calendar size={18} />
            Last 30 Days
          </button>
          <button className="btn btn-primary gap-2 flex-1 sm:flex-none">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="card p-5 sm:p-6">
            <div className="flex justify-between items-start mb-4">
              <div className={cn("p-3 rounded-xl", stat.bg, stat.color)}>
                <stat.icon size={24} />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
                stat.trendUp ? "bg-accent/10 text-accent" : "bg-danger/10 text-danger"
              )}>
                {stat.trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.trend}
              </div>
            </div>
            <p className="text-text-muted text-xs font-bold uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-xl sm:text-2xl font-bold text-primary mt-1">{formatUGX(stat.value)}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-4 sm:p-6">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-bold text-primary">Revenue vs Expenses</h3>
              <p className="text-xs text-text-muted mt-0.5">Last 6 months performance</p>
            </div>
            <button className="p-2 text-text-muted hover:text-primary transition-colors">
              <Filter size={20} />
            </button>
          </div>
          <div className="h-64 sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueVsExpensesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 600}} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 600}} 
                  tickFormatter={(val) => val >= 1000000 ? `${(val/1000000).toFixed(1)}M` : `${val/1000}k`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExpenses)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-4 sm:p-6">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="font-bold text-primary">Inventory Distribution</h3>
              <p className="text-xs text-text-muted mt-0.5">Stock count by category</p>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-accent bg-accent/10 px-2 py-1 rounded-full uppercase tracking-wider">
              <Package size={14} />
              {products.length} Products
            </div>
          </div>
          <div className="h-auto flex flex-col sm:flex-row items-center gap-8">
            <div className="w-full sm:w-1/2 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={inventoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {inventoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-1/2 space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
              {inventoryDistribution.map((entry, index) => (
                <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-surface-alt transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-xs font-bold text-primary truncate">{entry.name}</span>
                  </div>
                  <span className="text-xs font-black text-accent">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-6 border-b border-border flex items-center justify-between bg-surface-alt/30">
          <h3 className="font-bold text-primary">Recent Transactions</h3>
          <button className="text-xs font-bold text-accent hover:underline flex items-center gap-1">
            View All <ArrowRight size={14} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead>
              <tr className="bg-surface-alt/50 text-text-muted text-[10px] font-bold uppercase tracking-widest">
                <th className="px-6 py-4">Reference</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sales.slice(0, 5).map((sale) => (
                <tr key={sale.id} className="hover:bg-surface-alt/20 transition-colors">
                  <td className="px-6 py-4 font-bold text-primary text-sm">{sale.reference}</td>
                  <td className="px-6 py-4 text-xs text-text-muted font-medium">
                    {format(new Date(sale.createdAt), 'MMM dd, yyyy HH:mm')}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 bg-accent/10 text-accent rounded text-[10px] font-bold uppercase">Sale</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-black text-primary">{formatUGX(sale.total)}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-bold uppercase">
                      {sale.status}
                    </span>
                  </td>
                </tr>
              ))}
              {expenses.slice(0, 5).map((expense) => (
                <tr key={expense.id} className="hover:bg-surface-alt/20 transition-colors">
                  <td className="px-6 py-4 font-bold text-primary text-sm">{expense.category}</td>
                  <td className="px-6 py-4 text-xs text-text-muted font-medium">
                    {format(new Date(expense.expenseDate), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 bg-danger/10 text-danger rounded text-[10px] font-bold uppercase">Expense</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-black text-primary">{formatUGX(expense.amount)}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 bg-surface-alt text-text-muted rounded text-[10px] font-bold uppercase">
                      Completed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
