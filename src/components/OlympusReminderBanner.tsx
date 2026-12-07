import React from 'react';
import { BellRing, Clock, Swords } from 'lucide-react';
import type { OlympusReminder } from '../types/spartan';
import { GodSigilIcon } from './OlympusMap2D';
import { formatCountdownMs } from './GodSlayerView';

interface OlympusReminderBannerProps {
  reminders: OlympusReminder[];
  onGoToGodSlayer: () => void;
  onDefeatFrontier?: (nodeIndex: number) => void;
}

export const OlympusReminderBanner: React.FC<OlympusReminderBannerProps> = ({
  reminders,
  onGoToGodSlayer,
  onDefeatFrontier,
}) => {
  if (reminders.length === 0) return null;

  const primary = reminders[0];
  const targetClock = new Date(primary.scheduledTimeMs).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <section
      data-testid="olympus-main-reminder"
      aria-label="Mount Olympus 3-hour sub-task reminder"
      className="rounded-xl border border-[#B8863B] bg-[#191714] p-4 text-white shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15"
            style={{ backgroundColor: primary.god.primaryHex }}
          >
            <GodSigilIcon godId={primary.god.id} className="h-5 w-5 text-white" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#FBBF24]">
                <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Olympus 3-Hour Trial Reminder</span>
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#D49A45]">
                Node {primary.nodeIndex + 1} · +{primary.potentialXp} XP
              </span>
            </div>

            <p className="mt-1 truncate text-base font-bold text-white">
              Defeat {primary.god.name} — {primary.taskTitle}
            </p>

            <p className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-[#C8C0B5]">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#D49A45]" aria-hidden="true" />
                <span className="font-mono-tabular">
                  {primary.isOverdue
                    ? `Overdue by ${formatCountdownMs(primary.msUntilDue)} (was ${targetClock})`
                    : `Due in ${formatCountdownMs(primary.msUntilDue)} (${targetClock})`}
                </span>
              </span>
              {reminders.length > 1 && (
                <span className="text-[#ABA49B]">
                  +{reminders.length - 1} more trial{reminders.length - 1 === 1 ? '' : 's'} within 3h
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {primary.isNextFrontier && onDefeatFrontier && (
            <button
              type="button"
              onClick={() => onDefeatFrontier(primary.nodeIndex)}
              data-testid="reminder-slay-btn"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9E2A2B] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B23132] cursor-pointer"
            >
              <Swords className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Slay {primary.god.name}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onGoToGodSlayer}
            data-testid="reminder-open-godslayer-btn"
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#494238] bg-[#24211C] px-3.5 py-2 text-xs font-semibold text-[#F3D5A5] transition-colors hover:border-[#D49A45] hover:text-white cursor-pointer"
          >
            <span>Open Olympus Map</span>
          </button>
        </div>
      </div>
    </section>
  );
};
