export interface TabConfig {
  id: string;
  name: string;
  hint: string;
  defaults: {
    minProb: number;
    minEV: number;
  };
}

export interface ProfileConfig {
  label: string;
  dProb: number;
  dEV: number;
  hint: string;
}

export interface ExtractedRow {
  match: string;
  market: string;
  prob: number;
  odd: number;
  time: string;
  evPct: number;
  // MatchIQ PRO specific fields
  risk: "Baixo" | "Médio" | "Alto";
  confidence: "Alta" | "Média" | "Baixa";
  tag: "⭐ DESTAQUE" | "Alternativa" | "";
  decision: "ENTRAR" | "NÃO";
}

export interface TicketPick {
  key: string;
  tab: string;
  match: string;
  market: string;
  prob: number;
  odd: number;
  evPct: number;
}

export interface TicketHistoryItem {
  id: string;
  date: string;
  tab: string;
  picks: Omit<TicketPick, 'key' | 'tab'>[];
  oddTotal: number;
  evTotalPct: number;
  status: "Pending" | "Win" | "Loss" | "Void";
}

export type ProfileType = 'base' | 'cons' | 'agg';

// --- OVERBLAST TYPES ---

export interface OverblastAxes {
  pace: number;     // 0-20
  threat: number;   // 0-20
  reaction: number; // 0-20
  chaos: number;    // 0-20
  finishing: number;// 0-20
}

export interface OverblastMarketResult {
  market: string;
  confidence: number;
  approved: boolean;
  reason?: string;
}

export interface OverblastOutput {
  sourcesCount: number;
  noiseLevel: number; // 0-3
  axes: OverblastAxes;
  approvedMarkets: OverblastMarketResult[];
  blockedMarkets: OverblastMarketResult[];
  finalDecision: "ENTRAR" | "NÃO ENTRAR";
  grade: "FRACO" | "BOM" | "FORTE" | "PREMIUM";
  oneLine: string;
  rawLog: string[]; // For the "Matrix" display
}