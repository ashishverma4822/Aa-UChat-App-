import React from "react";
import { Link } from "react-router-dom";
import { authService } from "../services/authService";
import { motion, useReducedMotion } from "framer-motion";

const MainPage = () => {
  const isAuthenticated = authService.isAuthenticated();
  const reduce = useReducedMotion();

  const container = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 14, staggerChildren: 0.08, delayChildren: 0.12 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 16 } },
  };

  return (
    <div className="relative min-h-dvh flex flex-col overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute -top-40 -left-40 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute top-10 -right-20 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.06),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.35),transparent_60%)]" />
      </div>

      <motion.main
        initial="hidden"
        animate="visible"
        variants={container}
        className="flex flex-1 flex-col items-center justify-center w-full max-w-5xl mx-auto px-4 py-12 sm:px-6 sm:py-20 lg:px-8"
      >
        <motion.div variants={item} className="mb-8 inline-flex items-center justify-center rounded-full border px-4 py-2 text-xs font-medium text-zinc-700/80 dark:text-zinc-300/80 border-zinc-200/70 dark:border-zinc-800/70 backdrop-blur supports-backdrop-filter:backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-emerald-500 mr-2" />
          Live, real-time chat
        </motion.div>

        <motion.div variants={item} className="flex items-center justify-center gap-3 mb-6">
          <span className="text-3xl sm:text-4xl">💬</span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Welcome to Chat Application
          </h1>
        </motion.div>

        <motion.p variants={item} className="mb-10 max-w-2xl text-base text-zinc-600 dark:text-zinc-300">
          Connect with people around the world in real-time.
        </motion.p>

        <motion.div variants={item} className="mb-14 flex flex-wrap items-center justify-center gap-5">
          {isAuthenticated ? (
            <Link
              to="/chatarea"
              className="rounded-full bg-cyan-500 px-6 py-3 text-base font-semibold text-black shadow-sm hover:bg-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:text-zinc-900 dark:focus-visible:ring-cyan-500"
            >
              Go to Chat Area
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full bg-cyan-500 px-6 py-3 text-base font-semibold text-black shadow-sm hover:bg-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:text-zinc-900 dark:focus-visible:ring-cyan-500"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-full border border-zinc-300/70 px-6 py-3 text-base font-semibold text-zinc-900 hover:border-cyan-400 hover:text-cyan-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:border-zinc-800 dark:text-zinc-100 dark:hover:text-cyan-300 dark:focus-visible:ring-cyan-500"
              >
                Sign Up
              </Link>
            </>
          )}
        </motion.div>

        <motion.section variants={container} className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { icon: "🌐", title: "Real-time Messaging", desc: "Chat instantly with users online." },
            { icon: "👥", title: "Multiple Users", desc: "See who's online and join the conversation." },
            { icon: "🔒", title: "Private Chats", desc: "Send private messages to specific users." },
          ].map((f) => (
            <motion.div
              key={f.title}
              variants={item}
              whileHover={reduce ? {} : { y: -4, scale: 1.02 }}
              className="group rounded-2xl border border-white/20 bg-white/60 px-6 py-7 text-left shadow-sm ring-1 ring-inset ring-zinc-900/5 backdrop-blur-md transition-colors hover:bg-white/80 dark:border-zinc-700/50 dark:bg-zinc-900/40 dark:ring-white/5 dark:hover:bg-zinc-900/55"
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-2xl text-cyan-600 ring-1 ring-cyan-500/20 dark:text-cyan-300">
                {f.icon}
              </div>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{f.title}</h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">{f.desc}</p>
            </motion.div>
          ))}
        </motion.section>
      </motion.main>
    </div>
  );
};

export default MainPage;
