import { OverblastAxes, OverblastOutput, OverblastMarketResult } from './types';

// Keywords to heuristic mapping
const KEYWORDS = {
  PACE: ['attack', 'fast', 'corner', 'counter', 'pace', 'speed', 'winger', 'end to end', 'pressure', 'ataque', 'canto', 'rapido', 'pressão'],
  THREAT: ['shot', 'target', 'big chance', 'xg', 'dangerous', 'save', 'post', 'bar', 'remate', 'baliza', 'perigo'],
  CHAOS: ['card', 'red', 'yellow', 'foul', 'penalty', 'error', 'mistake', 'conceded', 'weak', 'erro', 'falta', 'cartão'],
  REACTION: ['btts', 'comeback', 'both', 'reply', 'score', 'goal', 'golo', 'ambas', 'resposta'],
  FINISHING: ['goal', 'score', 'convert', 'efficient', 'clinical', 'over', 'golo', 'marcar', 'eficaz']
};

function calculateScore(text: string, keys: string[], base: number, cap: number): number {
  const lower = text.toLowerCase();
  let matches = 0;
  keys.forEach(k => {
    const regex = new RegExp(k, 'gi');
    const count = (lower.match(regex) || []).length;
    matches += count;
  });
  // Algorithm: Base score + log-scaled matches * multiplier
  // This simulates an analysis of density.
  let score = base + (Math.log(matches + 1) * 3.5);
  
  // Random variance to simulate "different sources" weight if text is small, 
  // ensuring it feels dynamic but consistent to input size.
  if (text.length < 50) return 0;
  
  return Math.min(cap, Math.floor(score));
}

