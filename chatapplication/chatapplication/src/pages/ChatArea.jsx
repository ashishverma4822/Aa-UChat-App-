import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import SockJS from "sockjs-client";
import { Stomp } from "@stomp/stompjs";
import { authService } from "../services/authService";
import PrivateChat from "./PrivateChat";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const ChatArea = () => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
  }, [currentUser, navigate]);

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState("");
  const [privateChats, setPrivateChats] = useState(new Map());
  const [unreadMessages, setUnreadMessages] = useState(new Map());

  const privateMessageHandlers = useRef(new Map());
  const stompClient = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const emojis = ["😀", "😂", "😍", "🤔", "👍", "❤️", "🎉", "🔥", "😎", "⭐", "✨", "💯"];

  if (!currentUser) return null;

  const { username, color: userColor } = currentUser;

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }, [reduce]);

  const registerPrivateMessageHandler = useCallback((otherUser, handler) => {
    privateMessageHandlers.current.set(otherUser, handler);
  }, []);
  const unregisterPrivateMessageHandler = useCallback((otherUser) => {
    privateMessageHandlers.current.delete(otherUser);
  }, []);

  useEffect(() => {
    let reconnectInterval;
    const connectAndFetch = async () => {
      if (!username) return;
      setOnlineUsers((prev) => {
        const s = new Set(prev);
        s.add(username);
        return s;
      });

      const socket = new SockJS("http://localhost:8080/ws");
      stompClient.current = Stomp.over(socket);
      stompClient.current.debug = () => {};

      stompClient.current.connect(
        { "client-id": username, "session-id": Date.now().toString(), username },
        () => {
          clearInterval(reconnectInterval);

          stompClient.current.subscribe("/topic/public", (msg) => {
            const chatMessage = JSON.parse(msg.body);
            setOnlineUsers((prev) => {
              const s = new Set(prev);
              if (chatMessage.type === "JOIN") s.add(chatMessage.sender);
              else if (chatMessage.type === "LEAVE") s.delete(chatMessage.sender);
              return s;
            });
            if (chatMessage.type === "TYPING") {
              setIsTyping(chatMessage.sender);
              clearTimeout(typingTimeoutRef.current);
              typingTimeoutRef.current = setTimeout(() => setIsTyping(""), 2000);
              return;
            }
            setMessages((prev) => [
              ...prev,
              {
                ...chatMessage,
                timestamp: chatMessage.timestamp || new Date(),
                id: chatMessage.id || Date.now() + Math.random(),
              },
            ]);
          });

          stompClient.current.subscribe(`/user/${username}/queue/private`, (msg) => {
            const privateMessage = JSON.parse(msg.body);
            const otherUser = privateMessage.sender === username ? privateMessage.recipient : privateMessage.sender;
            const handler = privateMessageHandlers.current.get(otherUser);
            if (handler) {
              try {
                handler(privateMessage);
              } catch (e) {
                console.error("Error calling handler:", e);
              }
            } else if (privateMessage.recipient === username) {
              setUnreadMessages((prev) => {
                const m = new Map(prev);
                const c = m.get(otherUser) || 0;
                m.set(otherUser, c + 1);
                return m;
              });
            }
          });

          stompClient.current.send(
            "/app/chat.addUser",
            {},
            JSON.stringify({ sender: username, type: "JOIN", color: userColor })
          );

          authService
            .getOnlineUsers()
            .then((data) => {
              const fetchedUsers = Object.keys(data);
              setOnlineUsers((prev) => {
                const merged = new Set(prev);
                fetchedUsers.forEach((u) => merged.add(u));
                merged.add(username);
                return merged;
              });
            })
            .catch((err) => console.error("Error fetching initial online users:", err));
        },
        (error) => {
          console.error("STOMP connection error:", error);
          if (!reconnectInterval) {
            reconnectInterval = setInterval(() => connectAndFetch(), 5000);
          }
        }
      );
    };

    connectAndFetch();

    return () => {
      if (stompClient.current && stompClient.current.connected) {
        stompClient.current.disconnect();
      }
      clearTimeout(typingTimeoutRef.current);
      clearInterval(reconnectInterval);
    };
  }, [username, userColor, registerPrivateMessageHandler, unregisterPrivateMessageHandler]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const openPrivateChat = (otherUser) => {
    if (otherUser === username) return;
    setPrivateChats((prev) => {
      const m = new Map(prev);
      m.set(otherUser, true);
      return m;
    });
    setUnreadMessages((prev) => {
      const m = new Map(prev);
      m.delete(otherUser);
      return m;
    });
  };
  const closePrivateChat = (otherUser) => {
    setPrivateChats((prev) => {
      const m = new Map(prev);
      m.delete(otherUser);
      return m;
    });
    unregisterPrivateMessageHandler(otherUser);
  };
  const sendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && stompClient.current && stompClient.current.connected) {
      const chatMessage = { sender: username, content: message, type: "CHAT", color: userColor };
      stompClient.current.send("/app/chat.sendMessage", {}, JSON.stringify(chatMessage));
      setMessage("");
      setShowEmojiPicker(false);
    }
  };
  const handleTyping = (e) => {
    setMessage(e.target.value);
    if (stompClient.current && stompClient.current.connected && e.target.value.trim()) {
      stompClient.current.send("/app/chat.sendMessage", {}, JSON.stringify({ sender: username, type: "TYPING" }));
    }
  };
  const addEmoji = (emoji) => {
    setMessage((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };
  const formatTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour12: false, hour: "2-digit", minute: "2-digit" });
  const handleDisconnect = async () => {
    try {
      await authService.logout();
      navigate("/login");
    } catch {
      navigate("/login");
    }
  };
  const msgVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 16 } },
  };

  return (
    <div className="relative grid min-h-dvh h-dvh pt-16 grid-cols-1 md:grid-cols-[280px_1fr] overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <aside className="relative min-h-0 flex flex-col border-r border-zinc-200/70 bg-white/60 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="flex items-center justify-between border-b border-zinc-200/70 px-4 py-3 dark:border-zinc-800">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-700 dark:text-zinc-300">Users</h3>
          <button
            onClick={handleDisconnect}
            className="rounded-md px-2 py-1 text-xs text-zinc-600 hover:text-rose-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 dark:text-zinc-400"
          >
            Logout
          </button>
        </div>
        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-2 py-2">
          {Array.from(onlineUsers).map((user) => (
            <button
              key={user}
              onClick={() => openPrivateChat(user)}
              className={`group mb-1 flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-zinc-100/70 dark:hover:bg-zinc-800/60 ${
                user === username ? "ring-1 ring-cyan-400/40" : ""
              }`}
            >
              <span
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white"
                style={{ backgroundColor: user === username ? userColor : "#007bff" }}
                aria-hidden="true"
              >
                {user.charAt(0).toUpperCase()}
              </span>
              <span className="flex-1 truncate">{user}</span>
              {user === username && <span className="text-xs text-zinc-500 dark:text-zinc-400">(You)</span>}
              {unreadMessages.has(user) && (
                <span className="relative inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-semibold text-white">
                  {unreadMessages.get(user)}
                  <span className="sr-only">Unread messages</span>
                </span>
              )}
            </button>
          ))}
        </div>
      </aside>

      <section className="relative min-h-0 flex flex-1 flex-col">
        <div className="flex items-center justify-between border-b border-zinc-200/70 bg-white/60 px-4 py-3 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/40">
          <div>
            <h2 className="text-lg font-semibold">Chat Area</h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Welcome, {username}!</p>
          </div>
        </div>

        <div className="relative min-h-0 flex-1 overflow-y-auto bg-linear-to-b from-transparent to-zinc-100/40 p-3 dark:to-zinc-900/30">
          <div className="mx-auto flex max-w-3xl flex-col gap-2">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  layout="position"
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, y: 6 }}
                  variants={msgVariants}
                  className="w-full"
                >
                  {msg.type === "JOIN" && (
                    <div className="mx-auto w-fit rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      {msg.sender} joined the chat
                    </div>
                  )}
                  {msg.type === "LEAVE" && (
                    <div className="mx-auto w-fit rounded-full bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                      {msg.sender} left the chat
                    </div>
                  )}
                  {msg.type === "CHAT" && (
                    <div className={`flex w-full ${msg.sender === username ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ring-1 ring-inset ${
                          msg.sender === username
                            ? "bg-cyan-500 text-black ring-cyan-600/20"
                            : "bg-white/70 text-zinc-900 ring-zinc-900/5 dark:bg-zinc-900/60 dark:text-zinc-100 dark:ring-white/5"
                        }`}
                      >
                        <div className="mb-1 flex items-center gap-2">
                          <span
                            className={`text-xs font-semibold ${msg.sender === username ? "text-black/80" : "text-zinc-700 dark:text-zinc-300"}`}
                            style={{ color: msg.sender === username ? undefined : msg.color || "#007bff" }}
                          >
                            {msg.sender}
                          </span>
                          <span className="text-[10px] text-zinc-500">{formatTime(msg.timestamp)}</span>
                        </div>
                        <div className="text-sm leading-relaxed wrap-break-word">{msg.content}</div>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {isTyping && isTyping !== username && (
              <div className="flex items-center gap-2 pl-1 text-xs text-cyan-500">
                <span className="inline-flex h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-500" />
                <span className="inline-flex h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-500 [animation-delay:150ms]" />
                <span className="inline-flex h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-500 [animation-delay:300ms]" />
                <span className="sr-only">{isTyping} is typing</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        <div className="border-t border-zinc-200/70 bg-white/70 px-4 py-3 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/40">
          <form onSubmit={sendMessage} className="mx-auto flex max-w-3xl items-center gap-3">
            <button
              type="button"
              onClick={() => setShowEmojiPicker((s) => !s)}
              aria-label="Toggle emoji picker"
              aria-expanded={showEmojiPicker}
              aria-controls="emoji-grid"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-lg hover:bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:hover:bg-zinc-800"
            >
              😀
            </button>
            <AnimatePresence>
              {showEmojiPicker && (
                <motion.div
                  id="emoji-grid"
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 200, damping: 18 }}
                  className="absolute bottom-11 left-0 z-20 grid w-56 grid-cols-6 gap-1 rounded-xl border border-zinc-200 bg-white p-2 shadow-lg ring-1 ring-black/5 dark:border-zinc-700 dark:bg-zinc-900"
                >
                  {emojis.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => addEmoji(e)}
                      className="rounded-md p-1 text-xl hover:bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:hover:bg-zinc-800"
                      aria-label={`Insert ${e}`}
                    >
                      <span role="img" aria-label="emoji">{e}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            <input
              type="text"
              placeholder="Type a message..."
              value={message}
              onChange={handleTyping}
              className="w-full rounded-xl border border-zinc-300/70 bg-white/60 px-4 py-3 text-zinc-900 placeholder-zinc-500 shadow-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-cyan-500 dark:focus:ring-cyan-500"
              maxLength={500}
            />
            <motion.button
              type="submit"
              disabled={!message.trim()}
              whileTap={reduce || !message.trim() ? {} : { scale: 0.98 }}
              className="inline-flex items-center justify-center rounded-xl bg-cyan-500 px-5 py-2 text-sm font-semibold text-black shadow-sm hover:bg-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-900 dark:focus-visible:ring-cyan-500"
            >
              Send
            </motion.button>
          </form>
        </div>
      </section>
      {Array.from(privateChats.keys()).map((otherUser) => (
        <PrivateChat
          key={otherUser}
          currentUser={username}
          recipientUser={otherUser}
          userColor={userColor}
          stompClient={stompClient}
          onClose={() => closePrivateChat(otherUser)}
          registerPrivateMessageHandler={registerPrivateMessageHandler}
          unregisterPrivateMessageHandler={unregisterPrivateMessageHandler}
        />
      ))}
    </div>
  );
};

export default ChatArea;
