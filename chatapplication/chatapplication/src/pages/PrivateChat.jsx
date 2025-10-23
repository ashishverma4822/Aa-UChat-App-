import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const PrivateChat = ({
  currentUser,
  recipientUser,
  userColor,
  stompClient,
  onClose,
  registerPrivateMessageHandler,
  unregisterPrivateMessageHandler,
}) => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const messageIdsRef = useRef(new Set());
  const reduce = useReducedMotion();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, reduce]);

  const createMessageId = (msg) => `${msg.sender}-${msg.recipient}-${msg.content}-${msg.timestamp}`;

  const handleIncomingPrivateMessage = (privateMessage) => {
    const messageId = privateMessage.id || createMessageId(privateMessage);
    const isOwnMessage = privateMessage.sender === currentUser;
    const isRelevantMessage =
      (privateMessage.sender === currentUser && privateMessage.recipient === recipientUser) ||
      (privateMessage.sender === recipientUser && privateMessage.recipient === currentUser);

    if (isRelevantMessage && !isOwnMessage) {
      if (!messageIdsRef.current.has(messageId)) {
        const newMessage = { ...privateMessage, id: messageId };
        messageIdsRef.current.add(messageId);
        setMessages((prev) => [...prev, newMessage]);
      }
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadMessageHistory = async () => {
      try {
        const res = await fetch(
          `http://localhost:8080/api/messages/private?user1=${currentUser}&user2=${recipientUser}`
        );
        if (res.ok && isMounted) {
          const history = await res.json();
          const processed = history.map((m) => {
            const id = m.id || createMessageId(m);
            return { ...m, id };
          });

          messageIdsRef.current.clear();
          processed.forEach((m) => messageIdsRef.current.add(m.id));
          setMessages(processed);
        }
      } catch (e) {
        console.error("Error loading message history:", e);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadMessageHistory();
    registerPrivateMessageHandler(recipientUser, handleIncomingPrivateMessage);

    return () => {
      isMounted = false;
      unregisterPrivateMessageHandler(recipientUser);
    };
  }, [currentUser, recipientUser, registerPrivateMessageHandler, unregisterPrivateMessageHandler]);

  const sendPrivateMessage = (e) => {
    e.preventDefault();
    if (message.trim() && stompClient.current && stompClient.current.connected) {
      const timestamp = new Date();
      const pm = {
        sender: currentUser,
        recipient: recipientUser,
        content: message.trim(),
        type: "PRIVATE_MESSAGE",
        color: userColor,
        timestamp,
      };
      const id = createMessageId(pm);
      const withId = { ...pm, id };

      if (!messageIdsRef.current.has(id)) {
        messageIdsRef.current.add(id);
        setMessages((prev) => [...prev, withId]);
      }

      try {
        if (stompClient.current.connected) {
          stompClient.current.send("/app/chat.sendPrivateMessage", {}, JSON.stringify(pm));
          setMessage("");
        } else {
          setMessages((prev) => prev.filter((m) => m.id !== id));
          messageIdsRef.current.delete(id);
        }
      } catch (err) {
        console.error("Error sending message:", err);
        setMessages((prev) => prev.filter((m) => m.id !== id));
        messageIdsRef.current.delete(id);
      }
    }
  };

  const formatTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString("en-US", {
      timeZone: "Asia/Kolkata",
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });

  const msgVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: {
      opacity: 1,
      y: 0,
      transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 16 },
    },
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1, transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 16 } }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        className="fixed bottom-4 right-4 z-40 w-88 overflow-hidden rounded-2xl border border-white/20 bg-white/70 shadow-xl ring-1 ring-black/5 backdrop-blur-md dark:border-zinc-700/50 dark:bg-zinc-900/60 dark:ring-white/5"
        role="dialog"
        aria-label={`Private chat with ${recipientUser}`}
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-zinc-200/70 px-3 py-2 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white"
              style={{ backgroundColor: userColor || "#007bff" }}
              aria-hidden="true"
            >
              {recipientUser.charAt(0).toUpperCase()}
            </div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">💬 {recipientUser}</h3>
          </div>
          <button
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Close private chat"
          >
            ✕
          </button>
        </div>

        {isLoading ? (
          <div className="flex h-56 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400">
            Loading messages...
          </div>
        ) : (
          <div className="flex max-h-80 flex-col gap-2 overflow-y-auto p-3">
            {messages.length === 0 ? (
              <div className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
                No messages yet. Start the conversation!
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial="hidden"
                    animate="visible"
                    exit={{ opacity: 0, y: 6 }}
                    variants={msgVariants}
                    className={`flex w-full ${msg.sender === currentUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-3 py-2 shadow-sm ring-1 ring-inset ${
                        msg.sender === currentUser
                          ? "bg-cyan-500 text-black ring-cyan-600/20"
                          : "bg-white/70 text-zinc-900 ring-zinc-900/5 dark:bg-zinc-900/60 dark:text-zinc-100 dark:ring-white/5"
                      }`}
                    >
                      <div className="mb-1 flex items-center gap-2">
                        <span
                          className={`text-xs font-semibold ${msg.sender === currentUser ? "text-black/80" : "text-zinc-700 dark:text-zinc-300"}`}
                          style={{ color: msg.sender === currentUser ? undefined : msg.color || "#6B73FF" }}
                        >
                          {msg.sender === currentUser ? "You" : msg.sender}
                        </span>
                        <span className="text-[10px] text-zinc-500">{formatTime(msg.timestamp)}</span>
                      </div>
                      <div className="wrap-break-words text-sm leading-relaxed">{msg.content}</div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        <div className="border-t border-zinc-200/70 bg-white/60 p-2 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/40">
          <form onSubmit={sendPrivateMessage} className="flex items-center gap-2">
            <input
              type="text"
              placeholder={`Message ${recipientUser}...`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-zinc-300/70 bg-white/60 px-3 py-2 text-zinc-900 placeholder-zinc-500 shadow-sm outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-cyan-500 dark:focus:ring-cyan-500"
              maxLength={500}
            />
            <motion.button
              type="submit"
              disabled={!message.trim()}
              whileTap={reduce || !message.trim() ? {} : { scale: 0.98 }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500 text-lg font-semibold text-black shadow-sm hover:bg-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-900 dark:focus-visible:ring-cyan-500"
            >
              📤
              <span className="sr-only">Send message</span>
            </motion.button>
          </form>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PrivateChat;
