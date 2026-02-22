"use client";
import { useState, useEffect } from "react";
import { 
  Zap, Activity, BarChart2, Layers, Crosshair, 
  Upload, Loader2, Target, ArrowRight, X, Power, Wifi, WifiOff
} from "lucide-react";

// =================================================================
// >> CONFIGURATION: IMPORTANT <<
// =================================================================
// STEP 1: Deploy Backend to Render.
// STEP 2: Copy the URL (e.g., https://auratrader-api.onrender.com)
// STEP 3: Paste it below.
const API_URL = "https://YOUR-RENDER-APP-NAME.onrender.com"; 
// =================================================================

export default function TradingDashboard() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [pinging, setPinging] = useState(false);

  useEffect(() => { checkServerHealth(); }, []);

  const checkServerHealth = async () => {
    setPinging(true);
    setServerStatus('checking');
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout for cloud
      const res = await fetch(`${API_URL}/api/health`, { method: "GET", signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) setServerStatus('online');
      else setServerStatus('offline');
    } catch (e) {
      setServerStatus('offline');
    } finally {
      setPinging(false);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setResult(null);
    
    try {
      const res = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, symbol: "UNKNOWN" }),
      });

      if (!res.ok) throw new Error("Server Error");
      const data = await res.json();
      setResult(data);
    } catch (e) {
      alert("Connection Failed. Server might be sleeping. Click 'Connect' to wake it up.");
      setServerStatus('offline');
    } finally {
      setLoading(false);
    }
  };

  const clearImage = (e: any) => {
    e.stopPropagation();
    setImage(null);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white font-sans selection:bg-indigo-500/30">
      
      <nav className="border-b border-white/10 bg-black/50 backdrop-blur-md p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_#4f46e5]">
              <Zap className="text-white fill-current" size={18} />
            </div>
            <span className="font-bold text-xl tracking-tight">AURATRADER <span className="text-indigo-400">AI</span></span>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-bold transition-all ${
             serverStatus === 'online' ? 'bg-green-500/10 border-green-500/20 text-green-500' : 
             serverStatus === 'checking' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500' :
             'bg-red-500/10 border-red-500/20 text-red-500'
          }`}>
             {serverStatus === 'online' ? <Wifi size={14} /> : serverStatus === 'checking' ? <Loader2 size={14} className="animate-spin"/> : <WifiOff size={14} />}
             {serverStatus === 'online' ? "SYSTEM ONLINE" : serverStatus === 'checking' ? "CONNECTING..." : "SYSTEM OFFLINE"}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 lg:p-10">
        {serverStatus === 'offline' && (
           <div className="flex flex-col items-center justify-center mt-20 space-y-6 animate-in fade-in zoom-in duration-500">
              <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20 shadow-[0_0_40px_rgba(239,68,68,0.2)]">
                 <Power size={40} className="text-red-500" />
              </div>
              <h1 className="text-3xl font-black text-white">Neural Net is Offline</h1>
              <p className="text-white/40 max-w-md text-center">
                 The AI Cloud Server is sleeping. Click below to wake it up (Takes ~50s).
              </p>
              <button onClick={checkServerHealth} disabled={pinging} className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:scale-105 transition flex items-center gap-2">
                {pinging ? <Loader2 className="animate-spin" /> : <Zap size={18} />}
                {pinging ? "WAKING UP SERVER..." : "CONNECT TO CLOUD"}
              </button>
           </div>
        )}

        {serverStatus === 'checking' && (
            <div className="flex flex-col items-center justify-center mt-32 space-y-4">
                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                <p className="text-white/40 text-sm font-mono">CONNECTING TO SATELLITE...</p>
            </div>
        )}

        {serverStatus === 'online' && !result && (
          <div className="max-w-2xl mx-auto mt-10 text-center space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40">
              Institutional Analysis
            </h1>
            <p className="text-white/40 text-lg">
              Upload any chart. Our AI extracts SMC Setups, Liquidity Traps, and High-Volume Reversals.
            </p>
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              <div className="relative bg-[#121214] border border-white/10 rounded-2xl p-10 flex flex-col items-center justify-center hover:bg-[#161618] transition min-h-[300px]">
                {image ? (
                  <div className="w-full flex flex-col items-center z-20">
                    <div className="relative">
                      <img src={image} className="max-h-64 rounded-lg shadow-2xl mb-6 border border-white/10" alt="Preview" />
                      <button onClick={clearImage} className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition shadow-lg"><X size={16} /></button>
                    </div>
                    <button onClick={handleAnalyze} disabled={loading} className="bg-white text-black px-10 py-4 rounded-xl font-black hover:scale-105 transition flex items-center gap-2 shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                      {loading ? <Loader2 className="animate-spin" /> : <Crosshair size={20} />}
                      {loading ? "SCANNING LIQUIDITY..." : "DECODE CHART NOW"}
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="py-10">
                      <Upload className="mx-auto text-white/20 mb-4 group-hover:text-indigo-400 transition" size={48} />
                      <p className="text-white/40 font-medium group-hover:text-white transition">Click or Drag Asset Chart Here</p>
                    </div>
                    <input type="file" onChange={(e) => { const f = e.target.files?.[0]; if(f) { const r = new FileReader(); r.onloadend = () => setImage(r.result as string); r.readAsDataURL(f); } }} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#121214] border border-white/10 p-8 rounded-3xl relative overflow-hidden">
                <div className={`absolute top-0 right-0 p-6 opacity-10 text-9xl font-black ${result.sentiment.includes('BUY') ? 'text-green-500' : 'text-red-500'}`}>{result.confidence}</div>
                <div className="relative z-10">
                   <div className="flex items-center gap-2 mb-2">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${result.sentiment.includes('BUY') ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{result.market_condition.trend}</span>
                      <span className="text-xs text-white/40 font-mono">{result.detected_pair}</span>
                   </div>
                   <h2 className={`text-4xl md:text-5xl font-black mb-4 ${result.sentiment.includes('BUY') ? 'text-green-400' : 'text-red-400'}`}>{result.sentiment.replace('_', ' ')}</h2>
                   <p className="text-white/70 text-lg leading-relaxed italic border-l-2 border-white/10 pl-4">"{result.strategy.reasoning}"</p>
                </div>
              </div>
              <div className="bg-[#121214] border border-white/10 p-6 rounded-3xl">
                 <div className="flex items-center gap-2 mb-6 text-orange-400"><Layers size={20} /><h3 className="font-bold text-sm uppercase">Institutional Structures</h3></div>
                 <div className="flex flex-wrap gap-2 mb-6">
                    {result.patterns.chart_patterns.map((pat: string, i: number) => <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-white/80">{pat}</span>)}
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div><div className="text-[10px] uppercase font-bold text-red-400 mb-2">Resistance</div>{result.patterns.key_levels.resistance.map((l: string, i: number) => <div key={i} className="text-sm font-mono text-white/60 border-b border-white/5 py-1">{l}</div>)}</div>
                    <div><div className="text-[10px] uppercase font-bold text-green-400 mb-2">Support</div>{result.patterns.key_levels.support.map((l: string, i: number) => <div key={i} className="text-sm font-mono text-white/60 border-b border-white/5 py-1">{l}</div>)}</div>
                 </div>
              </div>
            </div>
            <div className="space-y-6">
               <div className="bg-gradient-to-b from-[#18181b] to-[#121214] border border-white/10 rounded-3xl p-6 shadow-2xl">
                  <div className="flex items-center gap-2 mb-6 text-white"><Target size={20} /><h3 className="font-bold text-sm uppercase">Execution Plan</h3></div>
                  <div className="space-y-4">
                     <div className="p-4 bg-black/40 rounded-xl border border-white/5"><div className="text-[10px] uppercase text-white/40 font-bold mb-1">Entry Zone</div><div className="text-xl font-mono font-bold text-white">{result.strategy.entry_zone}</div></div>
                     <div className="p-4 bg-red-500/10 rounded-xl border border-red-500/20"><div className="text-[10px] uppercase text-red-400 font-bold mb-1">Stop Loss</div><div className="text-xl font-mono font-bold text-white">{result.strategy.stop_loss}</div></div>
                     <div className="space-y-2 pt-2">{result.strategy.targets.map((tp: string, i: number) => <div key={i} className="flex justify-between items-center p-3 bg-green-500/5 border border-green-500/10 rounded-lg"><span className="text-[10px] font-bold text-green-500 uppercase">TP {i+1}</span><span className="font-mono font-bold text-white/80">{tp}</span></div>)}</div>
                  </div>
               </div>
               <button onClick={() => {setResult(null); setImage(null);}} className="w-full py-4 rounded-xl border border-white/10 text-white/40 font-bold text-xs hover:bg-white/5 transition flex justify-center items-center gap-2"><ArrowRight size={14} /> NEW ANALYSIS</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}