import React, { useState } from 'react';
import axios from 'axios';
import {
  ShieldAlert, ShieldCheck, UploadCloud,
  Activity, Play, CheckCircle, Database, FileWarning,
  AlertTriangle, CreditCard, Clock, Tag
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid
} from 'recharts';

// ============================================================
// CONSTANTS & HELPERS
// ============================================================
const CATEGORIES = [
  'misc_net', 'shopping_net', 'health_fitness', 'shopping_pos',
  'grocery_pos', 'personal_care', 'gas_transport', 'kids_pets',
  'food_dining', 'home', 'misc_pos', 'grocery_net', 'travel',
];
const API_URL = 'http://127.0.0.1:8000/predict';

function buildFeatureArray(amount, hour, catIdx) {
  const features = [parseFloat(amount) || 0.0, parseFloat(hour) || 0.0];
  for (let i = 0; i < CATEGORIES.length; i++) {
    features.push(i === catIdx ? 1.0 : 0.0);
  }
  return features;
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

function TelemetryHeader({ stats }) {
  return (
    <header className="w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-600 shadow-lg shadow-blue-500/20">
            <Database size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-none">
              Aegis Ledger: Institutional Fraud Analytics
            </h1>
            <p className="text-[11px] text-slate-400 tracking-widest uppercase mt-0.5">
              Secure Terminal Connection Established
            </p>
          </div>
        </div>

        {/* Telemetry Cards */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 min-w-[140px]">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Total Scanned</span>
            <span className="text-lg font-mono font-medium text-slate-200">{stats.totalScanned.toLocaleString()}</span>
          </div>
          <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 min-w-[140px]">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Flagged Anomalies</span>
            <span className="text-lg font-mono font-medium text-red-500">{stats.flaggedAnomalies.toLocaleString()}</span>
          </div>
          <div className="flex flex-col bg-slate-900 border border-slate-800 rounded-lg px-4 py-2 min-w-[140px]">
            <span className="text-[10px] text-slate-500 uppercase font-semibold">Anomalous Volume</span>
            <span className="text-lg font-mono font-medium text-red-500">
              ${stats.anomalousVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

function TabNavigation({ activeTab, setActiveTab }) {
  return (
    <div className="flex gap-2 p-1 bg-slate-900 rounded-xl border border-slate-800 w-fit mb-6">
      <button
        onClick={() => setActiveTab('batch')}
        className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
          activeTab === 'batch' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
        }`}
      >
        <UploadCloud size={16} /> Batch CSV Pipeline
      </button>
      <button
        onClick={() => setActiveTab('single')}
        className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
          activeTab === 'single' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
        }`}
      >
        <Activity size={16} /> Single-Txn Simulator
      </button>
    </div>
  );
}

// ============================================================
// MAIN APP COMPONENT
// ============================================================
export default function App() {
  const [activeTab, setActiveTab] = useState('batch');
  
  // Telemetry Session State
  const [sessionStats, setSessionStats] = useState({
    totalScanned: 0,
    flaggedAnomalies: 0,
    anomalousVolume: 0
  });

  // ========================================
  // BATCH CSV TAB STATE & LOGIC
  // ========================================
  const [batchData, setBatchData] = useState([]);
  const [isProcessingBatch, setIsProcessingBatch] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) return; // Need header + at least 1 row

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      
      // Attempt to map columns, fallback to basic indices if specific headers not found
      const idIdx = headers.findIndex(h => h.includes('id'));
      const amtIdx = headers.findIndex(h => h.includes('amount') || h.includes('amt'));
      const hrIdx = headers.findIndex(h => h.includes('hour') || h.includes('time'));
      const catIdx = headers.findIndex(h => h.includes('cat') || h.includes('category'));

      const parsedData = lines.slice(1).map((line, index) => {
        const cols = line.split(',').map(c => c.trim());
        return {
          _index: index,
          id: idIdx !== -1 ? cols[idIdx] : `TXN-${1000 + index}`,
          amount: amtIdx !== -1 ? parseFloat(cols[amtIdx]) : (parseFloat(cols[1]) || 0),
          hour: hrIdx !== -1 ? parseInt(cols[hrIdx], 10) : (parseInt(cols[2], 10) || 0),
          category: catIdx !== -1 ? cols[catIdx] : (cols[3] || 'misc_net'),
          status: 'pending', // pending, processing, clear, fraud, error
          mseScore: null,
          isoFlag: null
        };
      });
      setBatchData(parsedData);
    };
    reader.readAsText(file);
  };

  const processBatch = async () => {
    if (batchData.length === 0 || isProcessingBatch) return;
    setIsProcessingBatch(true);

    for (let i = 0; i < batchData.length; i++) {
      const row = batchData[i];
      if (row.status !== 'pending' && row.status !== 'error') continue;

      // Update status to processing temporarily
      setBatchData(prev => {
        const next = [...prev];
        next[i] = { ...next[i], status: 'processing' };
        return next;
      });

      const catIdx = CATEGORIES.indexOf(row.category);
      const features = buildFeatureArray(row.amount, row.hour, catIdx === -1 ? 0 : catIdx);

      try {
        const res = await axios.post(API_URL, { features });
        const data = res.data;
        const isFraud = data.is_fraud;

        setBatchData(prev => {
          const next = [...prev];
          next[i] = {
            ...next[i],
            status: isFraud ? 'fraud' : 'clear',
            mseScore: data.autoencoder_mse_score,
            isoFlag: data.isolation_forest_flag
          };
          return next;
        });

        // Update session telemetry incrementally
        setSessionStats(prev => ({
          totalScanned: prev.totalScanned + 1,
          flaggedAnomalies: prev.flaggedAnomalies + (isFraud ? 1 : 0),
          anomalousVolume: prev.anomalousVolume + (isFraud ? row.amount : 0)
        }));

      } catch (err) {
        setBatchData(prev => {
          const next = [...prev];
          next[i] = { ...next[i], status: 'error' };
          return next;
        });
      }
    }
    setIsProcessingBatch(false);
  };

  // derived data for Recharts
  const riskData = CATEGORIES.map(cat => ({
    name: cat,
    anomalies: batchData.filter(d => d.category === cat && d.status === 'fraud').length
  })).filter(d => d.anomalies > 0);

  const mseData = batchData.filter(d => d.mseScore !== null).map((d) => ({
    index: d._index,
    mse: d.mseScore
  }));

  // ========================================
  // SINGLE-TXN TAB STATE & LOGIC
  // ========================================
  const [sAmount, setSAmount] = useState('');
  const [sHour, setSHour] = useState(12);
  const [sCategoryIdx, setSCategoryIdx] = useState(0);
  const [sResult, setSResult] = useState(null);
  const [sLoading, setSLoading] = useState(false);
  const [sError, setSError] = useState(null);

  const handleSingleScan = async () => {
    setSLoading(true);
    setSResult(null);
    setSError(null);

    const features = buildFeatureArray(sAmount, sHour, sCategoryIdx);
    try {
      const res = await axios.post(API_URL, { features });
      const data = res.data;
      setSResult(data);
      
      // Update session stats
      setSessionStats(prev => ({
        totalScanned: prev.totalScanned + 1,
        flaggedAnomalies: prev.flaggedAnomalies + (data.is_fraud ? 1 : 0),
        anomalousVolume: prev.anomalousVolume + (data.is_fraud ? parseFloat(sAmount || 0) : 0)
      }));
    } catch (err) {
      setSError("API offline or input invalid.");
    } finally {
      setSLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      <TelemetryHeader stats={sessionStats} />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* ========================================================
            TAB 1: BATCH CSV PIPELINE
            ======================================================== */}
        {activeTab === 'batch' && (
          <div className="space-y-6 animate-fade-in-up">
            
            {/* Top row: Upload Dropzone & Actions */}
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/50 hover:bg-slate-900 transition-colors relative overflow-hidden group">
                <input 
                  type="file" 
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                />
                <div className="flex flex-col items-center justify-center py-10 pointer-events-none">
                  <UploadCloud size={40} className="text-slate-500 mb-3 group-hover:text-blue-500 transition-colors" />
                  <p className="text-sm font-medium text-slate-300">Drag & Drop or Click to Upload CSV</p>
                  <p className="text-xs text-slate-500 mt-1">Expected columns: Txn ID, Amount, Hour, Category</p>
                </div>
              </div>

              <div className="md:w-64 flex flex-col justify-end">
                <button
                  onClick={processBatch}
                  disabled={batchData.length === 0 || isProcessingBatch}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/20"
                >
                  {isProcessingBatch ? <Activity className="animate-spin" size={18} /> : <Play size={18} fill="currentColor" />}
                  {isProcessingBatch ? 'Processing Pipeline...' : 'Process Batch'}
                </button>
              </div>
            </div>

            {/* Telemetry Charts (only show if we have data) */}
            {batchData.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 h-[280px]">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">Risk by Category (Anomalies)</h3>
                  {riskData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="85%">
                      <BarChart data={riskData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                        <RechartsTooltip cursor={{ fill: '#0f172a' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '12px' }} />
                        <Bar dataKey="anomalies" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-600 text-sm">No anomalies detected yet</div>
                  )}
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 h-[280px]">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">Reconstruction Score Spread (MSE)</h3>
                  {mseData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="85%">
                      <LineChart data={mseData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="index" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '12px' }} />
                        <Line type="monotone" dataKey="mse" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#3b82f6' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-slate-600 text-sm">Waiting for scoring data</div>
                  )}
                </div>
              </div>
            )}

            {/* Operational Queue Table */}
            {batchData.length > 0 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto max-h-[500px] custom-scrollbar">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-slate-950/50 sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-3 font-semibold text-slate-400 uppercase text-xs">Txn ID</th>
                        <th className="px-6 py-3 font-semibold text-slate-400 uppercase text-xs">Amount</th>
                        <th className="px-6 py-3 font-semibold text-slate-400 uppercase text-xs">Hour</th>
                        <th className="px-6 py-3 font-semibold text-slate-400 uppercase text-xs">Category</th>
                        <th className="px-6 py-3 font-semibold text-slate-400 uppercase text-xs">Autoencoder Score</th>
                        <th className="px-6 py-3 font-semibold text-slate-400 uppercase text-xs">System Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {batchData.map((row) => (
                        <tr key={row._index} className={`transition-colors hover:bg-slate-800/30 ${row.status === 'fraud' ? 'bg-red-950/20' : ''}`}>
                          <td className="px-6 py-3 font-mono text-slate-300">{row.id}</td>
                          <td className="px-6 py-3 text-slate-300 font-medium">${Number(row.amount).toFixed(2)}</td>
                          <td className="px-6 py-3 text-slate-400">{row.hour}:00</td>
                          <td className="px-6 py-3 text-slate-400">{row.category}</td>
                          <td className={`px-6 py-3 font-mono ${row.mseScore > 0.1 ? 'text-red-400' : 'text-slate-400'}`}>
                            {row.mseScore !== null ? row.mseScore.toFixed(5) : '--'}
                          </td>
                          <td className="px-6 py-3">
                            {row.status === 'pending' && <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-slate-800 text-slate-400">Pending</span>}
                            {row.status === 'processing' && <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-900/50 text-blue-400"><Activity size={12} className="mr-1 animate-spin" /> Scanning</span>}
                            {row.status === 'clear' && <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-emerald-900/30 text-emerald-400"><CheckCircle size={12} className="mr-1" /> Approved</span>}
                            {row.status === 'fraud' && <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-red-900/40 border border-red-800 text-red-400"><ShieldAlert size={12} className="mr-1" /> Blocked</span>}
                            {row.status === 'error' && <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-amber-900/30 text-amber-400"><FileWarning size={12} className="mr-1" /> Error</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            TAB 2: SINGLE-TXN SIMULATOR
            ======================================================== */}
        {activeTab === 'single' && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 animate-fade-in-up">
            
            {/* LEFT: Controls */}
            <div className="lg:col-span-2">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                <div>
                  <h2 className="text-base font-semibold text-white">Manual Evaluation Entry</h2>
                  <p className="text-xs text-slate-500 mt-1">Configure transaction vector payload.</p>
                </div>

                <div className="space-y-4">
                  {/* Amount */}
                  <div>
                    <label className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400 mb-2">
                      <CreditCard size={14} /> Transaction Amount
                    </label>
                    <input
                      type="number" min="0" step="0.01"
                      value={sAmount} onChange={e => setSAmount(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                      placeholder="e.g. 500.00"
                    />
                  </div>

                  {/* Hour */}
                  <div>
                    <label className="flex justify-between items-center text-xs font-semibold uppercase text-slate-400 mb-2">
                      <span className="flex items-center gap-2"><Clock size={14} /> Local Time Hour</span>
                      <span className="font-mono text-blue-400 bg-blue-950/50 px-2 py-0.5 rounded">{String(sHour).padStart(2, '0')}:00</span>
                    </label>
                    <input
                      type="range" min="0" max="23"
                      value={sHour} onChange={e => setSHour(Number(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-full appearance-none accent-blue-500 cursor-pointer"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400 mb-2">
                      <Tag size={14} /> Merchant Category
                    </label>
                    <select
                      value={sCategoryIdx} onChange={e => setSCategoryIdx(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all appearance-none cursor-pointer"
                      style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='%2364748b' viewBox='0 0 16 16'%3E%3Cpath d='M4.5 6l3.5 4 3.5-4H4.5z'/%3E%3C/svg%3E")`,
                        backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center'
                      }}
                    >
                      {CATEGORIES.map((cat, idx) => (
                        <option key={cat} value={idx}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleSingleScan}
                  disabled={sLoading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 active:scale-[0.98] disabled:opacity-60 transition-all shadow-lg shadow-blue-500/20 mt-4"
                >
                  {sLoading ? <Activity className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
                  {sLoading ? 'Processing Request...' : 'Execute Security Scan'}
                </button>
              </div>
            </div>

            {/* RIGHT: Output */}
            <div className="lg:col-span-3">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 min-h-[420px] flex flex-col">
                <h2 className="text-base font-semibold text-white mb-6">Evaluation Result</h2>
                
                <div className="flex-1 flex flex-col justify-center">
                  {!sResult && !sError && !sLoading && (
                    <div className="text-center">
                      <div className="inline-flex p-4 rounded-full bg-slate-800/50 mb-4">
                        <Database size={32} className="text-slate-600" />
                      </div>
                      <h3 className="text-slate-400 font-medium">Awaiting Payload</h3>
                      <p className="text-xs text-slate-500 mt-1">Submit a transaction for hybrid ML evaluation.</p>
                    </div>
                  )}

                  {sLoading && (
                    <div className="flex flex-col items-center">
                      <Activity size={32} className="text-blue-500 animate-spin mb-4" />
                      <p className="text-sm text-slate-400">Analyzing network topology...</p>
                    </div>
                  )}

                  {sError && !sLoading && (
                    <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-900 text-amber-400 flex items-start gap-3">
                      <AlertTriangle size={20} className="shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sm">Connection Refused</p>
                        <p className="text-xs opacity-80 mt-1">{sError}</p>
                      </div>
                    </div>
                  )}

                  {sResult && !sLoading && (
                    <div className="space-y-6">
                      {/* Status Badge */}
                      {sResult.is_fraud ? (
                        <div className="p-5 rounded-xl bg-red-950/30 border border-red-500/30 flex items-center gap-4">
                          <div className="p-3 bg-red-500/20 rounded-lg text-red-400">
                            <ShieldAlert size={24} />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-red-400 uppercase tracking-wide">Restriction Applied</h3>
                            <p className="text-sm text-red-300/80 mt-0.5">High probability of fraudulent activity detected.</p>
                          </div>
                        </div>
                      ) : (
                        <div className="p-5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-center gap-4">
                          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400">
                            <CheckCircle size={24} />
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-emerald-400 uppercase tracking-wide">Transaction Cleared</h3>
                            <p className="text-sm text-emerald-300/80 mt-0.5">Parameters fall within acceptable risk thresholds.</p>
                          </div>
                        </div>
                      )}

                      {/* Raw Metrics */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                          <p className="text-[10px] uppercase font-semibold text-slate-500 mb-2">Autoencoder Reconstruction</p>
                          <p className={`text-2xl font-mono font-medium ${sResult.autoencoder_mse_score > 0.1 ? 'text-red-400' : 'text-slate-300'}`}>
                            {Number(sResult.autoencoder_mse_score).toFixed(5)}
                          </p>
                        </div>
                        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                          <p className="text-[10px] uppercase font-semibold text-slate-500 mb-2">Isolation Forest Status</p>
                          <p className={`text-2xl font-mono font-medium ${sResult.isolation_forest_flag ? 'text-red-400' : 'text-slate-300'}`}>
                            {sResult.isolation_forest_flag ? 'ANOMALY' : 'NORMAL'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
