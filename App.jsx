import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import {
  AlertCircle, Bell, CheckCircle, Clock, Heart, Settings, Wifi, WifiOff,
  Play, Pause, Send, Copy, ChevronRight, Activity, TrendingUp, TrendingDown,
  Search, Filter, Download, X, Play as PlayIcon, RotateCcw, Eye, MessageSquare, Zap
} from 'lucide-react';

// ============================================================================
// UTILITY: GENERATE 20 PATIENTS
// ============================================================================

const generatePatients = () => {
  const names = ['James Smith', 'Margaret Johnson', 'Robert Brown', 'Patricia Garcia', 'Michael Chen',
    'Linda Rodriguez', 'William Davis', 'Barbara Martinez', 'David Wilson', 'Susan Taylor',
    'Richard Anderson', 'Carol Thomas', 'Joseph Lee', 'Janet White', 'Thomas Harris',
    'Maria Lopez', 'Christopher Clark', 'Nancy Lewis', 'Donald Jackson', 'Elizabeth Young'];

  return Array.from({ length: 20 }, (_, i) => {
    const baseHR = 70 + Math.random() * 15;
    const baseRR = 16 + Math.random() * 6;
    const baseSpo2 = 96 + Math.random() * 3;
    const baseTemp = 37 + (Math.random() - 0.5) * 2;
    const riskFactor = Math.random();
    const isDeterioration = riskFactor > 0.7;
    const riskScore = isDeterioration ? 0.5 + Math.random() * 0.45 : Math.random() * 0.5;

    return {
      id: `P${String(i + 1).padStart(3, '0')}`,
      bedNumber: i + 1,
      name: names[i],
      age: 45 + Math.floor(Math.random() * 40),
      gender: Math.random() > 0.5 ? 'M' : 'F',
      riskScore: riskScore,
      status: riskScore > 0.75 ? 'Critical' : riskScore > 0.5 ? 'Elevated' : 'Stable',
      hr: baseHR + (isDeterioration ? Math.random() * 10 : 0),
      rr: baseRR + (isDeterioration ? Math.random() * 8 : 0),
      spo2: baseSpo2 - (isDeterioration ? Math.random() * 5 : 0),
      sbp: 120 + Math.random() * 20,
      dbp: 75 + Math.random() * 15,
      temp: baseTemp + (isDeterioration ? Math.random() * 1 : 0),
      diagnosis: ['COPD', 'Pneumonia', 'CHF', 'DKA', 'Sepsis'][Math.floor(Math.random() * 5)],
      admissionDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      vitalsHistory: Array.from({ length: 60 }, (_, j) => ({
        time: j,
        hr: baseHR + Math.sin(j / 10) * 5 + (isDeterioration ? j * 0.1 : 0) + Math.random() * 3,
        spo2: baseSpo2 - Math.sin(j / 10) * 3 - (isDeterioration ? j * 0.05 : 0) + Math.random() * 2,
        rr: baseRR + Math.sin(j / 15) * 3 + (isDeterioration ? j * 0.08 : 0) + Math.random() * 2,
      }))
    };
  });
};

// ============================================================================
// COMPONENTS
// ============================================================================

function Toast({ message, type = 'info', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);
  const bgColor = {
    success: 'bg-green-500/20 border-green-500/50',
    error: 'bg-red-500/20 border-red-500/50',
    info: 'bg-cyan-500/20 border-cyan-500/50',
    warning: 'bg-amber-500/20 border-amber-500/50',
  }[type];
  return (
    <div className={`fixed bottom-4 right-4 flex items-center gap-3 px-4 py-3 rounded-lg border ${bgColor} backdrop-blur-sm z-50 animate-slideIn`}>
      {type === 'success' && <CheckCircle className="w-5 h-5 text-green-400" />}
      {type === 'error' && <AlertCircle className="w-5 h-5 text-red-400" />}
      {type === 'info' && <Bell className="w-5 h-5 text-cyan-400" />}
      {type === 'warning' && <AlertCircle className="w-5 h-5 text-amber-400" />}
      <span className="text-gray-200 text-sm">{message}</span>
    </div>
  );
}

