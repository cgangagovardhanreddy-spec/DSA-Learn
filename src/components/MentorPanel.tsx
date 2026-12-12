import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { StepSnapshot } from '../types/dsa';

interface MentorPanelProps {
  snapshot: StepSnapshot;
  totalSteps: number;
}

export const MentorPanel: React.FC<MentorPanelProps> = ({ snapshot, totalSteps }) => {
  const variableEntries = snapshot.variables ? Object.entries(snapshot.variables) : [];

  return (
    <div className="flex min-h-[220px] flex-col bg-[#0F172A] lg:h-[42%] lg:min-h-[240px]">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          {/* Friendly Geometric Mentor Avatar */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="24" height="24" rx="7" fill="#1E293B" />
            <circle cx="9.2" cy="10.2" r="1.5" fill="#FBBF24" />
            <circle cx="14.8" cy="10.2" r="1.5" fill="#FBBF24" />
            <path
              d="M8.5 14.5C9.4 15.8 10.6 16.4 12 16.4C13.4 16.4 14.6 15.8 15.5 14.5"
              stroke="#34D399"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <h2 className="text-xs font-semibold text-slate-200">Mentor Guide</h2>
        </div>

        <span className="font-mono text-xs tabular-nums text-slate-400">
          Step {snapshot.stepIndex + 1} of {totalSteps}
        </span>
      </div>

      {/* Conversational Mentor Commentary Area */}
      <div className="custom-scrollbar flex flex-1 flex-col justify-between gap-4 overflow-y-auto p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={snapshot.stepIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-2.5"
          >
            <h3 className="font-display text-base font-bold tracking-tight text-slate-50">
              {snapshot.stepTitle}
            </h3>

            <p className="text-[15px] leading-relaxed text-slate-300">
              {snapshot.mentorExplanation}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Live Variable Watch Strip (Clean Unboxed Tabular Typography) */}
        {variableEntries.length > 0 && (
          <div className="border-t border-slate-800/80 pt-3.5">
            <div className="mb-1.5 text-[11px] font-medium text-slate-400">
              Current variables
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-xs tabular-nums">
              {variableEntries.map(([name, val], idx) => (
                <React.Fragment key={name}>
                  {idx > 0 && (
                    <span className="text-slate-700 select-none" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span className="text-slate-400">
                    {name}
                    <span className="mx-1 text-slate-600">=</span>
                    <strong className="font-semibold text-amber-300">{val}</strong>
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
