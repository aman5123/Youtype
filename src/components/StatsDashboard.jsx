import React from 'react';
import { motion } from 'framer-motion';
import { useTypingStore } from '../store/useTypingStore';
import { 
  TrendingUp, 
  Percent, 
  Clock, 
  AlertOctagon,
  Award,
  Trash2,
  Calendar,
  Zap
} from 'lucide-react';

export default function StatsDashboard({ activeSession, onRestart }) {
  const { statsHistory, clearHistory } = useTypingStore();

  // If there's no active session to display, we'll show the overall history list!
  const hasActiveSession = activeSession && activeSession.secondLogs && activeSession.secondLogs.length > 0;
  
  // Render an SVG Chart for the active typing session
  const renderSVGChart = () => {
    if (!hasActiveSession) return null;

    const logs = activeSession.secondLogs;
    const width = 600;
    const height = 180;
    const padding = { top: 15, right: 20, bottom: 25, left: 35 };

    const totalSeconds = logs[logs.length - 1].second;
    const maxWpm = Math.max(...logs.map(l => Math.max(l.wpm, l.rawWpm)), 80);

    // Coordinate converters
    const getX = (sec) => padding.left + (sec / totalSeconds) * (width - padding.left - padding.right);
    const getY = (wpmVal) => padding.top + (1 - wpmVal / maxWpm) * (height - padding.top - padding.bottom);

    // Build SVG paths
    let wpmPath = '';
    let rawPath = '';
    let errorPoints = [];
    let lastErrors = 0;

    logs.forEach((log, index) => {
      const x = getX(log.second);
      const yWpm = getY(log.wpm);
      const yRaw = getY(log.rawWpm);

      if (index === 0) {
        wpmPath = `M ${x} ${yWpm}`;
        rawPath = `M ${x} ${yRaw}`;
      } else {
        wpmPath += ` L ${x} ${yWpm}`;
        rawPath += ` L ${x} ${yRaw}`;
      }

      // Check if error occurred in this second
      if (log.errors > lastErrors) {
        errorPoints.push({ x, y: yWpm, count: log.errors - lastErrors });
        lastErrors = log.errors;
      }
    });

    return (
      <div className="w-full bg-[rgba(10,10,10,0.4)] border border-[var(--glass-border)] rounded-2xl p-4 overflow-x-auto">
        <h4 className="text-xs font-semibold text-[var(--sub-color)] uppercase tracking-wider mb-4 flex items-center gap-2">
          <TrendingUp size={14} className="text-[var(--main-color)]" />
          Real-time Telemetry (WPM & Raw WPM vs Time)
        </h4>
        <div className="min-w-[550px] relative">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const yVal = ratio * maxWpm;
              const y = getY(yVal);
              return (
                <g key={i}>
                  <line 
                    x1={padding.left} 
                    y1={y} 
                    x2={width - padding.right} 
                    y2={y} 
                    stroke="rgba(255, 255, 255, 0.05)" 
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text 
                    x={padding.left - 10} 
                    y={y + 4} 
                    fill="var(--sub-color)" 
                    fontSize="10" 
                    textAnchor="end"
                    fontFamily="monospace"
                  >
                    {Math.round(yVal)}
                  </text>
                </g>
              );
            })}

            {/* Time labels */}
            {logs.filter((_, i) => i === 0 || i === Math.floor(logs.length / 2) || i === logs.length - 1).map((log, i) => {
              const x = getX(log.second);
              return (
                <g key={i}>
                  <line 
                    x1={x} 
                    y1={padding.top} 
                    x2={x} 
                    y2={height - padding.bottom} 
                    stroke="rgba(255, 255, 255, 0.03)" 
                    strokeWidth="1"
                  />
                  <text 
                    x={x} 
                    y={height - 8} 
                    fill="var(--sub-color)" 
                    fontSize="10" 
                    textAnchor="middle"
                    fontFamily="monospace"
                  >
                    {log.second}s
                  </text>
                </g>
              );
            })}

            {/* Area Fill under WPM */}
            {logs.length > 1 && (
              <path
                d={`${wpmPath} L ${getX(logs[logs.length-1].second)} ${getY(0)} L ${getX(logs[0].second)} ${getY(0)} Z`}
                fill="url(#wpmGradient)"
                opacity="0.1"
              />
            )}

            {/* Raw WPM Path (Dashed Sub Line) */}
            <path
              d={rawPath}
              fill="none"
              stroke="var(--sub-color)"
              strokeWidth="2"
              strokeDasharray="3 3"
              opacity="0.6"
            />

            {/* WPM Path (Thick Core Line) */}
            <path
              d={wpmPath}
              fill="none"
              stroke="var(--main-color)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glow)"
            />

            {/* Render Error Indicators (Red dots) */}
            {errorPoints.map((pt, i) => (
              <g key={i}>
                <circle 
                  cx={pt.x} 
                  cy={pt.y} 
                  r="4" 
                  fill="var(--error-color)" 
                  stroke="var(--bg-color)" 
                  strokeWidth="1"
                />
                <circle 
                  cx={pt.x} 
                  cy={pt.y} 
                  r="8" 
                  fill="var(--error-color)" 
                  opacity="0.25"
                  className="animate-ping"
                />
              </g>
            ))}

            {/* Definitions */}
            <defs>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <linearGradient id="wpmGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--main-color)" />
                <stop offset="100%" stopColor="var(--main-color)" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="flex gap-4 mt-2 justify-center text-xs text-[var(--sub-color)] font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[var(--main-color)] inline-block"></span> WPM
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t border-dashed border-[var(--sub-color)] inline-block"></span> Raw WPM
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-[var(--error-color)] rounded-full inline-block"></span> Mistakes
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-4 px-4 flex flex-col gap-8">
      
      {/* Active Session High-level HUD cards */}
      {hasActiveSession && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col gap-6"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* WPM Card */}
            <div className="glass-panel p-5 flex flex-col justify-between transition-all duration-300 hover:scale-[1.03] hover:border-[rgba(255,255,255,0.12)] hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)]">
              <div className="flex items-center justify-between text-[var(--sub-color)]">
                <span className="text-xs font-semibold uppercase tracking-wider">Net WPM</span>
                <Award size={18} className="text-[var(--main-color)] animate-pulse" />
              </div>
              <div className="mt-3">
                <span className="text-4xl md:text-5xl font-mono font-bold text-[var(--main-color)]">{activeSession.wpm}</span>
                <span className="text-xs text-[var(--sub-color)] ml-1 font-mono">wpm</span>
              </div>
            </div>

            {/* Accuracy Card */}
            <div className="glass-panel p-5 flex flex-col justify-between transition-all duration-300 hover:scale-[1.03] hover:border-[rgba(255,255,255,0.12)] hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)]">
              <div className="flex items-center justify-between text-[var(--sub-color)]">
                <span className="text-xs font-semibold uppercase tracking-wider">Accuracy</span>
                <Percent size={18} className="text-[var(--text-color)]" />
              </div>
              <div className="mt-3">
                <span className="text-4xl md:text-5xl font-mono font-bold text-[var(--text-color)]">{activeSession.accuracy}%</span>
              </div>
            </div>

            {/* Raw WPM Card */}
            <div className="glass-panel p-5 flex flex-col justify-between transition-all duration-300 hover:scale-[1.03] hover:border-[rgba(255,255,255,0.12)] hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)]">
              <div className="flex items-center justify-between text-[var(--sub-color)]">
                <span className="text-xs font-semibold uppercase tracking-wider">Raw WPM</span>
                <Zap size={18} className="text-[var(--sub-color)]" />
              </div>
              <div className="mt-3">
                <span className="text-4xl md:text-5xl font-mono font-bold text-[var(--sub-color)]">{activeSession.rawWpm}</span>
                <span className="text-xs text-[var(--sub-color)] ml-1 font-mono">raw</span>
              </div>
            </div>

            {/* Time / Error Breakdown */}
            <div className="glass-panel p-5 flex flex-col justify-between transition-all duration-300 hover:scale-[1.03] hover:border-[rgba(255,255,255,0.12)] hover:shadow-[0_15px_30px_rgba(0,0,0,0.4)]">
              <div className="flex items-center justify-between text-[var(--sub-color)]">
                <span className="text-xs font-semibold uppercase tracking-wider">Errors & Time</span>
                <AlertOctagon size={18} className="text-[var(--error-color)]" />
              </div>
              <div className="mt-3 flex items-baseline gap-4">
                <div>
                  <span className="text-3xl font-mono font-bold text-[var(--error-color)]">{activeSession.errors}</span>
                  <span className="text-[10px] text-[var(--sub-color)] block uppercase">typos</span>
                </div>
                <div className="border-l border-[var(--glass-border)] pl-4">
                  <span className="text-3xl font-mono font-bold text-[var(--text-color)]">{activeSession.duration}s</span>
                  <span className="text-[10px] text-[var(--sub-color)] block uppercase">time</span>
                </div>
              </div>
            </div>

          </div>

          {/* SVG Chart display */}
          {renderSVGChart()}

          {/* Action buttons */}
          <div className="flex justify-center mt-2">
            <button
              onClick={onRestart}
              className="px-8 py-3 bg-[var(--main-color)] text-[var(--bg-color)] font-bold rounded-xl shadow-lg hover:shadow-[var(--main-color)] hover:shadow-md transition-all cursor-pointer font-sans transform hover:-translate-y-0.5"
            >
              Start New Practice Session
            </button>
          </div>
        </motion.div>
      )}

      {/* Historical Stats logs */}
      <div className="glass-panel p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-[var(--text-color)]">Telemetry Log History</h3>
            <p className="text-xs text-[var(--sub-color)]">Track your progression over the last 100 sessions</p>
          </div>
          {statsHistory.length > 0 && (
            <button
              onClick={clearHistory}
              className="flex items-center gap-1.5 text-xs text-[var(--error-color)] hover:bg-[rgba(202,71,84,0.08)] border border-[rgba(202,71,84,0.2)] px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              <Trash2 size={13} />
              Clear Log
            </button>
          )}
        </div>

        {statsHistory.length === 0 ? (
          <div className="py-12 border border-dashed border-[var(--glass-border)] rounded-xl flex flex-col items-center justify-center text-center">
            <Award size={36} className="text-[var(--sub-color)] mb-2" />
            <p className="text-sm font-semibold text-[var(--text-color)]">No telemetry data recorded yet</p>
            <p className="text-xs text-[var(--sub-color)] max-w-sm mt-1">Complete a typing session to see detailed speed and accuracy history logs here!</p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-[var(--glass-border)] rounded-xl">
            <table className="w-full text-left border-collapse text-xs md:text-sm font-mono">
              <thead>
                <tr className="bg-[rgba(255,255,255,0.02)] border-b border-[var(--glass-border)] text-[var(--sub-color)]">
                  <th className="px-4 py-3 font-semibold">Rank</th>
                  <th className="px-4 py-3 font-semibold">Net Speed</th>
                  <th className="px-4 py-3 font-semibold">Accuracy</th>
                  <th className="px-4 py-3 font-semibold">Keystrokes</th>
                  <th className="px-4 py-3 font-semibold">Duration</th>
                  <th className="px-4 py-3 font-semibold flex items-center gap-1"><Calendar size={13} /> Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--glass-border)] text-[var(--text-color)]">
                {statsHistory.map((session, index) => (
                  <tr key={session.id} className="hover:bg-[rgba(255,255,255,0.01)] transition-all">
                    <td className="px-4 py-3 font-semibold text-[var(--sub-color)]">#{statsHistory.length - index}</td>
                    <td className="px-4 py-3 font-bold text-[var(--main-color)]">{session.wpm} WPM</td>
                    <td className="px-4 py-3">{session.accuracy}%</td>
                    <td className="px-4 py-3 text-[var(--sub-color)]">
                      {session.keypresses || (session.wpm * 5)} keys ({session.errors || 0} err)
                    </td>
                    <td className="px-4 py-3">{session.duration}s</td>
                    <td className="px-4 py-3 text-[var(--sub-color)]">
                      {new Date(session.timestamp).toLocaleDateString()} {new Date(session.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
