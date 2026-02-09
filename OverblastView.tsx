import React, { useState } from 'react';
import { runOverblastEngine } from '../overblastLogic';
import { OverblastOutput } from '../types';

const OverblastView: React.FC = () => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<OverblastOutput | null>(null);

  const handleRun = () => {
    if (!input.trim()) return;
    const res = runOverblastEngine(input);
    setResult(res);
  };

  const handleClear = () => {
    setInput('');
    setResult(null);
  };

  const copyJSON = () => {
    if(!result) return;
    const json = {
        sources: `${result.sourcesCount}/4`,
        noise: result.noiseLevel,
        axes: result.axes,
        approved_markets: result.approvedMarkets.map(m => ({ market: m.market, confidence: m.confidence })),
        blocked_markets: result.blockedMarkets.map(m => ({ market: m.market, reason: m.reason })),
        final_decision: result.finalDecision,
        grade: result.grade,
        one_line: result.oneLine
    };
    navigator.clipboard.writeText(JSON.stringify(json, null, 2));
    alert("JSON Copiado!");
  }

  return (
    <div className="bg-black text-green-500 font-mono p-4 rounded-xl border-2 border-green-900 shadow-[0_0_20px_rgba(0,255,0,0.1)] min-h-[600px]">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b border-green-900 pb-2">
        <div>
          <h2 className="text-xl font-black tracking-widest animate-pulse">OVERBLAST <span className="text-xs align-top opacity-70">v0.9.1b</span></h2>
          <div className="text-[10px] text-green-700">CYBER GOALS ENGINE // HACKER_MODE</div>
        </div>
        <div className="text-right text-[10px] text-green-800">
          <div>SYS_STATUS: ONLINE</div>
          <div>MEM_USAGE: 0.04%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* INPUT SECTION */}
        <div className="flex flex-col gap-3">
          <label className="text-xs font-bold bg-green-900/20 px-2 py-1 w-fit border-l-2 border-green-500">
             > INSERT_RAW_DATA
          </label>
          <textarea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full h-48 bg-black border border-green-800 text-green-400 text-xs p-3 focus:outline-none focus:border-green-500 placeholder-green-900/50"
            placeholder="// PASTE LINKS OR TEXT HERE..."
          />
          <div className="flex gap-2">
            <button 
                onClick={handleRun}
                className="flex-1 bg-green-900/30 border border-green-600 hover:bg-green-500 hover:text-black py-2 text-sm font-bold transition-all uppercase tracking-widest"
            >
                > EXECUTE_ANALYSIS
            </button>
            <button 
                onClick={handleClear}
                className="px-4 border border-green-900 text-green-800 hover:text-green-500 text-xs"
            >
                CLR
            </button>
          </div>

          {/* SYSTEM LOG */}
          {result && (
             <div className="mt-4 border border-green-900/50 p-2 bg-black h-48 overflow-auto text-[10px] opacity-80">
                {result.rawLog.map((l, i) => (
                    <div key={i} className="mb-0.5">{l}</div>
                ))}
             </div>
          )}
        </div>

        {/* OUTPUT SECTION */}
        <div className="border border-green-800 bg-green-900/5 p-4 relative">
            {!result ? (
                <div className="absolute inset-0 flex items-center justify-center text-green-900 font-bold text-2xl opacity-20 select-none">
                    AWAITING_DATA...
                </div>
            ) : (
                <div className="flex flex-col h-full gap-4">
                    
                    {/* AXES RADAR (Textual) */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="col-span-2 text-center border-b border-green-900 mb-2 pb-1 font-bold">>>> EIXOS OVERBLAST</div>
                        <AxisBar label="PACE" val={result.axes.pace} req={13} />
                        <AxisBar label="THREAT" val={result.axes.threat} req={13} />
                        <AxisBar label="REACTION" val={result.axes.reaction} req={12} />
                        <AxisBar label="CHAOS" val={result.axes.chaos} req={13} />
                        <AxisBar label="FINISHING" val={result.axes.finishing} req={11} />
                    </div>

                    {/* DECISION BOX */}
                    <div className={`border-2 p-3 text-center ${result.finalDecision === 'ENTRAR' ? 'border-green-500 bg-green-500/10' : 'border-red-900 bg-red-900/10 text-red-500'}`}>
                        <div className="text-xs opacity-50 mb-1">DECISÃO FINAL</div>
                        <div className="text-2xl font-black tracking-tighter">{result.finalDecision}</div>
                        <div className="text-sm font-bold mt-1">GRADE: {result.grade}</div>
                    </div>

                    {/* MARKETS */}
                    <div className="flex-1">
                        <div className="text-xs font-bold mb-2 text-green-400">>>> MERCADOS APROVADOS</div>
                        {result.approvedMarkets.length === 0 ? (
                            <div className="text-xs text-red-800 font-bold">NONE. SYSTEM LOCKDOWN.</div>
                        ) : (
                            result.approvedMarkets.map((m, i) => (
                                <div key={i} className="flex justify-between items-center border-b border-green-900 py-1 mb-1">
                                    <span className="text-sm font-bold">{m.market}</span>
                                    <span className="text-xs bg-green-900 text-black px-1">CONF: {Math.round(m.confidence)}</span>
                                </div>
                            ))
                        )}
                        
                        <div className="text-xs font-bold mt-4 mb-2 text-red-900 opacity-70">>>> BLOCKED / REJECTED</div>
                        <div className="text-[10px] text-red-900/60 flex flex-wrap gap-x-3 gap-y-1">
                             {result.blockedMarkets.map((m, i) => (
                                <span key={i}>{m.market} ({m.reason})</span>
                            ))}
                        </div>
                    </div>

                    {/* CONCLUSION */}
                    <div className="text-xs italic opacity-70 text-center border-t border-green-900 pt-2">
                        "{result.oneLine}"
                    </div>
                    
                    <button onClick={copyJSON} className="mt-2 w-full border border-dashed border-green-800 text-[10px] py-1 hover:bg-green-900/20">
                        [ COPY JSON_OBJECT ]
                    </button>

                </div>
            )}
        </div>

      </div>
    </div>
  );
};

const AxisBar: React.FC<{ label: string, val: number, req: number }> = ({ label, val, req }) => {
    const isPass = val >= req;
    const width = Math.min(100, (val / 20) * 100);
    return (
        <div className="flex flex-col mb-1">
            <div className="flex justify-between text-[10px] mb-0.5">
                <span className={isPass ? 'text-green-400' : 'text-red-900'}>{label}</span>
                <span>{val}/20</span>
            </div>
            <div className="w-full bg-green-900/30 h-1.5 relative">
                <div 
                    className={`h-full transition-all duration-500 ${isPass ? 'bg-green-500' : 'bg-red-900'}`} 
                    style={{ width: `${width}%` }}
                ></div>
                {/* Gate Marker */}
                <div className="absolute top-0 bottom-0 w-0.5 bg-white/20" style={{ left: `${(req/20)*100}%` }}></div>
            </div>
        </div>
    )
}

export default OverblastView;