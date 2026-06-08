import { Shield, Bell, User, Activity } from 'lucide-react';

export default function Header() {
  return (
    <header className="header">
      <div className="header-left">
        <div className="header-logo">
          <Shield size={28} />
        </div>
        <div>
          <h1 className="header-title">Global Fraud Intelligence Network</h1>
          <span className="header-subtitle">Enterprise SecOps Dashboard v3.2.1</span>
        </div>
      </div>
      <div className="header-right">
        <div className="header-status">
          <Activity size={14} className="status-pulse" />
          <span>LIVE</span>
        </div>
        <button className="header-icon-btn" aria-label="Notifications">
          <Bell size={18} />
          <span className="notification-badge">3</span>
        </button>
        <div className="header-analyst">
          <div className="analyst-avatar">
            <User size={16} />
          </div>
          <div className="analyst-info">
            <span className="analyst-name">Analyst R. Taigade</span>
            <span className="analyst-role">Tier-1 Investigator</span>
          </div>
        </div>
      </div>
    </header>
  );
}
