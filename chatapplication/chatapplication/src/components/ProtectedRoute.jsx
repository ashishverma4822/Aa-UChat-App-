import React from "react";
import { Navigate } from "react-router-dom";
import { authService } from "../services/authService";
import { motion, useReducedMotion } from "framer-motion";

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = authService.isAuthenticated();
  const [checking, setChecking] = React.useState(true);
  const reduce = useReducedMotion();

  React.useEffect(() => {
    const t = setTimeout(() => setChecking(false), reduce ? 0 : 500);
    return () => clearTimeout(t);
  }, [reduce]);

  if (checking) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-lg bg-black/30 dark:bg-zinc-900/50"
        role="status"
        aria-live="polite"
        aria-label="Loading protected content"
      >
        <motion.div
          className="w-12 h-12 rounded-full border-4 border-cyan-400 border-t-transparent shadow-lg 
                     motion-reduce:animate-none"
          animate={reduce ? {} : { rotate: 360 }}
          transition={reduce ? {} : { repeat: Infinity, duration: 1, ease: "linear" }}
        />
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
