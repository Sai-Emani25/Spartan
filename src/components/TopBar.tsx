import React, { useRef } from 'react';
import { Download, Upload } from 'lucide-react';

export type SpartanTab = 'today' | 'honors' | 'campaign' | 'godslayer' | 'profile';

interface TopBarProps {
  activeTab: SpartanTab;
  onSelectTab: (tab: SpartanTab) => void;
  onExportJson: () => void;
  onImportFile: (file: File) => void;
}

const NAV_ITEMS: Array<{ id: SpartanTab; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'honors', label: 'Honors' },
  { id: 'campaign', label: 'Campaign' },
  { id: 'godslayer', label: 'God Slayer' },
  { id: 'profile', label: 'Profile' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onExportJson,
  onImportFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportFile(file);
    }
    e.target.value = '';
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2DDD2] bg-[#F6F3EC]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 sm:py-3 lg:gap-8 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('today');
          }}
          className="font-display text-2xl font-bold tracking-[0.06em] text-[#191714] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E2A2B]"
        >
          SPARTAN
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E2A2B] ${
                  isActive
                    ? 'text-[#9E2A2B]'
                    : 'text-[#5C564E] hover:text-[#191714]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-[#9E2A2B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Top JSON Import & Export Controls */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="sr-only"
            aria-hidden="true"
            tabIndex={-1}
            data-testid="json-import-input"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4CEC2] bg-white px-3.5 py-2 text-xs font-semibold text-[#191714] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#191714] px-3.5 py-2 text-xs font-semibold text-[#F6F3EC] transition-colors hover:bg-[#9E2A2B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>
    </header>
  );
};