function PatientDetailModal({ patient, onClose }) {
  if (!patient) return null;
  const generateExplanation = () => {
    const templates = [
      `Patient ${patient.name} in Bed ${patient.bedNumber} shows rising respiratory rate, falling oxygen saturation, and increasing heart rate. This pattern suggests early respiratory deterioration. Recommend recheck vitals, assess airway/breathing.`,
      `${patient.name} (Bed ${patient.bedNumber}) demonstrates tachycardia with concerning SpO2 trend. HR ${patient.hr.toFixed(0)} bpm with SpO2 ${patient.spo2.toFixed(0)}% suggests hypoxia. Escalate to charge nurse.`,
      `Bed ${patient.bedNumber}: BP ${patient.sbp.toFixed(0)}/${patient.dbp.toFixed(0)}, RR ${patient.rr.toFixed(0)}, HR ${patient.hr.toFixed(0)}. Temperature ${patient.temp.toFixed(1)}°C suggests infectious process.`,
    ];
    return templates[Math.floor(Math.random() * templates.length)];
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-navy-800 border border-cyan-500/30 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-navy-800 border-b border-cyan-500/30 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-cyan-300">Bed {patient.bedNumber} • {patient.name}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-cyan-300 transition">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div><div className="text-gray-400 text-sm">Patient ID</div><div className="text-lg font-semibold text-white">{patient.id}</div></div>
            <div><div className="text-gray-400 text-sm">Age / Gender</div><div className="text-lg font-semibold text-white">{patient.age} / {patient.gender}</div></div>
            <div><div className="text-gray-400 text-sm">Diagnosis</div><div className="text-lg font-semibold text-white">{patient.diagnosis}</div></div>
            <div><div className="text-gray-400 text-sm">Risk Score</div><div className={`text-lg font-semibold ${patient.riskScore > 0.75 ? 'text-red-400' : patient.riskScore > 0.5 ? 'text-amber-400' : 'text-green-400'}`}>{(patient.riskScore * 100).toFixed(1)}%</div></div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-cyan-300 mb-3">Current Vitals</h3>
            <div className="grid grid-cols-5 gap-2">
              {[{ label: 'HR', value: patient.hr.toFixed(0), unit: 'bpm' }, { label: 'RR', value: patient.rr.toFixed(0), unit: 'br/min' }, { label: 'SpO2', value: patient.spo2.toFixed(0), unit: '%' }, { label: 'BP', value: `${patient.sbp.toFixed(0)}/${patient.dbp.toFixed(0)}`, unit: 'mmHg' }, { label: 'Temp', value: patient.temp.toFixed(1), unit: '°C' }].map((vital, idx) => (
                <div key={idx} className="bg-navy-700 p-3 rounded text-center">
                  <div className="text-xs text-gray-500">{vital.label}</div>
                  <div className="text-lg font-bold text-cyan-300">{vital.value}</div>
                  <div className="text-xs text-gray-600">{vital.unit}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-cyan-300 mb-3">Clinical Insights</h3>
            <div className="bg-navy-900 p-4 rounded-lg border border-cyan-500/20">
              <p className="text-gray-300 text-sm leading-relaxed">{generateExplanation()}</p>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-cyan-300 mb-3">Heart Rate Trend (Last 60 min)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={patient.vitalsHistory}>
                <defs><linearGradient id={`colorHr${patient.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#00d5ff" stopOpacity={0.3} /><stop offset="95%" stopColor="#00d5ff" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#0f1419', border: '1px solid #00d5ff' }} />
                <Area type="monotone" dataKey="hr" stroke="#00d5ff" fillOpacity={1} fill={`url(#colorHr${patient.id})`} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-primary flex items-center justify-center gap-2"><MessageSquare className="w-4 h-4" />Send WhatsApp</button>
            <button className="btn-secondary flex items-center justify-center gap-2"><Download className="w-4 h-4" />Export Data</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Navbar({ activeTab, setActiveTab, isStreamPaused }) {
  const tabs = ['Overview', 'Patients', 'Risk Engine', 'Alerts', 'AI Explanation', 'FHIR', 'Operations', 'Demo'];
  return (
    <nav className="sticky top-0 z-50 bg-navy-900 border-b border-cyan-500/30 backdrop-blur-md shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center font-bold text-navy-900 shadow-glow-cyan">SC</div>
            <div><h1 className="text-xl font-bold gradient-text">SilentCode</h1><div className="text-xs text-gray-500">Clinical Intelligence</div></div>
          </div>
          <div className="flex-1 mx-4 overflow-x-auto">
            <div className="flex items-center gap-1 min-w-max md:min-w-0">
              {tabs.map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} className={`px-3 py-2 rounded-lg font-medium transition-all duration-200 whitespace-nowrap text-sm ${activeTab === tab ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50' : 'text-gray-400 hover:text-cyan-300 hover:bg-navy-800'}`}>
                  {tab}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 ml-4">
            {isStreamPaused ? (
              <div className="flex items-center gap-1 px-3 py-1 bg-amber-500/20 border border-amber-500/50 rounded-full">
                <Pause className="w-4 h-4 text-amber-400" />
                <span className="text-xs text-amber-300">Paused</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 px-3 py-1 bg-green-500/20 border border-green-500/50 rounded-full animate-pulse">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-300">Live</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function OverviewTab({ patients }) {
  // derive status from riskScore per new rules
  const deriveStatus = (score) => {
    if (score >= 0.85) return 'Critical';
    if (score >= 0.65) return 'Elevated';
    if (score >= 0.4) return 'Watch';
    return 'Stable';
  };

  const beds = patients.length >= 20 ? patients : [...patients, ...generatePatients()].slice(0, 20);

  const counts = beds.reduce((acc, p) => {
    const s = deriveStatus(p.riskScore);
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  const top3 = [...beds].sort((a, b) => b.riskScore - a.riskScore).slice(0, 3);

  // Subcomponents
  const BedRiskCard = ({ p }) => {
    const status = deriveStatus(p.riskScore);
    const glow = status === 'Critical' ? 'card-glow-red' : status === 'Elevated' ? 'card-glow-amber' : status === 'Watch' ? 'card-glow-amber' : 'card-glow-green';
    const pulse = status === 'Critical' ? 'animate-pulse' : '';
    const predictedHours = p.riskScore >= 0.85 ? 1 : p.riskScore >= 0.75 ? 2 : p.riskScore >= 0.65 ? 3 : 5;
    return (
      <div className={`p-3 rounded-lg ${glow} transition-shadow hover:scale-[1.02] hover:shadow-2xl ${pulse}`}>
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-sm text-gray-300">Bed {p.bedNumber}</div>
            <div className="text-xs text-gray-400">{p.id}</div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-cyan-300">{(p.riskScore * 100).toFixed(0)}%</div>
            <div className="text-xs text-gray-500">{status}</div>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-300">
          <div>HR: <span className="font-semibold text-white">{p.hr.toFixed(0)}</span></div>
          <div>RR: <span className="font-semibold text-white">{p.rr.toFixed(0)}</span></div>
          <div>SpO2: <span className="font-semibold text-white">{p.spo2.toFixed(0)}</span></div>
        </div>
        {p.riskScore >= 0.65 && <div className="mt-2 text-xs text-amber-300">Predicted deterioration in {predictedHours} hrs</div>}
      </div>
    );
  };

  const RiskSeverityLadder = () => {
    const zones = [
      { name: 'Stable', range: '0–40%', key: 'Stable', color: 'green' },
      { name: 'Watch', range: '40–65%', key: 'Watch', color: 'cyan' },
      { name: 'Elevated', range: '65–85%', key: 'Elevated', color: 'amber' },
      { name: 'Critical', range: '85–100%', key: 'Critical', color: 'red' },
    ];
    return (
      <div className="p-4 rounded-lg bg-navy-900/40 border border-cyan-500/20">
        <h4 className="text-sm font-semibold text-cyan-300 mb-2">Risk Severity Ladder</h4>
        <div className="flex flex-col gap-2">
          {zones.map(z => (
            <div key={z.key} className="flex items-center justify-between px-3 py-2 rounded-lg bg-navy-800/40 border border-navy-700">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${z.color === 'red' ? 'bg-red-400' : z.color === 'amber' ? 'bg-amber-400' : z.color === 'green' ? 'bg-green-400' : 'bg-cyan-400'}`}></div>
                <div className="text-sm text-gray-200">{z.name} <span className="text-xs text-gray-400 ml-2">{z.range}</span></div>
              </div>
              <div className="text-sm font-semibold text-cyan-300">{counts[z.key] || 0}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const DeteriorationPipeline = () => (
    <div className="p-4 rounded-lg bg-navy-900/30 border border-cyan-500/20">
      <h4 className="text-sm font-semibold text-cyan-300 mb-3">Deterioration Flow</h4>
      <div className="flex items-center gap-3 overflow-auto">
        {[
          { icon: <TrendingUp className="w-5 h-5 text-cyan-300" />, label: 'Vitals Trend' },
          { icon: <Activity className="w-5 h-5 text-cyan-300" />, label: 'Risk Score' },
          { icon: <Bell className="w-5 h-5 text-cyan-300" />, label: 'AI Explanation' },
          { icon: <MessageSquare className="w-5 h-5 text-cyan-300" />, label: 'Nurse Alert' },
          { icon: <ChevronRight className="w-5 h-5 text-cyan-300" />, label: 'Escalation' },
        ].map((s, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <div className="backdrop-blur bg-navy-800/40 border border-cyan-500/20 p-3 rounded-lg flex items-center gap-3 min-w-[160px]">
              <div>{s.icon}</div>
              <div>
                <div className="text-sm font-semibold text-white">{s.label}</div>
              </div>
            </div>
            {idx < 4 && <div className="text-cyan-400">→</div>}
          </div>
        ))}
      </div>
    </div>
  );

  const TopRiskPatients = () => (
    <div className="p-4 rounded-lg bg-navy-900/30 border border-cyan-500/20">
      <h4 className="text-sm font-semibold text-cyan-300 mb-3">Top Risk Patients</h4>
      <div className="space-y-3">
        {top3.map(p => (
          <div key={p.id} className="p-3 bg-navy-800/40 rounded-lg border border-navy-700">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-white">Bed {p.bedNumber} • {p.name}</div>
                <div className="text-xs text-gray-400">Risk {(p.riskScore * 100).toFixed(0)}%</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-amber-300">{p.riskScore >= 0.85 ? 'Critical' : p.riskScore >= 0.65 ? 'Elevated' : 'Watch'}</div>
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-300">Main reason: {p.rr > p.hr ? 'RR rising + SpO2 falling' : 'HR rising + fever trend'}</div>
            <div className="mt-2 text-xs text-gray-400">Recommended: {p.riskScore >= 0.85 ? 'Escalate if worsening' : p.riskScore >= 0.65 ? 'Assess airway/breathing' : 'Recheck vitals'}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const WardRiskCommandCenter = () => (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
        <div className="p-4 rounded-lg bg-navy-900/20 border border-cyan-500/10">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-cyan-300">Ward Bed Heatmap</h3>
            <div className="text-xs text-gray-400">Live • Updating every 5s</div>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {beds.map(p => (
              <BedRiskCard key={p.id} p={p} />
            ))}
          </div>
        </div>
        <DeteriorationPipeline />
      </div>

      <div className="space-y-4">
        <RiskSeverityLadder />
        <TopRiskPatients />
        <div className="p-4 rounded-lg bg-navy-900/30 border border-cyan-500/20 text-sm text-gray-300">
          <div className="font-semibold text-cyan-300">SilentCode lead time advantage</div>
          <div className="text-xs">3–5 hours earlier than manual observation</div>
          <div className="mt-3"><span className="inline-block px-2 py-1 rounded bg-navy-800/40 border border-cyan-500/20 text-xs">Model confidence: <strong className="text-cyan-200">94%</strong></span></div>
        </div>
      </div>
    </div>
  );

  return (
    <section className="py-12 px-4 space-y-8">
      <div className="max-w-7xl mx-auto">
        <div className="relative bg-gradient-to-b from-navy-800 to-navy-900 rounded-2xl p-12 overflow-hidden mb-8">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl"></div>
          <div className="relative z-10">
            <h1 className="text-5xl md:text-6xl font-bold mb-4 gradient-text">SilentCode Clinical Intelligence</h1>
            <p className="text-xl text-gray-300 mb-2 max-w-3xl">Trajectory-based AI for early detection of ward patient deterioration — detecting crises 3–5 hours earlier</p>
            <div className="text-sm text-gray-400">Predicted deterioration in high-risk patients shown per-bed below.</div>
            <div className="flex items-center gap-3 mt-4 bg-green-900/30 border border-green-600/50 rounded-full px-6 py-3 w-fit">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-300 font-medium">Live telemetry active</span>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div className="card-glow-cyan p-6"><div className="text-4xl font-bold gradient-text mb-2">{patients.length}</div><div className="text-gray-400">Patients Monitored</div></div>
          <div className="card-glow-red p-6"><div className="text-4xl font-bold text-red-400 mb-2">{counts['Critical'] || 0}</div><div className="text-gray-400">Critical Risk</div></div>
          <div className="card-glow-amber p-6"><div className="text-4xl font-bold text-amber-400 mb-2">{( (counts['Elevated']||0) + (counts['Watch']||0) )}</div><div className="text-gray-400">Watch / Elevated</div></div>
          <div className="card-glow-green p-6"><div className="text-4xl font-bold text-green-400 mb-2">94%</div><div className="text-gray-400">Model Confidence</div></div>
        </div>

        <WardRiskCommandCenter />
      </div>
    </section>
  );
}

function PatientsTab({ patients, onSelectPatient }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortBy, setSortBy] = useState('risk');

  let filtered = patients.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.bedNumber.toString().includes(searchTerm) || p.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchFilter = filterStatus === 'All' || p.status === filterStatus;
    return matchSearch && matchFilter;
  });

  filtered.sort((a, b) => {
    if (sortBy === 'risk') return b.riskScore - a.riskScore;
    if (sortBy === 'bed') return a.bedNumber - b.bedNumber;
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    return 0;
  });

  return (
    <section className="py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold mb-6 text-white">Ward Patients ({filtered.length})</h2>
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <div className="relative"><Search className="w-5 h-5 absolute left-3 top-3 text-gray-500" /><input type="text" placeholder="Search by name, bed, or ID..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-navy-800 border border-cyan-500/30 rounded-lg pl-10 pr-4 py-2 text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500" /></div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="bg-navy-800 border border-cyan-500/30 rounded-lg px-4 py-2 text-gray-300 focus:outline-none focus:border-cyan-500"><option>All</option><option>Stable</option><option>Elevated</option><option>Critical</option></select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-navy-800 border border-cyan-500/30 rounded-lg px-4 py-2 text-gray-300 focus:outline-none focus:border-cyan-500"><option value="risk">Sort by Risk Score (High to Low)</option><option value="bed">Sort by Bed Number</option><option value="name">Sort by Name</option></select>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((patient) => {
            const cardClass = patient.status === 'Critical' ? 'card-glow-red' : patient.status === 'Elevated' ? 'card-glow-amber' : 'card-glow-green';
            const statusColor = patient.status === 'Critical' ? 'text-red-400' : patient.status === 'Elevated' ? 'text-amber-400' : 'text-green-400';
            return (
              <div key={patient.id} onClick={() => onSelectPatient(patient)} className={`${cardClass} p-4 cursor-pointer hover:shadow-lg transition-all`}>
                <div className="flex items-start justify-between mb-3">
                  <div><h3 className="text-lg font-bold">Bed {patient.bedNumber}</h3><p className="text-xs text-gray-500">{patient.name}</p></div>
                  <div className={`text-2xl font-bold ${statusColor}`}>{(patient.riskScore * 100).toFixed(0)}%</div>
                </div>
                <div className={`inline-block px-2 py-1 rounded-full text-xs font-semibold mb-3 ${patient.status === 'Critical' ? 'bg-red-500/20 text-red-400' : patient.status === 'Elevated' ? 'bg-amber-500/20 text-amber-400' : 'bg-green-500/20 text-green-400'}`}>{patient.status}</div>
                <div className="grid grid-cols-4 gap-1 text-xs">
                  {[{ label: 'HR', value: patient.hr.toFixed(0) }, { label: 'RR', value: patient.rr.toFixed(0) }, { label: 'SpO2', value: patient.spo2.toFixed(0) }, { label: 'Temp', value: patient.temp.toFixed(1) }].map((vital, idx) => (
                    <div key={idx} className="bg-navy-900/50 p-2 rounded text-center"><div className="text-cyan-300 font-bold">{vital.value}</div><div className="text-gray-600">{vital.label}</div></div>
                  ))}
                </div>
                <div className="mt-3 text-xs text-gray-400"><button className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1"><Eye className="w-3 h-3" /> View Details</button></div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function RiskEngineTab({ patients, riskThreshold, setRiskThreshold }) {
  const featureImportance = [
    { name: 'RR 90-min Δ', importance: 28 },
    { name: 'SpO2 Drop', importance: 24 },
    { name: 'HR Rise', importance: 22 },
    { name: 'BP Deviation', importance: 16 },
    { name: 'Temp Abnormality', importance: 10 },
  ];
  const patientsAboveThreshold = patients.filter(p => p.riskScore >= riskThreshold);

  return (
    <section className="py-12 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <h2 className="text-3xl font-bold text-white">Risk Engine Analysis</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-glow p-6">
            <h3 className="text-lg font-semibold text-cyan-300 mb-4">LightGBM Feature Importance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={featureImportance} layout="vertical" margin={{ top: 5, right: 30, left: 150, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#94a3b8" />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" width={140} tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f1419', border: '1px solid #00d5ff' }} />
                <Bar dataKey="importance" fill="#00d5ff" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card-glow p-6">
            <h3 className="text-lg font-semibold text-cyan-300 mb-4">Risk Threshold</h3>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2"><span className="text-gray-300">Threshold Value: {(riskThreshold * 100).toFixed(0)}%</span><span className="text-cyan-400 font-bold">{patientsAboveThreshold.length} patients flagged</span></div>
                <input type="range" min="0" max="1" step="0.05" value={riskThreshold} onChange={(e) => setRiskThreshold(parseFloat(e.target.value))} className="w-full" />
              </div>
              <div className="bg-navy-900/30 p-4 rounded-lg">
                <p className="text-sm text-gray-300 mb-3"><strong>SilentCode Advantage:</strong> Trajectory-based risk scoring detects deterioration patterns before traditional point-in-time NEWS2.</p>
                <div className="space-y-2 text-xs text-gray-400">
                  <p>✓ Analyzes vital trends over 90 minutes</p>
                  <p>✓ Combines ML with clinical patterns</p>
                  <p>✓ Predicts crisis 3-5 hours earlier</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-glow p-6">
            <h3 className="text-lg font-semibold text-amber-300 mb-4">Traditional NEWS2 (Point-in-time)</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>✓ Single vital measurement assessment</li>
              <li>✗ Detects crisis after symptoms present</li>
              <li>✗ Limited early warning capability</li>
              <li>✗ High false positive rate</li>
              <li className="text-amber-400">⏱ Crisis detection: NOW</li>
            </ul>
          </div>
          <div className="card-glow-cyan p-6">
            <h3 className="text-lg font-semibold text-cyan-300 mb-4">SilentCode (Trajectory-based)</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>✓ Continuous trajectory analysis</li>
              <li>✓ Predicts crisis before symptoms</li>
              <li>✓ Early intervention window</li>
              <li>✓ ML-driven accuracy</li>
              <li className="text-cyan-400">⏱ Crisis detection: -3 to -5 hours</li>
            </ul>
          </div>
        </div>
        <div className="card-glow p-6">
          <h3 className="text-lg font-semibold text-red-300 mb-4">Patients Above Threshold ({patientsAboveThreshold.length})</h3>
          <div className="space-y-2">
            {patientsAboveThreshold.length > 0 ? (
              patientsAboveThreshold.map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 bg-navy-900/30 rounded border border-red-500/20">
                  <div><span className="font-semibold">Bed {p.bedNumber}</span> - {p.name}</div>
                  <div className="flex items-center gap-3">
                    <span className="text-red-400 font-bold">{(p.riskScore * 100).toFixed(0)}%</span>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${p.status === 'Critical' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>{p.status}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-4">No patients above threshold</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function AlertsTab({ onShowToast }) {
  const [alerts, setAlerts] = useState([
    { id: 1, time: '14:32:15', bed: 12, event: 'Risk crossed 0.65', severity: 'critical', status: 'active', escalationLevel: 'Charge Nurse' },
    { id: 2, time: '14:32:45', bed: 8, event: 'RR rising, SpO2 dropping', severity: 'elevated', status: 'active', escalationLevel: 'Nurse' },
    { id: 3, time: '14:33:10', bed: 12, event: 'Claude explanation generated', severity: 'info', status: 'acknowledged', escalationLevel: 'System' },
  ]);

  const handleAcknowledge = (id) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, status: 'acknowledged' } : a));
    onShowToast('Alert acknowledged', 'success');
  };
  const handleEscalate = (id) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, escalationLevel: 'Doctor' } : a));
    onShowToast('Alert escalated to Doctor', 'warning');
  };
  const handleResolve = (id) => {
    setAlerts(alerts.map(a => a.id === id ? { ...a, status: 'resolved' } : a));
    onShowToast('Alert marked as resolved', 'success');
  };

  return (
    <section className="py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-white">Alert History</h2>
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div key={alert.id} className={`card-glow p-6 ${alert.status === 'resolved' ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${alert.severity === 'critical' ? 'bg-red-400' : alert.severity === 'elevated' ? 'bg-amber-400' : 'bg-cyan-400'}`}></div>
                    <h3 className="text-lg font-semibold text-white">Bed {alert.bed}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${alert.status === 'active' ? 'bg-red-500/20 text-red-400' : alert.status === 'acknowledged' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-green-500/20 text-green-400'}`}>{alert.status.toUpperCase()}</span>
                  </div>
                  <p className="text-gray-300 mt-2">{alert.event}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>Time: {alert.time}</span>
                    <span>Escalation: {alert.escalationLevel}</span>
                  </div>
                </div>
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
              {alert.status === 'active' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button onClick={() => handleAcknowledge(alert.id)} className="btn-secondary text-xs"><CheckCircle className="w-3 h-3 inline mr-1" /> Acknowledge</button>
                  <button onClick={() => onShowToast('WhatsApp alert sent to charge nurse', 'success')} className="btn-primary text-xs"><Send className="w-3 h-3 inline mr-1" /> WhatsApp</button>
                  <button onClick={() => handleEscalate(alert.id)} className="btn-secondary text-xs"><TrendingUp className="w-3 h-3 inline mr-1" /> Escalate</button>
                  <button onClick={() => handleResolve(alert.id)} className="btn-secondary text-xs">✓ Resolve</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AIExplanationTab({ patients, onShowToast }) {
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateExplanation = () => {
    if (!selectedPatient) return;
    setIsGenerating(true);
    setTimeout(() => {
      const templates = [
        `Patient ${selectedPatient.name} in Bed ${selectedPatient.bedNumber} demonstrates concerning vital trajectory: rising respiratory rate (${selectedPatient.rr.toFixed(0)} breaths/min), declining oxygen saturation (${selectedPatient.spo2.toFixed(0)}%), and elevated heart rate (${selectedPatient.hr.toFixed(0)} bpm). This pattern suggests early respiratory deterioration. Immediate actions: recheck vitals, assess airway, ensure supplemental oxygen, notify senior clinician.`,
        `${selectedPatient.name} (Bed ${selectedPatient.bedNumber}): Systemic inflammatory response with fever (${selectedPatient.temp.toFixed(1)}°C), tachycardia (${selectedPatient.hr.toFixed(0)}), tachypnea (${selectedPatient.rr.toFixed(0)}). BP ${selectedPatient.sbp.toFixed(0)}/${selectedPatient.dbp.toFixed(0)}, SpO2 ${selectedPatient.spo2.toFixed(0)}%. Picture consistent with early sepsis. Recommend: labs, blood cultures, antibiotics, fluids, physician evaluation.`,
      ];
      setExplanation(templates[Math.floor(Math.random() * templates.length)]);
      setIsGenerating(false);
      onShowToast('AI explanation generated successfully', 'success');
    }, 1500);
  };

  return (
    <section className="py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-white">AI Explanation Generator</h2>
        <div className="card-glow p-6 mb-6">
          <label className="block text-sm text-gray-400 mb-2">Select Patient</label>
          <select value={selectedPatient?.id || ''} onChange={(e) => { const p = patients.find(pt => pt.id === e.target.value); setSelectedPatient(p); setExplanation(null); }} className="w-full bg-navy-800 border border-cyan-500/30 rounded-lg px-4 py-3 text-gray-300 focus:outline-none focus:border-cyan-500 mb-4">
            <option value="">-- Choose patient --</option>
            {patients.filter(p => p.status !== 'Stable').map(p => (
              <option key={p.id} value={p.id}>Bed {p.bedNumber} • {p.name} ({(p.riskScore * 100).toFixed(0)}%)</option>
            ))}
          </select>
          <button onClick={generateExplanation} disabled={!selectedPatient || isGenerating} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
            {isGenerating ? (<><div className="w-4 h-4 border-2 border-navy-900 border-t-cyan-400 rounded-full animate-spin"></div>Generating...</>) : (<><Zap className="w-5 h-5" />Generate Explanation</>)}
          </button>
        </div>
        {explanation && (
          <div className="card-glow-cyan p-6">
            <h3 className="text-lg font-semibold text-cyan-300 mb-4">Clinical Explanation (Claude AI)</h3>
            <p className="text-gray-300 leading-relaxed mb-6 text-justify">{explanation}</p>
            <div className="grid md:grid-cols-3 gap-3">
              <button onClick={() => { navigator.clipboard.writeText(explanation); onShowToast('Explanation copied to clipboard', 'success'); }} className="btn-secondary flex items-center justify-center gap-2"><Copy className="w-4 h-4" />Copy</button>
              <button onClick={() => onShowToast('Explanation sent to nurse via WhatsApp', 'success')} className="btn-primary flex items-center justify-center gap-2"><Send className="w-4 h-4" />Send to Nurse</button>
              <button onClick={() => setExplanation(null)} className="btn-secondary flex items-center justify-center gap-2">Clear</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function FHIRTab({ patients, onShowToast }) {
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [bundle, setBundle] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const generateBundle = () => {
    if (!selectedPatient) return;
    const fhirBundle = {
      resourceType: 'Bundle',
      type: 'transaction',
      entry: [
        { resource: { resourceType: 'Patient', id: selectedPatient.id, name: [{ given: [selectedPatient.name.split(' ')[0]], family: selectedPatient.name.split(' ')[1] }], birthDate: '1960-03-15', gender: selectedPatient.gender.toLowerCase() } },
        { resource: { resourceType: 'Observation', id: `obs-${selectedPatient.id}-hr`, code: { coding: [{ system: 'http://loinc.org', code: '8867-4', display: 'Heart rate' }] }, subject: { reference: `Patient/${selectedPatient.id}` }, valueQuantity: { value: selectedPatient.hr, unit: 'bpm' }, effectiveDateTime: new Date().toISOString() } },
        { resource: { resourceType: 'RiskAssessment', id: `risk-${selectedPatient.id}`, subject: { reference: `Patient/${selectedPatient.id}` }, prediction: [{ probabilityDecimal: selectedPatient.riskScore }], mitigation: 'Continue monitoring vitals. Escalate if score exceeds 0.75.' } },
        { resource: { resourceType: 'CommunicationRequest', id: `comreq-${selectedPatient.id}`, subject: { reference: `Patient/${selectedPatient.id}` }, payload: [{ contentString: `Patient deterioration alert: Risk score ${(selectedPatient.riskScore * 100).toFixed(0)}%` }] } }
      ]
    };
    setBundle(fhirBundle);
    onShowToast('FHIR Bundle generated', 'success');
  };

  const simulateEHRSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      onShowToast('Hospital EHR sync completed successfully', 'success');
    }, 2000);
  };

  return (
    <section className="py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-white">FHIR Interoperability</h2>
        <div className="card-glow p-6 mb-6">
          <label className="block text-sm text-gray-400 mb-2">Select Patient for FHIR Bundle</label>
          <select value={selectedPatient?.id || ''} onChange={(e) => { const p = patients.find(pt => pt.id === e.target.value); setSelectedPatient(p); setBundle(null); }} className="w-full bg-navy-800 border border-cyan-500/30 rounded-lg px-4 py-3 text-gray-300 focus:outline-none focus:border-cyan-500 mb-4">
            <option value="">-- Choose patient --</option>
            {patients.map(p => (
              <option key={p.id} value={p.id}>Bed {p.bedNumber} • {p.name}</option>
            ))}
          </select>
          <div className="grid md:grid-cols-3 gap-3">
            <button onClick={generateBundle} disabled={!selectedPatient} className="btn-primary disabled:opacity-50"><Zap className="w-4 h-4 inline mr-2" />Generate Bundle</button>
            <button onClick={() => { navigator.clipboard.writeText(JSON.stringify(bundle, null, 2)); onShowToast('FHIR Bundle copied', 'success'); }} disabled={!bundle} className="btn-secondary disabled:opacity-50"><Copy className="w-4 h-4 inline mr-2" />Copy JSON</button>
            <button onClick={simulateEHRSync} disabled={!bundle || isSyncing} className="btn-primary disabled:opacity-50">{isSyncing ? <>Syncing...</> : <><Wifi className="w-4 h-4 inline mr-2" />Sync to EHR</>}</button>
          </div>
        </div>
        {bundle && (
          <div className="card-glow-cyan p-6">
            <h3 className="text-lg font-semibold text-cyan-300 mb-4">Generated FHIR Bundle</h3>
            <pre className="bg-navy-900 p-4 rounded-lg overflow-auto max-h-96 text-cyan-300 text-xs font-mono">{JSON.stringify(bundle, null, 2)}</pre>
          </div>
        )}
      </div>
    </section>
  );
}

function OperationsTab({ isStreamPaused, setIsStreamPaused, onShowToast }) {
  const [logs, setLogs] = useState(['System initialized - Vitals stream connected', 'LightGBM model loaded - Ready for inference', 'Claude API initialized - Explanation engine ready']);

  useEffect(() => {
    if (isStreamPaused) return;
    const logInterval = setInterval(() => {
      const logMessages = ['Vitals received from Bed 12 - HR: 98 bpm', 'Risk score updated - Bed 8: 0.65', 'Alert generated - Critical threshold crossed', 'Claude explanation generated', 'WhatsApp message queued', 'FHIR bundle synced'];
      setLogs(prev => [...prev.slice(-9), `[${new Date().toLocaleTimeString()}] ${logMessages[Math.floor(Math.random() * logMessages.length)]}`]);
    }, 3000);
    return () => clearInterval(logInterval);
  }, [isStreamPaused]);

  return (
    <section className="py-12 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <h2 className="text-3xl font-bold text-white">Operations & System Health</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-glow p-6">
            <h3 className="text-lg font-semibold text-cyan-300 mb-4">Stream Control</h3>
            <div className="space-y-3">
              <button onClick={() => { setIsStreamPaused(false); onShowToast('Vitals stream resumed', 'success'); }} disabled={!isStreamPaused} className="w-full btn-primary disabled:opacity-50"><Play className="w-4 h-4 inline mr-2" />Resume Stream</button>
              <button onClick={() => { setIsStreamPaused(true); onShowToast('Vitals stream paused', 'warning'); }} disabled={isStreamPaused} className="w-full btn-secondary disabled:opacity-50"><Pause className="w-4 h-4 inline mr-2" />Pause Stream</button>
              <button onClick={() => onShowToast('System check completed - All nominal', 'success')} className="w-full btn-secondary"><Zap className="w-4 h-4 inline mr-2" />Run System Check</button>
            </div>
          </div>
          <div className="card-glow p-6">
            <h3 className="text-lg font-semibold text-cyan-300 mb-4">System Metrics</h3>
            <div className="space-y-3 text-sm">
              {[{ label: 'API Latency', value: '45ms' }, { label: 'Model Inference Time', value: '120ms' }, { label: 'Alert Delivery Success', value: '99.8%' }, { label: 'System Uptime', value: '99.97%' }].map((metric, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-gray-300">{metric.label}</span>
                  <span className="font-semibold text-green-400">{metric.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card-glow-green p-6">
          <h3 className="text-lg font-semibold text-green-300 mb-4">Connectivity Status</h3>
          <div className="grid md:grid-cols-5 gap-4">
            {['Vitals Stream', 'LightGBM Model', 'Claude API', 'WhatsApp', 'FHIR Sync'].map((sys, idx) => (
              <div key={idx} className="bg-navy-900/30 p-4 rounded-lg text-center border border-green-500/20">
                <div className="flex items-center justify-center gap-2 mb-2"><Wifi className="w-4 h-4 text-green-400" /><span className="text-xs text-gray-500">✓</span></div>
                <div className="text-sm font-semibold text-green-300">{sys}</div>
                <div className="text-xs text-gray-500">Active</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card-glow p-6">
          <h3 className="text-lg font-semibold text-cyan-300 mb-4">System Logs (Last 10)</h3>
          <div className="bg-navy-900 p-4 rounded-lg max-h-64 overflow-y-auto font-mono text-xs space-y-1">
            {logs.map((log, idx) => (
              <div key={idx} className="text-gray-400"><span className="text-cyan-400">{log}</span></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function DemoTab({ patients, onShowToast }) {
  const [demoRunning, setDemoRunning] = useState(false);
  const [demoStep, setDemoStep] = useState(0);
  const demoSteps = [
    { title: 'Starting live ward monitoring', message: 'Vitals stream from 20 patients active' },
    { title: 'Patient deterioration detected', message: 'Bed 12 showing declining SpO2 and rising HR' },
    { title: 'Risk score threshold crossed', message: 'Alert: Risk score > 0.65 for Bed 12' },
    { title: 'AI explanation generated', message: 'Claude analyzing clinical pattern...' },
    { title: 'WhatsApp alert dispatched', message: 'Charge nurse notified in real-time' },
    { title: 'Escalation protocol triggered', message: 'Risk > 0.85 → Senior physician contacted' },
  ];

  const startDemo = () => {
    setDemoStep(0);
    setDemoRunning(true);
    let currentStep = 0;
    const demoInterval = setInterval(() => {
      currentStep++;
      setDemoStep(currentStep);
      onShowToast(demoSteps[currentStep - 1].message, 'info');
      if (currentStep >= demoSteps.length) {
        clearInterval(demoInterval);
        setDemoRunning(false);
        onShowToast('Demo complete! SilentCode detected deterioration 3-5 hours early.', 'success');
      }
    }, 2000);
  };

  const progress = demoRunning ? (demoStep / demoSteps.length) * 100 : 0;

  return (
    <section className="py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold mb-8 text-white">Interactive Product Demo</h2>
        <div className="card-glow-cyan p-8 mb-8">
          <h3 className="text-2xl font-bold text-cyan-300 mb-4">Guided Walkthrough: Early Deterioration Detection</h3>
          <p className="text-gray-300 mb-6">Watch as SilentCode detects a patient's clinical deterioration and triggers the complete alert workflow — demonstrating detection 3-5 hours earlier than traditional monitoring.</p>
          {demoRunning && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-cyan-300">Demo Progress</span>
                <span className="text-sm text-cyan-400">{demoStep}/{demoSteps.length}</span>
              </div>
              <div className="w-full h-2 bg-navy-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 transition-all duration-1000" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          )}
          <div className="space-y-3 mb-8">
            {demoSteps.map((step, idx) => (
              <div key={idx} className={`flex items-start gap-3 p-4 rounded-lg border transition-all ${
                idx < demoStep ? 'bg-green-500/10 border-green-500/30' :
                idx === demoStep - 1 && demoRunning ? 'bg-cyan-500/10 border-cyan-500/30 animate-pulse' : 'bg-navy-900/30 border-navy-700'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  idx < demoStep ? 'bg-green-500 text-white' :
                  idx === demoStep - 1 && demoRunning ? 'bg-cyan-500 text-navy-900' : 'bg-navy-700 text-gray-400'
                }`}>
                  {idx < demoStep ? '✓' : idx + 1}
                </div>
                <div>
                  <div className={`font-semibold ${idx < demoStep ? 'text-green-400' : 'text-white'}`}>{step.title}</div>
                  <div className="text-sm text-gray-400">{step.message}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <button onClick={startDemo} disabled={demoRunning} className="btn-primary disabled:opacity-50 flex items-center justify-center gap-2">
              <PlayIcon className="w-5 h-5" />
              {demoRunning ? 'Demo Running...' : 'Start Demo'}
            </button>
            <button onClick={() => { setDemoRunning(false); setDemoStep(0); }} disabled={!demoRunning && demoStep === 0} className="btn-secondary disabled:opacity-50 flex items-center justify-center gap-2">
              <RotateCcw className="w-5 h-5" />
              Reset
            </button>
            <div className="bg-navy-800 border border-cyan-500/30 rounded-lg p-4 text-center">
              <div className="text-sm text-gray-400">Status</div>
              <div className="text-lg font-bold text-cyan-300">{demoRunning ? 'Running' : 'Ready'}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// MAIN APP
// ============================================================================

export default function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [patients, setPatients] = useState(generatePatients());
  const [isStreamPaused, setIsStreamPaused] = useState(false);
  const [riskThreshold, setRiskThreshold] = useState(0.65);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (isStreamPaused) return;
    const interval = setInterval(() => {
      setPatients(prev =>
        prev.map(p => {
          const newRiskScore = Math.max(0, Math.min(1, p.riskScore + (Math.random() - 0.5) * 0.08));
          return {
            ...p,
            riskScore: newRiskScore,
            status: newRiskScore > 0.75 ? 'Critical' : newRiskScore > 0.5 ? 'Elevated' : 'Stable',
            hr: Math.max(50, Math.min(150, p.hr + (Math.random() - 0.5) * 3)),
            rr: Math.max(10, Math.min(40, p.rr + (Math.random() - 0.5) * 2)),
            spo2: Math.max(80, Math.min(100, p.spo2 + (Math.random() - 0.6) * 2)),
            temp: Math.max(36, Math.min(40, p.temp + (Math.random() - 0.5) * 0.2)),
            sbp: Math.max(90, Math.min(180, p.sbp + (Math.random() - 0.5) * 2)),
            dbp: Math.max(50, Math.min(120, p.dbp + (Math.random() - 0.5) * 1.5)),
          };
        })
      );
    }, 5000);
    return () => clearInterval(interval);
  }, [isStreamPaused]);

  const showToast = useCallback((message, type) => {
    setToast({ message, type });
  }, []);

  return (
    <div className="min-h-screen bg-navy-900">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} isStreamPaused={isStreamPaused} />
      {activeTab === 'Overview' && <OverviewTab patients={patients} />}
      {activeTab === 'Patients' && <PatientsTab patients={patients} onSelectPatient={setSelectedPatient} />}
      {activeTab === 'Risk Engine' && <RiskEngineTab patients={patients} riskThreshold={riskThreshold} setRiskThreshold={setRiskThreshold} />}
      {activeTab === 'Alerts' && <AlertsTab onShowToast={showToast} />}
      {activeTab === 'AI Explanation' && <AIExplanationTab patients={patients} onShowToast={showToast} />}
      {activeTab === 'FHIR' && <FHIRTab patients={patients} onShowToast={showToast} />}
      {activeTab === 'Operations' && <OperationsTab isStreamPaused={isStreamPaused} setIsStreamPaused={setIsStreamPaused} onShowToast={showToast} />}
      {activeTab === 'Demo' && <DemoTab patients={patients} onShowToast={showToast} />}
      {selectedPatient && <PatientDetailModal patient={selectedPatient} onClose={() => setSelectedPatient(null)} />}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <footer className="border-t border-cyan-500/20 bg-navy-900/50 py-8 px-4 text-center text-gray-500 text-sm">
        <p>SilentCode • Trajectory-Based Clinical AI for Early Deterioration Detection</p>
        <p className="mt-2">Powered by LightGBM + Claude AI • FHIR-Compatible • Real-time Ward Monitoring</p>
      </footer>
    </div>
  );
}