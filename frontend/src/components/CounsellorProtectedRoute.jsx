
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { API_URL } from "../api";

function CounsellorProtectedRoute({ children }) {
  const [authStatus, setAuthStatus] = useState("checking");

  useEffect(() => {
    let isMounted = true;

    fetch(`${API_URL}/counsellors/me`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Not authenticated");
        }

        return response.json();
      })
      .then((data) => {
        if (!isMounted) return;

        if (data.counsellor?.must_change_password === true) {
          setAuthStatus("change-password");
        } else {
          setAuthStatus("authenticated");
        }
      })
      .catch(() => {
        if (isMounted) {
          setAuthStatus("unauthenticated");
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (authStatus === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7FC]">
        Checking counsellor login...
      </div>
    );
  }

  if (authStatus === "unauthenticated") {
    return <Navigate to="/counsellor-login" replace />;
  }

  if (authStatus === "change-password") {
    return <Navigate to="/counsellor-change-password" replace />;
  }

  return children;
}

export default CounsellorProtectedRoute;
