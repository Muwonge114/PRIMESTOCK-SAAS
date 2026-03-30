import React, { useMemo } from 'react';
import { CreditCard, CheckCircle2, History, Zap, ShieldCheck, Globe, Package, Users } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useBilling } from '../../hooks/useBilling';
import { formatUGX } from '../../utils/format';

const PLANS = [
  {
    name: 'Micro',
    price: 'UGX 50,000',
    period: '/month',
    description: 'Perfect for small kiosks and individual shops',
    features: ['1 User', 'Up to 100 Products', 'Basic Reports', 'Email Support'],
    icon: Package,
    color: 'text-blue-600',
    bg: 'bg-blue-50'
  },
  {
    name: 'Small Business',
    price: 'UGX 120,000',
    period: '/month',
    description: 'Ideal for growing retail stores and boutiques',
    features: ['3 Users', 'Unlimited Products', 'Advanced Analytics', 'Priority Support', 'Customer Loyalty'],
    icon: Zap,
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
    popular: true
  },
  {
    name: 'Enterprise',
    price: 'UGX 350,000',
    period: '/month',
    description: 'For large businesses with multiple branches',
    features: ['Unlimited Users', 'Multi-branch Support', 'Custom Integrations', 'Dedicated Manager', 'API Access'],
    icon: ShieldCheck,
    color: 'text-purple-600',
    bg: 'bg-purple-50'
  }
];

export default function Billing() {
  const { tenant } = useAuthStore();
  const { history, isLoading } = useBilling();

  const trialDaysRemaining = useMemo(() => {
    if (!tenant?.trialEndsAt) return 0;
    const end = new Date(tenant.trialEndsAt);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }, [tenant]);

  return (
    <div className="p-4 sm:p-6 space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Billing & Subscription</h1>
          <p className="text-gray-500">Manage your business plan and payment methods</p>
        </div>
        {tenant?.status === 'trial' && (
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg border border-green-100 w-full sm:w-auto justify-center sm:justify-start">
            <CheckCircle2 size={20} />
            <span className="font-medium">Trial Active: {trialDaysRemaining} days remaining</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {PLANS.map((plan, i) => (
          <div 
            key={i} 
            className={`relative bg-white p-8 rounded-2xl shadow-sm border transition-all hover:shadow-md ${
              plan.popular ? 'border-indigo-600 ring-4 ring-indigo-50' : 'border-gray-100'
            }`}
          >
            {plan.popular && (
              <span className="absolute top-0 right-8 -translate-y-1/2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Most Popular
              </span>
            )}
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 ${plan.bg} ${plan.color}`}>
              <plan.icon size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
            <p className="text-gray-500 text-sm mb-6">{plan.description}</p>
            <div className="flex items-baseline gap-1 mb-8">
              <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
              <span className="text-gray-500">{plan.period}</span>
            </div>
            <ul className="space-y-4 mb-8">
              {plan.features.map((feature, j) => (
                <li key={j} className="flex items-center gap-3 text-sm text-gray-600">
                  <CheckCircle2 size={18} className="text-green-500 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <button className={`w-full py-3 rounded-xl font-bold transition-colors ${
              plan.popular 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                : 'bg-gray-50 text-gray-900 hover:bg-gray-100 border border-gray-200'
            }`}>
              {tenant?.plan === plan.name.toLowerCase() ? 'Current Plan' : 'Upgrade Now'}
            </button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gray-50 rounded-xl text-gray-600">
              <CreditCard size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Payment Methods</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl bg-gray-50/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-8 bg-white border border-gray-200 rounded flex items-center justify-center font-bold text-xs text-blue-800">
                  VISA
                </div>
                <div>
                  <p className="font-medium text-gray-900">•••• •••• •••• 4242</p>
                  <p className="text-xs text-gray-500">Expires 12/26</p>
                </div>
              </div>
              <span className="text-xs font-bold text-indigo-600 uppercase">Primary</span>
            </div>
            <div className="flex items-center justify-between p-4 border border-gray-100 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-8 bg-white border border-gray-200 rounded flex items-center justify-center font-bold text-xs text-orange-600">
                  MTN
                </div>
                <div>
                  <p className="font-medium text-gray-900">Mobile Money (077 ••• ••89)</p>
                  <p className="text-xs text-gray-500">Verified</p>
                </div>
              </div>
              <button className="text-xs font-bold text-gray-400 uppercase hover:text-indigo-600">Set Primary</button>
            </div>
            <button className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 font-medium hover:border-indigo-300 hover:text-indigo-600 transition-all">
              + Add New Payment Method
            </button>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gray-50 rounded-xl text-gray-600">
              <History size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Billing History</h3>
          </div>
          <div className="space-y-4">
            {isLoading ? (
              <div className="py-8 text-center">
                <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : history.length > 0 ? (
              history.map((inv, i) => (
                <div key={i} className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-gray-900">{inv.reference}</p>
                    <p className="text-xs text-gray-500">{new Date(inv.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{formatUGX(inv.amount)}</p>
                    <span className={`text-xs font-medium ${inv.status === 'Paid' ? 'text-green-600' : 'text-orange-600'}`}>
                      {inv.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-text-muted text-sm">
                No billing history found
              </div>
            )}
            {history.length > 0 && (
              <button className="w-full text-indigo-600 text-sm font-bold hover:underline py-2">
                View All Invoices
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
