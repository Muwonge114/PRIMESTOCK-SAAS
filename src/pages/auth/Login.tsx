import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useAuthStore } from '../../store/authStore';
import { Navigate } from 'react-router-dom';

export default function Login() {
  const { loginWithGoogle } = useAuth();
  const { user, isLoading } = useAuthStore();

  if (user) return <Navigate to="/" />;

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center font-bold text-2xl text-white">P</div>
            <span className="font-bold text-2xl tracking-tight text-white">PRIMESTOCK BMS UG</span>
          </div>
          <h1 className="text-5xl font-bold text-white leading-tight max-w-md">
            Manage Smarter. <br />
            <span className="text-accent">Grow Faster.</span>
          </h1>
          <p className="text-text-muted text-xl mt-6 max-w-sm">
            The professional, enterprise-grade management system built exclusively for Ugandan businesses.
          </p>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-4 text-white/60 text-sm">
            <span>Offline-First</span>
            <span className="w-1 h-1 bg-white/20 rounded-full" />
            <span>Multi-Tenant</span>
            <span className="w-1 h-1 bg-white/20 rounded-full" />
            <span>URA Compliant</span>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[80%] h-[80%] bg-accent-alt/5 rounded-full blur-3xl" />
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="max-w-md w-full">
          <div className="lg:hidden flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center font-bold text-xl text-white">P</div>
            <span className="font-bold text-xl tracking-tight text-primary">PRIMESTOCK</span>
          </div>

          <h2 className="text-3xl font-bold text-primary mb-2">Welcome Back</h2>
          <p className="text-text-secondary mb-8">Sign in to manage your business operations.</p>

          <button 
            onClick={loginWithGoogle}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 border border-border rounded-lg font-bold text-primary hover:bg-surface-alt transition-all active:scale-95 disabled:opacity-50"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            Continue with Google
          </button>

          <div className="mt-8 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-text-muted">Or use your credentials</span>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div>
              <label className="block text-sm font-bold text-primary mb-1.5">Email Address</label>
              <input type="email" placeholder="name@company.com" className="input" disabled />
            </div>
            <div>
              <label className="block text-sm font-bold text-primary mb-1.5">Password</label>
              <input type="password" placeholder="••••••••" className="input" disabled />
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
                <input type="checkbox" className="rounded border-border text-accent focus:ring-accent" />
                Remember me
              </label>
              <a href="#" className="text-sm font-bold text-accent hover:underline">Forgot password?</a>
            </div>
            <button className="btn btn-primary w-full py-3 text-lg" disabled>
              Sign In
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-text-secondary">
            Don't have an account? <a href="#" className="font-bold text-accent hover:underline">Start 14-day free trial</a>
          </p>
        </div>
      </div>
    </div>
  );
}
