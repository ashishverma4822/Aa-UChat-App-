import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService.js";
import { motion, useReducedMotion } from "framer-motion";

const Navbar = () => {
  const navigate = useNavigate();
  const isAuthenticated = authService.isAuthenticated();
  const currentUser = authService.getCurrentUser();
  const prefersReducedMotion = useReducedMotion();

  const handleLogout = async () => {
    try {
      await authService.logout();
      navigate("/login");
    } catch {
      localStorage.clear();
      navigate("/login");
    }
  };

  const navVariants = {
    hidden: { y: -64, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: prefersReducedMotion ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 16 }
    }
  };

  const itemHover = prefersReducedMotion
    ? {}
    : { scale: 1.06, transition: { type: "spring", stiffness: 300, damping: 20 } };

  return (
    <motion.nav
      role="navigation"
      aria-label="Primary"
      className="fixed inset-x-0 top-0 z-50 border-b shadow-[0_8px_30px_rgb(0,0,0,0.12)]
                 supports-backdrop-filter:backdrop-blur-xl
                 bg-white/15 dark:bg-zinc-900/35
                 border-white/25 dark:border-zinc-800/60"
      initial="hidden"
      animate="visible"
      variants={navVariants}
    >
      <div className="mx-auto max-w-7xl px-6 py-3 sm:px-8 flex items-center justify-between">
        <motion.div whileHover={itemHover} className="shrink-0">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 rounded-md px-3 py-1 text-lg font-semibold tracking-wide 
                       text-cyan-700 hover:text-cyan-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 
                       dark:text-cyan-300 dark:hover:text-cyan-200 dark:focus-visible:ring-cyan-500"
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-cyan-500 ring-4 ring-cyan-500/20 group-hover:ring-cyan-400/25 transition"
            />
            <span>Chat Application</span>
          </Link>
        </motion.div>

        <div className="flex items-center gap-4 sm:gap-6">
          {isAuthenticated ? (
            <>
              <motion.div whileHover={itemHover}>
                <Link
                  to="/chatarea"
                  className="rounded-md px-4 py-2 text-sm font-medium text-zinc-800 hover:text-cyan-600
                             focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
                             dark:text-zinc-200 dark:hover:text-cyan-300 dark:focus-visible:ring-cyan-500"
                >
                  Chat Area
                </Link>
              </motion.div>

              <motion.div
                whileHover={itemHover}
                className="flex items-center gap-4 rounded-full border px-4 py-2
                           bg-white/20 dark:bg-zinc-800/60
                           border-white/25 dark:border-zinc-700"
              >
                <span className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300">
                  Welcome, <span className="font-medium text-cyan-700 dark:text-cyan-300">{currentUser?.username || "User"}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="rounded-full bg-cyan-500 px-4 py-1.5 text-sm font-semibold text-black
                             hover:bg-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
                             dark:text-zinc-900 dark:focus-visible:ring-cyan-500"
                >
                  Logout
                </button>
              </motion.div>
            </>
          ) : (
            <>
              <motion.div whileHover={itemHover}>
                <Link
                  to="/login"
                  className="rounded-md px-4 py-2 text-sm font-medium text-zinc-800 hover:text-cyan-600
                             focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
                             dark:text-zinc-200 dark:hover:text-cyan-300 dark:focus-visible:ring-cyan-500"
                >
                  Login
                </Link>
              </motion.div>

              <motion.div whileHover={itemHover}>
                <Link
                  to="/signup"
                  className="rounded-md bg-linear-to-b from-cyan-500 to-cyan-600 px-4 py-2 text-sm font-semibold text-black
                             shadow-sm hover:from-cyan-400 hover:to-cyan-500
                             focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400
                             dark:text-zinc-900 dark:focus-visible:ring-cyan-500"
                >
                  Signup
                </Link>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
