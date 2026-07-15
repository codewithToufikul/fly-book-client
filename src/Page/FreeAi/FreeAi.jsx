import Navbar from "../../Components/Navbar/Navbar";
import DownNav from "../../Components/DownNav/DownNav";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import Adsterra160x300 from "../../Components/Adsterra160x300";
import AdsterraNativeBanner from "../../Components/AdsterraNativeBanner";
import AdsterraBanner300 from "../../Components/AdsterraBanner300";
import AdsterraMobile320x50 from "../../Components/AdsterraMobile320x50";

const FreeAi = () => {
  const { isLoading, error, data, refetch } = useQuery({
    queryKey: ["adminPostData"],
    queryFn: () =>
      fetch("https://api.flybook.com.bd/admin/post-ai").then((res) => res.json()),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Navbar />
        <div className="relative">
          <div className="h-24 w-24 rounded-full border-t-8 border-b-8 border-gray-200"></div>
          <div className="absolute top-0 left-0 h-24 w-24 rounded-full border-t-8 border-b-8 border-blue-500 animate-spin"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          <p className="text-red-500 font-medium">Error loading posts. Please try again.</p>
        </div>
        <DownNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 mt-4">
        {/* Header Section */}
        <div className="mb-8 rounded-2xl overflow-hidden shadow-sm">
          <h1 className="text-2xl lg:text-3xl font-bold py-6 px-8 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
            AI Related Insights & Posts
          </h1>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Center Content Column (Wider since left sidebar is removed) */}
          <div className="lg:col-span-9 space-y-6">

            {/* Native Banner Top */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <AdsterraNativeBanner />
            </div>

            <div className="space-y-4">
              {data && data
                .slice()
                .reverse()
                .map((post) => (
                  <Link
                    to={`/ai-post/${post._id}`}
                    key={post._id}
                    className="block group"
                  >
                    <div className="p-5 bg-white border border-gray-100 rounded-xl hover:shadow-lg transition-all duration-300 border-l-4 border-l-transparent hover:border-l-blue-500">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-[10px] uppercase tracking-wider font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          AI Update
                        </span>
                        <div className="flex items-center gap-2 text-gray-400 text-xs">
                          <span>{post.date}</span>
                          <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                          <span>{post.time.slice(0, -6) + post.time.slice(-3)}</span>
                        </div>
                      </div>

                      <h2 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                        {post.title}
                      </h2>

                      <p className="text-gray-600 leading-relaxed line-clamp-2 md:line-clamp-3">
                        {post.message}
                      </p>

                      <div className="mt-4 flex items-center text-blue-500 font-semibold text-sm group-hover:translate-x-1 transition-transform">
                        Read full article
                        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                ))}
            </div>

            {/* Mobile Banner Bottom - Shown on small screens only */}
            <div className="lg:hidden">
              <AdsterraMobile320x50 />
            </div>

            {/* Native Banner Bottom */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <AdsterraNativeBanner />
            </div>
          </div>

          {/* Right Sidebar - Desktop only */}
          <div className="hidden lg:block lg:col-span-3 space-y-6 sticky top-24">
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 border-b pb-2">
                Advertisement
              </h3>
              {/* Optional: Add a localized delay for sidebar ads for better UX */}
              <AdsterraBanner300 />
            </div>

            <div className="bg-blue-600 rounded-xl p-6 text-white shadow-lg">
              <h3 className="font-bold text-lg mb-2">AI Newsletter</h3>
              <p className="text-blue-100 text-sm mb-4">Stay updated with the latest AI trends directly in your inbox.</p>
              <div className="relative">
                <input
                  type="email"
                  placeholder="Coming soon..."
                  disabled
                  className="w-full bg-blue-700/50 border border-blue-400/30 rounded-lg px-4 py-2 text-sm placeholder:text-blue-200"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16">
        <DownNav />
      </div>
    </div>
  );
};

export default FreeAi;
