import React, { useState, useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import useAllBook from "../../Hooks/useAllBook";
import JourneyMap from "../../Components/BookJourney/JourneyMap";
import JourneyTimeline from "../../Components/BookJourney/JourneyTimeline";
import JourneyStatsCard from "../../Components/BookJourney/JourneyStatsCard";
import { BookOpen, ChevronDown, Info, Route } from "lucide-react";

const BookJourneyMap = () => {
  const { allBooks, isLoading: booksLoading } = useAllBook();
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [activeStep, setActiveStep] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Set default selected book ID once books are loaded
  useEffect(() => {
    if (allBooks && allBooks.length > 0 && !selectedBookId) {
      setSelectedBookId(allBooks[0]._id);
    }
  }, [allBooks, selectedBookId]);

  // Fetch the selected book's journey dynamically from the API
  const { data: selectedBook, isLoading: journeyLoading } = useQuery({
    queryKey: ["bookJourney", selectedBookId],
    queryFn: async () => {
      if (!selectedBookId) return null;
      const token = localStorage.getItem("token");
      const res = await axios.get(`https://api.flybook.com.bd/books/journey/${selectedBookId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      return res.data;
    },
    enabled: !!selectedBookId,
    retry: 1,
  });

  const handleBookChange = (bookId) => {
    setSelectedBookId(bookId);
    setActiveStep(null);
    setDropdownOpen(false);
  };

  const handleStepClick = useCallback(
    (idx) => {
      setActiveStep((prev) => (prev === idx ? null : idx));
    },
    []
  );

  if (booksLoading || journeyLoading || !selectedBook) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-base-200">
        <div className="flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <span className="text-sm font-semibold text-base-content/60">Loading Book Journey Tracker...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-base-200 p-4 gap-4">
      {/* ── Header ─────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Route size={22} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-base-content leading-tight">
              Book Journey Tracker
            </h1>
            <p className="text-xs text-base-content/50">
              Onindo বইয়ের সম্পূর্ণ যাত্রাপথ — মালিক থেকে মালিকে
            </p>
          </div>
        </div>

        {/* Live data badge */}
        <div className="flex items-center gap-2">
          <div className="badge badge-success badge-sm gap-1 py-2.5 px-3 font-semibold text-white">
            <Info size={12} /> Live Data
          </div>

          {/* Book Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen((p) => !p)}
              className="btn btn-sm btn-primary gap-2 pr-3"
            >
              <BookOpen size={16} />
              <span className="max-w-[160px] truncate">{selectedBook?.bookName}</span>
              <ChevronDown
                size={14}
                className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-1 z-50 bg-base-100 border border-base-300 rounded-xl shadow-2xl w-72 overflow-hidden">
                {allBooks.map((book) => (
                  <button
                    key={book._id}
                    onClick={() => handleBookChange(book._id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-primary/5 transition-colors border-b border-base-200 last:border-0 ${
                      selectedBookId === book._id ? "bg-primary/10" : ""
                    }`}
                  >
                    <img
                      src={book.imageUrl}
                      alt={book.bookName}
                      className="w-9 h-12 object-cover rounded-md flex-shrink-0 bg-base-300"
                      onError={(e) => {
                        e.target.src =
                          "https://placehold.co/36x48/6366f1/white?text=📚";
                      }}
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-base-content truncate">
                        {book.bookName}
                      </p>
                      <p className="text-xs text-base-content/50 truncate">
                        {book.writer}
                      </p>
                    </div>
                    {selectedBookId === book._id && (
                      <span className="ml-auto text-primary text-lg">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Close dropdown on outside click */}
      {dropdownOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setDropdownOpen(false)}
        />
      )}

      {/* ── Stats Row ──────────────────────────────────── */}
      <JourneyStatsCard book={selectedBook} />

      {/* ── Map + Timeline ─────────────────────────────── */}
      <div className="flex flex-col lg:flex-row gap-4 flex-1" style={{ minHeight: "520px" }}>
        {/* Map */}
        <div className="flex-1 rounded-2xl overflow-hidden shadow-lg border border-base-300 bg-base-100 relative" style={{ minHeight: "480px" }}>
          <JourneyMap
            book={selectedBook}
            activeStep={activeStep}
            onStepClick={handleStepClick}
          />

          {/* Map overlay legend */}
          <div className="absolute bottom-4 left-4 bg-base-100/90 backdrop-blur-sm rounded-xl border border-base-300 px-3 py-2 shadow-md text-xs space-y-1">
            <div className="flex items-center gap-2 text-base-content/70 font-semibold mb-1">
              Legend
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-indigo-500" />
              <span>মার্কার ক্লিক করুন বিস্তারিত দেখতে</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-indigo-400 border-dashed border" style={{ borderStyle: "dashed" }} />
              <span>বইয়ের যাত্রাপথ</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span>বর্তমান মালিক</span>
            </div>
          </div>
        </div>

        {/* Timeline Sidebar */}
        <div
          className="lg:w-80 rounded-2xl border border-base-300 bg-base-100 shadow-lg overflow-hidden flex flex-col"
          style={{ maxHeight: "600px" }}
        >
          <JourneyTimeline
            book={selectedBook}
            onStepClick={handleStepClick}
            activeStep={activeStep}
          />
        </div>
      </div>

      {/* ── Book Info Bar ───────────────────────────────── */}
      <div className="flex items-center gap-4 bg-base-100 rounded-2xl border border-base-300 p-4 shadow-sm">
        <img
          src={selectedBook.coverImage}
          alt={selectedBook.bookName}
          className="w-12 h-16 object-cover rounded-lg flex-shrink-0 bg-base-300 shadow"
          onError={(e) => {
            e.target.src = "https://placehold.co/48x64/6366f1/white?text=📚";
          }}
        />
        <div className="flex-1 min-w-0">
          <p className="font-extrabold text-base-content text-base leading-tight">
            {selectedBook.bookName}
          </p>
          <p className="text-sm text-base-content/60">
            {selectedBook.writer} &mdash; {selectedBook.publisher}
          </p>
          <div className="flex gap-2 mt-1.5 flex-wrap">
            <span className="badge badge-ghost badge-sm">{selectedBook.category}</span>
            <span className="badge badge-primary badge-sm badge-outline">Onindo Transfer</span>
            <span className="badge badge-success badge-sm badge-outline">
              {selectedBook.journey.length} Owners
            </span>
          </div>
        </div>
        <div className="hidden sm:flex flex-col items-end gap-1 text-xs text-base-content/50">
          <span>📅 শুরু: {new Date(selectedBook.journey[0].transferDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
          <span>📍 শুরু: {selectedBook.journey[0].location}</span>
          <span>📍 বর্তমান: {selectedBook.journey[selectedBook.journey.length - 1].location}</span>
        </div>
      </div>
    </div>
  );
};

export default BookJourneyMap;
