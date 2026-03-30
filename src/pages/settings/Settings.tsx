import React from 'react';
import { 
  Building, 
  User, 
  Bell, 
  Shield, 
  Globe, 
  CreditCard,
  Smartphone,
  Printer
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const SettingSection = ({ icon: Icon, title, description, children }: any) => (
  <div className="card p-8">
    <div className="flex items-start gap-6">
      <div className="p-3 bg-primary/5 text-primary rounded-xl">
        <Icon size={24} />
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-bold text-primary mb-1">{title}</h3>
        <p className="text-text-muted text-sm mb-6">{description}</p>
        <div className="space-y-6">
          {children}
        </div>
      </div>
    </div>
  </div>
);

const SettingItem = ({ label, description, children }: any) => (
  <div className="flex items-center justify-between py-4 border-t border-border first:border-t-0">
    <div>
      <p className="text-sm font-bold text-primary">{label}</p>
      <p className="text-xs text-text-muted">{description}</p>
    </div>
    <div>{children}</div>
  </div>
);

export default function Settings() {
  const { tenant, user } = useAuthStore();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-primary">Settings</h1>
        <p className="text-text-muted mt-1">Configure your business profile and system preferences.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <SettingSection 
          icon={Building} 
          title="Business Profile" 
          description="Manage your business identity and tax information."
        >
          <SettingItem label="Business Name" description="The name shown on receipts and reports.">
            <input type="text" className="input w-full sm:w-64" defaultValue={tenant?.name} />
          </SettingItem>
          <SettingItem label="TIN Number" description="Your Uganda Revenue Authority Tax ID.">
            <input type="text" className="input w-full sm:w-64" defaultValue={tenant?.tin || ''} placeholder="Enter TIN" />
          </SettingItem>
          <SettingItem label="Business Logo" description="Upload your logo for branding.">
            <button className="btn btn-secondary text-xs">Change Logo</button>
          </SettingItem>
        </SettingSection>

        <SettingSection 
          icon={Smartphone} 
          title="Payment Methods" 
          description="Configure how you receive payments from customers."
        >
          <SettingItem label="MTN Mobile Money" description="Accept payments via MoMo USSD push.">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-accent">Active</span>
              <button className="btn btn-ghost text-xs">Configure</button>
            </div>
          </SettingItem>
          <SettingItem label="Airtel Money" description="Accept payments via Airtel Money.">
            <button className="btn btn-secondary text-xs">Enable</button>
          </SettingItem>
        </SettingSection>

        <SettingSection 
          icon={Printer} 
          title="Receipt Settings" 
          description="Customize your printed and digital receipts."
        >
          <SettingItem label="Thermal Printer" description="Connect to your Bluetooth/USB printer.">
            <button className="btn btn-secondary text-xs">Connect Printer</button>
          </SettingItem>
          <SettingItem label="WhatsApp Receipts" description="Automatically send receipts to customers.">
            <div className="w-12 h-6 bg-accent rounded-full relative cursor-pointer">
              <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
            </div>
          </SettingItem>
        </SettingSection>

        <SettingSection 
          icon={Shield} 
          title="Security & Roles" 
          description="Manage user permissions and account security."
        >
          <SettingItem label="Two-Factor Auth" description="Add an extra layer of security.">
            <button className="btn btn-secondary text-xs">Setup 2FA</button>
          </SettingItem>
          <SettingItem label="Staff PINs" description="Enable quick login for cashiers.">
            <div className="w-12 h-6 bg-border rounded-full relative cursor-pointer">
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" />
            </div>
          </SettingItem>
        </SettingSection>
      </div>
      
      <div className="flex justify-end pt-6">
        <button className="btn btn-primary px-8 py-3">Save All Changes</button>
      </div>
    </div>
  );
}
