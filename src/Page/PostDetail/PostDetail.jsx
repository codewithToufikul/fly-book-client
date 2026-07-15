import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import Navbar from "../../Components/Navbar/Navbar";
import DownNav from "../../Components/DownNav/DownNav";
import usePublicAxios from "../../Hooks/usePublicAxios";
import heartfill from "../../assets/heart.png";
import toast from "react-hot-toast";
import useUser from "../../Hooks/useUser";
import { FaRegHeart, FaFilePdf, FaShare, FaCopy, FaArrowLeft } from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";
import Linkify from "react-linkify";
import { franc } from 'franc-min';
import AdsterraMobile320x50 from "../../Components/AdsterraMobile320x50";
import Adsterra160x300 from "../../Components/Adsterra160x300";
import AdsterraBanner300 from "../../Components/AdsterraBanner300";
import AdsterraNativeBanner from "../../Components/AdsterraNativeBanner";

const PostDetail = () => {
  const { postId } = useParams();
  const { user } = useUser();
  const token = localStorage.getItem("token");
  const axiosPublic = usePublicAxios();
  const [likingPost, setLikingPost] = useState(false);
  const [userCountry, setUserCountry] = useState("");
  const [targetLang, setTargetLang] = useState(() => {
    try {
      return navigator.language.split("-")[0] || "en";
    } catch {
      return "en";
    }
  });
  const [translatedText, setTranslatedText] = useState("");
  const [showTranslated, setShowTranslated] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  // CSS styles for translation loading animation
  const loadingTextStyle = {
    display: "inline-block",
    background: "linear-gradient(90deg, #4b6cb7 0%, #182848 50%, #4b6cb7 100%)",
    backgroundSize: "200% auto",
    color: "transparent",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    animation: "shine 1.5s ease-in-out infinite",
    fontWeight: "bold",
    padding: "4px 8px",
    borderRadius: "4px",
  };

  const keyframes = `
    @keyframes shine {
      to {
        background-position: 200% center;
      }
    }
  `;

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = keyframes;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    fetch("https://geolocation-db.com/json/")
      .then((res) => res.json())
      .then((data) => {
        setUserCountry(data.country_name);
        determineLanguage(data.country_code);
      })
      .catch((err) => console.error("Error fetching location:", err));
  }, []);

  const determineLanguage = (countryCode) => {
    const languageMap = {
      BD: "bn", IN: "hi", PK: "ur", NP: "ne", LK: "si", MY: "ms", ID: "id",
      TH: "th", VN: "vi", MM: "my", CN: "zh", HK: "zh", TW: "zh", JP: "ja",
      KR: "ko", SA: "ar", AE: "ar", IQ: "ar", IR: "fa", TR: "tr", FR: "fr",
      BE: "fr", CH: "fr", CA: "fr", ES: "es", MX: "es", CO: "es", AR: "es",
      DE: "de", AT: "de", IT: "it", PT: "pt", BR: "pt", NL: "nl", SE: "sv",
      NO: "no", DK: "da", FI: "fi", RU: "ru", UA: "uk", PL: "pl", CZ: "cs",
      HU: "hu", RO: "ro", GR: "el", ZA: "af", NG: "yo", ET: "am", US: "en",
      UK: "en", AU: "en", NZ: "en"
    };
    setTargetLang(languageMap[countryCode] || targetLang || "en");
  };

  const { isLoading, error, data: post } = useQuery({
    queryKey: ["postDetail", postId],
    queryFn: () =>
      axiosPublic.get(`/opinion/posts/${postId}`).then((res) => res.data.data),
  });

  const handleTranslate = async () => {
    if (!post) return;

    const detectedLang = franc(post.description);
    const targetLangCode = targetLang.split("_")[0];

    if (detectedLang === targetLangCode) {
      toast.success("The post is already in your language.");
      return;
    }

    if (translatedText) {
      setShowTranslated(!showTranslated);
      return;
    }

    setTranslating(true);
    toast.loading(<div style={loadingTextStyle}>AI Translating...</div>, {
      duration: 2000,
    });

    try {
      const response = await axiosPublic.post("/api/translate", {
        text: post.description,
        srcLang: detectedLang,
        targetLang: targetLang,
      });

      if (response.data && response.data.translation) {
        setTranslatedText(response.data.translation);
        setShowTranslated(true);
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
      setTranslating(false);
    }
  };

  const handleLike = async () => {
    try {
      setLikingPost(true);
      const response = await axiosPublic.post(
        "/opinion/like",
        { postId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success("Post liked successfully.");
      }
    } catch (error) {
      console.error("Error liking post:", error);
    } finally {
      setLikingPost(false);
    }
  };

  const handleUnlike = async () => {
    try {
      setLikingPost(true);
      const response = await axiosPublic.post(
        "/opinion/unlike",
        { postId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success("Post unliked successfully.");
      }
    } catch (error) {
      console.error("Error unliking post:", error);
    } finally {
      setLikingPost(false);
    }
  };

  const handleCopyLink = () => {
    const currentUrl = window.location.href;
    navigator.clipboard.writeText(currentUrl).then(() => {
      toast.success("Link copied to clipboard!");
    }).catch(() => {
      toast.error("Failed to copy link");
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Post by ${post.userName}`,
        text: post.description.slice(0, 100) + "...",
        url: window.location.href,
      });
    } else {
      handleCopyLink();
    }
  };

  const submitComment = async () => {
    if (!newComment.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await axiosPublic.post(
        "/opinion/comment",
        { postId, comment: newComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setNewComment("");
        toast.success("Comment added successfully!");
      }
    } catch (error) {
      console.error("Error submitting comment:", error);
      toast.error("Failed to add comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="relative">
            <div className="h-20 w-20 rounded-full border-t-4 border-b-4 border-gray-200"></div>
            <div className="absolute top-0 left-0 h-20 w-20 rounded-full border-t-4 border-b-4 border-blue-500 animate-spin"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-200px)] px-4">
          <div className="text-center bg-white p-8 rounded-xl shadow-sm max-w-md w-full">
            <div className="mb-4">
              <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Post Not Found</h2>
            <p className="text-gray-500 mb-6">Sorry, we couldn't find the post you're looking for.</p>
            <Link
              to="/public-opinion"
              className="inline-flex items-center gap-2 bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
            >
              <FaArrowLeft className="text-sm" />
              Back to Feed
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="w-full">
        {/* Container with responsive grid */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">

            {/* Left Ad Space - Hidden on mobile and tablet */}
            <div className="hidden lg:block lg:col-span-2">
              <Adsterra160x300 />
            </div>

            {/* Main Content */}
            <div className="lg:col-span-7">
              {/* Back Button */}
              <Link
                to="/public-opinion"
                className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4 sm:mb-6 font-medium transition-colors group"
              >
                <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
                <span className="hidden sm:inline">Back to Feed</span>
                <span className="sm:hidden">Back</span>
              </Link>

              {/* 🎯 AD PLACEMENT 1: Top Native Banner */}
              <div className="mb-6">
                <AdsterraNativeBanner />
              </div>




              {/* Post Card */}
              <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                {/* User Info Header */}
                <div className="p-4 sm:p-6 border-b border-gray-100">
                  <Link
                    to={
                      user.id == post.userId
                        ? `/my-profile`
                        : `/profile/${post.userId}`
                    }
                    className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 flex-shrink-0">
                      <img
                        className="w-full h-full rounded-full object-cover ring-2 ring-gray-100"
                        src={post.userProfileImage}
                        alt={post.userName}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h1 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                        {post.userName}
                      </h1>
                      <p className="text-xs sm:text-sm text-gray-500 truncate">
                        {`${post.date} at ${post.time.slice(0, -6) + post.time.slice(-3)}`}
                      </p>
                    </div>
                  </Link>
                </div>

                {/* Post Content */}
                <div className="p-4 sm:p-6">
                  {/* Description */}
                  <div className="text-base sm:text-lg text-gray-800 leading-relaxed whitespace-pre-wrap mb-4 break-words">
                    <Linkify
                      componentDecorator={(decoratedHref, decoratedText, key) => (
                        <a
                          key={key}
                          href={decoratedHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 underline break-all"
                        >
                          {decoratedText}
                        </a>
                      )}
                    >
                      {showTranslated ? translatedText : post.description}
                    </Linkify>
                  </div>

                  {/* Translation Button */}
                  <button
                    onClick={handleTranslate}
                    className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={translating}
                  >
                    {translating ? (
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
                    {showTranslated ? "Show Original" : "Translate"}
                  </button>

                  {/* PDF Attachment */}
                  {post.pdf && (
                    <div className="px-4 py-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-lg mb-4 border border-red-100">
                      <div className="flex items-center gap-3">
                        <FaFilePdf className="text-red-600 text-xl sm:text-2xl flex-shrink-0" />
                        <a
                          href={post.pdf}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700 font-medium text-sm sm:text-base truncate"
                        >
                          View PDF Attachment
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* Post Image */}
                {post.image && (
                  <div className="w-full bg-gray-100 flex justify-center items-center">
                    <img
                      className="w-full max-h-[600px] object-contain"
                      src={post.image}
                      alt="Post content"
                      loading="lazy"
                    />
                  </div>
                )}

                {/* Action Bar */}
                <div className="p-4 sm:p-6 border-t border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    {/* Like Section */}
                    <div className="flex items-center gap-3">
                      {likingPost ? (
                        <div className="w-8 h-8 sm:w-9 sm:h-9 animate-spin border-2 border-gray-200 border-t-red-500 rounded-full"></div>
                      ) : user && post.likedBy?.includes(user.id) ? (
                        <button
                          onClick={handleUnlike}
                          className="flex-shrink-0 hover:scale-110 transition-transform"
                        >
                          <img
                            className="w-8 h-8 sm:w-9 sm:h-9"
                            src={heartfill}
                            alt="Unlike"
                          />
                        </button>
                      ) : (
                        <button
                          onClick={handleLike}
                          className="flex-shrink-0 hover:scale-110 transition-transform"
                        >
                          <FaRegHeart className="text-2xl sm:text-3xl text-gray-700 hover:text-red-500 transition-colors" />
                        </button>
                      )}
                      <span className="font-semibold text-gray-800 text-sm sm:text-base">
                        {post.likes} {post.likes === 1 ? 'Like' : 'Likes'}
                      </span>
                    </div>

                    {/* Share Buttons */}
                    <div className="flex items-center gap-3 sm:gap-4">
                      <button
                        onClick={handleShare}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors text-sm sm:text-base"
                      >
                        <FaShare className="text-sm sm:text-base" />
                        <span className="hidden xs:inline">Share</span>
                      </button>
                      <button
                        onClick={handleCopyLink}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 font-medium transition-colors text-sm sm:text-base"
                      >
                        <FaCopy className="text-sm sm:text-base" />
                        <span className="hidden xs:inline">Copy</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 🎯 AD PLACEMENT 2: Bottom Native Banner */}
              <div className="mt-8">
                <AdsterraNativeBanner />
              </div>

              {/* Mobile Footer Ad */}
              <div className="lg:hidden mt-8">
                <AdsterraMobile320x50 />
              </div>
            </div>

            {/* Right Sidebar - Ad + Placeholder for Comments */}
            <div className="lg:col-span-3">
              <div className="sticky top-8 space-y-6">
                {/* 300x250 Banner */}
                <div className="bg-white rounded-xl shadow-sm p-4 flex justify-center">
                  <AdsterraBanner300 />
                </div>

                {/* Note: Comments are currently not rendered in this component,
                    but we've prepared the layout for future integration */}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="mt-12 sm:mt-16">
        <DownNav />
      </div>
    </div>
  );
};

export default PostDetail;