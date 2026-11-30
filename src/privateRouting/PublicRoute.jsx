import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

const PublicRoute = ({ children, redirectTo = "/dashboard" }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (isAuthenticated) {
    // Check if there is an active workspace invitation token
    const searchParams = new URLSearchParams(location.search);
    const token = searchParams.get("token") || sessionStorage.getItem("inviteToken");
    if (token) {
      sessionStorage.removeItem("inviteToken");
      return <Navigate to={`/workspace/invite/accept/${token}`} replace />;
    }

    // Check if user needs workspace setup
    if (user && (!user.company || (!user.setupCompleted && user.isAdmin))) {
      return <Navigate to="/setup-workspace" replace />;
    }

    return <Navigate to={redirectTo} replace />;
  }

  return <div className="animate-fade-in">{children}</div>;
};

export default PublicRoute;
