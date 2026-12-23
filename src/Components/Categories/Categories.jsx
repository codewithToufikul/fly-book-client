import useUser from "../../Hooks/useUser";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  Home, Users, BookOpen, UsersRound, ShoppingBag, MapPin, GraduationCap,
  Radio, HeartHandshake, Briefcase, Headphones, BookHeart, Building2,
  ShieldAlert, Settings, LifeBuoy, Info, ShieldCheck, FileWarning,
  ScrollText, LogOut,
} from "lucide-react";

const Categories = () => {
  const { user, loading: isLoading } = useUser();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen justify-center lg:hidden items-center">
        <span className="loading loading-dots loading-lg"></span>
      </div>
    );
  }

  const handleLogout = () => {
    localStorage.clear();
    queryClient.clear();
    navigate("/login");
    setTimeout(() => window.location.reload(), 100);
  };
  const handleUpcoming = () => toast.error("Features Upcoming !");

  const items = [
    { to: "/", label: "Home", Icon: Home, active: true },
    { to: "/peoples", label: "Friends", Icon: Users },
    { to: "my-library", label: "Library", Icon: BookOpen },
    { to: "/community", label: "Community", Icon: UsersRound },
    { to: "/marketplace", label: "Market Place", Icon: ShoppingBag },
    { to: "/nearby-books", label: "Nearby Books", Icon: MapPin },
    { to: "/e-learning", label: "E-Learning", Icon: GraduationCap },
    { to: "/channels", label: "Channels", Icon: Radio },
    { to: "/social-responsibility", label: "Social Responsibility", Icon: HeartHandshake },
    { to: "/jobs", label: "Jobs", Icon: Briefcase },
    { to: "/audio-book", label: "Audio Book", Icon: Headphones },
    { label: "Donate Your Book", Icon: BookHeart, onClick: handleUpcoming },
    { to: "/organizations", label: "Organizations", Icon: Building2 },
    { label: "Breach of Contract", Icon: ShieldAlert, onClick: handleUpcoming },
    { label: "Settings", Icon: Settings, onClick: handleUpcoming },
    { to: "/contact-us", label: "Contact Us", Icon: LifeBuoy },
    { to: "/about-us", label: "About Us", Icon: Info },
    { to: "/privacy-policy", label: "Privacy Policy", Icon: ShieldCheck },
    { label: "Disclaimer", Icon: FileWarning, onClick: handleUpcoming },
    { to: "/terms-conditions", label: "Terms and Conditions", Icon: ScrollText },
  ];

  return (
    <div className="max-h-[calc(100vh-110px)] sticky top-[92px] z-40 overflow-y-auto hidden lg:block">
      <div className="fb-glass p-4">
        {user ? (
          <Link to={"/my-profile"} className="flex items-center gap-3 px-2 pb-4 mb-3" style={{ borderBottom: "1px solid var(--fb-border)" }}>
            <img
              className="w-11 h-11 object-cover rounded-full"
              src={user?.profileImage || "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"}
              alt=""
            />
            <span className="min-w-0">
              <span className="block text-[15px] font-bold truncate">{user.name}</span>
              <span className="block text-xs truncate" style={{ color: "var(--fb-text-2)" }}>
                {user?.username ? `@${user.username}` : "View profile"}
              </span>
            </span>
          </Link>
        ) : (
          <Link
            to={"/login"}
            className="block text-center text-white font-semibold rounded-xl text-sm px-5 py-2.5 mb-3"
            style={{ background: "var(--fb-primary)" }}
          >
            Login Now
          </Link>
        )}
        <ul className="space-y-1">
          {items.map(({ to, label, Icon, active, onClick }) => (
            <li key={label}>
              {to ? (
                <Link to={to} className={`fb-side-item ${active ? "fb-side-active" : ""}`}>
                  <Icon /> {label}
                </Link>
              ) : (
                <button type="button" onClick={onClick} className="fb-side-item text-left">
                  <Icon /> {label}
                </button>
              )}
            </li>
          ))}
          {user && (
            <li>
              <button type="button" onClick={handleLogout} className="fb-side-item text-left">
                <LogOut /> Log Out
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default Categories;
