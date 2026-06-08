import { ShieldAlert, ShieldCheck, Cpu, Loader2, Brain, Gauge } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';

// Simulated SHAP-like explainability values
function generateExplainabilityData(result) {
  if (!result) return [];

  const isFraud = result.is_fraud;
  const mse = result.autoencoder_mse_score;

  return [
    { feature: 'Amount', value: isFraud ? 0.42 + mse : 0.05 },
    { feature: 'Hour', value: isFraud ? 0.28 : -0.02 },
    { feature: 'Category', value: isFraud ? 0.18 : 0.03 },
    { feature: 'Velocity', value: isFraud ? 0.31 : -0.01 },
    { feature: 'Distance', value: isFraud ? 0.35 : 0.02 },
    { feature: 'Avg Spend', value: isFraud ? -0.15 : -0.08 },
    { feature: 'Acct Age', value: isFraud ? -0.22 : -0.12 },
    { feature: 'KYC', value: isFraud ? 0.05 : -0.06 },
  ].sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
}

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    return (
      <div className="chart-tooltip">
        <span className="chart-tooltip-label">{payload[0].payload.feature}</span>
        <span className="chart-tooltip-value" style={{ color: val > 0 ? 'var(--rose)' : 'var(--emerald)' }}>
          Impact: {val > 0 ? '+' : ''}{val.toFixed(3)}
        </span>
      </div>
    );
  }
  return null;
};

export default function AIVerdict({ result, isLoading }) {
  const explainData = generateExplainabilityData(result);

  if (isLoading) {
    return (
      <div className="panel panel-verdict">
        <div className="panel-header">
          <div className="panel-icon verdict-icon">
            <Cpu size={18} />
          </div>
          <div>
            <h2 className="panel-title">AI Engine Verdict</h2>
            <span className="panel-subtitle">Hybrid Detection System</span>
          </div>
        </div>
        <div className="verdict-loading">
          <Loader2 size={48} className="spin" />
          <span>Running Hybrid AI Analysis...</span>
          <span className="verdict-loading-sub">Isolation Forest + Autoencoder</span>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="panel panel-verdict">
        <div className="panel-header">
          <div className="panel-icon verdict-icon">
            <Cpu size={18} />
          </div>
          <div>
            <h2 className="panel-title">AI Engine Verdict</h2>
            <span className="panel-subtitle">Hybrid Detection System</span>
          </div>
        </div>
        <div className="verdict-empty">
          <Brain size={48} />
          <span>Awaiting Analysis</span>
          <span className="verdict-empty-sub">Configure transaction details and run AI analysis</span>
        </div>
      </div>
    );
  }

  const isFraud = result.is_fraud;

  return (
    <div className="panel panel-verdict">
      <div className="panel-header">
        <div className="panel-icon verdict-icon">
          <Cpu size={18} />
        </div>
        <div>
          <h2 className="panel-title">AI Engine Verdict</h2>
          <span className="panel-subtitle">Hybrid Detection System</span>
        </div>
      </div>

      {/* Main verdict banner */}
      <div className={`verdict-banner ${isFraud ? 'verdict-fraud' : 'verdict-clear'}`}>
        {isFraud ? (
          <>
            <ShieldAlert size={40} />
            <div className="verdict-banner-text">
              <h3>FRAUD DETECTED</h3>
              <span>Immediate review required</span>
            </div>
          </>
        ) : (
          <>
            <ShieldCheck size={40} />
            <div className="verdict-banner-text">
              <h3>TRANSACTION CLEARED</h3>
              <span>No anomalies detected</span>
            </div>
          </>
        )}
      </div>

      {/* Scores */}
      <div className="verdict-scores">
        <div className="score-card">
          <div className="score-header">
            <Gauge size={14} />
            <span>Autoencoder MSE</span>
          </div>
          <div className="score-value mono">
            {result.autoencoder_mse_score.toFixed(6)}
          </div>
          <div className="score-bar">
            <div
              className="score-bar-fill"
              style={{
                width: `${Math.min(result.autoencoder_mse_score * 500, 100)}%`,
                background: result.autoencoder_mse_score > 0.1 ? 'var(--rose)' : 'var(--emerald)',
              }}
            />
          </div>
          <span className="score-threshold">Threshold: 0.10</span>
        </div>

        <div className="score-card">
          <div className="score-header">
            <ShieldAlert size={14} />
            <span>Isolation Forest</span>
          </div>
          <div className={`score-value mono ${result.isolation_forest_flag ? 'text-rose' : 'text-emerald'}`}>
            {result.isolation_forest_flag ? 'ANOMALY' : 'NORMAL'}
          </div>
        </div>
      </div>

      {/* Explainability chart */}
      <div className="explainability-section">
        <h4 className="explainability-title">
          <Brain size={14} />
          Feature Impact Analysis (SHAP-like)
        </h4>
        <div className="explainability-chart">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={explainData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={{ stroke: '#334155' }} tickLine={false} />
              <YAxis type="category" dataKey="feature" tick={{ fill: '#cbd5e1', fontSize: 12 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip content={<CustomTooltip />} cursor={false} />
              <ReferenceLine x={0} stroke="#475569" />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
                {explainData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={entry.value > 0 ? '#f43f5e' : '#10b981'}
                    fillOpacity={0.8}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="explainability-legend">
          <span className="legend-item"><span className="legend-dot" style={{ background: '#f43f5e' }} /> Increases fraud risk</span>
          <span className="legend-item"><span className="legend-dot" style={{ background: '#10b981' }} /> Decreases fraud risk</span>
        </div>
      </div>
    </div>
  );
}
