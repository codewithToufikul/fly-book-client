import Navbar from "../../Components/Navbar/Navbar";
import DownNav from "../../Components/DownNav/DownNav";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Linkify from "react-linkify";
import Adsterra160x300 from "../../Components/Adsterra160x300";
import AdsterraNativeBanner from "../../Components/AdsterraNativeBanner";
import AdsterraBanner300 from "../../Components/AdsterraBanner300";
import AdsterraMobile320x50 from "../../Components/AdsterraMobile320x50";
import { FaArrowLeft } from "react-icons/fa";
import { Link } from "react-router-dom";

const ViewAiPost = () => {
  const { id } = useParams();
  const { isLoading, error, data } = useQuery({
    queryKey: ["aiPostData", id],
    queryFn: () =>
      fetch(`https://api.flybook.com.bd/admin/post-ai/${id}`).then((res) => res.json()),
  });

  const componentDecorator = (href, text, key) => (
    <a
      href={href}
      key={key}
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-600 hover:text-blue-800 underline font-medium"
    >
      {text}
    </a>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="relative">
            <div className="h-24 w-24 rounded-full border-t-8 border-b-8 border-gray-200"></div>
            <div className="absolute top-0 left-0 h-24 w-24 rounded-full border-t-8 border-b-8 border-blue-500 animate-spin"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex flex-col items-center justify-center h-96 px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Post Not Found</h2>
          <Link to="/free-ai" className="text-blue-600 hover:underline flex items-center gap-2">
            <FaArrowLeft /> Back to AI Posts
          </Link>
        </div>
        <DownNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 lg:py-10 mt-4">

        {/* Back Link */}
        <div className="mb-6">
          <Link to="/free-ai" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold transition-colors group">
            <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
            Back to AI Posts
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Main Content Column (Expanded to 9 columns since left sidebar is removed) */}
          <div className="lg:col-span-9">

            <article className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Native Banner Top */}
              <div className="border-b border-gray-50">
                <AdsterraNativeBanner />
              </div>

              <div className="p-6 md:p-10">
                <header className="mb-8">
                  <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 leading-tight mb-4">
                    {data.title}
                  </h1>
                  <div className="flex items-center gap-4 text-gray-400 text-sm italic">
                    <span>{data.date}</span>
                    <span className="w-1.5 h-1.5 bg-gray-200 rounded-full"></span>
                    <span>AI Content</span>
                  </div>
                </header>

                {data.image && (
                  <div className="mb-8 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
                    <img
                      src={data.image}
                      alt={data.title}
                      className="w-full h-auto object-cover hover:scale-[1.02] transition-transform duration-500"
                      loading="lazy"
                    />
                  </div>
                )}

                <div className="text-lg md:text-xl text-gray-700 leading-relaxed whitespace-pre-wrap prose prose-blue max-w-none">
                  <Linkify componentDecorator={componentDecorator}>
                    {data.message}
                  </Linkify>
                </div>
              </div>

              {/* Native Banner Bottom */}
              <div className="border-t border-gray-50 mt-4">
                <AdsterraNativeBanner />
              </div>
            </article>

            {/* Mobile Footer Ad - Visible only on small screens */}
            <div className="lg:hidden mt-8">
              <AdsterraMobile320x50 />
            </div>
          </div>

          {/* Right Sidebar Ad - Desktop only */}
          <div className="hidden lg:block lg:col-span-3 space-y-6 sticky top-24">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <p className="text-[10px] text-center font-bold text-gray-300 uppercase tracking-[0.2em] mb-4">Advertisement</p>
              <div className="flex flex-col items-center">
                <AdsterraBanner300 />
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700"></div>
              <h3 className="font-black text-2xl mb-3 relative z-10 text-white">Advanced AI Tools</h3>
              <p className="text-blue-100 mb-6 relative z-10 leading-relaxed">Unlock the full potential of artificial intelligence with our curated newsletters.</p>
              <button className="w-full bg-white text-blue-700 font-bold py-3 rounded-xl shadow-lg hover:bg-blue-50 transition-colors relative z-10 transition-transform active:scale-95">
                Subscribe Now
              </button>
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

export default ViewAiPost;
