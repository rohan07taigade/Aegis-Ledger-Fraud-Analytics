import { useState } from 'react';
import { FileText, DollarSign, Clock, Tag, Loader2, Send } from 'lucide-react';
import axios from 'axios';

const CATEGORIES = [
  'misc_net',
  'shopping_net',
  'health_fitness',
  'shopping_pos',
  'grocery_pos',
  'personal_care',
  'gas_transport',
  'kids_pets',
  'food_dining',
  'home',
  'misc_pos',
  'grocery_net',
  'travel',
];

const CATEGORY_LABELS = {
  misc_net: 'Misc (Online)',
  shopping_net: 'Shopping (Online)',
  health_fitness: 'Health & Fitness',
  shopping_pos: 'Shopping (In-Store)',
  grocery_pos: 'Grocery (In-Store)',
  personal_care: 'Personal Care',
  gas_transport: 'Gas & Transport',
  kids_pets: 'Kids & Pets',
  food_dining: 'Food & Dining',
  home: 'Home',
  misc_pos: 'Misc (In-Store)',
  grocery_net: 'Grocery (Online)',
  travel: 'Travel',
};

export default function TransactionDetails({
  amount,
  setAmount,
  hour,
  setHour,
  category,
  setCategory,
  customer,
  setAiResult,
  setIsLoading,
  isLoading,
}) {
  const [analyzing, setAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setIsLoading(true);
    setAiResult(null);

    // Build the 15-element feature array
    // Index 0: Amount
    // Index 1: Hour
    // Index 2-14: One-hot encoded category (13 categories)
    const oneHot = new Array(13).fill(0.0);
    const catIndex = CATEGORIES.indexOf(category);
    if (catIndex !== -1) {
      oneHot[catIndex] = 1.0;
    }

    const features = [parseFloat(amount), parseFloat(hour), ...oneHot];

    try {
      const response = await axios.post('http://127.0.0.1:8000/predict', {
        features,
      });
      setAiResult(response.data);
    } catch (error) {
      setAiResult({
        status: 'error',
        is_fraud: false,
        autoencoder_mse_score: 0,
        isolation_forest_flag: false,
        system_message: `Error: ${error.response?.data?.detail || error.message}`,
      });
    } finally {
      setAnalyzing(false);
      setIsLoading(false);
    }
  };

  const formatHour = (h) => {
    const hour12 = h % 12 || 12;
    const ampm = h < 12 ? 'AM' : 'PM';
    return `${hour12}:00 ${ampm}`;
  };

  return (
    <div className="panel panel-transaction">
      <div className="panel-header">
        <div className="panel-icon transaction-icon">
          <FileText size={18} />
        </div>
        <div>
          <h2 className="panel-title">Transaction Details</h2>
          <span className="panel-subtitle">Current Swipe Data</span>
        </div>
      </div>

      <div className="transaction-fields">
        <div className="field-group">
          <label className="field-label">
            <DollarSign size={14} />
            Transaction Amount
          </label>
          <div className="field-input-wrapper">
            <span className="field-prefix">$</span>
            <input
              id="amount-input"
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="field-input"
            />
          </div>
          <span className="field-hint">
            Customer avg: {customer.avgSpend30d}
          </span>
        </div>

        <div className="field-group">
          <label className="field-label">
            <Clock size={14} />
            Local Time (Hour)
          </label>
          <div className="field-input-wrapper">
            <input
              id="hour-input"
              type="range"
              min="0"
              max="23"
              value={hour}
              onChange={(e) => setHour(parseInt(e.target.value))}
              className="field-slider"
            />
            <span className="field-slider-value">{formatHour(hour)}</span>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">
            <Tag size={14} />
            Merchant Category
          </label>
          <select
            id="category-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="field-select"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="feature-preview">
        <span className="feature-preview-label">Feature Vector Preview</span>
        <code className="feature-preview-code">
          [{parseFloat(amount).toFixed(1)}, {hour}, {CATEGORIES.map((c) => (c === category ? '1' : '0')).join(', ')}]
        </code>
      </div>

      <button
        id="analyze-btn"
        className="analyze-btn"
        onClick={handleAnalyze}
        disabled={analyzing}
      >
        {analyzing ? (
          <>
            <Loader2 size={18} className="spin" />
            Running AI Analysis...
          </>
        ) : (
          <>
            <Send size={18} />
            Run AI Analysis
          </>
        )}
      </button>
    </div>
  );
}
