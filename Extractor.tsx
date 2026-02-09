import React from 'react';
import { ExtractedRow, TabConfig } from '../types';
import { round } from '../utils';

interface ExtractorProps {
  currentTab: TabConfig;
  rawInput: string;
  setRawInput: (val: string) => void;
  onExtract: () => void;
  onClear: () => void;
  onAutoTop: () => void;
  minProb: number;
  minEV: number;
  extractedRows: ExtractedRow[];
  onAddToTicket: (row: ExtractedRow) => void;
}

const Extractor: React.FC<ExtractorProps> = ({
  currentTab,
  rawInput,
  setRawInput,
  onExtract,
  onClear,
  onAutoTop,
  extractedRows,
  onAddToTicket,
}) => {
  const hasRows = extractedRows.length > 0;

  return (
    <div className="bg-card border border-line rounded-2xl p-4 flex flex-col h-full shadow-lg shadow-black/20">
      <div className="flex justify-between items-end mb-3">
        <div>
          <div className="inline-block px-2 py-0.5 border border-btn/30 rounded text-btn font-bold text-xs bg-btn/10 uppercase tracking-wider">
            Módulo de Entrada
          </div>
          <div className="h-1.5"></div>
          <div className="text-xs text-muted max-w-[280px] leading-tight">
            Cole texto ou dados brutos para iniciar o Motor MatchIQ.
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            className="bg-btn/10 border border-btn/30 text-btn px-3 py-2 rounded-lg text-xs font-bold hover:bg-btn/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed uppercase"
            onClick={onAutoTop}
            title="Seleciona os Melhores Mercados"
            disabled={!hasRows}
          >
            Auto Seleção
          </button>
          <button
            className="bg-transparent border border-line text-muted px-3 py-2 rounded-lg text-xs hover:bg-line/50 transition-colors"
            onClick={onClear}
          >
            Limpar
          </button>
        </div>
      </div>
      
      <textarea
        className="w-full min-h-[150px] bg-input-bg text-text border border-line rounded-xl p-3 resize-y outline-none focus:border-btn text-xs font-mono placeholder-muted/30"
        placeholder={`COLE AQUI OS DADOS (${currentTab.name})...\nO sistema fará a leitura automática.`}
        value={rawInput}
        onChange={(e) => setRawInput(e.target.value)}
      />

      <div className="flex justify-end mt-3 mb-4">
        <button
            onClick={onExtract}
            className="w-full md:w-auto bg-btn text-white px-6 py-2.5 rounded-lg font-bold hover:brightness-110 transition-all text-sm uppercase tracking-wide shadow-lg shadow-btn/20"
        >
            Analisar Dados
        </button>
      </div>

      <div className="h-px bg-line mb-4"></div>

      <div className="flex justify-between items-center mb-2">
        <div className="text-xs font-bold text-text uppercase tracking-wide">Saída do Motor MatchIQ</div>
        <div className="text-[10px] text-muted">Clique para adicionar ao bilhete</div>
      </div>

      <div className="overflow-auto max-h-[450px] border border-line rounded-xl flex-1 bg-input-bg/30">
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left text-muted text-[10px] uppercase font-bold bg-bg/60 border-b border-line">
              <th className="p-3">Rec.</th>
              <th className="p-3">Jogo / Mercado</th>
              <th className="p-3 text-center">Risco</th>
              <th className="p-3 text-center">Conf.</th>
              <th className="p-3 text-right">EV</th>
              <th className="p-3 text-right">Odd</th>
            </tr>
          </thead>
          <tbody>
            {!hasRows ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-sm text-muted">
                  <div className="mb-2">Aguardando dados...</div>
                  <div className="text-xs opacity-50">Cole os jogos acima e clique em Analisar.</div>
                </td>
              </tr>
            ) : (
              extractedRows.map((r, idx) => {
                const isRecommended = r.tag === "⭐ DESTAQUE";
                const isEntry = r.decision === 'ENTRAR';
                
                // Color mapping for Risk
                const riskColor = r.risk === 'Baixo' ? 'text-ok' : r.risk === 'Médio' ? 'text-warn' : 'text-bad';
                const confColor = r.confidence === 'Alta' ? 'text-ok' : r.confidence === 'Média' ? 'text-warn' : 'text-muted';

                return (
                  <tr
                    key={idx}
                    className={`border-b border-line last:border-b-0 cursor-pointer transition-colors ${
                      isRecommended ? 'bg-btn/5 hover:bg-btn/10' : 'hover:bg-line/40'
                    }`}
                    onClick={() => onAddToTicket(r)}
                  >
                    <td className="p-3 align-middle">
                        {isEntry ? (
                            isRecommended ? (
                                <span className="inline-block px-2 py-1 bg-ok/20 text-ok border border-ok/30 rounded text-[10px] font-bold whitespace-nowrap">
                                    ⭐ DESTAQUE
                                </span>
                            ) : (
                                <span className="inline-block px-2 py-1 bg-line text-muted border border-line rounded text-[10px] whitespace-nowrap">
                                    ALTERNATIVA
                                </span>
                            )
                        ) : (
                             <span className="text-[10px] text-muted opacity-40">EVITAR</span>
                        )}
                    </td>
                    <td className="p-3 text-sm align-middle">
                      <div className="font-bold text-text">{r.match}</div>
                      <div className="text-xs text-muted mt-0.5">{r.market}</div>
                    </td>
                    <td className={`p-3 text-xs align-middle text-center font-bold ${riskColor}`}>
                        {r.risk}
                    </td>
                    <td className={`p-3 text-xs align-middle text-center font-bold ${confColor}`}>
                        {r.confidence}
                    </td>
                    <td className="p-3 text-sm align-middle text-right font-mono">
                         <span className={r.evPct > 0 ? "text-ok" : "text-muted"}>
                            {r.evPct > 0 ? "+" : ""}{round(r.evPct, 1)}%
                         </span>
                    </td>
                    <td className="p-3 text-sm align-middle text-right font-mono text-text/80">
                        {round(r.odd, 2)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Extractor;