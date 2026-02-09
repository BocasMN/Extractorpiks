import { ExtractedRow, TabConfig } from './types';

export function round(n: number, d = 2): string {
  if (!Number.isFinite(n)) return "—";
  const p = Math.pow(10, d);
  return (Math.round(n * p) / p).toFixed(d);
}

export function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n));
}

export function toNum(s: string | undefined): number {
  if (typeof s !== "string") return NaN;
  const x = s.replace(",", ".").trim();
  const v = Number(x);
  return Number.isFinite(v) ? v : NaN;
}

export function cleanLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .filter((l) => !/^logo of/i.test(l))
    .filter((l) => !/^flag of/i.test(l))
    .filter((l) => !/^\d{1,2}:\d{2}$/.test(l))
    .filter((l) => l.toLowerCase() !== "privacy");
}

export function computeEV(probPct: number, odd: number): number {
  const p = probPct / 100;
  return (p * odd - 1) * 100;
}

export function product(nums: number[]): number {
  return nums.reduce((a, b) => a * b, 1);
}

/**
 * MatchIQ PRO Engine Logic
 * Calculates Risk and Confidence based on Stats
 */
export function analyzeMatchIQ(prob: number, odd: number, ev: number): { 
  risk: "Baixo" | "Médio" | "Alto"; 
  confidence: "Alta" | "Média" | "Baixa";
} {
  // Risk Logic (Inverse of Probability + Volatility)
  let risk: "Baixo" | "Médio" | "Alto" = "Alto";
  if (prob >= 70) risk = "Baixo";
  else if (prob >= 55) risk = "Médio";

  // Confidence Logic (Combination of EV and Prob)
  let confidence: "Alta" | "Média" | "Baixa" = "Baixa";
  if (ev > 5 && prob > 60) confidence = "Alta";
  else if (ev > 2 && prob > 50) confidence = "Média";

  return { risk, confidence };
}

/* --- Parsers --- */

export function parseList1X2(raw: string): Omit<ExtractedRow, 'decision' | 'tag'>[] {
  const lines = cleanLines(raw);
  const out: Omit<ExtractedRow, 'decision' | 'tag'>[] = [];
  let i = 0;
  
  while (i < lines.length) {
    const teamH = lines[i];
    const teamA = lines[i + 1];
    if (!teamH || !teamA) break;

    const pH = toNum(lines[i + 2]);
    const pD = toNum(lines[i + 3]);
    const pA = toNum(lines[i + 4]);
    const pickRaw = (lines[i + 5] || "").trim();
    const odd = toNum(lines[i + 6]);
    const time = "";

    const looksOk =
      Number.isFinite(pH) &&
      Number.isFinite(pD) &&
      Number.isFinite(pA) &&
      (pickRaw === "1" || pickRaw === "2" || pickRaw.toUpperCase() === "X") &&
      Number.isFinite(odd);

    if (!looksOk) {
      i++;
      continue;
    }

    let probPick: number;
    let pickLabel: string;
    if (pickRaw === "1") {
      probPick = pH;
      pickLabel = "Casa";
    } else if (pickRaw === "2") {
      probPick = pA;
      pickLabel = "Fora";
    } else {
      probPick = pD;
      pickLabel = "Empate";
    }

    const finalProb = clamp(probPick, 0, 100);
    const ev = computeEV(finalProb, odd);
    const analysis = analyzeMatchIQ(finalProb, odd, ev);

    out.push({
      match: `${teamH} vs ${teamA}`,
      market: `1X2 FT — ${pickLabel}`,
      prob: finalProb,
      odd: odd,
      time: time,
      evPct: ev,
      risk: analysis.risk,
      confidence: analysis.confidence
    });

    i += 7;
  }
  return out;
}

interface TwoProbConfig {
  marketPrefix: string;
  defaultLine: string;
  pick: string;
}

