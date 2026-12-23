import { Search } from "lucide-react";
import useAllFriends from "../../Hooks/useAllFriends";
import { Link } from "react-router";
import { useEffect, useState } from "react";
import { useSocket } from "../../contexts/SocketContext";

const HomeLeft = () => {
  const fnd = [1, 2, 4, 5, 6, 7, 8, 9, 10];
  const { allFriends, refetch: refetchFriends } = useAllFriends();
  const socket = useSocket(); // Use global socket
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  // Listen for user online/offline status using global socket
  useEffect(() => {
    if (!socket) return;

    // Listen for user online/offline status
    socket.on("userOnline", (data) => {
      setOnlineUsers(prev => new Set([...prev, data.userId]));
    });

    socket.on("userOffline", (data) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(data.userId);
        return newSet;
      });
    });

    return () => {
      socket.off("userOnline");
      socket.off("userOffline");
    };
  }, [socket]);

  return (
    <div className="sticky top-[84px] z-40 max-h-[calc(100vh-96px)] overflow-y-auto">
      <div className="fb-glass p-4">
        <div className="flex justify-between items-center px-2 pb-3 mb-2" style={{ borderBottom: "1px solid var(--fb-border)" }}>
          <h1 className="text-[15px] font-bold">Your Friends</h1>
          <Search size={17} style={{ color: "var(--fb-text-2)" }} />
        </div>
        <ul className="space-y-1">
          {allFriends.map((user) => {
            const online = onlineUsers.has(user._id) || user.isOnline;
            return (
              <li key={user._id}>
                <Link to={`/profile/${user._id}`} className="fb-friend">
                  <span className="relative shrink-0">
                    <img className="w-10 h-10 object-cover rounded-full" src={user.profileImage} alt="" />
                    <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${online ? "bg-green-500" : "bg-gray-400"}`} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold truncate">{user.name}</span>
                    <span className="block text-xs" style={{ color: "var(--fb-text-2)" }}>{online ? "Online now" : "Offline"}</span>
                  </span>
                  {online && <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default HomeLeft;
