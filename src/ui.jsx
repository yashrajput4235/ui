import React, { useState, useEffect } from 'react';
import { 
  Upload, FileText, Activity, Settings, LogOut, 
  ChevronDown, CheckCircle, AlertCircle, Eye, EyeOff,
  User, Plus, Minus, TrendingUp, BarChart3, Clock, Shield, Zap, 
  ArrowRight, MoreVertical, X, Home, Clipboard, Mail, Lock,
  Copy, Download, Share2, Filter, Calendar
} from 'lucide-react';

// --- Mock Data & Constants ---
const SAMPLE_OCR_TEXT = `
NUT
eeN
Efe ));
(eS)
_ S&S Ws
."aT:
/7- Laboratory Report
: MC-5613
Baby KASHVI VARDHAN GUPTA 9177907164
oY6M1D BA25087137
Female 08-09-2025 41:37 AM
040255-007919 08-09-2025 11:51 AM
BAH-00617538 08-09-2025 01:44 PM
Dr PRASHANT BACHINA
Investigation Result Unit Biological Reference Interval

LIVER FUNCTION TEST (Specimen : SERUM) TEST RESULT STATUS : REPORT AUTHORISED
TOTAL BILIRUBIN (Azobilirubin) 0.4 mg/dl <1.3
CONJUGATED BILIRUBIN 0.2 mg/dl <0.3
(Spectrophotometric)
`;

const LFT_PARAMS = [
  { id: 'total_bili', label: 'Total Bilirubin', value: 0.40, unit: 'mg/dL', min: 0.1, max: 1.2 },
  { id: 'conj_bili', label: 'Conjugated Bilirubin', value: 0.20, unit: 'mg/dL', min: 0, max: 0.3 },
  { id: 'unconj_bili', label: 'Unconjugated Bilirubin', value: 0.20, unit: 'mg/dL', min: 0.2, max: 0.8 },
  { id: 'alk_phos', label: 'Alkaline Phosphatase', value: 219.0, unit: 'U/L', min: 44, max: 147 },
  { id: 'sgot', label: 'SGOT/AST', value: 34.0, unit: 'U/L', min: 0, max: 35 },
  { id: 'sgpt', label: 'SGPT/ALT', value: 27.0, unit: 'U/L', min: 0, max: 45 },
  { id: 'protein', label: 'Total Protein', value: 7.2, unit: 'g/dL', min: 6.0, max: 8.3 }, // Missing in img, added for completeness
  { id: 'albumin', label: 'Albumin', value: 4.60, unit: 'g/dL', min: 3.5, max: 5.2 },
  { id: 'globulin', label: 'Globulin', value: 1.90, unit: 'g/dL', min: 2.0, max: 3.5 },
  { id: 'ag_ratio', label: 'A/G Ratio', value: 2.40, unit: '', min: 1.1, max: 2.2 },
];

const REFERENCE_TABLE_DATA = [
  { param: 'Hemoglobin', min: 12, max: 17, unit: 'g/dL' },
  { param: 'RBC', min: 4, max: 6, unit: 'million/µL' },
  { param: 'WBC', min: 4000, max: 11000, unit: '/µL' },
  { param: 'Platelets', min: 150000, max: 400000, unit: '/µL' },
  { param: 'PCV/HCT', min: 36, max: 50, unit: '%' },
];

// --- Components ---

