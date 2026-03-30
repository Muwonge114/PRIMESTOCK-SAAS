import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  Package, 
  Users, 
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  ShoppingCart,
  FileText
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { useInventory } from '../../hooks/useInventory';
import { usePOS } from '../../hooks/usePOS';
import { useCustomers } from '../../hooks/useCustomers';
import { formatUGX } from '../../utils/format';
import { useAuthStore } from '../../store/authStore';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

const StatCard = ({ title, value, change, icon: Icon, color }: any) => (
  <div className="card flex items-start justify-between">
    <div>
      <p className="text-text-muted text-sm font-medium mb-1">{title}</p>
      <h3 className="text-xl md:text-2xl font-bold text-primary">{value}</h3>
      <div className={cn(
        "flex items-center gap-1 text-xs font-bold mt-2",
        change >= 0 ? "text-accent" : "text-danger"
      )}>
        {change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        <span>{Math.abs(change)}% from last week</span>
      </div>
    </div>
    <div className={cn("p-3 rounded-xl shrink-0", color)}>
      <Icon size={24} className="text-white" />
    </div>
  </div>
);

export default function Dashboard() {
  const { user } = useAuthStore();
  const { products } = useInventory();
  const { sales } = usePOS();
  const { customers } = useCustomers();

  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.createdAt.startsWith(today));
  const todaySalesTotal = todaySales.reduce((acc, s) => acc + s.total, 0);

  const lowStockCount = products.filter(p => p.currentStock <= p.minStockLevel).length;

  const monthlySales = sales.filter(s => {
    const saleDate = new Date(s.createdAt);
    const now = new Date();
    return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
  });
  const monthlyRevenue = monthlySales.reduce((acc, s) => acc + s.total, 0);

  // Prepare chart data (last 7 days)
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const daySales = sales.filter(s => s.createdAt.startsWith(dateStr));
    return {
      name: d.toLocaleDateString('en-US', { weekday: 'short' }),
      sales: daySales.reduce((acc, s) => acc + s.total, 0),
    };
  });

  // Top products calculation
  const topProducts = useMemo(() => {
    const productSales: Record<string, { name: string, quantity: number, revenue: number }> = {};
    
    sales.forEach(sale => {
      if (sale.items) {
        sale.items.forEach(item => {
          if (!productSales[item.productId]) {
            productSales[item.productId] = { name: item.name, quantity: 0, revenue: 0 };
          }
          productSales[item.productId].quantity += item.quantity;
          productSales[item.productId].revenue += item.total;
        });
      }
    });

    return Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [sales]);

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
          <p className="text-text-muted mt-1">Welcome back, {user?.name?.split(' ')[0] || 'User'} 👋</p>
        </div>
        <div className="flex gap-2 sm:gap-3">
          <button className="btn btn-secondary gap-2 text-xs sm:text-sm flex-1 sm:flex-none justify-center">
            <FileText size={18} />
            <span className="hidden xs:inline">Export Report</span>
          </button>
          <Link to="/pos" className="btn btn-primary gap-2 text-xs sm:text-sm flex-1 sm:flex-none justify-center">
            <Plus size={18} />
            <span>New Sale</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard 
          title="Today's Sales" 
          value={formatUGX(todaySalesTotal)} 
          change={12.5} 
          icon={ShoppingCart} 
          color="bg-accent" 
        />
        <StatCard 
          title="Monthly Revenue" 
          value={formatUGX(monthlyRevenue)} 
          change={8.2} 
          icon={TrendingUp} 
          color="bg-primary" 
        />
        <StatCard 
          title="Active Customers" 
          value={customers.length.toLocaleString()} 
          change={2.4} 
          icon={Users} 
          color="bg-accent-alt" 
        />
        <StatCard 
          title="Low Stock Items" 
          value={lowStockCount} 
          change={lowStockCount > 0 ? -15 : 0} 
          icon={AlertTriangle} 
          color="bg-danger" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg">Revenue Overview</h3>
            <select className="bg-surface-alt border-none rounded-md text-xs font-bold px-3 py-1.5 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[250px] sm:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00C37F" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#00C37F" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 10}} width={40} />
                <Tooltip 
                  formatter={(value: number) => [formatUGX(value), 'Sales']}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)'}}
                />
                <Area type="monotone" dataKey="sales" stroke="#00C37F" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-bold text-lg mb-6">Top Selling Products</h3>
          <div className="space-y-6">
            {topProducts.map((product, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-surface-alt rounded-lg flex items-center justify-center font-bold text-primary">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-primary truncate max-w-[120px] sm:max-w-none">{product.name}</p>
                    <p className="text-xs text-text-muted">{product.quantity} units sold</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-accent">{formatUGX(product.revenue)}</p>
              </div>
            ))}
            {topProducts.length === 0 && (
              <div className="text-center py-8">
                <p className="text-text-muted text-sm">No sales data available</p>
              </div>
            )}
          </div>
          <Link to="/reports" className="btn btn-ghost w-full mt-6 text-sm font-bold">View Detailed Report</Link>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-lg">Recent Sales</h3>
          <Link to="/reports" className="text-accent text-sm font-bold hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Reference</th>
                <th className="py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Customer</th>
                <th className="py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Amount</th>
                <th className="py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Method</th>
                <th className="py-4 text-xs font-bold text-text-muted uppercase tracking-wider">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sales.slice(0, 5).map((sale) => (
                <tr key={sale.id} className="hover:bg-surface-alt transition-colors">
                  <td className="py-4 text-sm font-bold text-primary">{sale.reference}</td>
                  <td className="py-4 text-sm text-text-secondary">Walk-in Customer</td>
                  <td className="py-4 text-sm font-bold text-accent">{formatUGX(sale.total)}</td>
                  <td className="py-4">
                    <span className="px-2 py-1 bg-surface-alt text-text-muted text-[10px] font-bold rounded uppercase">
                      {sale.paymentMethod}
                    </span>
                  </td>
                  <td className="py-4 text-sm text-text-muted">{new Date(sale.createdAt).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {sales.length === 0 && (
            <div className="text-center py-12">
              <p className="text-text-muted">No recent sales found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
