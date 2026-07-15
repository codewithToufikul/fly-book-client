import React from "react";
import { computeBookStats } from "../../data/bookJourneyDemoData";
import { Users, Navigation, GitBranch, Clock, MapPin, BookOpen } from "lucide-react";

const StatCard = ({ icon: Icon, label, value, color, unit }) => (
  <div className={`rounded-2xl p-4 border border-base-300 bg-base-100 flex items-center gap-3 shadow-sm`}>
    <div
      className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
      style={{ backgroundColor: `${color}1a` }}
    >
      <Icon size={22} style={{ color }} />
    </div>
    <div>
      <p className="text-2xl font-extrabold text-base-content leading-tight">
        {value}
        {unit && <span className="text-sm font-medium text-base-content/50 ml-1">{unit}</span>}
      </p>
      <p className="text-xs text-base-content/50 font-medium">{label}</p>
    </div>
  </div>
);

const JourneyStatsCard = ({ book }) => {
  const stats = React.useMemo(() => computeBookStats(book), [book]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
      <StatCard
        icon={Users}
        label="মোট মালিক"
        value={stats.totalOwners}
        color="#6366f1"
        unit="জন"
      />
      <StatCard
        icon={Navigation}
        label="মোট দূরত্ব"
        value={stats.totalDistance}
        color="#10b981"
        unit="km"
      />
      <StatCard
        icon={GitBranch}
        label="হস্তান্তর"
        value={stats.totalTransactions}
        color="#f59e0b"
        unit="বার"
      />
      <StatCard
        icon={Clock}
        label="মোট দিন"
        value={stats.journeyDays}
        color="#ef4444"
        unit="দিন"
      />
      <StatCard
        icon={MapPin}
        label="শুরু"
        value={stats.firstOwner.location.split(",")[0]}
        color="#8b5cf6"
      />
      <StatCard
        icon={BookOpen}
        label="বর্তমান মালিক"
        value={stats.currentOwner.ownerName}
        color="#0ea5e9"
      />
    </div>
  );
};

export default JourneyStatsCard;
