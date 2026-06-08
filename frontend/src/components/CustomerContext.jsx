import {
  UserCheck,
  Clock,
  MapPin,
  CreditCard,
  TrendingUp,
  Zap,
  Navigation,
  ShieldCheck,
} from 'lucide-react';

export default function CustomerContext({ customer, txnId }) {
  const riskColor =
    customer.riskTier === 'Low'
      ? 'var(--emerald)'
      : customer.riskTier === 'Medium'
      ? 'var(--amber)'
      : 'var(--rose)';

  return (
    <div className="panel panel-customer">
      <div className="panel-header">
        <div className="panel-icon customer-icon">
          <UserCheck size={18} />
        </div>
        <div>
          <h2 className="panel-title">Customer Context</h2>
          <span className="panel-subtitle">Enriched Profile Data</span>
        </div>
      </div>

      <div className="customer-identity">
        <div className="customer-avatar">
          {customer.name.split(' ').map((n) => n[0]).join('')}
        </div>
        <div>
          <h3 className="customer-name">{customer.name}</h3>
          <span className="customer-account">{customer.accountNumber}</span>
        </div>
        <div className="risk-badge" style={{ '--risk-color': riskColor }}>
          {customer.riskTier} Risk
        </div>
      </div>

      <div className="customer-grid">
        <div className="data-row">
          <div className="data-label">
            <ShieldCheck size={14} /> Account Status
          </div>
          <div className="data-value">{customer.accountStatus}</div>
        </div>
        <div className="data-row">
          <div className="data-label">
            <Clock size={14} /> Account Age
          </div>
          <div className="data-value">{customer.accountAge}</div>
        </div>
        <div className="data-row">
          <div className="data-label">
            <TrendingUp size={14} /> 30-Day Avg Spend
          </div>
          <div className="data-value value-highlight">{customer.avgSpend30d}</div>
        </div>
        <div className="data-row">
          <div className="data-label">
            <MapPin size={14} /> Primary Location
          </div>
          <div className="data-value">{customer.primaryLocation}</div>
        </div>
        <div className="data-row">
          <div className="data-label">
            <CreditCard size={14} /> Card Type
          </div>
          <div className="data-value">{customer.cardType}</div>
        </div>
        <div className="data-row">
          <div className="data-label">
            <Clock size={14} /> Last Login
          </div>
          <div className="data-value">{customer.lastLogin}</div>
        </div>
        <div className="data-row">
          <div className="data-label">
            <Zap size={14} /> Velocity (2h)
          </div>
          <div className="data-value" style={{ color: customer.velocityLast2h > 5 ? 'var(--rose)' : 'var(--text-primary)' }}>
            {customer.velocityLast2h} transactions
          </div>
        </div>
        <div className="data-row">
          <div className="data-label">
            <Navigation size={14} /> Distance from Home
          </div>
          <div className="data-value" style={{ color: customer.distanceFromHome !== '0 mi' ? 'var(--amber)' : 'var(--text-primary)' }}>
            {customer.distanceFromHome}
          </div>
        </div>
      </div>

      <div className="txn-id-bar">
        <span className="txn-label">Transaction ID</span>
        <code className="txn-code">{txnId}</code>
      </div>
    </div>
  );
}
