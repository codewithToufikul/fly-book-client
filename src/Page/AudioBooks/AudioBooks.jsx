import React, { useEffect, useState } from 'react';
import Navbar from '../../Components/Navbar/Navbar';
import DownNav from '../../Components/DownNav/DownNav';
import AdsterraNativeBanner from '../../Components/AdsterraNativeBanner';
import AdsterraMobile320x50 from '../../Components/AdsterraMobile320x50';
import AdsterraBanner300 from '../../Components/AdsterraBanner300';
import Adsterra160x300 from '../../Components/Adsterra160x300';

function AudioBooks() {
  const [loading, setLoading] = useState(false);
  const [audioBooks, setAudioBooks] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        const response = await fetch('/audioBook.json');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setAudioBooks(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  return (
    <div>
      <Navbar />
      <div className="max-w-[1400px] mx-auto px-4 mt-6 lg:mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Main Content Area */}
          <div className="lg:col-span-9">
            {/* 🎯 AD PLACEMENT 1: Top Native Banner */}
            <div className="mb-8">
              <AdsterraNativeBanner />
            </div>

            {loading && <p className="text-center text-lg font-medium">Loading...</p>}
            {error && <p className="text-center text-red-500">Error: {error}</p>}

            {audioBooks && audioBooks.length > 0 && audioBooks.map((audioBook, index) => (
              <React.Fragment key={index}>
                <div
                  className="bg-white shadow-lg rounded-xl p-6 flex flex-col md:flex-row gap-6 mb-8 hover:shadow-xl transition-shadow duration-300"
                >
                  <div className='h-[300px] md:h-[220px] lg:h-[220px] w-full md:w-[180px] flex-shrink-0'>
                    <img
                      src={audioBook.coverImage}
                      alt={audioBook.title}
                      className="w-full h-full rounded-lg object-cover shadow-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl md:text-2xl font-bold text-gray-800 line-clamp-2">{audioBook.title}</h2>
                    <p className="text-gray-600 mt-1 font-medium">by {audioBook.author}</p>
                    <p className="text-sm text-gray-500 mb-3">Narrated by {audioBook.narrator}</p>
                    <p className="text-gray-700 mb-4 line-clamp-3 md:line-clamp-2 lg:line-clamp-3">{audioBook.description}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-gray-500 mb-4">
                      <span className="flex items-center gap-1">⏱ {audioBook.duration}</span>
                      <span className="hidden sm:inline">|</span>
                      <span className="flex items-center gap-1">🌐 {audioBook.language}</span>
                      <span className="hidden sm:inline">|</span>
                      <span className="flex items-center gap-1">📅 {audioBook.releaseDate}</span>
                    </div>
                    <div className="">
                      <audio controls className="w-full h-8">
                        <source src={audioBook.audioUrl} type="audio/mpeg" />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  </div>
                </div>

                {/* 🎯 AD PLACEMENT 2: Interspersed Ad (every 3 items) */}
                {(index + 1) % 3 === 0 && (
                  <div className="mb-8" key={`ad-${index}`}>
                    <AdsterraNativeBanner />
                  </div>
                )}
              </React.Fragment>
            ))}

            {/* 🎯 AD PLACEMENT 3: Bottom Native Banner */}
            {!loading && !error && audioBooks && audioBooks.length > 0 && (
              <div className="mt-8 mb-8">
                <AdsterraNativeBanner />
              </div>
            )}

            {/* Optional: Show a message if no books were found */}
            {audioBooks && audioBooks.length === 0 && !loading && !error && (
              <p className="text-center text-gray-600">No audiobooks found.</p>
            )}

            {/* Mobile Footer Ad */}
            <div className="lg:hidden mb-8">
              <AdsterraMobile320x50 />
            </div>
          </div>

          {/* Right Sidebar Ad Area */}
          <div className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 space-y-8">
              {/* Vertical Ad */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 flex justify-center overflow-hidden">
                <Adsterra160x300 />
              </div>

              {/* Box Ad */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 flex justify-center items-center">
                <AdsterraBanner300 />
              </div>

              {/* Promotional Card */}
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl p-6 text-white shadow-xl">
                <h3 className="text-lg font-bold mb-2">Premium Audiobooks 🎧</h3>
                <p className="text-blue-100 text-sm">Unlock unlimited listening with our premium membership plans.</p>
                <button className="mt-4 w-full bg-white text-blue-700 py-2 rounded-lg text-sm font-bold hover:bg-blue-50 transition-colors">
                  Go Premium
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
      <div className="mt-12">
        <DownNav />
      </div>
    </div>
  );
}

export default AudioBooks;
