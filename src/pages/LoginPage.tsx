import { useState } from 'react'
import VendorLoginForm from '../components/VendorLoginForm'
import ClientLoginForm from '../components/ClientLoginForm'
import tradenxtLogo from '../assets/tradenxt-logo.svg'

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<'vendor' | 'client'>('vendor')

  return (
    <div style={styles.root}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      <div style={styles.container}>
        {/* Logo and Header */}
        <div style={styles.header}>
          <div style={styles.logoWrap}>
            <img src={tradenxtLogo} alt="TradeNXT" style={{ height: 40, width: 'auto' }} />
          </div>
          <h1 style={styles.title}>Welcome to TradeNXT</h1>
          <p style={styles.subtitle}>B2B Procurement Platform — Sign in to continue</p>
        </div>

        {/* Login Card */}
        <div style={styles.card}>
          {/* Tabs */}
          <div style={styles.tabs}>
            <button
              onClick={() => setActiveTab('vendor')}
              style={activeTab === 'vendor' ? { ...styles.tab, ...styles.tabActive } : styles.tab}
            >
              Vendor Login
            </button>
            <button
              onClick={() => setActiveTab('client')}
              style={activeTab === 'client' ? { ...styles.tab, ...styles.tabActiveClient } : styles.tab}
            >
              Client Login
            </button>
          </div>

          {/* Form */}
          <div style={styles.formWrap}>
            {activeTab === 'vendor' ? <VendorLoginForm /> : <ClientLoginForm />}
          </div>
        </div>

        {/* Footer */}
        <p style={styles.footer}>© {new Date().getFullYear()} TradeNXT. All rights reserved.</p>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '24px 16px',
  },
  container: {
    width: '100%', maxWidth: 440,
    display: 'flex', flexDirection: 'column', alignItems: 'center',
  },
  header: {
    textAlign: 'center', marginBottom: 28,
  },
  logoWrap: {
    display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 12,
    background: '#000', borderRadius: 14, padding: '10px 20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
  },

  title: {
    fontSize: 26, fontWeight: 700, color: '#000', margin: '0 0 6px',
  },
  subtitle: { fontSize: 14, color: 'rgba(0,0,0,0.7)', margin: 0 },
  card: {
    background: '#fff', borderRadius: 16, width: '100%',
    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
    overflow: 'hidden',
  },
  tabs: {
    display: 'flex', borderBottom: '1px solid #e5e7eb',
  },
  tab: {
    flex: 1, padding: '14px 16px', border: 'none', background: '#f9fafb',
    fontSize: 14, fontWeight: 600, color: '#6b7280', cursor: 'pointer',
    borderBottom: '3px solid transparent', transition: 'all 0.2s',
  },
  tabActive: {
    background: '#fff', color: '#d97706', borderBottomColor: '#f59e0b',
  },
  tabActiveClient: {
    background: '#fff', color: '#2563eb', borderBottomColor: '#3b82f6',
  },
  formWrap: {
    padding: '32px 28px',
  },
  footer: {
    marginTop: 20, fontSize: 12, color: 'rgba(0,0,0,0.5)', textAlign: 'center',
  },
}