export function parseTwoProbMarket(raw: string, cfg: TwoProbConfig): Omit<ExtractedRow, 'decision' | 'tag'>[] {
  const lines = cleanLines(raw);
  const out: Omit<ExtractedRow, 'decision' | 'tag'>[] = [];
  let i = 0;
  
  while (i < lines.length) {
    const teamH = lines[i];
    const teamA = lines[i + 1];
    if (!teamH || !teamA) break;

    const p1 = toNum(lines[i + 2]);
    const p2 = toNum(lines[i + 3]);
    const label = (lines[i + 4] || cfg.defaultLine || "").trim();
    const odd = toNum(lines[i + 5]);
    const time = "";

    const labelIsJustNumber = !isNaN(Number(label.replace(',', '.')));

    const looksOk =
      Number.isFinite(p1) &&
      Number.isFinite(p2) &&
      Number.isFinite(odd) &&
      odd >= 1.01 &&
      label.length > 0 &&
      !labelIsJustNumber;

    if (!looksOk) {
      i++;
      continue;
    }

    const finalProb = clamp(p2, 0, 100);
    const ev = computeEV(finalProb, odd);
    const analysis = analyzeMatchIQ(finalProb, odd, ev);

    out.push({
      match: `${teamH} vs ${teamA}`,
      market: `${cfg.marketPrefix} — ${cfg.pick} ${label}`,
      prob: finalProb,
      odd: odd,
      time: time,
      evPct: ev,
      risk: analysis.risk,
      confidence: analysis.confidence
    });

    i += 6;
  }
  return out;
}

interface GGNGConfig {
  marketPrefix: string;
}

export function parseGGNG(raw: string, cfg: GGNGConfig): Omit<ExtractedRow, 'decision' | 'tag'>[] {
  const lines = cleanLines(raw);
  const out: Omit<ExtractedRow, 'decision' | 'tag'>[] = [];
  let i = 0;

  while (i < lines.length) {
    const teamH = lines[i];
    const teamA = lines[i + 1];
    if (!teamH || !teamA) break;

    const pYes = toNum(lines[i + 2]);
    const pNo = toNum(lines[i + 3]);
    const labelRaw = (lines[i + 4] || "").trim();
    const odd = toNum(lines[i + 5]);
    const time = "";

    const label = labelRaw.toLowerCase();
    const isYes = label === "sim" || label === "gg" || label === "yes";
    const isNo = label === "não" || label === "nao" || label === "ng" || label === "no";

    const looksOk =
      Number.isFinite(pYes) &&
      Number.isFinite(pNo) &&
      Number.isFinite(odd) &&
      odd >= 1.01 &&
      (isYes || isNo);

    if (!looksOk) {
      i++;
      continue;
    }

    const probPick = isYes ? pYes : pNo;
    const pickLabel = isYes ? "GG (Sim)" : "NG (Não)";
    
    const finalProb = clamp(probPick, 0, 100);
    const ev = computeEV(finalProb, odd);
    const analysis = analyzeMatchIQ(finalProb, odd, ev);

    out.push({
      match: `${teamH} vs ${teamA}`,
      market: `${cfg.marketPrefix} — ${pickLabel}`,
      prob: finalProb,
      odd: odd,
      time: time,
      evPct: ev,
      risk: analysis.risk,
      confidence: analysis.confidence
    });

    i += 6;
  }
  return out;
}

export function parseRawData(raw: string, tabId: string): Omit<ExtractedRow, 'decision' | 'tag'>[] {
  switch (tabId) {
    case '1x2':
      return parseList1X2(raw);
    case 'ou_ft':
      return parseTwoProbMarket(raw, { marketPrefix: "O/U FT", defaultLine: "2.5+", pick: "OVER" });
    case 'ou_ht':
      return parseTwoProbMarket(raw, { marketPrefix: "O/U 1ª Parte", defaultLine: "0.5+", pick: "OVER" });
    case 'gg_ft':
      return parseGGNG(raw, { marketPrefix: "GG/NG FT" });
    case 'ou05_ht':
      return parseTwoProbMarket(raw, { marketPrefix: "+0.5 1ª Parte", defaultLine: "0.5+", pick: "OVER" });
    default:
      return [];
  }
}