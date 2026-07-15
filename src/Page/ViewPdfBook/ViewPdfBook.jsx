import React, { useState } from "react";
import useAllPdfBook from "../../Hooks/useAllPdfBook";
import Navbar from "../../Components/Navbar/Navbar";
import DownNav from "../../Components/DownNav/DownNav";
import { useParams } from "react-router";
import { Link } from "react-router";
import AdsterraNativeBanner from "../../Components/AdsterraNativeBanner";
import AdsterraMobile320x50 from "../../Components/AdsterraMobile320x50";
import AdsterraBanner300 from "../../Components/AdsterraBanner300";
import Adsterra160x300 from "../../Components/Adsterra160x300";

const ViewPdfBook = () => {
  const { pdfBooks, refetch, isLoading, isError, error } = useAllPdfBook();
  const { id } = useParams();
  const [isExpanded, setIsExpanded] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="relative">
          <div className="h-24 w-24 rounded-full border-t-8 border-b-8 border-gray-200"></div>
          <div className="absolute top-0 left-0 h-24 w-24 rounded-full border-t-8 border-b-8 border-blue-500 animate-spin"></div>
        </div>
      </div>
    );
  }
  const book = pdfBooks.find((bookI) => bookI._id == id);

  // Sort books by timestamp to get latest books
  const latestBooks = [...pdfBooks]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 4);

  // Function to handle description text
  const truncateDescription = (text, maxLength = 300) => {
    if (text.length <= maxLength) return text;
    return isExpanded ? text : `${text.slice(0, maxLength)}...`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-[1400px] mx-auto px-4 py-6">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-8">
            {/* Book Header Card */}
            <div className="bg-white border border-green-100 shadow-xl p-6 rounded-2xl">
              <div className="flex flex-col md:flex-row gap-8">
                <div className="w-full md:w-[320px] bg-gray-50 rounded-2xl p-4 flex-shrink-0">
                  <div className="relative h-[400px] w-full">
                    <img
                      src={book.coverUrl}
                      alt={book.bookName}
                      className="absolute inset-0 w-full h-full object-contain rounded-xl shadow-md hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="mt-6 space-y-4">
                    <div className="flex justify-center">
                      <div className="rating rating-md">
                        <input type="radio" name="rating-2" className="mask mask-star-2 bg-orange-400" />
                        <input type="radio" name="rating-2" className="mask mask-star-2 bg-orange-400" defaultChecked />
                        <input type="radio" name="rating-2" className="mask mask-star-2 bg-orange-400" />
                        <input type="radio" name="rating-2" className="mask mask-star-2 bg-orange-400" />
                        <input type="radio" name="rating-2" className="mask mask-star-2 bg-orange-400" />
                      </div>
                    </div>
                    <button className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-6 rounded-xl inline-flex items-center justify-center gap-2 transition-all duration-200 shadow-md hover:shadow-lg transform active:scale-95">
                      <svg className="fill-current w-5 h-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M13 8V2H7v6H2l8 8 8-8h-5zM0 18h20v2H0v-2z" />
                      </svg>
                      <a href={book.pdfUrl} className="text-lg">Download PDF</a>
                    </button>
                  </div>
                </div>

                <div className="flex-1 space-y-6">
                  <div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
                      {book.bookName}
                    </h1>
                    <p className="text-xl text-gray-600 font-medium">By <span className="text-blue-600">{book.writerName}</span></p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold shadow-sm">
                      {book.category}
                    </span>
                    <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold shadow-sm">
                      {(book.fileSize / 1024 / 1024).toFixed(2) + " MB"}
                    </span>
                    <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold shadow-sm">
                      {book.pageCount} Pages
                    </span>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800 mb-3 border-b pb-2">Book Details</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Added On</p>
                        <p className="text-gray-800 font-medium">{new Date(book.timestamp).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Writer</p>
                        <p className="text-gray-800 font-medium">{book.writerName}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">Category</p>
                        <p className="text-gray-800 font-medium">{book.category}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 🎯 AD PLACEMENT 1: Top Native Banner */}
            <div className="mb-6">
              <AdsterraNativeBanner />
            </div>

            {/* Description Section */}
            <div className="bg-white border border-green-100 shadow-xl p-8 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-bl-full opacity-50 -mr-10 -mt-10"></div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4 relative z-10">
                Description
              </h2>
              <div className="prose max-w-none text-gray-600 leading-relaxed text-lg relative z-10">
                <p>
                  {truncateDescription(book.description)}
                </p>
                {book.description.length > 300 && (
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="mt-2 text-green-600 hover:text-green-700 font-bold hover:underline transition-colors duration-200"
                  >
                    {isExpanded ? 'Read Less' : 'Read More'}
                  </button>
                )}
              </div>
            </div>

            {/* 🎯 AD PLACEMENT 2: Bottom Native Banner */}
            <div className="mt-8 mb-8">
              <AdsterraNativeBanner />
            </div>

            {/* Mobile Footer Ad */}
            <div className="lg:hidden mb-8">
              <AdsterraMobile320x50 />
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-3">
            <div className="sticky top-24 space-y-6">
              {/* Latest Books Sidebar */}
              <div className="border border-gray-200 bg-white shadow-lg p-5 rounded-2xl">
                <h2 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100 flex items-center justify-between">
                  Latest Books
                  <span className="text-xs font-normal text-green-600 bg-green-50 px-2 py-1 rounded-full">New Arrivals</span>
                </h2>
                <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-1">
                  {latestBooks.map((latestBook) => (
                    <Link
                      key={latestBook._id}
                      to={`/view-pdf-book/${latestBook._id}`}
                      className="flex items-start gap-3 p-2 rounded-xl hover:bg-green-50 transition-all duration-200 group"
                    >
                      <div className="w-14 h-20 flex-shrink-0 relative rounded-lg overflow-hidden shadow-sm group-hover:shadow-md transition-shadow">
                        <img
                          src={latestBook.coverUrl}
                          alt={latestBook.bookName}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 group-hover:text-green-700 transition-colors">{latestBook.bookName}</h3>
                        <p className="text-xs text-gray-500 mt-1">{new Date(latestBook.timestamp).toLocaleDateString()}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Sidebar Ads */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex justify-center">
                <AdsterraBanner300 />
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex justify-center">
                <Adsterra160x300 />
              </div>
            </div>
          </div>
        </div>
      </div>
      <DownNav />
    </div>
  );
};

export default ViewPdfBook;
