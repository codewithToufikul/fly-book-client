import React, { useState, useEffect } from "react";
import Navbar from "../../Components/Navbar/Navbar";
import DownNav from "../../Components/DownNav/DownNav";
import organization from "../../assets/patnr.svg"
import { FaPlus } from "react-icons/fa";
import { Link } from "react-router";
import AdsterraNativeBanner from "../../Components/AdsterraNativeBanner";
import AdsterraMobile320x50 from "../../Components/AdsterraMobile320x50";
import AdsterraBanner300 from "../../Components/AdsterraBanner300";
import Adsterra160x300 from "../../Components/Adsterra160x300";

const Organizations = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
        const response = await fetch("https://api.flybook.com.bd/api/v1/organizations/aprooved");
        const result = await response.json();

        if (result.success) {
          setOrganizations(result.data);
        } else {
          setError(result.message);
        }
      } catch (err) {
        setError("Failed to fetch organizations");
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizations();
  }, []);
  const partnarOrg = organizations.filter(org => org.orgType === "partner organization");
  return (
    <div>
      <Navbar />
      <div className="max-w-[1400px] mx-auto px-4 py-6">



        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-9">
            <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 gap-4">
              <div className="text-xl md:text-2xl font-bold text-gray-700 text-center md:text-left">
                Partner Organizations
              </div>
              <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                <Link to="/organizations-events" className="btn btn-sm md:btn-md btn-accent rounded-xl text-white font-bold flex items-center justify-center gap-2">
                  <span>Events</span>
                </Link>
                <Link to="/my-organizations" className="btn btn-sm md:btn-md btn-secondary rounded-xl text-white font-bold flex items-center justify-center gap-2">
                  <span>My Orgs</span>
                </Link>
                <Link to="/social-organizations" className="btn btn-sm md:btn-md btn-info rounded-xl text-white font-bold flex items-center justify-center gap-2">
                  <span>Social Orgs</span>
                </Link>
                <Link to="/add-organization" className="btn btn-sm md:btn-md btn-primary rounded-xl text-white font-bold flex items-center justify-center gap-2">
                  <FaPlus className="text-sm" />
                  <span>Add Org</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
              {loading ? (
                <div className="col-span-full text-center py-12">
                  <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
              ) : error ? (
                <div className="col-span-full text-center py-12">
                  <div className="text-error font-medium">{error}</div>
                  <button onClick={() => window.location.reload()} className="btn btn-ghost btn-sm mt-2">Try Again</button>
                </div>
              ) : partnarOrg.length === 0 ? (
                <div className="col-span-full text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                  No organizations found
                </div>
              ) : (
                partnarOrg.slice().reverse().map((org) => (
                  <div key={org._id} className="card bg-base-100 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <figure className="px-4 pt-4">
                      <img
                        src={org.profileImage || "https://placeholder.com/300x200"}
                        alt={org.orgName}
                        className="rounded-xl h-40 w-full object-cover"
                      />
                    </figure>
                    <div className="card-body p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <img
                          src={org.postByProfile || "https://placeholder.com/40x40"}
                          alt={org.postByName}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-100"
                        />
                        <div className="min-w-0">
                          <h3 className="font-medium text-sm truncate">{org.postByName}</h3>
                          <p className="text-xs text-gray-500">
                            {new Date(org.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      <h2 className="card-title text-lg truncate">{org.orgName}</h2>
                      <p className="text-sm text-gray-600 line-clamp-2">{org.description}</p>
                      <div className="card-actions justify-end mt-4">
                        <Link to={`/organization/${org._id}`} className="btn btn-primary btn-sm rounded-lg w-full">
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* 🎯 AD PLACEMENT 2: Bottom Native Banner */}
            <div className="mb-8">
              <AdsterraNativeBanner />
            </div>

            {/* Mobile Footer Ad */}
            <div className="lg:hidden mb-8">
              <AdsterraMobile320x50 />
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 space-y-6">
              {/* Box Ad */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex justify-center">
                <AdsterraBanner300 />
              </div>

              {/* Promotional or Info Card */}
              <div className="bg-gradient-to-br from-primary to-secondary rounded-xl p-6 text-white shadow-lg">
                <h3 className="font-bold text-lg mb-2">Partner With Us 🤝</h3>
                <p className="text-white/90 text-sm mb-4">Register your organization and reach thousands of students.</p>
                <Link to="/add-organization" className="btn btn-white btn-sm w-full text-primary font-bold hover:bg-gray-100 border-none">
                  Get Started
                </Link>
              </div>

              {/* Vertical Ad */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex justify-center">
                <Adsterra160x300 />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className=" mt-12">
        <DownNav />
      </div>
      <style>
        {`
          @keyframes fadeInScale {
            0% {
              opacity: 0;
              transform: scale(0.95);
            }
            100% {
              opacity: 1;
              transform: scale(1);
            }
          }

          .animate-fade-in-scale {
            animation: fadeInScale 1s ease-out forwards;
            transition: transform 0.3s ease;
          }

          .animate-fade-in-scale:hover {
            transform: scale(1.02);
          }
        `}
      </style>
    </div>
  );
};

export default Organizations;
