import { ProfileConfig, TabConfig, ProfileType } from './types';

export const PROFILES: Record<ProfileType, ProfileConfig> = {
  base: { label: "Base", dProb: 0, dEV: 0, hint: "Padrão (recomendado)" },
  cons: { label: "Conservador", dProb: 3, dEV: 2, hint: "+3pp Prob • +2% EV" },
  agg:  { label: "Agressivo", dProb: -2, dEV: -1, hint: "−2pp Prob • −1% EV" },
};

export const TABS: TabConfig[] = [
  {
    id: "1x2",
    name: "1X2 (FT)",
    hint: "Formato: Casa / Empate / Fora / pick(1|2|X) / odd / hora.",
    defaults: { minProb: 50, minEV: 3.0 },
  },
  {
    id: "ou_ft",
    name: "O/U (FT)",
    hint: "Formato: Under% / Over% / linha (ex: 2.5+) / odd / hora. Usa a prob do Over (2º número).",
    defaults: { minProb: 55, minEV: 5.0 },
  },
  {
    id: "ou_ht",
    name: "O/U (1ª Parte)",
    hint: "Formato: Under% / Over% / linha (ex: 0.5+ / 1.5+) / odd / hora. Usa a prob do Over (2º número).",
    defaults: { minProb: 60, minEV: 7.0 },
  },
  {
    id: "gg_ft",
    name: "GG/NG (FT)",
    hint: "Formato: Sim% / Não% / label(Sim|Não) / odd / hora. Se label=Sim usa 1º número, se label=Não usa 2º.",
    defaults: { minProb: 55, minEV: 5.0 },
  },
  {
    id: "ou05_ht",
    name: "+0.5 (1ª Parte)",
    hint: "Formato: Under% / Over% / 0.5+ / odd / hora. Usa a prob do Over (2º número).",
    defaults: { minProb: 60, minEV: 7.0 },
  },
];

export const LS_KEY = "bm_mini_v3_tickets_react";
export const AUTO_TOP_N = 3;