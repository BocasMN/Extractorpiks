import React from 'react';
import { TicketPick } from '../types';
import { round } from '../utils';

interface TicketProps {
  picks: TicketPick[];
  onRemove: (key: string) => void;
  onClear: () => void;
  onSave: () => void;
  totalOdd: number;
  totalEV: number;
}

const Ticket: React.FC<TicketProps> = ({ picks, onRemove, onClear, onSave, totalOdd, totalEV }) => {
  const hasPicks = picks.length > 0;

  return (
    <div className="bg-card border border-line rounded-2xl p-3.5 flex flex-col">
      <div className="flex justify-between items-center flex-wrap gap-2">
        <div>
          <div className="font-bold text-lg">🎫 Ticket</div>
          <div className="text-xs text-muted">Stake fixa: 1 unidade (por bilhete)</div>
        </div>
        <div className="flex gap-2">
          <button
            className="bg-transparent border border-line text-text px-3 py-2 rounded-xl text-sm hover:bg-line/50 transition-colors"
            onClick={onClear}
          >
            Limpar bilhete
          </button>
          <button
            className="bg-btn text-white px-3 py-2 rounded-xl text-sm font-bold hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!hasPicks}
            onClick={onSave}
          >
            Guardar bilhete
          </button>
        </div>
      </div>

      <div className="h-2.5"></div>

      <div className="overflow-auto max-h-[220px] border border-line rounded-xl bg-input-bg/30">
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left text-muted text-xs font-semibold bg-bg/60 border-b border-line">
              <th className="p-2.5">#</th>
              <th className="p-2.5">Pick</th>
              <th className="p-2.5">Prob%</th>
              <th className="p-2.5">Odd</th>
              <th className="p-2.5 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {!hasPicks ? (
              <tr>
                <td colSpan={5} className="p-2.5 text-sm text-muted">
                  Sem picks.
                </td>
              </tr>
            ) : (
              picks.map((p, idx) => (
                <tr key={p.key} className="border-b border-line last:border-b-0">
                  <td className="p-2.5 text-sm align-top text-muted">{idx + 1}</td>
                  <td className="p-2.5 text-sm align-top">
                    <div className="font-bold text-text">{p.match}</div>
                    <div className="text-xs text-muted">{p.market}</div>
                  </td>
                  <td className="p-2.5 text-sm align-top">{round(p.prob, 0)}%</td>
                  <td className="p-2.5 text-sm align-top">{round(p.odd, 2)}</td>
                  <td className="p-2.5 text-sm align-top text-right">
                    <button
                      className="text-muted hover:text-bad px-2 py-1 rounded border border-line hover:border-bad/50 transition-colors text-xs"
                      onClick={() => onRemove(p.key)}
                    >
                      x
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-2.5 mt-2.5">
        <div className="border border-line rounded-xl p-2.5 bg-bg/40">
          <div className="text-xs text-muted">Odd total</div>
          <div className="text-lg font-black mt-1 font-mono">{hasPicks ? round(totalOdd, 2) : '—'}</div>
        </div>
        <div className="border border-line rounded-xl p-2.5 bg-bg/40">
          <div className="text-xs text-muted">EV total (aprox)</div>
          <div className="text-lg font-black mt-1 font-mono">
            {hasPicks ? `${totalEV >= 0 ? '+' : ''}${round(totalEV, 2)}%` : '—'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Ticket;