import React from 'react';
import { TABS } from '../constants';
import { TabConfig } from '../types';

interface TabsProps {
  currentTab: TabConfig;
  onTabChange: (tab: TabConfig) => void;
}

const Tabs: React.FC<TabsProps> = ({ currentTab, onTabChange }) => {
  return (
    <div className="flex flex-wrap gap-2 my-3.5">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab)}
          className={`
            px-3 py-2.5 border rounded-lg text-sm cursor-pointer transition-colors duration-150
            ${
              tab.id === currentTab.id
                ? 'border-btn shadow-[inset_0_0_0_1px_rgba(59,130,246,0.25)] text-text bg-btn/10'
                : 'bg-transparent border-line text-text hover:border-muted/50'
            }
          `}
        >
          {tab.name}
        </button>
      ))}
    </div>
  );
};

export default Tabs;