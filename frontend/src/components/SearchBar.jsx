import { Search, Loader2 } from 'lucide-react';

export default function SearchBar({ value, onChange, onScan, isLoading }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onScan(value);
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <div className="search-input-wrapper">
        <Search size={20} className="search-icon" />
        <input
          id="search-input"
          type="text"
          placeholder="Enter Transaction ID or Account Number (e.g. TXN-4820193)"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="search-input"
        />
      </div>
      <button type="submit" className="scan-btn" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 size={18} className="spin" />
            <span>Scanning...</span>
          </>
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7V5a2 2 0 0 1 2-2h2" />
              <path d="M17 3h2a2 2 0 0 1 2 2v2" />
              <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
              <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
              <line x1="7" y1="12" x2="17" y2="12" />
            </svg>
            <span>Scan</span>
          </>
        )}
      </button>
    </form>
  );
}
