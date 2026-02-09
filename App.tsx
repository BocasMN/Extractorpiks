import React, { useState, useMemo, useEffect } from 'react';
import Header from './components/Header';
import Tabs from './components/Tabs';
import Extractor from './components/Extractor';
import Ticket from './components/Ticket';
import History from './components/History';
import OverblastView from './components/OverblastView';
import { TABS, PROFILES, LS_KEY, AUTO_TOP_N } from './constants';
import { ProfileType, ExtractedRow, TicketPick, TicketHistoryItem, TabConfig } from './types';
import { parseRawData, clamp, product } from './utils';

const App: React.FC = () => {
  // --- State ---
  const [engineMode, setEngineMode] = useState<'matchiq' | 'overblast'>('matchiq');
  const [currentProfile, setCurrentProfile] = useState<ProfileType>('base');
  const [currentTab, setCurrentTab] = useState<TabConfig>(TABS[0]);
  
  const [inputs, setInputs] = useState<Record<string, string>>({});
  
  const [ticketPicks, setTicketPicks] = useState<TicketPick[]>([]);
  const [history, setHistory] = useState<TicketHistoryItem[]>([]);

  // Helper to get current input safely
  const rawInput = inputs[currentTab.id] || "";

  const setRawInput = (val: string) => {
    setInputs((prev) => ({
      ...prev,
      [currentTab.id]: val
    }));
  };

  // --- Effects ---
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(history));
  }, [history]);

  // --- Derived Data ---
  
  // 1. Thresholds
  const profileConfig = PROFILES[currentProfile];
  const minProb = clamp(currentTab.defaults.minProb + profileConfig.dProb, 0, 95);
  const minEV = clamp(currentTab.defaults.minEV + profileConfig.dEV, 0, 25);

  // 2. Extracted Rows (Reactive) with MatchIQ Logic
  const extractedRows = useMemo<ExtractedRow[]>(() => {
    if (!rawInput.trim()) return [];

    const baseData = parseRawData(rawInput, currentTab.id);
    
    // Process decision logic
    const processed = baseData.map((item) => {
        const decision: "ENTRAR" | "NÃO" = (item.prob >= minProb && item.evPct >= minEV) ? "ENTRAR" : "NÃO";
        return { ...item, decision };
    }) as ExtractedRow[]; // Cast to include the decision

    // Sort: First by Decision (ENTRAR), Then by EV
    processed.sort((a, b) => {
        if (a.decision === "ENTRAR" && b.decision !== "ENTRAR") return -1;
        if (b.decision === "ENTRAR" && a.decision !== "ENTRAR") return 1;
        return b.evPct - a.evPct;
    });

    // Tag the top items
    return processed.map((item, idx) => {
        let tag: "⭐ DESTAQUE" | "Alternativa" | "" = "";
        if (item.decision === "ENTRAR") {
             if (idx === 0) tag = "⭐ DESTAQUE";
             else tag = "Alternativa";
        }
        return { ...item, tag };
    });

  }, [rawInput, currentTab, minProb, minEV]);

  // 3. Ticket Stats
  const ticketOddTotal = useMemo(() => product(ticketPicks.map((p) => p.odd)), [ticketPicks]);
  const ticketEVTotal = useMemo(() => {
      const prod = ticketPicks.reduce((acc, p) => acc * ((p.prob / 100) * p.odd), 1);
      return (prod - 1) * 100;
  }, [ticketPicks]);

  // --- Handlers ---

  const handleTabChange = (tab: TabConfig) => {
    setCurrentTab(tab);
  };

  const handleAddToTicket = (row: ExtractedRow) => {
    if (row.decision === "NÃO") return; // Optional: prevent adding bad picks? Allowed for manual override.
    
    const key = `${row.match}__${row.market}`;
    if (ticketPicks.some((p) => p.key === key)) return;

    const newPick: TicketPick = {
      key,
      tab: currentTab.name,
      match: row.match,
      market: row.market,
      prob: row.prob,
      odd: row.odd,
      evPct: row.evPct,
    };
    setTicketPicks((prev) => [...prev, newPick]);
  };

  const handleRemoveFromTicket = (key: string) => {
    setTicketPicks((prev) => prev.filter((p) => p.key !== key));
  };

  const handleClearTicket = () => setTicketPicks([]);

  const handleClearInput = () => {
    setRawInput('');
  };

  const handleAutoTop = () => {
    if (extractedRows.length === 0) return;

    const picks = extractedRows.filter((r) => r.decision === "ENTRAR");
    const usedMatches = new Set<string>();
    const newPicks: TicketPick[] = [];

    for (const r of picks) {
      if (usedMatches.has(r.match)) continue;
      
      const key = `${r.match}__${r.market}`;
      newPicks.push({
        key,
        tab: currentTab.name,
        match: r.match,
        market: r.market,
        prob: r.prob,
        odd: r.odd,
        evPct: r.evPct,
      });
      
      usedMatches.add(r.match);
      if (newPicks.length >= AUTO_TOP_N) break;
    }

    setTicketPicks(newPicks);
  };

  const handleSaveTicket = () => {
    if (ticketPicks.length === 0) return;

    const newHistoryItem: TicketHistoryItem = {
      id: crypto.randomUUID(),
      date: new Date().toLocaleString("pt-PT"),
      tab: currentTab.name,
      picks: ticketPicks.map(({ key, tab, ...rest }) => rest),
      oddTotal: ticketOddTotal,
      evTotalPct: ticketEVTotal,
      status: "Pending",
    };

    setHistory((prev) => [...prev, newHistoryItem]);
    setTicketPicks([]);
  };

  const handleUpdateHistoryStatus = (id: string, status: TicketHistoryItem['status']) => {
    setHistory((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="max-w-[1200px] mx-auto my-6 px-4">
      <Header
        currentProfile={currentProfile}
        setProfile={setCurrentProfile}
        currentTab={currentTab}
        minProb={minProb}
        minEV={minEV}
        engineMode={engineMode}
        setEngineMode={setEngineMode}
      />
      
      {engineMode === 'overblast' ? (
        <OverblastView />
      ) : (
        <>
          <Tabs currentTab={currentTab} onTabChange={handleTabChange} />

          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4">
            {/* Left Column */}
            <Extractor
              currentTab={currentTab}
              rawInput={rawInput}
              setRawInput={setRawInput}
              extractedRows={extractedRows}
              minProb={minProb}
              minEV={minEV}
              onExtract={() => {}} 
              onClear={handleClearInput}
              onAutoTop={handleAutoTop}
              onAddToTicket={handleAddToTicket}
            />

            {/* Right Column */}
            <div className="flex flex-col gap-4">
              <Ticket
                picks={ticketPicks}
                onRemove={handleRemoveFromTicket}
                onClear={handleClearTicket}
                onSave={handleSaveTicket}
                totalOdd={ticketOddTotal}
                totalEV={ticketEVTotal}
              />
              <History
                history={history}
                onUpdateStatus={handleUpdateHistoryStatus}
                onDelete={handleDeleteHistory}
                onClearHistory={handleClearHistory}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default App;