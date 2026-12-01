import React, { useState } from "react";
import { FaApple, FaGooglePlay, FaMobileAlt, FaTimes } from "react-icons/fa";

const AppPromoHeader = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  const PLAY_STORE_URL =
    "https://play.google.com/store/apps/details?id=com.flybook&pcampaignid=web_share";
  const APP_STORE_URL =
    "https://apps.apple.com/us/app/flybook-connect-people-nearby/id6761653161";

  return (
    <div className="w-full bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-b border-indigo-500/30 shadow-md relative z-50">
      <div className="max-w-7xl mx-auto px-3 py-2 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left Branding / Tagline */}
        <div className="flex items-center gap-3 text-center md:text-left">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-md shadow-blue-500/30 shrink-0">
            <FaMobileAlt className="text-lg animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="font-bold text-sm bg-gradient-to-r from-blue-400 via-indigo-200 to-white bg-clip-text text-transparent">
                FlyBook & FlyConnect Apps
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Official
              </span>
            </div>
            <p className="text-xs text-gray-300 hidden sm:block">
              Download our mobile apps to connect nearby, read books, join channels & chat on the go!
            </p>
          </div>
        </div>

        {/* Right Download Badges */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Google Play Button */}
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 text-white px-3.5 py-1.5 rounded-xl border border-gray-700/80 shadow-md hover:shadow-indigo-500/20 transition-all duration-200 hover:-translate-y-0.5 group"
          >
            <FaGooglePlay className="text-lg text-emerald-400 group-hover:scale-110 transition-transform" />
            <div className="text-left leading-none">
              <div className="text-[9px] uppercase tracking-wider text-gray-400 font-medium">
                GET IT ON
              </div>
              <div className="text-xs font-semibold text-white tracking-wide">
                Google Play
              </div>
            </div>
          </a>

          {/* Apple App Store Button */}
          <a
            href={APP_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-3.5 py-1.5 rounded-xl border border-blue-400/30 shadow-md hover:shadow-blue-500/30 transition-all duration-200 hover:-translate-y-0.5 group"
          >
            <FaApple className="text-xl text-white group-hover:scale-110 transition-transform" />
            <div className="text-left leading-none">
              <div className="text-[9px] uppercase tracking-wider text-blue-200 font-medium">
                Download on the
              </div>
              <div className="text-xs font-semibold text-white tracking-wide">
                App Store
              </div>
            </div>
          </a>

          {/* Close button */}
          <button
            onClick={() => setIsVisible(false)}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-1"
            title="Dismiss banner"
          >
            <FaTimes className="text-xs" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppPromoHeader;
