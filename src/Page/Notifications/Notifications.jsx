import React, { useEffect, lazy, Suspense } from "react";
// Remove these imports since we're lazy loading them
// import Navbar from "../../Components/Navbar/Navbar";
// import DownNav from "../../Components/DownNav/DownNav";
import useUser from "../../Hooks/useUser";
import { useQuery } from "@tanstack/react-query";
import usePublicAxios from "../../Hooks/usePublicAxios";
import toast from "react-hot-toast";
import { Link } from "react-router";

// Lazy load components
const Navbar = lazy(() => import("../../Components/Navbar/Navbar"));
const DownNav = lazy(() => import("../../Components/DownNav/DownNav"));

import { Bell, UserPlus, BookOpen, Gift, ArrowRightLeft, Clock, Ghost } from "lucide-react";

// Loading spinner component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-screen bg-gray-50/50">
    <div className="relative">
      <div className="h-20 w-20 rounded-full border-[6px] border-blue-50 border-t-blue-500 animate-spin shadow-lg"></div>
    </div>
  </div>
);

const Notifications = () => {
  const { user, isLoading: userLoading } = useUser();
  const axiosPublic = usePublicAxios();

  useEffect(() => {
    const markAsRead = async () => {
      if (!user?.id) return;
      try {
        await axiosPublic.put("/api/notifications/mark-read", {
          userId: user.id,
        });
        localStorage.removeItem("unreadNotificationCount");
        window.dispatchEvent(new CustomEvent('resetNotificationCount'));
      } catch (error) {
        console.error("Error marking notifications as read:", error);
      }
    };
    markAsRead();
  }, [user?.id, axiosPublic]);

  const {
    isLoading,
    data: notifications = [],
  } = useQuery({
    queryKey: ["notifyData", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const res = await axiosPublic.get(`/api/notifications/${user.id}`);
      return res.data.notifications || [];
    },
    enabled: !!user,
  });

  // Sort by timestamp (latest first)
  const sortedNotifications = [...notifications].sort((a, b) =>
    new Date(b.timestamp) - new Date(a.timestamp)
  );

  const getNotificationIcon = (type) => {
    switch (type) {
      case "fndReq": return <UserPlus className="w-5 h-5 text-blue-500" />;
      case "referral": return <Gift className="w-5 h-5 text-purple-500" />;
      case "bookReq":
      case "bookReqClO":
      case "bookReqTns":
      case "bookReqCl":
      case "bookReturn":
      case "bookReqAc":
      case "bookReqOnindo":
        return <BookOpen className="w-5 h-5 text-green-500" />;
      default: return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getNotificationLink = (notify) => {
    switch (notify.type) {
      case "fndReq":
      case "referral":
        return `/profile/${notify.senderId}`;
      case "bookReq":
        return "/my-library/book-request";
      case "bookReqClO":
        return `/library/${notify.senderId}/onindo`;
      case "bookReqTns":
        return `/my-onindo-library`;
      case "bookReqCl":
      case "bookReturn":
        return "/my-library";
      case "bookReqAc":
        return "/my-library/my-request";
      case "bookReqOnindo":
        return "/my-onindo-library/book-request";
      default:
        return "";
    }
  };

  if (isLoading || userLoading) {
    return <LoadingSpinner />;
  }

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <div className="min-h-screen bg-gray-50/50">
        <Navbar />
        <div className="max-w-[650px] mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">
                Notifications
              </h1>
              <p className="text-gray-500 text-sm font-medium mt-1">
                Stay updated with your latest activity
              </p>
            </div>
            <div className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center">
              <Bell className="w-6 h-6 text-blue-500" />
            </div>
          </div>

          <div className="space-y-3">
            {sortedNotifications.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                <Ghost className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-800">No notifications yet</h3>
                <p className="text-gray-500 text-sm mt-1">When you get updates, they'll appear here.</p>
              </div>
            ) : (
              sortedNotifications.map((notify, index) => (
                <Link
                  to={getNotificationLink(notify)}
                  key={index}
                  className="group flex items-center gap-4 p-4 bg-white hover:bg-gradient-to-r hover:from-white hover:to-blue-50/30 rounded-2xl border border-gray-100 hover:border-blue-100 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-gray-50 group-hover:ring-blue-100 transition-all">
                      <img
                        src={notify.senderProfile || "https://i.ibb.co/mcL9L2t/f10ff70a7155e5ab666bcdd1b45b726d.jpg"}
                        alt={notify.senderName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-xl shadow-lg border border-gray-50 flex items-center justify-center transform group-hover:scale-110 transition-transform">
                      {getNotificationIcon(notify.type)}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-0.5">
                      <h2 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                        {notify.senderName}
                      </h2>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap ml-2">
                        {new Date(notify.timestamp).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </span>
                    </div>
                    <p className="text-gray-600 text-[13px] line-clamp-2 leading-relaxed">
                      <span className="font-medium text-gray-800">
                        {notify.senderName.split(" ")[0]}
                      </span>{" "}
                      {notify.notifyText}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <Clock className="w-3 h-3 text-gray-300" />
                      <span className="text-[11px] text-gray-400 font-medium">
                        {new Date(notify.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="hidden sm:block opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                      <ArrowRightLeft className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
        <div className="mt-auto">
          <DownNav />
        </div>
      </div>
    </Suspense>
  );
};

export default Notifications;
