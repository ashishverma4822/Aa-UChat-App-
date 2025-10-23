import React from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import { motion, useReducedMotion } from "framer-motion";

const Login = () => {
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [showPwd, setShowPwd] = React.useState(false);
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsLoading(true);
    try {
      const result = await authService.login(username, password);
      if (result.success) {
        setMessage("Login successful");
        setTimeout(() => navigate("/chatarea"), reduce ? 0 : 900);
      } else {
        setMessage("Login failed, please try again.");
      }
    } catch (error) {
      setMessage(error.message || "Login failed, please try again.");
      console.error("login failed", error);
    } finally {
      setIsLoading(false);
    }
  };

  const disabled = !username.trim() || !password.trim() || isLoading;

  return (
    <div className="relative min-h-dvh flex items-center justify-center overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.05),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_bottom,rgba(0,0,0,0.35),transparent_60%)]" />
      </div>

      <div className="relative mx-auto max-w-md flex flex-col items-stretch px-6 py-16">
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1, transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 14 } }}
          className="rounded-2xl border border-white/20 bg-white/70 p-6 shadow-lg ring-1 ring-black/5 backdrop-blur-md dark:border-zinc-700/50 dark:bg-zinc-900/50 dark:ring-white/5"
        >
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Login</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Welcome back. Enter your credentials to continue.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5" aria-describedby={message ? "auth-message" : undefined}>
            <div className="grid gap-2">
              <label htmlFor="username" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Username
              </label>
              <input
                id="username"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-zinc-300/70 bg-white/60 px-4 py-3 text-zinc-900 placeholder-zinc-500 shadow-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-cyan-500 dark:focus:ring-cyan-500"
                maxLength={20}
                required
                disabled={isLoading}
                autoComplete="username"
              />
            </div>

            <div className="grid gap-2 relative">
              <label htmlFor="password" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Password
              </label>
              <input
                id="password"
                type={showPwd ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-zinc-300/70 bg-white/60 px-4 py-3 pr-10 text-zinc-900 placeholder-zinc-500 shadow-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-cyan-500 dark:focus:ring-cyan-500"
                maxLength={20}
                required
                disabled={isLoading}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                className="absolute inset-y-0 right-3 my-auto inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:text-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:text-zinc-400 dark:hover:text-zinc-200 dark:focus-visible:ring-cyan-500"
                aria-label={showPwd ? "Hide password" : "Show password"}
                aria-pressed={showPwd}
                tabIndex={0}
              >
                {showPwd ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M2 2l20 20" />
                    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                    <path d="M14.084 14.158A3 3 0 0 1 9.842 9.916" />
                    <path d="M17.479 17.499A10.75 10.75 0 0 1 2.062 12.348a1 1 0 0 1 0-.696A10.75 10.75 0 0 1 6.508 6.509" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            <motion.button
              type="submit"
              disabled={disabled}
              whileTap={disabled || reduce ? {} : { scale: 0.98 }}
              whileHover={disabled || reduce ? {} : { y: -1 }}
              className="inline-flex w-full items-center justify-center rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-black shadow-sm transition hover:bg-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-900 dark:focus-visible:ring-cyan-500"
            >
              {isLoading ? "Logging in..." : "Login"}
            </motion.button>

            {message && (
              <p
                id="auth-message"
                className={`mt-3 text-center text-sm ${message.toLowerCase().includes("successful") ? "text-emerald-500" : "text-rose-400"}`}
                role="status"
                aria-live="polite"
              >
                {message}
              </p>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
