import React from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const Signup = () => {
  const [username, setUsername] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [touched, setTouched] = React.useState({ username: false, email: false, password: false, confirmPassword: false });
  const navigate = useNavigate();
  const reduce = useReducedMotion();

  const invalidEmail = touched.email && !/^\S+@\S+\.\S+$/.test(email);
  const passwordMismatch = touched.confirmPassword && password !== confirmPassword;
  const disabled =
    !username.trim() ||
    !email.trim() ||
    !password.trim() ||
    !confirmPassword.trim() ||
    isLoading ||
    invalidEmail ||
    passwordMismatch;

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsLoading(true);
    try {
      if (password !== confirmPassword) {
        setMessage("Passwords do not match.");
        setIsLoading(false);
        return;
      }
      const result = await authService.signup(username.trim(), email.trim(), password);
      if (result.success) {
        setMessage("Account created successfully! Please login");
        setTimeout(() => navigate("/login"), reduce ? 0 : 900);
      } else {
        setMessage("Signup failed, please try again.");
      }
    } catch (error) {
      setMessage(error.message || "Signup failed, please try again.");
      console.error("Signup failed", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-dvh flex items-center justify-center overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.05),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_bottom,rgba(0,0,0,0.35),transparent_60%)]" />
      </div>

      <div className="relative w-full max-w-md flex flex-col items-stretch px-6 py-16">
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{
            y: 0,
            opacity: 1,
            transition: reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 90, damping: 14 },
          }}
          className="rounded-2xl border border-white/20 bg-white/70 p-7 shadow-lg ring-1 ring-black/5 backdrop-blur-md dark:border-zinc-700/50 dark:bg-zinc-900/50 dark:ring-white/5"
        >
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Signup
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
              Create an account to start chatting.
            </p>
          </div>

          <form
            onSubmit={handleSignup}
            className="space-y-5"
            noValidate
            aria-describedby={message ? "auth-message" : undefined}
          >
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
                onBlur={() => setTouched((t) => ({ ...t, username: true }))}
                className="w-full rounded-xl border border-zinc-300/70 bg-white/60 px-4 py-3 text-zinc-900 placeholder-zinc-500 shadow-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-cyan-500 dark:focus:ring-cyan-500"
                maxLength={20}
                required
                disabled={isLoading}
                autoComplete="username"
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="email" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                aria-invalid={invalidEmail || undefined}
                className={`w-full rounded-xl border bg-white/60 px-4 py-3 text-zinc-900 placeholder-zinc-500 shadow-sm outline-none transition focus:ring-2 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder-zinc-500 ${
                  invalidEmail
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500 dark:border-rose-500"
                    : "border-zinc-300/70 focus:border-cyan-400 focus:ring-cyan-400 dark:border-zinc-700 dark:focus:border-cyan-500 dark:focus:ring-cyan-500"
                }`}
                maxLength={40}
                required
                disabled={isLoading}
                autoComplete="email"
              />
              <AnimatePresence>
                {invalidEmail && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="text-xs text-rose-500"
                  >
                    Please enter a valid email address.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <div className="grid gap-2">
              <label htmlFor="password" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                className="w-full rounded-xl border border-zinc-300/70 bg-white/60 px-4 py-3 text-zinc-900 placeholder-zinc-500 shadow-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-cyan-500 dark:focus:ring-cyan-500"
                maxLength={20}
                required
                disabled={isLoading}
                autoComplete="new-password"
              />
            </div>

            <div className="grid gap-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, confirmPassword: true }))}
                className={`w-full rounded-xl border bg-white/60 px-4 py-3 text-zinc-900 placeholder-zinc-500 shadow-sm outline-none transition focus:ring-2 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder-zinc-500 ${
                  passwordMismatch
                    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500 dark:border-rose-500"
                    : "border-zinc-300/70 focus:border-cyan-400 focus:ring-cyan-400 dark:border-zinc-700 dark:focus:border-cyan-500 dark:focus:ring-cyan-500"
                }`}
                maxLength={20}
                required
                disabled={isLoading}
                autoComplete="new-password"
              />
              <AnimatePresence>
                {passwordMismatch && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="text-xs text-rose-500"
                  >
                    Passwords do not match.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="submit"
              disabled={disabled}
              whileTap={disabled || reduce ? {} : { scale: 0.98 }}
              whileHover={disabled || reduce ? {} : { y: -1 }}
              className="inline-flex w-full items-center justify-center rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-black shadow-sm transition hover:bg-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-900 dark:focus-visible:ring-cyan-500"
            >
              {isLoading ? "Creating Account..." : "Signup"}
            </motion.button>

            {message && (
              <p
                id="auth-message"
                className={`mt-3 text-center text-sm ${
                  message.toLowerCase().includes("success")
                    ? "text-emerald-500"
                    : "text-rose-400"
                }`}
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

export default Signup;