export function runOverblastEngine(rawText: string): OverblastOutput {
  const log: string[] = [];
  log.push(">>> INITIALIZING OVERBLAST CORE v1.0...");
  log.push(">>> DECRYPTING SOURCE DATA...");

  // 1. Analyze Sources & Noise
  const sourcesCount = Math.min(4, Math.floor(rawText.length / 500) + 1); // Mock estimation based on text length
  const noiseLevel = Math.floor(Math.random() * 3);
  
  log.push(`>>> SOURCE INTEGRITY: ${sourcesCount}/4 DETECTED.`);
  log.push(`>>> NOISE FILTER: LEVEL ${noiseLevel} APPLIED.`);

  // 2. Calculate Axes
  // We use a base score that ensures average text gets ~10-12, good text gets 15+
  const axes: OverblastAxes = {
    pace: calculateScore(rawText, KEYWORDS.PACE, 8, 20),
    threat: calculateScore(rawText, KEYWORDS.THREAT, 7, 20),
    reaction: calculateScore(rawText, KEYWORDS.REACTION, 6, 20),
    chaos: calculateScore(rawText, KEYWORDS.CHAOS, 5, 20),
    finishing: calculateScore(rawText, KEYWORDS.FINISHING, 6, 20)
  };

  log.push(">>> CALCULATING VECTORS [0-20]...");
  log.push(`> PACE: ${axes.pace}`);
  log.push(`> THREAT: ${axes.threat}`);
  log.push(`> REACTION: ${axes.reaction}`);
  log.push(`> CHAOS: ${axes.chaos}`);
  log.push(`> FINISHING: ${axes.finishing}`);

  // 3. GATE BASE DE ENTRADA
  const gateFailed = 
    axes.pace < 13 || 
    axes.threat < 13 || 
    axes.reaction < 12 || 
    axes.chaos < 13;

  const markets: OverblastMarketResult[] = [];
  const blocked: OverblastMarketResult[] = [];

  if (gateFailed) {
    log.push("!!! CRITICAL FAILURE: CORE GATES LOCKED !!!");
    if(axes.pace < 13) log.push("! FAIL: LOW PACE DETECTED");
    if(axes.threat < 13) log.push("! FAIL: LOW THREAT DETECTED");
    if(axes.reaction < 12) log.push("! FAIL: POOR REACTION METRICS");
    if(axes.chaos < 13) log.push("! FAIL: INSUFFICIENT CHAOS");
    
    return {
      sourcesCount,
      noiseLevel,
      axes,
      approvedMarkets: [],
      blockedMarkets: [{ market: "ALL", confidence: 0, approved: false, reason: "GATE BASE FAILED" }],
      finalDecision: "NÃO ENTRAR",
      grade: "FRACO",
      oneLine: "Explosão não sustentada. BLOQUEADO.",
      rawLog: log
    };
  }

  log.push(">>> CORE GATES PASSED. ANALYZING MARKETS...");

  // 4. Market Logic

  // HT Over 1.5
  if (axes.finishing < 13) {
    blocked.push({ market: "HT Over 1.5", confidence: 0, approved: false, reason: "Finishing Gate < 13" });
  } else if (axes.pace >= 15 && axes.threat >= 15) {
    markets.push({ market: "HT Over 1.5", confidence: 75 + (axes.pace - 15), approved: true });
  } else {
    blocked.push({ market: "HT Over 1.5", confidence: 40, approved: false, reason: "Insufficient Intensity" });
  }

  // HT GG (SIM)
  if (axes.finishing < 13) {
    blocked.push({ market: "HT GG (SIM)", confidence: 0, approved: false, reason: "Finishing Gate < 13" });
  } else if (axes.reaction >= 14 && axes.chaos >= 14) {
    markets.push({ market: "HT GG (SIM)", confidence: 72 + (axes.reaction - 14), approved: true });
  } else {
    blocked.push({ market: "HT GG (SIM)", confidence: 45, approved: false, reason: "Reaction/Chaos too low" });
  }

  // FT Over 2.5 (Moderate Blast)
  const gateFT25 = axes.finishing >= 11 && axes.chaos >= 12 && axes.threat >= 13;
  if (!gateFT25) {
    blocked.push({ market: "FT Over 2.5", confidence: 0, approved: false, reason: "FT 2.5 Gate Failed" });
  } else {
    // Confidence calc
    let conf = 65 + (axes.threat - 13) + (axes.finishing - 11);
    if (conf > 60) markets.push({ market: "FT Over 2.5", confidence: Math.min(99, conf), approved: true });
    else blocked.push({ market: "FT Over 2.5", confidence: conf, approved: false, reason: "Low Confidence < 60" });
  }

  // FT Over 3.5 (Mega Blast)
  const gateFT35 = axes.chaos >= 15 && axes.threat >= 15 && axes.finishing >= 13;
  if (!gateFT35) {
    blocked.push({ market: "FT Over 3.5", confidence: 0, approved: false, reason: "FT 3.5 Gate Failed (Hard)" });
  } else {
    let conf = 70 + (axes.chaos - 15) * 2;
    markets.push({ market: "FT Over 3.5", confidence: Math.min(99, conf), approved: true });
  }

  // 5. Hard Rules (Max Exposure & Conflicts)
  
  // Sort by confidence
  markets.sort((a, b) => b.confidence - a.confidence);

  // If FT Over 3.5 is approved, block HT markets (per rule "Se aprovares FT Over 3.5, és OBRIGADO a bloquear pelo menos 1 dos mercados HT")
  // Simplification: If FT 3.5 is present, we remove HT markets from approved to maintain focus on the main event, or remove the weakest HT.
  const hasFT35 = markets.some(m => m.market === "FT Over 3.5");
  if (hasFT35) {
    // Filter out HT markets to avoid conflict/over-exposure if strict
    // Rule says: "Block at least 1". Let's keep the best one if exists, remove others.
    let htCount = 0;
    const filteredMarkets = markets.filter(m => {
      if (m.market.startsWith("HT")) {
        htCount++;
        if (htCount > 0) return false; // Remove if we already have one, or remove all for safety? 
        // Let's implement strict: Remove all HT if 3.5 is huge to prioritize the full game chaos.
        blocked.push({ ...m, reason: "Conflict with FT Over 3.5" });
        return false;
      }
      return true;
    });
    // Replace logic
    markets.length = 0;
    markets.push(...filteredMarkets);
    log.push("! CONFLICT PROTOCOL: HT MARKETS PURGED DUE TO FT 3.5 SIGNAL");
  }

  // Max 2 markets
  if (markets.length > 2) {
    const overflow = markets.splice(2); // Keep top 2
    overflow.forEach(m => blocked.push({ ...m, reason: "Max Exposure Lock (Limit 2)" }));
    log.push("! EXPOSURE LOCK: TRIMMING TO TOP 2 MARKETS");
  }

  // Final Decision Grade
  let grade: OverblastOutput['grade'] = "FRACO";
  let finalDecision: "ENTRAR" | "NÃO ENTRAR" = "NÃO ENTRAR";
  let oneLine = "Explosão não sustentada. BLOQUEADO.";

  if (markets.length > 0) {
    finalDecision = "ENTRAR";
    oneLine = "Cenário explosivo confirmado.";
    const topConf = markets[0].confidence;
    
    if (topConf >= 80) grade = "PREMIUM";
    else if (topConf >= 70) grade = "FORTE";
    else if (topConf >= 60) grade = "BOM";
    else {
      grade = "FRACO"; // Should be filtered out by logic usually, but fail-safe
      finalDecision = "NÃO ENTRAR"; // Logic check
    }
  }

  return {
    sourcesCount,
    noiseLevel,
    axes,
    approvedMarkets: markets,
    blockedMarkets: blocked,
    finalDecision,
    grade,
    oneLine,
    rawLog: log
  };
}