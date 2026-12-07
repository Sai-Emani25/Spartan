import React from 'react';
import {
  Anchor,
  Check,
  Crown,
  Flame,
  Hammer,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  Shield,
  Skull,
  Sun,
  Swords,
  Wind,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { OlympusGodId, OlympusNode } from '../types/spartan';
import {
  calculateOlympusNodeXp,
  getOlympusGod,
  OLYMPUS_REMINDER_WINDOW_MS,
} from '../utils/spartanLogic';

interface OlympusMap2DProps {
  nodes: OlympusNode[];
  frontierIndex: number; // -1 in setup preview or when all completed/failed
  selectedIndex: number;
  rapidActive: boolean;
  isHardMode?: boolean;
  isChainsOfHades?: boolean;
  summitRewardXp: number;
  summitConquered: boolean;
  nowMs: number;
  isFullscreen?: boolean;
  cameraMode?: 'closeup' | 'overview';
  onSelectNode: (index: number) => void;
  onToggleFullscreen?: () => void;
  onToggleCameraMode?: () => void;
}

interface Point {
  x: number;
  y: number;
}

const VIEW_W = 800;
const VIEW_H = 520;

function computeMountainNodePoints(count: number): Point[] {
  const safeCount = Math.max(3, Math.min(10, count));
  const points: Point[] = [];
  const startY = 422;
  const endY = 104;

  for (let i = 0; i < safeCount; i++) {
    const t = safeCount === 1 ? 1 : i / (safeCount - 1);
    const y = Math.round(startY - t * (startY - endY));

    let x: number;
    if (i === safeCount - 1) {
      x = 400;
    } else {
      const waveAmplitude = 215 * (1 - t * 0.48);
      const direction = i % 2 === 0 ? -1 : 1;
      const centerDrift = Math.sin(t * Math.PI * 1.1) * 28;
      x = Math.round(400 + direction * waveAmplitude * 0.72 + centerDrift);
    }

    points.push({ x, y });
  }
  return points;
}

function buildSmoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midY = (prev.y + curr.y) / 2;
    d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export function getSectionAtmosphere(nodeIndex: number, totalNodes: number, godId: OlympusGodId): {
  regionName: string;
  skyTop: string;
  skyBottom: string;
  auraHex: string;
} {
  const ratio = totalNodes <= 1 ? 1 : nodeIndex / (totalNodes - 1);
  const god = getOlympusGod(godId);
  if (ratio >= 0.85) {
    return {
      regionName: 'Olympus Summit · Celestial Throne',
      skyTop: '#0A1024',
      skyBottom: '#332517',
      auraHex: god.accentHex,
    };
  }
  if (ratio >= 0.5) {
    return {
      regionName: 'Upper Crags · Cloud Citadel',
      skyTop: '#131626',
      skyBottom: '#2B2220',
      auraHex: god.accentHex,
    };
  }
  if (ratio >= 0.25) {
    return {
      regionName: 'Bronze Cliffs · Watchfire Pass',
      skyTop: '#161722',
      skyBottom: '#35281F',
      auraHex: god.accentHex,
    };
  }
  return {
    regionName: 'Aegean Foothills · Trailhead',
    skyTop: '#111622',
    skyBottom: '#382B20',
    auraHex: god.accentHex,
  };
}

export function GodSigilIcon({
  godId,
  className = 'h-4 w-4',
}: {
  godId: OlympusGodId;
  className?: string;
}) {
  switch (godId) {
    case 'zeus':
      return <Zap className={className} aria-hidden="true" />;
    case 'poseidon':
      return <Anchor className={className} aria-hidden="true" />;
    case 'hades':
      return <Skull className={className} aria-hidden="true" />;
    case 'ares':
      return <Swords className={className} aria-hidden="true" />;
    case 'athena':
      return <Shield className={className} aria-hidden="true" />;
    case 'apollo':
      return <Sun className={className} aria-hidden="true" />;
    case 'artemis':
      return <Moon className={className} aria-hidden="true" />;
    case 'hephaestus':
      return <Hammer className={className} aria-hidden="true" />;
    case 'hera':
      return <Crown className={className} aria-hidden="true" />;
    case 'hermes':
    default:
      return <Wind className={className} aria-hidden="true" />;
  }
}

export const OlympusMap2D: React.FC<OlympusMap2DProps> = ({
  nodes,
  frontierIndex,
  selectedIndex,
  rapidActive,
  isHardMode = false,
  isChainsOfHades = false,
  summitRewardXp,
  summitConquered,
  nowMs,
  isFullscreen = false,
  cameraMode = 'overview',
  onSelectNode,
  onToggleFullscreen,
  onToggleCameraMode,
}) => {
  const points = computeMountainNodePoints(nodes.length);
  const fullPath = buildSmoothPath(points);

  const completedCount = nodes.filter((n) => n.completed).length;
  const progressEndIndex = summitConquered
    ? points.length - 1
    : frontierIndex >= 0
      ? frontierIndex
      : 0;
  const activePath = buildSmoothPath(points.slice(0, Math.max(1, progressEndIndex + 1)));

  const focusIdx = Math.max(0, Math.min(points.length - 1, selectedIndex));
  const focusPt = points[focusIdx] || { x: 400, y: 260 };
  const focusNode = nodes[focusIdx] || nodes[0];
  const atmosphere = getSectionAtmosphere(
    focusIdx,
    nodes.length,
    focusNode?.godId || 'hermes'
  );

  // Close-up camera transform: smoothly zoom into the selected mountain section
  const isCloseUp = cameraMode === 'closeup';
  const zoomScale = isCloseUp ? 1.78 : 1;
  const focusLeftPct = (focusPt.x / VIEW_W) * 100;
  const focusTopPct = (focusPt.y / VIEW_H) * 100;
  // Clamp origin comfortably so foothills and summit stay cleanly framed
  const clampedOriginX = Math.max(24, Math.min(76, focusLeftPct));
  const clampedOriginY = Math.max(20, Math.min(78, focusTopPct));

  return (
    <div
      data-testid="olympus-2d-map"
      data-camera-mode={cameraMode}
      className={`relative flex flex-col overflow-hidden border border-[#2D2A26] bg-[#14151B] text-white ${
        isFullscreen ? 'h-full w-full rounded-none border-0' : 'rounded-xl shadow-sm'
      }`}
    >
      {/* Top Map HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B2926] bg-[#191714]/95 px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D49A45]">
              {isCloseUp ? atmosphere.regionName : '2D Olympus Ascent Map'}
            </span>
            {isHardMode && (
              <span className="font-mono-tabular text-[11px] font-bold text-[#F87171]">
                · Hard Mode
              </span>
            )}
            {isChainsOfHades && (
              <span className="font-mono-tabular text-[11px] font-bold text-[#C084FC]">
                · Chains of Hades
              </span>
            )}
          </div>
          <p className="font-display text-lg font-bold text-white">
            {summitConquered
              ? 'Mount Olympus Conquered'
              : frontierIndex >= 0 && nodes[frontierIndex]
                ? `Next Boss: ${getOlympusGod(nodes[frontierIndex].godId).name} (Node ${frontierIndex + 1}/${nodes.length})`
                : `${nodes.length} Divine Guardians Configured`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4 text-right">
            <div>
              <p className="font-mono-tabular text-sm font-bold text-[#F3D5A5]">
                {completedCount}/{nodes.length}
              </p>
              <p className="text-[10px] text-[#ABA49B]">Gods Slain</p>
            </div>
            <div>
              <p className="font-mono-tabular text-sm font-bold text-[#4ADE80]">
                +{summitRewardXp.toLocaleString()} XP
              </p>
              <p className="text-[10px] text-[#ABA49B]">Summit Reward</p>
            </div>
          </div>

          {onToggleCameraMode && (
            <button
              type="button"
              onClick={onToggleCameraMode}
              data-testid="olympus-camera-toggle"
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#3E3932] bg-[#24211D] px-2.5 py-1.5 text-xs font-semibold text-[#EAE4DA] transition-colors hover:border-[#D49A45] hover:text-white cursor-pointer"
            >
              {isCloseUp ? (
                <>
                  <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Overview</span>
                </>
              ) : (
                <>
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Close-Up</span>
                </>
              )}
            </button>
          )}

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              data-testid="olympus-fullscreen-toggle"
              aria-label={isFullscreen ? 'Exit fullscreen Olympus map' : 'Open fullscreen Olympus map'}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#3E3932] bg-[#24211D] px-2.5 py-1.5 text-xs font-semibold text-[#EAE4DA] transition-colors hover:border-[#D49A45] hover:text-white cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Minimize</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Full Map</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Interactive 2D Illustrated Mount Olympus Canvas with Close-Up Camera Pan/Zoom */}
      <div
        className={`relative w-full select-none overflow-hidden bg-[#141720] ${
          isFullscreen ? 'flex-1 min-h-[380px]' : 'aspect-[800/520]'
        }`}
      >
        <div
          className="relative h-full w-full transition-transform duration-500 ease-out"
          style={{
            transformOrigin: `${clampedOriginX}% ${clampedOriginY}%`,
            transform: `scale(${zoomScale})`,
          }}
        >
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            role="img"
            aria-label="2D Mount Olympus climb map showing divine bosses along the mountain trail"
          >
            <defs>
              <linearGradient id="olympusSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={atmosphere.skyTop} />
                <stop offset="52%" stopColor="#1E1C24" />
                <stop offset="100%" stopColor={atmosphere.skyBottom} />
              </linearGradient>
              <linearGradient id="olympusPeak" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#655B50" />
                <stop offset="35%" stopColor="#352F29" />
                <stop offset="100%" stopColor="#191613" />
              </linearGradient>
              <linearGradient id="olympusSnow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F2ECE1" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#9C9283" stopOpacity="0.1" />
              </linearGradient>
              <radialGradient id="summitGlow" cx="50%" cy="18%" r="44%">
                <stop
                  offset="0%"
                  stopColor={summitConquered ? '#22C55E' : isChainsOfHades ? '#A855F7' : '#D49A45'}
                  stopOpacity="0.38"
                />
                <stop offset="100%" stopColor="#141720" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="sectionFocusGlow" cx={`${focusLeftPct}%`} cy={`${focusTopPct}%`} r="24%">
                <stop offset="0%" stopColor={atmosphere.auraHex} stopOpacity="0.34" />
                <stop offset="100%" stopColor={atmosphere.auraHex} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Atmospheric Sky & Sunbeams */}
            <rect width={VIEW_W} height={VIEW_H} fill="url(#olympusSky)" />
            <rect width={VIEW_W} height={VIEW_H} fill="url(#summitGlow)" />
            <rect width={VIEW_W} height={VIEW_H} fill="url(#sectionFocusGlow)" />

            {/* Celestial Light Rays from Olympus Summit */}
            <polygon points="400,60 220,0 320,0" fill="#F9D65C" opacity="0.06" />
            <polygon points="400,60 470,0 585,0" fill="#F9D65C" opacity="0.06" />
            <polygon points="400,60 80,140 160,180" fill="#D49A45" opacity="0.04" />
            <polygon points="400,60 720,140 640,180" fill="#D49A45" opacity="0.04" />

            {/* Distant Stars */}
            {[
              [86, 48, 1.4],
              [164, 82, 1.1],
              [238, 38, 1.5],
              [562, 42, 1.4],
              [638, 76, 1.2],
              [718, 52, 1.6],
              [115, 134, 1.1],
              [682, 130, 1.1],
              [312, 26, 1.3],
              [492, 29, 1.3],
            ].map(([cx, cy, r], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={r} fill="#F3E5C8" opacity="0.6" />
            ))}

            {/* Distant Mountain Ridges */}
            <polygon points="0,520 0,340 155,220 295,315 445,215 620,300 800,240 800,520" fill="#1C1A20" />
            <polygon points="0,520 75,415 245,320 400,295 570,335 725,405 800,375 800,520" fill="#231F1D" />

            {/* Aegean Sea / Foothill Mist at bottom */}
            <path
              d="M 0 492 Q 120 476 240 492 T 480 492 T 720 492 L 800 492 L 800 520 L 0 520 Z"
              fill="#193347"
              opacity="0.55"
            />

            {/* Main Mount Olympus Massif */}
            <polygon
              points="46,520 185,322 275,215 340,118 400,76 460,118 525,215 615,322 754,520"
              fill="url(#olympusPeak)"
              stroke={isChainsOfHades ? '#6D3D88' : '#4C4339'}
              strokeWidth="1.5"
            />

            {/* Shadowed Ridge & Gorge Crags */}
            <polygon
              points="400,76 340,118 292,208 355,245 385,355 400,520 535,520 495,335 525,215 460,118"
              fill="#26211D"
              opacity="0.62"
            />
            <polygon points="400,76 355,112 378,136 400,118 424,136 445,112" fill="url(#olympusSnow)" />

            {/* Underworld Glowing Fissures when Chains of Hades is Active */}
            {isChainsOfHades && (
              <g opacity="0.65">
                <path
                  d="M 225 460 L 260 412 L 245 375 L 285 335"
                  fill="none"
                  stroke="#A855F7"
                  strokeWidth="2.5"
                />
                <path
                  d="M 575 450 L 535 395 L 550 355 L 510 315"
                  fill="none"
                  stroke="#C084FC"
                  strokeWidth="2.2"
                />
              </g>
            )}

            {/* Lightning Bolt Arcs near Summit */}
            <path
              d="M 308 72 L 328 96 L 315 104 L 336 126"
              fill="none"
              stroke="#FACC15"
              strokeWidth="1.6"
              opacity="0.45"
            />
            <path
              d="M 492 70 L 474 96 L 486 105 L 464 128"
              fill="none"
              stroke="#FACC15"
              strokeWidth="1.6"
              opacity="0.45"
            />

            {/* Marble Parthenon Temple at the Summit */}
            <g transform="translate(362, 34)">
              <rect x="4" y="34" width="68" height="7" rx="1" fill="#C9B99F" />
              <rect x="10" y="16" width="5" height="18" fill="#DFD4C0" />
              <rect x="23" y="16" width="5" height="18" fill="#DFD4C0" />
              <rect x="36" y="16" width="5" height="18" fill="#DFD4C0" />
              <rect x="49" y="16" width="5" height="18" fill="#DFD4C0" />
              <rect x="61" y="16" width="5" height="18" fill="#DFD4C0" />
              <polygon points="0,16 38,0 76,16" fill="#D49A45" stroke="#F3D5A5" strokeWidth="1" />
            </g>

            {/* Shrine Columns & Torch Glows along each Node Section */}
            {points.map((pt, idx) => (
              <g key={`shrine-${idx}`} transform={`translate(${pt.x - 18}, ${pt.y + 8})`} opacity="0.55">
                <rect x="0" y="8" width="36" height="4" rx="1" fill="#8C7E6D" />
                <rect x="3" y="-6" width="3" height="14" fill="#B5A794" />
                <rect x="30" y="-6" width="3" height="14" fill="#B5A794" />
              </g>
            ))}

            {/* Drifting Mist Bands */}
            <ellipse cx="185" cy="282" rx="125" ry="16" fill="#D6CFC2" opacity="0.07" />
            <ellipse cx="615" cy="240" rx="130" ry="15" fill="#D6CFC2" opacity="0.07" />
            <ellipse cx="400" cy="402" rx="220" ry="20" fill="#D6CFC2" opacity="0.06" />

            {/* Planned Foothill-to-Summit Trail */}
            <path
              d={fullPath}
              fill="none"
              stroke="#595047"
              strokeWidth="5"
              strokeDasharray="8 8"
              strokeLinecap="round"
            />

            {/* Conquered / Active Frontier Trail */}
            {points.length > 1 && (
              <path
                d={activePath}
                fill="none"
                stroke={summitConquered ? '#22C55E' : isChainsOfHades ? '#C084FC' : '#D49A45'}
                strokeWidth="5"
                strokeLinecap="round"
              />
            )}

            {/* Elevation Labels (Overview only so zoomed edges stay clean) */}
            {!isCloseUp && (
              <>
                <text x="24" y="476" fill="#9A9185" fontSize="11" fontWeight="600">
                  AEGEAN FOOTHILLS · START
                </text>
                <text x="24" y="36" fill="#D49A45" fontSize="11" fontWeight="700">
                  SUMMIT THRONE OF OLYMPUS
                </text>
              </>
            )}
          </svg>

          {/* Interactive HTML/Overlay Boss Nodes */}
          {nodes.map((node, idx) => {
            const pt = points[idx];
            if (!pt) return null;
            const god = getOlympusGod(node.godId);
            const isFrontier = idx === frontierIndex;
            const isSelected = idx === selectedIndex;
            const isLockedAhead = frontierIndex >= 0 && idx > frontierIndex && !node.completed;
            const xpInfo = calculateOlympusNodeXp(
              node.godId,
              idx,
              isFrontier && rapidActive,
              isHardMode
            );
            const msUntilDue = node.scheduledTimeMs - nowMs;
            const isWithinThreeHours =
              !node.completed && frontierIndex >= 0 && msUntilDue <= OLYMPUS_REMINDER_WINDOW_MS;

            const leftPct = (pt.x / VIEW_W) * 100;
            const topPct = (pt.y / VIEW_H) * 100;
            const labelOnLeft = pt.x > 460;

            return (
              <div
                key={`${idx}-${node.godId}`}
                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <button
                  type="button"
                  onClick={() => onSelectNode(idx)}
                  data-testid={`olympus-map-node-${idx}`}
                  aria-label={`Node ${idx + 1}: ${god.name} (${node.taskTitle}) — ${xpInfo.totalXp} XP`}
                  className={`group relative flex h-11 w-11 items-center justify-center rounded-full border-2 transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3D5A5] ${
                    isSelected
                      ? 'scale-110 ring-2 ring-[#F3D5A5] ring-offset-2 ring-offset-[#191714]'
                      : 'hover:scale-105'
                  }`}
                  style={{
                    backgroundColor: node.completed
                      ? '#166534'
                      : isLockedAhead
                        ? '#25221E'
                        : god.primaryHex,
                    borderColor: node.completed
                      ? '#4ADE80'
                      : isFrontier
                        ? '#FACC15'
                        : isLockedAhead
                          ? '#5A534A'
                          : god.accentHex,
                  }}
                >
                  {node.completed ? (
                    <Check className="h-5 w-5 text-white" aria-hidden="true" />
                  ) : isLockedAhead ? (
                    <Lock className="h-4 w-4 text-[#B5AEA4]" aria-hidden="true" />
                  ) : (
                    <GodSigilIcon godId={god.id} className="h-5 w-5 text-white" />
                  )}

                  <span className="font-mono-tabular absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-[#191714] bg-[#191714] px-1 text-[10px] font-bold text-[#F3D5A5]">
                    {idx + 1}
                  </span>

                  {isWithinThreeHours && (
                    <span
                      title="Due within 3 hours"
                      className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border border-[#191714] bg-[#F59E0B]"
                    />
                  )}
                </button>

                <div
                  onClick={() => onSelectNode(idx)}
                  className={`pointer-events-auto absolute top-1/2 hidden -translate-y-1/2 cursor-pointer rounded-md border px-2 py-1 text-[11px] leading-tight shadow-md sm:block ${
                    labelOnLeft ? 'right-13 text-right' : 'left-13 text-left'
                  } ${
                    isFrontier
                      ? 'border-[#D49A45] bg-[#191714]/95 text-white'
                      : node.completed
                        ? 'border-[#2E6B47] bg-[#14251B]/90 text-[#B9F6CA]'
                        : 'border-[#3A352E] bg-[#191714]/88 text-[#EAE4DA]'
                  }`}
                  style={{ minWidth: '128px', maxWidth: '178px' }}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="truncate font-bold">{god.name}</span>
                    <span className="font-mono-tabular shrink-0 text-[10px] font-semibold text-[#F3D5A5]">
                      {node.completed ? `+${node.xpEarned}` : `${xpInfo.totalXp} XP`}
                    </span>
                  </div>
                  <p className="truncate text-[10px] text-[#B8B0A4]">{node.taskTitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2B2926] bg-[#191714] px-4 py-2.5 text-xs text-[#C2BAB0]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FACC15]" />
            <span>Active Boss</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
            <span>Slain</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#5A534A]" />
            <span>Locked Ahead</span>
          </span>
          {rapidActive && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#F59E0B]">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rapid Slayer Combo Active</span>
            </span>
          )}
        </div>
        <span className="text-[11px] text-[#9A9185]">
          {isCloseUp ? 'Close-Up camera locked onto active mountain shrine' : 'Click any node to zoom & inspect'}
        </span>
      </div>
    </div>
  );
};
