import {
  useState,
  useEffect,
  lazy,
  Suspense,
  useRef,
  useCallback,
} from "react";
import Navbar from "../../Components/Navbar/Navbar";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Share2, MessageCircle, Image as ImageIcon, BookOpen, PenLine } from "lucide-react";
import useUser from "../../Hooks/useUser";
import usePublicAxios from "../../Hooks/usePublicAxios";
import toast from "react-hot-toast";
import { Link } from "react-router";
import logoFlybook from "../../assets/logo.png";
import useCategories from "../../Hooks/useCategories";
import Linkify from "react-linkify";
import { franc } from "franc-min";
import ChatBotButton from "../../Components/ChatBotButton/ChatBotButton";

const Categories = lazy(() => import("../../Components/Categories/Categories"));
const HomeLeft = lazy(() => import("../../Components/HomeLeft/HomeLeft"));
const DownNav = lazy(() => import("../../Components/DownNav/DownNav"));

const Home = () => {
  const { user, loading: isLoading } = useUser();
  const {
    categories,
    isLoading: categoriesLoading,
    isError,
    error: categoriesError,
  } = useCategories();
  const axiosPublic = usePublicAxios();
  const [expandedPosts, setExpandedPosts] = useState({});
  const [showNav, setShowNav] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [likingPosts, setLikingPosts] = useState({});
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [visiblePosts, setVisiblePosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const observer = useRef();
  const POSTS_PER_PAGE = 5;
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [postLikes, setPostLikes] = useState({});
  const queryClient = useQueryClient();
  const [userCountry, setUserCountry] = useState("");
  const [targetLang, setTargetLang] = useState(() => {
    try {
      return navigator.language.split("-")[0] || "en";
    } catch {
      return "en";
    }
  });
  const [translatedTexts, setTranslatedTexts] = useState({});
  const [showTranslates, setShowTranslates] = useState({});
  const [tLoadings, setTLoadings] = useState({});

  // CSS styles for translation loading animation
  const loadingTextStyle = {
    display: 'inline-block',
    background: 'linear-gradient(90deg, #4b6cb7 0%, #182848 50%, #4b6cb7 100%)',
    backgroundSize: '200% auto',
    color: 'transparent',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    animation: 'shine 1.5s ease-in-out infinite',
    fontWeight: 'bold',
    padding: '4px 8px',
    borderRadius: '4px'
  };

  const keyframes = `
    @keyframes shine {
      to {
        background-position: 200% center;
      }
    }
  `;

  useEffect(() => {
    // Add keyframes to document
    const style = document.createElement('style');
    style.textContent = keyframes;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  const {
    isLoading: dataLoading,
    error,
    data,
    refetch,
  } = useQuery({
    queryKey: ["adminPostData", activeCategory],
    queryFn: async () => {
      try {
        setCategoryLoading(true);

        const url =
          activeCategory === "All"
            ? "https://api.flybook.com.bd/all-home-books"
            : `https://api.flybook.com.bd/all-home-books?category=${activeCategory}`;

        // Add timeout to prevent infinite loading (reduced to 8 seconds for faster response)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000); // 8 second timeout

        let res;
        try {
          res = await fetch(url, {
            signal: controller.signal,
            headers: {
              'Accept': 'application/json',
            },
            // Add cache control
            cache: 'no-cache',
          });
          clearTimeout(timeoutId);
        } catch (fetchError) {
          clearTimeout(timeoutId);
          if (fetchError.name === 'AbortError') {
            throw new Error('Request timeout - server took too long to respond. Please check your connection.');
          }
          throw fetchError;
        }

        if (!res.ok) {
          // If server returns error, try to return cached data
          const cachedData = queryClient.getQueryData(["adminPostData", activeCategory]);
          if (cachedData && Array.isArray(cachedData) && cachedData.length > 0) {
            console.warn(`API error ${res.status} - returning cached data`);
            return cachedData;
          }
          console.error(`API error: ${res.status} ${res.statusText}`);
          return [];
        }

        const data = await res.json();

        // Validate data is an array
        if (!Array.isArray(data)) {

          return [];
        }

        // Debug: Log first post to see structure
        if (data.length > 0) {

        }

        // Data is already sorted by backend, use it directly
        // Only do client-side sort if needed (fallback)
        let sortedData = data;

        // If data has date/time fields, ensure proper sorting
        if (data.length > 0 && (data[0].date || data[0].createdAt)) {
          sortedData = [...data].sort((a, b) => {
            try {
              // Prefer createdAt if available (faster)
              if (a.createdAt && b.createdAt) {
                return new Date(b.createdAt) - new Date(a.createdAt);
              }

              // Fallback to date/time parsing
              const dateA = (a.date || "").replace(/["']/g, "").trim();
              const dateB = (b.date || "").replace(/["']/g, "").trim();
              const timeA = (a.time || "").replace(/["']/g, "").trim();
              const timeB = (b.time || "").replace(/["']/g, "").trim();

              if (!dateA || !dateB) return 0;

              const getTimestamp = (date, time) => {
                try {
                  const [month, day, year] = date
                    .split("/")
                    .map((n) => parseInt(n, 10));
                  if (!time) return new Date(year, month - 1, day).getTime();

                  const [timeStr, period] = time.split(" ");
                  const [hours, minutes, seconds = 0] = timeStr
                    .split(":")
                    .map((n) => parseInt(n, 10) || 0);
                  let hours24 = hours;
                  if (period === "PM" && hours !== 12) hours24 += 12;
                  if (period === "AM" && hours === 12) hours24 = 0;
                  return new Date(
                    year,
                    month - 1,
                    day,
                    hours24,
                    minutes,
                    seconds
                  ).getTime();
                } catch {
                  return 0;
                }
              };
              const timestampA = getTimestamp(dateA, timeA);
              const timestampB = getTimestamp(dateB, timeB);

              return timestampB - timestampA;
            } catch (error) {
              // Silent fail - keep original order
              return 0;
            }
          });
        }

        setVisiblePosts(sortedData.slice(0, POSTS_PER_PAGE));
        setCategoryLoading(false);
        return sortedData;
      } catch (error) {
        setCategoryLoading(false);
        console.error("Error fetching posts:", error);

        // Try to return cached data as fallback
        const cachedData = queryClient.getQueryData(["adminPostData", activeCategory]);
        if (cachedData && Array.isArray(cachedData) && cachedData.length > 0) {
          console.warn("Error occurred - returning cached data as fallback");
          return cachedData;
        }

        // Don't show toast for timeout errors (user already sees loading)
        if (!error.message.includes('timeout')) {
          toast.error("Failed to load posts. Please refresh the page.");
        }

        // Return empty array instead of throwing to prevent infinite loading
        return []; // Return empty array so page can still render
      }
    },
    retry: 2, // Retry 2 times on failure
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh for 5 minutes
    cacheTime: 10 * 60 * 1000, // Cache for 10 minutes - keep in cache for 10 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: true, // Refetch when network reconnects
    // Don't fail the query if there's an error - return empty data
    throwOnError: false,
    // Use stale data while refetching (stale-while-revalidate)
    keepPreviousData: true,
  });

  // Defer geolocation API call - load after initial render
  useEffect(() => {
    // Load geolocation after a delay to not block initial render
    const timer = setTimeout(() => {
      fetch("https://geolocation-db.com/json/")
        .then((res) => res.json())
        .then((data) => {
          setUserCountry(data.country_name);
          determineLanguage(data.country_code);
        })
        .catch((err) => console.error("Error fetching location:", err));
    }, 1000); // Load after 1 second

    return () => clearTimeout(timer);
  }, []);

  const determineLanguage = (countryCode) => {
    const languageMap = {
      BD: "bn",  // বাংলা (Bangladesh)
      IN: "hi",  // হিন্দি (India)
      PK: "ur",  // উর্দু (Pakistan)
      NP: "ne",  // নেপালি (Nepal)
      LK: "si",  // সিংহলি (Sri Lanka)
      MY: "ms",  // মালয় (Malaysia)
      ID: "id",  // ইন্দোনেশিয়ান (Indonesia)
      TH: "th",  // থাই (Thailand)
      VN: "vi",  // ভিয়েতনামi (Vietnam)
      MM: "my",  // বর্মি (Myanmar)
      CN: "zh",  // চাইনিজ (China)
      HK: "zh",  // চাইনিজ (Hong Kong)
      TW: "zh",  // চাইনিজ (Taiwan)
      JP: "ja",  // জাপানিজ (Japan)
      KR: "ko",  // কোরিয়ান (South Korea)
      SA: "ar",  // আরবি (Saudi Arabia)
      AE: "ar",  // আরবি (UAE)
      IQ: "ar",  // আরবি (Iraq)
      IR: "fa",  // ফার্সি (Iran)
      TR: "tr",  // তুর্কি (Turkey
      FR: "fr",  // ফরাসি (France)
      BE: "fr",  // ফরাসি (Belgium)
      ES: "es",  // স্প্যানিশ (Spain)
      MX: "es",  // স্প্যানিশ (Mexico)
      CO: "es",  // স্প্যানিশ (Colombia)
      AR: "es",  // স্প্যানিশ (Argentina)
      DE: "de",  // জার্মান (Germany)
      AT: "de",  // জার্মান (Austria)
      CH: "de",  // জার্মান (Switzerland)
      IT: "it",  // ইতালিয়ান (Italy)
      PT: "pt",  // পর্তুগিজ (Portugal)
      BR: "pt",  // পর্তুগিজ (Brazil)
      NL: "nl",  // ডাচ (Netherlands)
      SE: "sv",  // সুইডিশ (Sweden)
      NO: "no",  // নরওয়েজিয়ান (Norway)
      DK: "da",  // ড্যানিশ (Denmark)
      FI: "fi",  // ফিনিশ (Finland)
      RU: "ru",  // রাশিয়ান (Russia)
      UA: "uk",  // ইউক্রেনিয়ান (Ukraine)
      PL: "pl",  // পোলিশ (Poland)
      CZ: "cs",  // চেক (Czech Republic)
      HU: "hu",  // হাঙ্গেরিয়ান (Hungary)
      RO: "ro",  // রোমানিয়ান (Romania)
      GR: "el",  // গ্রিক (Greece)
      ZA: "af",  // আফ্রিকান্স (South Africa)
      NG: "yo",  // ইয়োরুবা (Nigeria)
      ET: "am",  // আমহারিক (Ethiopia)
      US: "en",  // ইংরেজি (United States)
      UK: "en",  // ইংরেজি (United Kingdom)
      CA: "en",  // ইংরেজি (Canada)
      AU: "en",  // ইংরেজি (Australia)
      NZ: "en",  // ইংরেজি (New Zealand)
    };

    setTargetLang(languageMap[countryCode] || targetLang || "en");
  };

  const handleTranslate = async (postId, content) => {
    const detectedLang = franc(content);
    const targetLangCode = targetLang.split("_")[0];
    // যদি ভাষা 'ben' হয়, তবে অনুবাদ করার প্রয়োজন নেই
    if (detectedLang === targetLangCode) {
      toast.info("The post is already in your language.");
      return;
    }
    if (translatedTexts[postId]) {
      setShowTranslates((prev) => ({ ...prev, [postId]: !prev[postId] }));
      return;
    }

    setTLoadings((prev) => ({ ...prev, [postId]: true }));
    toast.loading(
      <div style={loadingTextStyle}>
        AI Translating...
      </div>,
      { duration: 2000 }
    );
    try {
      const response = await axiosPublic.post("/api/translate", {
        text: content,
        srcLang: detectedLang,
        targetLang: targetLang,
      });

      if (response.data && response.data.translation) {
        setTranslatedTexts((prev) => ({
          ...prev,
          [postId]: response.data.translation,
        }));
        setShowTranslates((prev) => ({ ...prev, [postId]: true }));
      } else {
        throw new Error("Translation failed");
      }
    } catch (error) {
      console.error("Translation error:", error);
      toast.error(
        error.response?.data?.error ||
        "Translation failed. Please try again later."
      );
    } finally {
      setTLoadings((prev) => ({ ...prev, [postId]: false }));
    }
  };

  useEffect(() => {
    if (activeCategory) {
      setPage(1);
      setHasMore(true);
      setVisiblePosts([]);
      refetch();
    }
  }, [activeCategory]);

  const toggleExpand = (id) => {
    setExpandedPosts((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY) {
        setShowNav(false);
      } else {
        setShowNav(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [lastScrollY]);

  const loadMorePosts = useCallback(() => {
    if (!data || loading) return;

    setLoading(true);
    const startIndex = visiblePosts.length;
    const nextPosts = data.slice(startIndex, startIndex + POSTS_PER_PAGE);

    setTimeout(() => {
      if (nextPosts.length) {
        setVisiblePosts((prev) => [...prev, ...nextPosts]);
        setPage((prev) => prev + 1);
      }
      if (startIndex + nextPosts.length >= data.length) {
        setHasMore(false);
      }
      setLoading(false);
    }, 500);
  }, [data, loading, visiblePosts.length]);

  const lastPostElementRef = useCallback(
    (node) => {
      if (dataLoading || loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMorePosts();
        }
      });

      if (node) observer.current.observe(node);
    },
    [dataLoading, hasMore, loading, loadMorePosts]
  );

  // Only show full page loading for the initial user load, and never for
  // more than a few seconds: if the profile request hangs, render the page
  // anyway instead of trapping visitors on the splash screen.
  const [splashTimedOut, setSplashTimedOut] = useState(false);
  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setSplashTimedOut(true), 4000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  if (isLoading && !splashTimedOut) {
    return (
      <div className="fb-splash flex flex-col min-h-screen justify-center items-center px-6">
        <div className="blob blob-a" />
        <div className="blob blob-b" />
        <div className="fb-skeleton hidden lg:block" style={{ top: "18%", left: "6%" }}>
          <i style={{ width: "55%" }} /><i style={{ width: "85%" }} /><i style={{ width: "70%", marginBottom: 0 }} />
        </div>
        <div className="fb-skeleton hidden lg:block" style={{ bottom: "16%", right: "6%" }}>
          <i style={{ width: "60%" }} /><i style={{ width: "80%" }} /><i style={{ width: "65%", marginBottom: 0 }} />
        </div>
        <div className="relative z-10 flex flex-col items-center">
          <img className="fb-logo-light w-[240px] lg:w-[320px]" src={logoFlybook} alt="FlyBook" />
          <img className="fb-logo-dark w-[240px] lg:w-[320px]" src={logoFlybook} alt="FlyBook" />
          <p className="mt-4 text-[11px] lg:text-xs font-semibold tracking-[0.35em]" style={{ color: "var(--fb-text-2)" }}>
            READ · LEARN · FLY
          </p>
          <div className="fb-progress mt-10"><i /></div>
          <p className="mt-4 text-sm" style={{ color: "var(--fb-text-2)" }}>Loading your feed…</p>
        </div>
      </div>
    );
  }

  // NOTE: feed/categories errors must NOT block the whole page here.
  // The feed section below already renders its own loading / error+retry /
  // empty states, and the category nav simply stays empty if that request
  // fails. A full-screen splash on `error || isError || !data` trapped
  // logged-out visitors forever whenever an API call failed.

  const handlePostLike = async (postId) => {
    try {
      setLikingPosts((prev) => ({ ...prev, [postId]: true }));

      const response = await axiosPublic.post("/admin-post/like", { postId });

      if (response.data.success) {
        setVisiblePosts((prev) =>
          prev.map((post) =>
            post._id === postId
              ? {
                ...post,
                likes: post.likes + 1,
                likedBy: [...(post.likedBy || []), user.id],
              }
              : post
          )
        );
        if (data) {
          const updatedData = data.map((post) =>
            post._id === postId
              ? {
                ...post,
                likes: post.likes + 1,
                likedBy: [...(post.likedBy || []), user.id],
              }
              : post
          );
          queryClient.setQueryData(
            ["adminPostData", activeCategory],
            updatedData
          );
        }
      } else {
        toast.error("Failed to like the post:", response.data.error);
      }
    } catch (error) {
      console.error("Error liking post:", error);
    } finally {
      setLikingPosts((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleUnlike = async (postId) => {
    try {
      setLikingPosts((prev) => ({ ...prev, [postId]: true }));

      const response = await axiosPublic.post("/admin-post/unlike", { postId });

      if (response.data.success) {
        setVisiblePosts((prev) =>
          prev.map((post) =>
            post._id === postId
              ? {
                ...post,
                likes: post.likes - 1,
                likedBy: post.likedBy.filter((id) => id !== user.id),
              }
              : post
          )
        );
        if (data) {
          const updatedData = data.map((post) =>
            post._id === postId
              ? {
                ...post,
                likes: post.likes - 1,
                likedBy: post.likedBy.filter((id) => id !== user.id),
              }
              : post
          );
          queryClient.setQueryData(
            ["adminPostData", activeCategory],
            updatedData
          );
        }
        toast.success("Post unliked successfully");
      } else {
        toast.error(`Failed to unlike the post: ${response.data.error}`);
      }
    } catch (error) {
      console.error("Error unliking post:", error);
      toast.error("Something went wrong while unliking the post");
    } finally {
      setLikingPosts((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleUpcoming = () => {
    toast.error("🚀 Exciting new features coming soon!🎉");
  };

  // Helper function to check if text needs truncation
  const needsTruncation = (text, maxLength) => {
    return text && text.length > maxLength;
  };

  // Helper function to get truncated text
  const getTruncatedText = (text, maxLength) => {
    if (!text) return "";
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  const handleShare = async (postId) => {
    const postUrl = `https://api.flybook.com.bd/post-details/${postId}`;
    try {
      await navigator.clipboard.writeText(postUrl);
      toast.success("Post Link Copied !")
    } catch (err) {
    }
  };

  return (
    <div className="fb-home">
      <div className="fb-ambient fb-ambient-a" aria-hidden="true" />
      <div className="fb-ambient fb-ambient-b" aria-hidden="true" />
      <div className="fb-ambient fb-ambient-c" aria-hidden="true" />
      <Navbar />
      <div className="w-full max-w-[1400px] mx-auto lg:grid lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)_320px] gap-5 mt-5 px-3 lg:px-5">
        <div className="hidden lg:block min-w-0">
          <Suspense
            fallback={
              <div className="flex justify-center items-center">
                <span className="loading loading-dots loading-lg"></span>
              </div>
            }
          >
            <Categories />
          </Suspense>
        </div>
        <div className="space-y-5 w-full max-w-[680px] mx-auto min-w-0">
          <div className="fb-glass p-4 hidden lg:block">
            <div className="flex items-center gap-3">
              {user?.profileImage ? (
                <img className="w-10 h-10 rounded-full object-cover" src={user.profileImage} alt="" />
              ) : (
                <span className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: "var(--fb-primary)" }}>
                  {(user?.name || "F").slice(0, 1)}
                </span>
              )}
              <Link to="/public-opinion" className="flex-1 rounded-full px-5 py-2.5 text-sm" style={{ background: "var(--fb-chip)", color: "var(--fb-text-2)", border: "1px solid var(--fb-border)" }}>
                কিছু লিখুন{user?.name ? `, ${user.name.split(" ")[0]}` : ""}...
              </Link>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <Link to="/public-opinion" className="fb-chip inline-flex items-center gap-2 text-sm"><ImageIcon size={16} /> Photo</Link>
              <Link to="/my-library" className="fb-chip inline-flex items-center gap-2 text-sm"><BookOpen size={16} /> Book</Link>
              <Link to="/public-opinion" className="fb-chip inline-flex items-center gap-2 text-sm"><PenLine size={16} /> Opinion</Link>
            </div>
          </div>
          <nav
            className="fb-glass"
          >
            <div className="p-3">
              <div className="overflow-x-auto w-full">
                <ul className="flex gap-2 font-medium whitespace-nowrap overflow-x-auto pb-1">
                  {categories.map((category) => (
                    <li key={category._id}>
                      <button
                        onClick={() => setActiveCategory(category.category)}
                        className={`fb-chip ${activeCategory === category.category ? "fb-chip-active" : ""}`}
                      >
                        {category.category}
                      </button>
                    </li>
                  ))}
                  <li>
                    <Link
                      to={"/thesis"}
                      className="fb-chip"
                    >
                      Research Articles
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={"/free-ai"}
                      className="fb-chip"
                    >
                      Free Ai
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </nav>

          <div className="space-y-5">
            {categoryLoading || dataLoading ? (
              <div className="flex flex-col items-center justify-center min-h-[200px]">
                <span className="loading loading-spinner loading-lg"></span>
                <p className="mt-4 text-gray-600">Loading posts...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center min-h-[200px]">
                <p className="text-center text-red-500">
                  Error loading posts. Please try again.
                </p>
                <button
                  onClick={() => refetch()}
                  className="mt-4 px-6 py-2 text-white rounded-xl font-semibold" style={{ background: "var(--fb-primary)" }}
                >
                  Retry
                </button>
              </div>
            ) : !data || data.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[200px]">
                <p className="text-center text-gray-500">
                  No posts available in{" "}
                  {activeCategory === "All"
                    ? "any category"
                    : `the ${activeCategory} category`}
                  .
                </p>
                {activeCategory !== "All" && (
                  <button
                    onClick={() => setActiveCategory("All")}
                    className="mt-4 px-4 py-2 text-blue-600 hover:text-blue-800"
                  >
                    View all posts
                  </button>
                )}
              </div>
            ) : (
              <>
                {visiblePosts.map((post, index) => {
                  // Ensure post has required fields with fallbacks
                  // Try multiple possible field names
                  const postMessage = post.message || post.postText || post.content || post.text || '';
                  const postImage = post.image || post.postImage || post.imageUrl || post.photo || '';
                  const postTitle = post.title || post.heading || 'Untitled';

                  // Debug: Log first post to see what data we have
                  if (index === 0) {

                  }

                  const displayText = showTranslates[post._id]
                    ? translatedTexts[post._id] || "Translation loading..."
                    : postMessage;

                  const mobileMaxLength = 100;
                  const desktopMaxLength = 180;

                  const needsMobileTruncation = needsTruncation(displayText, mobileMaxLength);
                  const needsDesktopTruncation = needsTruncation(displayText, desktopMaxLength);

                  return (
                    <div
                      key={post._id}
                      ref={
                        index === visiblePosts.length - 1
                          ? lastPostElementRef
                          : null
                      }
                      className="card fb-glass fb-post"
                    >
                      <div className="card-body">
                        <h2 className="text-xl lg:text-[26px] font-bold leading-snug" style={{color:"var(--fb-text)"}}>
                          {postTitle}
                        </h2>

                        <div className="text-[15px] leading-relaxed whitespace-pre-wrap mt-2" style={{color:"var(--fb-text)"}}>
                          {displayText ? (
                            expandedPosts[post._id] ? (
                              <div className="space-y-3">
                                <Linkify
                                  componentDecorator={(
                                    decoratedHref,
                                    decoratedText,
                                    key
                                  ) => (
                                    <a
                                      key={key}
                                      href={decoratedHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:underline"
                                    >
                                      {decoratedText}
                                    </a>
                                  )}
                                >
                                  {displayText}
                                </Linkify>
                              </div>
                            ) : (
                              <>
                                <span className="block sm:hidden">
                                  <div className="space-y-3">
                                    <Linkify
                                      componentDecorator={(
                                        decoratedHref,
                                        decoratedText,
                                        key
                                      ) => (
                                        <a
                                          key={key}
                                          href={decoratedHref}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:underline"
                                        >
                                          {decoratedText}
                                        </a>
                                      )}
                                    >
                                      {getTruncatedText(displayText, mobileMaxLength)}
                                    </Linkify>
                                  </div>
                                </span>
                                <span className="hidden sm:block">
                                  <div className="space-y-3">
                                    <Linkify
                                      componentDecorator={(
                                        decoratedHref,
                                        decoratedText,
                                        key
                                      ) => (
                                        <a
                                          key={key}
                                          href={decoratedHref}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="text-blue-600 hover:underline"
                                        >
                                          {decoratedText}
                                        </a>
                                      )}
                                    >
                                      {getTruncatedText(displayText, desktopMaxLength)}
                                    </Linkify>
                                  </div>
                                </span>
                              </>
                            )
                          ) : (
                            <p className="text-gray-500 italic">No content available</p>
                          )}
                        </div>

                        <Link
                          to={`/post-details/${post._id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm mt-2 transition-colors"
                        >
                          Read More
                        </Link>

                        <button
                          onClick={() =>
                            handleTranslate(post._id, postMessage)
                          }
                          className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-700 transition-colors mt-3"
                          disabled={tLoadings[post._id]}
                        >
                          {tLoadings[post._id] ? (
                            <span className="loading loading-spinner loading-xs"></span>
                          ) : (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
                              />
                            </svg>
                          )}
                          {showTranslates[post._id]
                            ? "Show Original"
                            : "Translate"}
                        </button>
                      </div>
                      {postImage && (
                        <figure className="w-full">
                          <img
                            className="h-[220px] lg:h-[320px] w-full object-cover"
                            src={postImage}
                            alt={postTitle}
                            onError={(e) => {
                              // Hide image if it fails to load
                              e.target.style.display = 'none';
                            }}
                          />
                        </figure>
                      )}
                      <div className="px-5 py-3 flex items-center gap-2" style={{borderTop:"1px solid var(--fb-border)"}}>
                        {likingPosts[post._id] ? (
                          <span className="loading loading-spinner loading-sm mx-4"></span>
                        ) : user && post.likedBy?.includes(user.id) ? (
                          <button type="button" onClick={() => handleUnlike(post._id)} className="fb-action fb-action-liked">
                            <Heart fill="currentColor" /> {post.likes} Like
                          </button>
                        ) : (
                          <button type="button" onClick={() => handlePostLike(post._id)} className="fb-action">
                            <Heart /> {post.likes} Like
                          </button>
                        )}
                        <Link to={`/post-details/${post._id}`} className="fb-action">
                          <MessageCircle /> Comment
                        </Link>
                        <button type="button" onClick={() => handleShare(post._id)} className="fb-action ml-auto">
                          <Share2 /> Share
                        </button>
                      </div>
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex justify-center p-4">
                    <span className="loading loading-spinner loading-lg"></span>
                  </div>
                )}

                {!hasMore && visiblePosts.length > 0 && (
                  <p className="text-center text-gray-500 py-4">
                    No more posts to load
                  </p>
                )}
              </>
            )}
          </div>
        </div>
        <div className="hidden xl:block min-w-0">
          <Suspense
            fallback={
              <div className="flex justify-center items-center">
                <span className="loading loading-dots loading-lg"></span>
              </div>
            }
          >
            <HomeLeft />
          </Suspense>
        </div>
      </div>
      <div className=" mt-10">
        <Suspense
          fallback={
            <div className="flex justify-center items-center">
              <span className="loading loading-dots loading-lg"></span>
            </div>
          }
        >
          <DownNav />
        </Suspense>
      </div>
      <ChatBotButton />
    </div>
  );
};

export default Home;