import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import type { MuscleGroup } from '../types/spartan';
import { MUSCLE_GROUPS } from '../utils/spartanLogic';

interface BodyMuscleModalProps {
  open: boolean;
  selectedMuscle: MuscleGroup;
  onSelectMuscle: (muscle: MuscleGroup) => void;
  onClose: () => void;
}

export const BodyMuscleModal: React.FC<BodyMuscleModalProps> = ({
  open,
  selectedMuscle,
  onSelectMuscle,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const pick = (muscle: MuscleGroup) => {
    onSelectMuscle(muscle);
  };

  const zoneFill = (group: MuscleGroup) => {
    if (selectedMuscle === 'Full Body' || selectedMuscle === group) {
      return '#9E2A2B';
    }
    return '#D6CFC2';
  };

  const zoneStroke = (group: MuscleGroup) => {
    if (selectedMuscle === 'Full Body' || selectedMuscle === group) {
      return '#191714';
    }
    return '#8C8478';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191714]/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="body-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DFD9CE] bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#EFECE4] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#9E2A2B]">Body Strength Target</p>
            <h2
              id="body-modal-title"
              className="font-display mt-0.5 text-2xl font-bold tracking-tight text-[#191714]"
            >
              Select Muscle Region
            </h2>
            <p className="mt-0.5 text-xs text-[#5C564E]">
              Click any region on the front or back warrior silhouette, or pick from the list.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close muscle selector"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2DDD2] text-[#4F4A42] hover:border-[#191714] hover:text-[#191714] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          {/* Interactive Front + Back Visual Body SVG */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#EFECE4] bg-[#FAF8F4] p-4 md:col-span-7">
            {/* FRONT SILHOUETTE */}
            <div className="flex flex-col items-center">
              <span className="mb-1 text-[11px] font-semibold text-[#5C564E]">Front View</span>
              <svg
                viewBox="0 0 180 340"
                className="h-64 w-full max-w-[165px] select-none"
                role="group"
                aria-label="Front view muscle diagram"
              >
                {/* Head (non-selectable reference) */}
                <circle cx="90" cy="28" r="16" fill="#E5DFD3" stroke="#9C9488" strokeWidth="1.5" />

                {/* Neck & Traps */}
                <path
                  d="M78,44 L102,44 L110,58 L70,58 Z"
                  fill={zoneFill('Neck & Traps')}
                  stroke={zoneStroke('Neck & Traps')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Neck & Traps')}
                  aria-label="Select Neck & Traps"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Neck & Traps')}
                />

                {/* Shoulders (Left & Right Delts) */}
                <path
                  d="M68,58 L44,64 L38,88 L56,90 L66,72 Z"
                  fill={zoneFill('Shoulders')}
                  stroke={zoneStroke('Shoulders')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Shoulders')}
                  aria-label="Select Shoulders"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Shoulders')}
                />
                <path
                  d="M112,58 L136,64 L142,88 L124,90 L114,72 Z"
                  fill={zoneFill('Shoulders')}
                  stroke={zoneStroke('Shoulders')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Shoulders')}
                  aria-label="Select Shoulders (right)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Shoulders')}
                />

                {/* Chest */}
                <path
                  d="M66,60 L114,60 L116,98 L92,102 L90,64 L88,102 L64,98 Z"
                  fill={zoneFill('Chest')}
                  stroke={zoneStroke('Chest')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Chest')}
                  aria-label="Select Chest"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Chest')}
                />

                {/* Arms (Biceps & Forearms) */}
                <path
                  d="M38,90 L55,92 L48,162 L32,160 Z"
                  fill={zoneFill('Arms')}
                  stroke={zoneStroke('Arms')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Arms')}
                  aria-label="Select Arms"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Arms')}
                />
                <path
                  d="M142,90 L125,92 L132,162 L148,160 Z"
                  fill={zoneFill('Arms')}
                  stroke={zoneStroke('Arms')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Arms')}
                  aria-label="Select Arms (right)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Arms')}
                />

                {/* Core / Abs */}
                <path
                  d="M66,102 L114,102 L110,166 L70,166 Z"
                  fill={zoneFill('Core')}
                  stroke={zoneStroke('Core')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Core')}
                  aria-label="Select Core"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Core')}
                />

                {/* Glutes & Hips (Hip flexors/pelvis) */}
                <path
                  d="M68,168 L112,168 L118,192 L62,192 Z"
                  fill={zoneFill('Glutes & Hips')}
                  stroke={zoneStroke('Glutes & Hips')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Glutes & Hips')}
                  aria-label="Select Glutes & Hips"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Glutes & Hips')}
                />

                {/* Legs (Quads) */}
                <path
                  d="M62,194 L87,194 L84,264 L58,264 Z"
                  fill={zoneFill('Legs')}
                  stroke={zoneStroke('Legs')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Legs')}
                  aria-label="Select Legs"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Legs')}
                />
                <path
                  d="M93,194 L118,194 L122,264 L96,264 Z"
                  fill={zoneFill('Legs')}
                  stroke={zoneStroke('Legs')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Legs')}
                  aria-label="Select Legs (right)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Legs')}
                />

                {/* Calves & Feet */}
                <path
                  d="M59,266 L83,266 L80,326 L56,326 Z"
                  fill={zoneFill('Calves & Feet')}
                  stroke={zoneStroke('Calves & Feet')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Calves & Feet')}
                  aria-label="Select Calves & Feet"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Calves & Feet')}
                />
                <path
                  d="M97,266 L121,266 L124,326 L100,326 Z"
                  fill={zoneFill('Calves & Feet')}
                  stroke={zoneStroke('Calves & Feet')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Calves & Feet')}
                  aria-label="Select Calves & Feet (right)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Calves & Feet')}
                />
              </svg>
            </div>

            {/* BACK SILHOUETTE */}
            <div className="flex flex-col items-center">
              <span className="mb-1 text-[11px] font-semibold text-[#5C564E]">Back View</span>
              <svg
                viewBox="0 0 180 340"
                className="h-64 w-full max-w-[165px] select-none"
                role="group"
                aria-label="Back view muscle diagram"
              >
                {/* Head */}
                <circle cx="90" cy="28" r="16" fill="#E5DFD3" stroke="#9C9488" strokeWidth="1.5" />

                {/* Upper Traps & Neck */}
                <path
                  d="M76,44 L104,44 L116,66 L90,76 L64,66 Z"
                  fill={zoneFill('Neck & Traps')}
                  stroke={zoneStroke('Neck & Traps')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Neck & Traps')}
                  aria-label="Select Neck & Traps (back)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Neck & Traps')}
                />

                {/* Rear Shoulders */}
                <path
                  d="M64,62 L42,68 L38,90 L56,92 Z"
                  fill={zoneFill('Shoulders')}
                  stroke={zoneStroke('Shoulders')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Shoulders')}
                  aria-label="Select Shoulders (back)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Shoulders')}
                />
                <path
                  d="M116,62 L138,68 L142,90 L124,92 Z"
                  fill={zoneFill('Shoulders')}
                  stroke={zoneStroke('Shoulders')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Shoulders')}
                  aria-label="Select Shoulders (back right)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Shoulders')}
                />

                {/* Back (Lats & Lower Back) */}
                <path
                  d="M62,70 L90,78 L118,70 L122,102 L108,158 L72,158 L58,102 Z"
                  fill={zoneFill('Back')}
                  stroke={zoneStroke('Back')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Back')}
                  aria-label="Select Back"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Back')}
                />

                {/* Triceps & Forearms */}
                <path
                  d="M38,92 L55,94 L48,162 L32,160 Z"
                  fill={zoneFill('Arms')}
                  stroke={zoneStroke('Arms')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Arms')}
                  aria-label="Select Arms (back)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Arms')}
                />
                <path
                  d="M142,92 L125,94 L132,162 L148,160 Z"
                  fill={zoneFill('Arms')}
                  stroke={zoneStroke('Arms')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Arms')}
                  aria-label="Select Arms (back right)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Arms')}
                />

                {/* Glutes & Hips */}
                <path
                  d="M68,160 L112,160 L118,196 L62,196 Z"
                  fill={zoneFill('Glutes & Hips')}
                  stroke={zoneStroke('Glutes & Hips')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Glutes & Hips')}
                  aria-label="Select Glutes & Hips (back)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Glutes & Hips')}
                />

                {/* Hamstrings */}
                <path
                  d="M62,198 L87,198 L84,264 L58,264 Z"
                  fill={zoneFill('Legs')}
                  stroke={zoneStroke('Legs')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Legs')}
                  aria-label="Select Legs (back)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Legs')}
                />
                <path
                  d="M93,198 L118,198 L122,264 L96,264 Z"
                  fill={zoneFill('Legs')}
                  stroke={zoneStroke('Legs')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Legs')}
                  aria-label="Select Legs (back right)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Legs')}
                />

                {/* Calves */}
                <path
                  d="M59,266 L83,266 L80,326 L56,326 Z"
                  fill={zoneFill('Calves & Feet')}
                  stroke={zoneStroke('Calves & Feet')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Calves & Feet')}
                  aria-label="Select Calves & Feet (back)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Calves & Feet')}
                />
                <path
                  d="M97,266 L121,266 L124,326 L100,326 Z"
                  fill={zoneFill('Calves & Feet')}
                  stroke={zoneStroke('Calves & Feet')}
                  strokeWidth="1.5"
                  className="cursor-pointer transition-colors hover:opacity-85"
                  onClick={() => pick('Calves & Feet')}
                  aria-label="Select Calves & Feet (back right)"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && pick('Calves & Feet')}
                />
              </svg>
            </div>
          </div>

          {/* Region Selection List */}
          <div className="space-y-3 md:col-span-5">
            <p className="text-xs font-semibold text-[#4F4A42]">
              Active Selection:{' '}
              <span className="text-[#9E2A2B]">{selectedMuscle}</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              {MUSCLE_GROUPS.map((group) => {
                const active = selectedMuscle === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => pick(group)}
                    aria-pressed={active}
                    className={`flex min-h-[40px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#9E2A2B] bg-[#9E2A2B] text-white'
                        : 'border-[#E2DDD2] bg-[#FAF8F4] text-[#191714] hover:border-[#9E2A2B]'
                    }`}
                  >
                    <span className="truncate">{group}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#191714] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9E2A2B] cursor-pointer"
            >
              Confirm {selectedMuscle}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