const InputField = ({ label, type = "text", placeholder, icon: Icon, error, required }) => (
  <div className="mb-4">
    <label className="block text-gray-300 text-sm font-semibold mb-2 flex items-center gap-1">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    <div className="relative group">
      <input 
        type={type} 
        className={`w-full bg-gradient-to-r from-gray-900 to-gray-800 border rounded-lg p-3 pl-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
          error ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-700 focus:border-blue-500 focus:ring-blue-500/20'
        }`}
        placeholder={placeholder}
      />
      {Icon && <Icon className="absolute right-3 top-3 text-gray-500 group-hover:text-gray-400 w-5 h-5 cursor-pointer transition-colors" />}
    </div>
    {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
  </div>
);

// --- Toast Notification Component ---
const Toast = ({ message, type = 'info', icon: IconComponent, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const colors = {
    success: 'from-green-500/20 to-emerald-500/20 border-green-500/40 text-green-400',
    error: 'from-red-500/20 to-red-600/20 border-red-500/40 text-red-400',
    info: 'from-blue-500/20 to-blue-600/20 border-blue-500/40 text-blue-400',
    warning: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/40 text-yellow-400'
  };

  return (
    <div className={`fixed top-6 right-6 bg-gradient-to-r ${colors[type]} border rounded-lg p-4 flex items-center gap-3 shadow-lg max-w-md animate-in fade-in slide-in-from-top-5 z-50`}>
      {IconComponent && <IconComponent size={20} className="flex-shrink-0" />}
      <p className="text-sm font-medium">{message}</p>
      <button onClick={onClose} className="ml-auto flex-shrink-0"><X size={18} /></button>
    </div>
  );
};

// --- Password Toggle Component ---
const PasswordInput = ({ label, placeholder, error, required }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="mb-4">
      <label className="block text-gray-300 text-sm font-semibold mb-2 flex items-center gap-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <div className="relative group">
        <input 
          type={showPassword ? 'text' : 'password'}
          className={`w-full bg-gradient-to-r from-gray-900 to-gray-800 border rounded-lg p-3 pl-4 pr-10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
            error ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-700 focus:border-blue-500 focus:ring-blue-500/20'
          }`}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-3 text-gray-500 hover:text-gray-400 transition-colors"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
};

// --- Parameter Card Component ---
const ParamCard = ({ param }) => {
  const [val, setVal] = useState(param.value);
  const isOutOfRange = val < param.min || val > param.max;

  return (
    <div className={`bg-gradient-to-br from-gray-800/30 to-gray-900/30 p-4 rounded-lg border transition-all ${isOutOfRange ? 'border-red-500/50 shadow-lg shadow-red-500/10' : 'border-gray-700 hover:border-blue-500/50'} mb-4`}>
      <div className="flex justify-between items-center mb-3">
        <label className="text-gray-200 text-sm font-medium">{param.label} <span className="text-gray-500">({param.unit})</span></label>
        {isOutOfRange && <AlertCircle className="text-red-500" size={16} />}
      </div>
      <div className="flex items-center gap-2">
        <input 
          type="number" 
          value={val} 
          onChange={(e) => setVal(e.target.value)}
          className={`flex-1 bg-gray-900 border rounded p-3 text-white focus:outline-none transition-all ${isOutOfRange ? 'border-red-500/50 focus:border-red-500' : 'border-gray-700 focus:border-blue-500'} text-sm`}
        />
        <button onClick={() => setVal((v) => (parseFloat(v) - 0.1).toFixed(2))} className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-all hover:scale-105 active:scale-95"><Minus size={16} /></button>
        <button onClick={() => setVal((v) => (parseFloat(v) + 0.1).toFixed(2))} className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-all hover:scale-105 active:scale-95"><Plus size={16} /></button>
      </div>
      {isOutOfRange && (
        <p className="text-red-400 text-xs mt-2">Range: {param.min} - {param.max}</p>
      )}
    </div>
  );
};

// --- Main Application ---

export default function MedicalOCRApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('upload'); // upload, results, dashboard, all-reports
  const [showDebug, setShowDebug] = useState(false);
  const [fileProcessed, setFileProcessed] = useState(false);

  // -- Login Page --
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-blue-950 to-gray-950 flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>

        <div className="relative z-10">
          {/* Logo Section */}
          <div className="flex items-center gap-3 mb-12 group cursor-pointer">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center border border-blue-400/50 shadow-lg shadow-blue-500/20 group-hover:shadow-xl group-hover:shadow-blue-500/40 transition-all">
              <Activity className="text-white" size={28} />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-blue-300 to-purple-400 bg-clip-text text-transparent">MedReport</h1>
          </div>
          
          {/* Login Card */}
          <div className="w-full max-w-md bg-gray-900/80 backdrop-blur-xl border border-gray-800 rounded-2xl p-8 shadow-2xl hover:border-blue-500/50 transition-all">
            <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
            <p className="text-gray-400 mb-8">Sign in to your medical reporting account</p>
            
            <InputField label="Email or Username" placeholder="your@email.com" />
            <InputField label="Password" type="password" placeholder="••••••••" icon={Eye} />
            
            <div className="flex items-center justify-between mb-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded bg-gray-800 border-gray-700 cursor-pointer" />
                <span className="text-sm text-gray-400">Remember me</span>
              </label>
              <button className="text-sm text-blue-400 hover:text-blue-300 transition-colors">Forgot?</button>
            </div>
            
            <button 
              onClick={() => setIsLoggedIn(true)}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/40 active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Sign In</span>
              <ArrowRight size={18} />
            </button>
            
            <div className="mt-8 pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
              Don't have an account? <span className="text-blue-400 cursor-pointer hover:text-blue-300 font-semibold transition-colors">Create one</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -- Authenticated Layout --
  return (
    <div className="min-h-screen bg-gray-950 flex font-sans text-gray-200">
      
      {/* Sidebar */}
      <aside className="w-64 bg-gradient-to-b from-gray-900 to-gray-950 border-r border-gray-800 flex flex-col fixed h-full z-10 shadow-lg">
        <div className="p-6 flex items-center gap-3 border-b border-gray-800 hover:border-blue-500/30 transition-colors">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
            <Activity size={22} className="text-white" />
          </div>
          <div>
            <p className="font-semibold text-lg text-white">MedReport</p>
            <p className="text-xs text-gray-500">v1.0</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'upload', icon: Upload, label: 'Upload Report', pages: ['upload', 'results'] },
            { id: 'dashboard', icon: BarChart3, label: 'Dashboard', pages: ['dashboard'] },
            { id: 'activity', icon: TrendingUp, label: 'Analytics', pages: [] },
            { id: 'reports', icon: FileText, label: 'All Reports', pages: [] },
          ].map(item => (
            <button 
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                item.pages.includes(currentPage) 
                  ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-500/10' 
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-300'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* User Info */}
        <div className="p-4 border-t border-gray-800">
          <div className="bg-gray-800/50 rounded-xl p-4 mb-4 flex items-center gap-3 hover:bg-gray-800 transition-colors">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
              <User size={18} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">Dr. Yash Raj</p>
              <p className="text-xs text-gray-500">Medical Professional</p>
            </div>
          </div>
          <button 
            onClick={() => setIsLoggedIn(false)} 
            className="w-full flex items-center gap-3 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all justify-center font-semibold border border-red-500/20 hover:border-red-500/50"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        
        {/* VIEW: UPLOAD */}
        {currentPage === 'upload' && !fileProcessed && (
          <div className="max-w-5xl mx-auto mt-8">
            <div className="mb-12">
              <h2 className="text-4xl font-bold text-white mb-3 flex items-center gap-3">
                <div className="p-3 bg-blue-500/10 rounded-lg">
                  <Upload className="text-blue-400" size={32} />
                </div>
                Upload Medical Report
              </h2>
              <p className="text-gray-400 text-lg">Drag and drop your PDF medical reports to automatically extract and analyze vital parameters</p>
            </div>

            {/* Upload Area */}
            <div 
              className="border-2 border-dashed border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-2xl p-20 flex flex-col items-center justify-center transition-all hover:border-blue-500/60 hover:bg-blue-500/10 group cursor-pointer shadow-lg hover:shadow-xl hover:shadow-blue-500/20"
              onClick={() => {
                setTimeout(() => {
                  setFileProcessed(true);
                  setCurrentPage('results');
                }, 1500);
              }}
            >
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:from-blue-500/40 group-hover:to-purple-500/40 transition-all">
                <Upload size={40} className="text-blue-400 group-hover:text-blue-300" />
              </div>
              <p className="text-2xl font-semibold text-white mb-2">Drop your report here</p>
              <p className="text-sm text-gray-400 mb-8">or click to browse • Supports PDF, JPG, PNG • Max 200MB</p>
              <button className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold rounded-lg transition-all shadow-lg shadow-blue-500/20 active:scale-95">
                Browse Files
              </button>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-3 gap-6 mt-12">
              {[
                { icon: Zap, title: 'Fast Processing', desc: 'AI-powered OCR analyzes reports in seconds' },
                { icon: Shield, title: 'Secure & Private', desc: 'End-to-end encrypted, HIPAA compliant' },
                { icon: TrendingUp, title: 'Track Progress', desc: 'Monitor health trends over time' }
              ].map((card, idx) => (
                <div key={idx} className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-blue-500/30 hover:bg-gray-900/50 transition-all group">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-500/20 transition-colors">
                    <card.icon className="text-blue-400" size={24} />
                  </div>
                  <h3 className="text-white font-semibold mb-2">{card.title}</h3>
                  <p className="text-gray-400 text-sm">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW: RESULTS / EXTRACTION */}
        {currentPage === 'results' && (
          <div className="max-w-7xl mx-auto">
            {/* Success Banner */}
            <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/40 rounded-xl p-5 mb-8 flex items-center justify-between shadow-lg shadow-green-500/10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-500/20 rounded-lg">
                  <CheckCircle className="text-green-400" size={24} />
                </div>
                <div>
                  <p className="text-green-400 font-semibold">PDF Processed Successfully!</p>
                  <p className="text-green-400/70 text-sm">Detected 18 parameters • Analysis complete</p>
                </div>
              </div>
              <Clock className="text-green-400/50" size={20} />
            </div>

            {/* Debug Panel Toggle */}
            <div className="mb-8 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-lg hover:border-gray-700 transition-colors">
              <button 
                onClick={() => setShowDebug(!showDebug)}
                className="w-full flex items-center justify-between p-4 bg-gray-800/30 hover:bg-gray-800/50 text-gray-400 hover:text-gray-300 transition-all"
              >
                <span className="flex items-center gap-2 font-semibold text-sm uppercase tracking-wide"><Settings size={16} /> Debug Information</span>
                <div className={`transition-transform ${showDebug ? 'rotate-180' : ''}`}>
                  <ChevronDown size={18} />
                </div>
              </button>
              {showDebug && (
                <div className="p-4 bg-black/50 text-green-400 font-mono text-xs overflow-x-auto space-y-1 border-t border-gray-800">
                  <p>[INFO] OCR Engine initialized with TensorFlow.js</p>
                  <p>[INFO] Pre-processing: Grayscale, Thresholding, Deskew</p>
                  <p>[INFO] Extracted 1450 words in 2.34s</p>
                  <p>[INFO] Pattern matching: LFT Parameters ✓</p>
                  <p>[SUCCESS] All parameters parsed successfully</p>
                </div>
              )}
            </div>

            {/* Test Type Selector */}
            <div className="flex items-end gap-4 mb-8 bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg">
              <div className="flex-1">
                <label className="block text-gray-300 text-sm font-semibold mb-3">Select Test Type</label>
                <select className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all appearance-none cursor-pointer">
                  <option>Liver Function Test (LFT)</option>
                  <option>Complete Blood Picture (CBP)</option>
                  <option>Thyroid Profile</option>
                  <option>Kidney Function Test</option>
                </select>
              </div>
              <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold rounded-lg transition-all shadow-lg shadow-blue-500/20 active:scale-95">
                Apply
              </button>
            </div>

            {/* Main Content Split */}
            <div className="grid grid-cols-12 gap-6">
              
              {/* Left Column: Form */}
              <div className="col-span-8 space-y-6">
                {/* Basic Info */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg hover:border-blue-500/30 transition-colors">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded">
                      <Shield className="text-blue-400" size={20} />
                    </div>
                    Basic Information
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-sm text-gray-300 font-semibold block mb-2">Report Date</label>
                      <input type="date" defaultValue="2026-01-04" className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all" />
                    </div>
                    <div>
                      <label className="text-sm text-gray-300 font-semibold block mb-2">Test Type</label>
                      <div className="w-full bg-blue-500/10 border border-blue-500/30 text-blue-300 rounded-lg p-3 text-sm font-semibold flex items-center gap-2">
                        <FileText size={16} /> Liver Function Test (LFT)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Parameters */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-lg">
                  <div className="flex items-center gap-3 mb-6 border-b border-gray-800 pb-4">
                    <div className="p-2 bg-green-500/10 rounded">
                      <FileText className="text-green-400" size={20} />
                    </div>
                    <h3 className="text-xl font-bold text-white">Liver Function Parameters</h3>
                    <span className="ml-auto text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-full font-semibold">18 Params</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    {LFT_PARAMS.map((param) => (
                      <ParamCard key={param.id} param={param} />
                    ))}
                  </div>

                  <div className="mt-6">
                    <label className="text-sm text-gray-300 font-semibold block mb-2">Clinical Notes</label>
                    <textarea 
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white h-24 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none resize-none transition-all placeholder-gray-600"
                      placeholder="Add any relevant clinical observations or notes..."
                    ></textarea>
                  </div>
                </div>

                {/* Floating Action Bar */}
                <div className="sticky bottom-4">
                  <button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-500/20 transition-all transform active:scale-95 flex items-center justify-center gap-2">
                    <CheckCircle size={20} />
                    Save & Analyze Report
                  </button>
                </div>
              </div>

              {/* Right Column: OCR Output */}
              <div className="col-span-4">
                <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden flex flex-col h-full max-h-[900px] shadow-lg hover:border-blue-500/30 transition-colors sticky top-8">
                  <div className="p-4 bg-gray-800/50 border-b border-gray-800 flex items-center justify-between">
                    <h4 className="text-white font-semibold flex items-center gap-2">
                      <FileText size={18} className="text-blue-400" /> Raw OCR Output
                    </h4>
                    <MoreVertical size={16} className="text-gray-500 cursor-pointer hover:text-gray-400" />
                  </div>
                  <div className="flex-1 p-4 overflow-y-auto bg-black/30">
                    <pre className="font-mono text-xs text-gray-400 whitespace-pre-wrap leading-relaxed text-opacity-80">
                      {SAMPLE_OCR_TEXT}
                    </pre>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* VIEW: DASHBOARD */}
        {currentPage === 'dashboard' && (
          <div className="max-w-6xl mx-auto">
             <div className="mb-12">
              <h2 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
                <div className="p-3 bg-blue-500/10 rounded-lg">
                  <BarChart3 className="text-blue-400" size={32} />
                </div>
                Dashboard & Reference Ranges
              </h2>
              <p className="text-gray-400 text-lg">Standard biological reference intervals for laboratory analysis</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Reports', value: '24', icon: FileText },
                { label: 'This Month', value: '8', icon: TrendingUp },
                { label: 'Abnormal Values', value: '3', icon: AlertCircle },
                { label: 'Last Updated', value: '2h ago', icon: Clock }
              ].map((stat, idx) => (
                <div key={idx} className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-blue-500/30 transition-all group">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-gray-400 text-sm font-semibold">{stat.label}</p>
                    <stat.icon className="text-blue-400/50 group-hover:text-blue-400 transition-colors" size={16} />
                  </div>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Reference Table */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-lg">
              {/* Tabs */}
              <div className="flex border-b border-gray-800 bg-gray-800/30">
                {['Blood Parameters', 'Liver Function', 'Thyroid', 'Vitals'].map((tab, idx) => (
                  <button key={idx} className={`px-6 py-4 font-semibold text-sm transition-all ${idx === 0 ? 'text-blue-400 border-b-2 border-blue-500 bg-blue-500/5' : 'text-gray-400 hover:text-white hover:bg-gray-800/50'}`}>
                    {tab}
                  </button>
                ))}
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-800/50 text-gray-400 text-xs uppercase tracking-wider font-semibold">
                      <th className="p-4 border-b border-gray-800">Parameter</th>
                      <th className="p-4 border-b border-gray-800">Minimum</th>
                      <th className="p-4 border-b border-gray-800">Maximum</th>
                      <th className="p-4 border-b border-gray-800">Unit</th>
                      <th className="p-4 border-b border-gray-800">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {REFERENCE_TABLE_DATA.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-800/30 transition-colors group">
                        <td className="p-4 text-white font-medium group-hover:text-blue-300 transition-colors">{row.param}</td>
                        <td className="p-4 text-gray-300">{row.min}</td>
                        <td className="p-4 text-gray-300">{row.max}</td>
                        <td className="p-4 text-gray-400 text-sm">{row.unit}</td>
                        <td className="p-4"><span className="text-xs bg-green-500/20 text-green-400 px-3 py-1 rounded-full font-semibold">Normal</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

             {/* Account Info Section */}
             <div className="mt-8 grid grid-cols-2 gap-6">
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-blue-500/30 transition-colors">
                  <h3 className="text-lg font-bold text-white mb-4">Account Information</h3>
                  <div className="space-y-3">
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Username</p>
                      <p className="text-blue-400 font-semibold">dr.yash.raj</p>
                    </div>
                    <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                      <p className="text-xs text-gray-400 mb-1">Email</p>
                      <p className="text-blue-400 font-semibold">yash@medreport.com</p>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-blue-500/30 transition-colors">
                  <h3 className="text-lg font-bold text-white mb-4">Quick Stats</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                      <span className="text-gray-300">Reports Analyzed</span>
                      <span className="text-purple-400 font-bold text-lg">245</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                      <span className="text-gray-300">Success Rate</span>
                      <span className="text-emerald-400 font-bold text-lg">98.7%</span>
                    </div>
                  </div>
                </div>
             </div>

             {/* About Section */}
             <div className="mt-12 mb-12">
               <h3 className="text-2xl font-bold text-white mb-6">About MedReport</h3>
               <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-8">
                 <p className="text-gray-300 mb-6 leading-relaxed">MedReport is a professional medical report analysis system that leverages advanced AI and OCR technology to streamline laboratory data extraction and management.</p>
                 <div className="grid grid-cols-2 gap-6">
                   {[
                     '📄 Upload PDF medical reports automatically',
                     '🔍 AI-powered parameter extraction',
                     '📊 Track health metrics over time',
                     '🔒 HIPAA compliant & encrypted',
                     '⚡ Real-time anomaly detection',
                     '📈 Comparative analysis & trends'
                   ].map((feature, idx) => (
                     <div key={idx} className="flex items-center gap-3 text-gray-300">
                       <span className="text-blue-400">✓</span>
                       <span>{feature}</span>
                     </div>
                   ))}
                 </div>
               </div>
             </div>
          </div>
        )}

      </main>
    </div>
  );
}