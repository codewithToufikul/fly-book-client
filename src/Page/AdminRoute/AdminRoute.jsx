import React, { useEffect } from "react";
import useUser from "../../Hooks/useUser";
import { useNavigate } from "react-router";
import FlyBookLoading from "../../Components/FlyBookLoading";

const AdminRoute = ({ children }) => {
  const { user, loading } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    // Check if loading is complete and user role is not admin
    if (!loading && user?.role !== "admin") {
      navigate("/"); // Redirect to home page
    }
  }, [loading, user, navigate]);

  if (loading) {
    // Show a loading spinner while user data is being fetched
    return (
      <FlyBookLoading />
    );
  }

  // If user is admin, render the children
  if (user?.role === "admin") {
    return children;
  }

  // Return null to prevent rendering if user is redirected
  return null;
};

export default AdminRoute;
