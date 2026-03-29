import { useState, useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../services/api";

const PrivateRoutes = () => {
  const [authState, setAuthState] = useState({
    isAuthenticated: null,
    user: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log("PrivateRoutes: Checking authentication...");
        const response = await api.fetch("http://localhost:8000/auth/me");

        if (response.ok) {
          const userData = await response.json();
          console.log("PrivateRoutes: User authenticated:", userData);

          if (userData && userData.username) {
            setAuthState({
              isAuthenticated: true,
              user: userData,
              isLoading: false,
              error: null,
            });
          } else {
            throw new Error("Invalid user data structure");
          }
        } else {
          setAuthState({
            isAuthenticated: false,
            user: null,
            isLoading: false,
            error: "Authentication failed",
          });
        }
      } catch (error) {
        console.error("PrivateRoutes: Authentication check failed:", error);
        setAuthState({
          isAuthenticated: false,
          user: null,
          isLoading: false,
          error: error.message,
        });
      }
    };

    checkAuth();
  }, []);

  if (authState.isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return authState.isAuthenticated ? (
    <Outlet context={{ authState }} />
  ) : (
    <Navigate to="/login" />
  );
};

export default PrivateRoutes;
