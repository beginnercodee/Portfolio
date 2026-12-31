"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * Fetches recent public activity events from the GitHub REST API for the user `beginnercodee`
 * and streams formatted activity logs sequentially into a styled terminal console container.
 */
export default function LiveGitHubActivityClient() {
  const [logs, setLogs] = useState<string[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "empty" | "unavailable">("loading");

  useEffect(() => {
    let active = true;
    let intervalId: NodeJS.Timeout | null = null;
    const abortController = new AbortController();

    const streamEvents = (events: string[]) => {
      if (!active || events.length === 0) return;
      setLogs([events[0]]);
      let currentIndex = 1;

      intervalId = setInterval(() => {
        if (!active) {
          if (intervalId) clearInterval(intervalId);
          return;
        }
        if (currentIndex < events.length) {
          const eventToPush = events[currentIndex];
          setLogs((prev) => {
            const next = [...prev, eventToPush];
            if (next.length > 5) next.shift();
            return next;
          });
          currentIndex++;
        } else {
          if (intervalId) clearInterval(intervalId);
        }
      }, 1200);
    };

    async function fetchGitHubActivity() {
      try {
        const response = await fetch("https://api.github.com/users/beginnercodee/events/public?per_page=10", {
          signal: abortController.signal,
        });
        if (!response.ok) throw new Error("Rate limit or connection issue");
        
        const data = await response.json();
        
        if (!active) return;

        const formattedEvents: string[] = [];

        for (const event of data) {
          if (formattedEvents.length >= 5) break;

          if (typeof event?.created_at !== "string" || typeof event.repo?.name !== "string") continue;
          const date = new Date(event.created_at);
          if (Number.isNaN(date.getTime())) continue;
          const timeString = `[${date.toISOString().slice(0, 16).replace("T", " ")} UTC]`;
          const repoName = event.repo.name.replace("beginnercodee/", "");

          switch (event.type) {
            case "PushEvent":
              formattedEvents.push(`${timeString} pushed to ${repoName}`);
              break;
            case "CreateEvent":
              if (typeof event.payload?.ref_type === "string") {
                formattedEvents.push(`${timeString} created ${event.payload.ref_type} ${repoName}`);
              }
              break;
            case "WatchEvent":
              formattedEvents.push(`${timeString} starred ${repoName}`);
              break;
            case "IssuesEvent":
              if (typeof event.payload?.action === "string") {
                formattedEvents.push(`${timeString} ${event.payload.action} issue in ${repoName}`);
              }
              break;
            case "PullRequestEvent":
              if (typeof event.payload?.action === "string") {
                formattedEvents.push(`${timeString} ${event.payload.action} PR in ${repoName}`);
              }
              break;
            default:
              continue;
          }
        }

        if (formattedEvents.length > 0) {
          setStatus("ready");
          streamEvents(formattedEvents);
        } else {
          setStatus("empty");
        }
      } catch {
        if (active) {
          setStatus("unavailable");
        }
      }
    }

    fetchGitHubActivity();

    return () => {
      active = false;
      abortController.abort();
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="relative border border-white/10 bg-black/60 backdrop-blur-md p-4 md:p-6 rounded-xl hover:border-glow-green/30 transition-all shadow-inner group flex flex-col items-start w-full overflow-hidden">
      {/* Terminal Header */}
      <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-8 bg-white/5 border-b border-white/10 flex items-center px-4 gap-2">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
        <span className="ml-4 font-mono text-[10px] text-secondary opacity-50 hidden sm:inline-block">root@jn-labs:~</span>
      </div>

      <h3 className="font-mono text-[10px] md:text-xs text-secondary mt-8 md:mt-6 mb-4 uppercase tracking-widest pb-2 w-full text-left flex justify-between items-center border-b border-white/5">
        <span>PUBLIC_FEED // GITHUB.ACTIVITY</span>
        <span aria-hidden="true" className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full ${status === "ready" ? "bg-glow-green" : "bg-white/30"}`} />
      </h3>
      
      <div 
        role="log"
        aria-live="polite"
        aria-label="Recent public GitHub activity log"
        className="font-mono text-[10px] md:text-[11px] lg:text-xs text-glow-green flex flex-col gap-2 min-h-[140px] md:min-h-[120px] overflow-hidden w-full relative"
      >
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent via-glow-green/5 to-transparent h-[10px] w-full animate-[scan_2s_linear_infinite] pointer-events-none" />
        
        {status !== "ready" && (
          <p className="text-secondary">
            {status === "loading" ? "Loading recent public GitHub events…" :
              status === "empty" ? "No recent supported public GitHub events returned." :
              "GitHub activity is temporarily unavailable. Refresh to try again."}
          </p>
        )}
        {logs.map((log, i) => (
          <div
            key={i + log}
            className={`whitespace-normal sm:whitespace-nowrap overflow-hidden text-ellipsis flex flex-wrap sm:flex-nowrap items-start sm:items-center leading-relaxed transition-opacity duration-300 ${i === logs.length - 1 ? 'opacity-100 animate-pulse' : 'opacity-60'}`}
          >
            <span aria-hidden="true" className="mr-2 text-glow-silver shrink-0">&gt;</span><span className="break-all sm:break-normal">{log}</span>
          </div>
        ))}
        {status === "loading" && <motion.div
          aria-hidden="true"
          animate={{ opacity: [0, 1, 0] }} 
          transition={{ repeat: Infinity, duration: 1 }} 
          className="mt-1 shrink-0"
        >
          █
        </motion.div>}
      </div>
    </div>
  );
}
