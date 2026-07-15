import React from "react";
import { computeBookStats } from "../../data/bookJourneyDemoData";

const STEP_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const JourneyTimeline = ({ book, onStepClick, activeStep }) => {
  const stats = React.useMemo(() => computeBookStats(book), [book]);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="p-4 border-b border-base-300">
        <h3 className="font-bold text-base text-base-content">যাত্রাপথ Timeline</h3>
        <p className="text-xs text-base-content/50 mt-0.5">
          {stats.totalOwners} জন মালিক • {stats.totalTransactions} বার হস্তান্তর
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <ol className="relative">
          {book.journey.map((point, idx) => {
            const isLast = idx === book.journey.length - 1;
            const isActive = activeStep === idx;
            const color = STEP_COLORS[idx % STEP_COLORS.length];
            const segDist = idx < book.journey.length - 1 ? stats.segmentDistances[idx] : null;

            return (
              <li key={idx} className="mb-0 ml-6">
                {/* Connector line */}
                {!isLast && (
                  <div
                    className="absolute left-[10px] top-0 w-0.5 h-full"
                    style={{
                      background: `linear-gradient(to bottom, ${STEP_COLORS[idx % STEP_COLORS.length]}, ${STEP_COLORS[(idx + 1) % STEP_COLORS.length]})`,
                      opacity: 0.35,
                    }}
                  />
                )}

                {/* Step circle */}
                <span
                  className="absolute -left-0 flex items-center justify-center w-5 h-5 rounded-full text-white text-[10px] font-bold ring-4 ring-base-100 cursor-pointer transition-transform hover:scale-110"
                  style={{ backgroundColor: color, top: "14px" }}
                  onClick={() => onStepClick(idx)}
                >
                  {idx + 1}
                </span>

                {/* Card */}
                <div
                  className={`ml-2 mb-4 p-3 rounded-xl border cursor-pointer transition-all duration-200 ${
                    isActive
                      ? "border-primary bg-primary/5 shadow-md"
                      : "border-base-300 bg-base-100 hover:border-primary/40 hover:bg-base-200"
                  }`}
                  onClick={() => onStepClick(idx)}
                >
                  <div className="flex items-center gap-2">
                    <img
                      src={point.ownerAvatar}
                      alt={point.ownerName}
                      className="w-9 h-9 rounded-full object-cover border-2"
                      style={{ borderColor: color }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-base-content truncate">
                        {point.ownerName}
                        {isLast && (
                          <span className="ml-1 text-[10px] bg-error text-white px-1.5 py-0.5 rounded-full">
                            Current
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-base-content/50 truncate">{point.location}</p>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-base-content/60">
                    <span>
                      📅{" "}
                      {new Date(point.transferDate).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    {segDist !== null && (
                      <span className="font-semibold" style={{ color }}>
                        ↓ {segDist} km
                      </span>
                    )}
                  </div>

                  {point.note && (
                    <p className="mt-1.5 text-[11px] italic text-base-content/40 border-t border-base-300 pt-1">
                      {point.note}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Total distance footer */}
      <div className="p-4 border-t border-base-300 bg-base-200 rounded-b-2xl">
        <div className="flex justify-between text-sm font-bold text-base-content">
          <span>মোট দূরত্ব</span>
          <span className="text-primary">{stats.totalDistance} km</span>
        </div>
        <div className="flex justify-between text-xs text-base-content/50 mt-1">
          <span>মোট সময়কাল</span>
          <span>{stats.journeyDays} দিন</span>
        </div>
      </div>
    </div>
  );
};

export default JourneyTimeline;
