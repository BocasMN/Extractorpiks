import React from 'react';
import { PROFILES } from '../constants';
import { ProfileType, TabConfig } from '../types';

interface HeaderProps {
  currentProfile: ProfileType;
  setProfile: (p: ProfileType) => void;
  currentTab: TabConfig;
  minProb: number;
  minEV: number;
  engineMode: 'matchiq' | 'overblast';
  setEngineMode: (m: 'matchiq' | 'overblast') => void;
}

const Header: React.FC<HeaderProps> = ({ currentProfile, setProfile, currentTab, minProb, minEV, engineMode, setEngineMode }) => {
  const profileConfig = PROFILES[currentProfile];
  const isOverblast = engineMode === 'overblast';

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
        <div className="flex items-center gap-2">
            {isOverblast ? (
                <h1 className="m-0 text-xl font-black tracking-tight text-green-500 font-mono">
                    OVERBLAST <span className="text-green-800 text-sm">Engine</span>
                </h1>
            ) : (
                <h1 className="m-0 text-xl font-black tracking-tight text-white">
                    MatchIQ <span className="text-btn">PRO</span>
                </h1>
            )}
            <span className="text-xs text-muted border border-line rounded px-1.5 py-0.5">v1.35.1</span>
        </div>
        
        {/* ENGINE SWITCHER */}
        <div className="flex border border-line rounded-lg overflow-hidden">
            <button 
                onClick={() => setEngineMode('matchiq')}
                className={`px-3 py-1.5 text-xs font-bold transition-all ${!isOverblast ? 'bg-btn text-white' : 'bg-card text-muted hover:text-white'}`}
            >
                MatchIQ
            </button>
            <button 
                onClick={() => setEngineMode('overblast')}
                className={`px-3 py-1.5 text-xs font-bold transition-all font-mono ${isOverblast ? 'bg-green-600 text-black' : 'bg-card text-muted hover:text-green-500'}`}
            >
                OVERBLAST
            </button>
        </div>
      </div>

      {!isOverblast && (
          <div className="flex flex-wrap items-center justify-between mt-2.5 mb-4 p-3 border border-line rounded-xl bg-card">
            <div className="text-xs text-muted">
              <b className="text-text">Configuração do Motor</b>: 
              <span className="inline-block px-2 py-0.5 mx-2 border border-line rounded-full text-text font-bold text-xs bg-bg">
                {profileConfig.label}
              </span>
              <span className="ml-2 text-muted hidden md:inline">
                 {currentTab.name} → Filtro: Prob≥{minProb}% EV≥{minEV}%
              </span>
            </div>
            <div className="flex gap-2 flex-wrap">
              <select
                className="bg-input-bg text-text border border-line rounded-lg p-2 text-xs outline-none focus:border-btn uppercase font-bold tracking-wide"
                value={currentProfile}
                onChange={(e) => setProfile(e.target.value as ProfileType)}
                title="Base / Conservador / Agressivo (automático)"
              >
                <option value="base">Perfil: Base</option>
                <option value="cons">Perfil: Conservador</option>
                <option value="agg">Perfil: Agressivo</option>
              </select>
            </div>
          </div>
      )}
    </>
  );
};

export default Header;