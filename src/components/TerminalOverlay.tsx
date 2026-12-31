"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Terminal as TerminalIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import type { LogPost } from "@/lib/blog";

type Log = {
  id: number;
  text: string;
  type: "input" | "output" | "error" | "system";
};

/**
 * Renders an interactive, modal-based CLI terminal interface allowing users to execute
 * custom shell commands (help, whoami, skills, projects, case-studies, contact, ls, cat, echo, ping, date, godmode, clear, exit).
 * Features hotkey toggles (Ctrl+`), simulated scanlines, and animated text streaming.
 */
export default function TerminalOverlay() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [logs, setLogs] = useState<Log[]>([
    { id: 0, text: "JN_OS v2.0.4 loaded.", type: "system" },
    { id: 1, text: "Type 'help' to see available execution commands.", type: "system" }
  ]);
  const [availableLogs, setAvailableLogs] = useState<LogPost[]>([]);
  const [isPrinting, setIsPrinting] = useState(false);

  const endOfLogsRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const printIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load dynamic logs from API route via useEffect
  useEffect(() => {
    let isMounted = true;
    async function fetchLogs() {
      try {
        const response = await fetch("/api/logs");
        if (response.ok && isMounted) {
          const data = await response.json();
          setAvailableLogs(data);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Error fetching logs for CLI:", err);
        }
      }
    }
    fetchLogs();
    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-focus when opened
  useEffect(() => {
    if (isOpen) {
      const handle = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(handle);
    }
  }, [isOpen]);

  // Scroll to bottom when logs update
  useEffect(() => {
    endOfLogsRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Hotkey listener (Ctrl + ` and Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Cleanup active print interval on unmount
  useEffect(() => {
    return () => {
      if (printIntervalRef.current) {
        clearInterval(printIntervalRef.current);
      }
    };
  }, []);

  /**
   * Sequentially appends text lines to the terminal console log output at a fixed interval.
   */
  const printLinesSlowly = (lines: string[]) => {
    if (printIntervalRef.current) {
      clearInterval(printIntervalRef.current);
    }
    setIsPrinting(true);
    let index = 0;

    printIntervalRef.current = setInterval(() => {
      if (index < lines.length) {
        const lineText = lines[index];
        setLogs((prev) => [
          ...prev,
          { id: Date.now() + index, text: lineText, type: "output" }
        ]);
        index++;
      } else {
        if (printIntervalRef.current) {
          clearInterval(printIntervalRef.current);
          printIntervalRef.current = null;
        }
        setIsPrinting(false);
      }
    }, 40);
  };

  const executeCommandRef = useRef<((cmd: string) => void) | null>(null);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const handleRunCommand = (e: Event) => {
      const customEvent = e as CustomEvent<{ command: string }>;
      const cmd = customEvent.detail.command;
      setIsOpen(true);
      timeoutId = setTimeout(() => {
        if (executeCommandRef.current) {
          executeCommandRef.current(cmd);
        }
      }, 150);
    };
    window.addEventListener("run-terminal-command", handleRunCommand);
    return () => {
      window.removeEventListener("run-terminal-command", handleRunCommand);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) {
      setLogs((prev) => [...prev, { id: Date.now(), text: "jamal@sys:~$", type: "input" }]);
      return;
    }

    const args = trimmed.split(/\s+/);
    const commandName = args[0].toLowerCase();

    // Echo input
    const newLogs: Log[] = [...logs, { id: Date.now(), text: `jamal@sys:~$ ${cmd}`, type: "input" }];

    // Handle echo
    if (commandName === "echo") {
      const outputText = trimmed.substring(4).trim();
      newLogs.push({ id: Date.now() + 1, text: outputText, type: "output" });
      setLogs(newLogs);
      return;
    }

    switch (commandName) {
      case "help":
        newLogs.push({ id: Date.now() + 1, text: "AVAILABLE COMMANDS:", type: "output" });
        newLogs.push({ id: Date.now() + 2, text: "  whoami           - display current user identity", type: "output" });
        newLogs.push({ id: Date.now() + 3, text: "  skills           - list core technical competencies", type: "output" });
        newLogs.push({ id: Date.now() + 4, text: "  services         - explore core architectural services & capabilities", type: "output" });
        newLogs.push({ id: Date.now() + 5, text: "  projects         - inspect production software & live demos", type: "output" });
        newLogs.push({ id: Date.now() + 5, text: "  case-studies     - explore enterprise ROI architectures & metrics", type: "output" });
        newLogs.push({ id: Date.now() + 6, text: "  contact          - initialize direct connection protocols", type: "output" });
        newLogs.push({ id: Date.now() + 7, text: "  resume / cv      - view & print official curriculum vitae", type: "output" });
        newLogs.push({ id: Date.now() + 8, text: "  ls [dir]         - list directory files (e.g. ls logs, ls projects)", type: "output" });
        newLogs.push({ id: Date.now() + 9, text: "  cat [file]       - print file contents (e.g. cat resume.md, cat about.md)", type: "output" });
        newLogs.push({ id: Date.now() + 10, text: "  date             - print system date and time", type: "output" });
        newLogs.push({ id: Date.now() + 11, text: "  pwd              - print working directory", type: "output" });
        newLogs.push({ id: Date.now() + 12, text: "  echo [arg]       - print arguments to output", type: "output" });
        newLogs.push({ id: Date.now() + 13, text: "  ping             - check network connectivity", type: "output" });
        newLogs.push({ id: Date.now() + 14, text: "  uptime           - tell how long the system has been running", type: "output" });
        newLogs.push({ id: Date.now() + 15, text: "  clear            - wipe terminal output", type: "output" });
        newLogs.push({ id: Date.now() + 16, text: "  sudo rm -rf      - [DANGEROUS] do not run", type: "output" });
        newLogs.push({ id: Date.now() + 17, text: "  exit             - close terminal interface", type: "output" });
        break;

      case "ls":
      case "ll":
        const targetDir = args[1]?.toLowerCase();
        if (targetDir === "logs" || targetDir === "logs/") {
          if (availableLogs.length === 0) {
            newLogs.push({ id: Date.now() + 1, text: "No active logs found in content partition.", type: "output" });
          } else {
            availableLogs.forEach((log, index) => {
              newLogs.push({ id: Date.now() + 1 + index, text: `-rw-r--r--  jamal  jamal  ${log.slug}.md`, type: "output" });
            });
          }
        } else if (targetDir === "projects" || targetDir === "projects/") {
          newLogs.push({ id: Date.now() + 1, text: "-rwxr-xr-x  jamal  jamal  codesprint.app", type: "output" });
          newLogs.push({ id: Date.now() + 2, text: "-rwxr-xr-x  jamal  jamal  ai-resumetailor.app", type: "output" });
          newLogs.push({ id: Date.now() + 3, text: "-rwxr-xr-x  jamal  jamal  nexium-blog.app", type: "output" });
          newLogs.push({ id: Date.now() + 4, text: "-rwxr-xr-x  jamal  jamal  nexium-quotes.app", type: "output" });
        } else if (targetDir === "case-studies" || targetDir === "case-studies/") {
          newLogs.push({ id: Date.now() + 1, text: "-rw-r--r--  jamal  jamal  agency-outreach-automation.md", type: "output" });
          newLogs.push({ id: Date.now() + 2, text: "-rw-r--r--  jamal  jamal  real-time-data-sync-pipeline.md", type: "output" });
        } else if (targetDir && targetDir !== "." && targetDir !== "./") {
          newLogs.push({ id: Date.now() + 1, text: `ls: cannot access '${args[1]}': No such file or directory`, type: "error" });
        } else {
          newLogs.push({ id: Date.now() + 1, text: "drwxr-xr-x  jamal  jamal  logs/", type: "output" });
          newLogs.push({ id: Date.now() + 2, text: "drwxr-xr-x  jamal  jamal  projects/", type: "output" });
          newLogs.push({ id: Date.now() + 3, text: "drwxr-xr-x  jamal  jamal  case-studies/", type: "output" });
          newLogs.push({ id: Date.now() + 4, text: "-rw-r--r--  jamal  jamal  about.md", type: "output" });
          newLogs.push({ id: Date.now() + 5, text: "-rw-r--r--  jamal  jamal  resume.md", type: "output" });
          newLogs.push({ id: Date.now() + 6, text: "-rw-r--r--  jamal  jamal  skills.json", type: "output" });
          newLogs.push({ id: Date.now() + 7, text: "-rw-r--r--  jamal  jamal  contact.txt", type: "output" });
          newLogs.push({ id: Date.now() + 8, text: "-rwxr-xr-x  root   root   deploy.sh", type: "output" });
        }
        break;

      case "cat":
        if (!args[1]) {
          newLogs.push({ id: Date.now() + 1, text: "cat: missing file operand", type: "error" });
          break;
        }

        const targetFile = args[1];
        const lowerTarget = targetFile.toLowerCase();

        if (lowerTarget === "logs" || lowerTarget === "logs/") {
          newLogs.push({ id: Date.now() + 1, text: "cat: logs: Is a directory", type: "error" });
          break;
        }

        if (lowerTarget === "resume.md" || lowerTarget === "cv.md" || lowerTarget === "resume" || lowerTarget === "cv") {
          const lines = [
            "=============================================================",
            "JAMAL NADEEM | Full-Stack & Agentic AI Specialist",
            "Contact: jamalnadeem2004@gmail.com | +92 332 0212439",
            "Profiles: github.com/beginnercodee | linkedin.com/in/jamal-nadeem",
            "=============================================================",
            "",
            "[ SUMMARY ]",
            "AI automation and full-stack engineer (SSUET, CGPA: 3.26)",
            "with production experience across Next.js, MERN stack, Python, and Agentic AI.",
            "",
            "[ EXPERIENCE ]",
            "• Team Lead, CRM & Agentic AI Department — EditVista Ltd (Mar 2026 – Present)",
            "  - Lead department building agentic workflows & 200+ production CRM automations (n8n/GHL).",
            "  - Direct voice agent projects integrating OpenAI, Gemini, OpenRouter, & Nvidia models.",
            "• AI-Enhanced Web Development Intern — Nexium (Jul 2025 – Aug 2025)",
            "  - Built Next.js/Supabase/MongoDB full-stack apps & automated backend workflows.",
            "",
            "[ FEATURED PROJECTS ]",
            "• CodeSprint: AI Competitive Programming Platform (Next.js, NestJS, Postgres, Judge0 CE)",
            "  - First place, National Idea Bank IV (ASPIRE Pakistan, 2026).",
            "  - Co-authored Code Sprint research paper, Spectrum of Engineering Sciences (June 2026).",
            "• AI Resume Tailor: AI-Powered ATS Resume Engine (Next.js 16, TypeScript, Gemini API, jsPDF)",
            "  - Gemini-based ATS alignment and PDF export; fictional sample-only public demo.",
            "",
            "[ PDF DOWNLOAD ]: Opening /Jamal_Nadeem_Resume.pdf in new tab...",
            "============================================================="
          ];
          setLogs(newLogs);
          printLinesSlowly(lines);
          setTimeout(() => {
            window.open("/Jamal_Nadeem_Resume.pdf", "_blank");
          }, 1500);
          return;
        }

        if (lowerTarget === "about.md") {
          const lines = [
            "JAMAL NADEEM - BS in Computer Science (SSUET Graduate)",
            "-------------------------------------------------------------",
            "Core Philosophy: \"If a task can be predicted, it can be automated.\"",
            "",
            "I bridge the gap between clean, high-performance web development",
            "and agentic AI systems—reducing friction and multiplying efficiency.",
            "",
            "Whether it's a scalable full-stack app, an autonomous voice agent,",
            "or complex CRM pipelines powered by Python, n8n, and GoHighLevel,",
            "I deliver digital infrastructure that works flawlessly."
          ];
          setLogs(newLogs);
          printLinesSlowly(lines);
          return;
        }

        if (lowerTarget === "skills.json") {
          const lines = [
            "{",
            '  "languages": ["TypeScript", "JavaScript", "Python", "PHP", "HTML/CSS"],',
            '  "frameworks": ["Next.js", "React", "NestJS", "Tailwind CSS"],',
            '  "databases": ["PostgreSQL (NeonDB)", "Supabase", "MongoDB", "MySQL"],',
            '  "ai_automation": ["n8n", "GoHighLevel", "Voice Agents", "OpenAI/Gemini/OpenRouter/Nvidia", "Judge0 CE"],',
            '  "devops_tools": ["Docker", "Git/GitHub", "Vercel", "CI/CD"]',
            "}"
          ];
          setLogs(newLogs);
          printLinesSlowly(lines);
          return;
        }

        if (lowerTarget === "contact.txt" || lowerTarget === "contact.md" || lowerTarget === "contact") {
          const lines = [
            "=============================================================",
            "COMMUNICATION CHANNELS & DIRECT ACCESS PROTOCOLS",
            "=============================================================",
            "• Direct Email:  jamalnadeem2004@gmail.com",
            "• Phone / Tel:   +92 332 0212439",
            "• LinkedIn:      https://www.linkedin.com/in/jamal-nadeem/",
            "• GitHub:        https://github.com/beginnercodee",
            "• X (Twitter):   https://x.com/Nadeem7Jamal",
            "• Availability:  Open for Enterprise Automations & Full-Stack Contracts",
            "=============================================================",
            "> Navigating to #contact transmission console..."
          ];
          setLogs(newLogs);
          printLinesSlowly(lines);
          setTimeout(() => {
            document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
          }, 1200);
          return;
        }

        if (lowerTarget === "projects.json" || lowerTarget === "projects") {
          const lines = [
            "{",
            '  "flagship_projects": [',
            '    { "name": "CodeSprint", "stack": "Next.js/NestJS/Postgres/Judge0/Gemini", "live": "https://code-sprint.com/" },',
            '    { "name": "AI Resume Tailor", "stack": "Next.js 16/TypeScript/Gemini/jsPDF", "live": "https://ai-resumetailor-sage.vercel.app/" },',
            '    { "name": "Nexium Blog Summarizer", "stack": "Next.js/Supabase/MongoDB/Tailwind", "live": "https://nexium-blog-summariser.vercel.app/" },',
            '    { "name": "Nexium Quotes", "stack": "Next.js 15/TypeScript/Tailwind/DummyJSON", "live": "https://nexium-jamal-assign1.vercel.app/" }',
            "  ]",
            "}"
          ];
          setLogs(newLogs);
          printLinesSlowly(lines);
          return;
        }

        if (lowerTarget === "deploy.sh") {
          const lines = [
            "#!/bin/bash",
            "echo \">>> Initializing production build sequence...\"",
            "npm run build",
            "echo \">>> Running automated integration suite...\"",
            "npx playwright test",
            "echo \">>> Pushing artifacts to Vercel production edge...\"",
            "echo \">>> [SUCCESS] Deployment completed successfully!\""
          ];
          setLogs(newLogs);
          printLinesSlowly(lines);
          return;
        }

        // Check if it matches a dynamic log
        const cleanSlug = targetFile
          .replace(/^logs\//, "")
          .replace(/\.md$/, "");

        const matchedLog = availableLogs.find(
          (log) => log.slug.toLowerCase() === cleanSlug.toLowerCase()
        );

        if (matchedLog) {
          const fileLines = [
            `TITLE:  ${matchedLog.title.toUpperCase()}`,
            `DATE:   ${matchedLog.date}`,
            `TAGS:   [${matchedLog.tags.join(", ")}]`,
            `STATUS: [${matchedLog.status}]`,
            "-------------------------------------------------------------",
            ...matchedLog.content.split("\n"),
          ];
          setLogs(newLogs);
          printLinesSlowly(fileLines);
          return;
        }

        newLogs.push({ id: Date.now() + 1, text: `cat: ${targetFile}: No such file or directory`, type: "error" });
        break;

      case "resume":
      case "cv":
        const cvSummaryLines = [
          "> Loading official CV / Resume...",
          "> Jamal Nadeem - BS in Computer Science (SSUET)",
          "> Team Lead, CRM & Agentic AI @ EditVista Ltd",
          "> Opening official PDF resume in a new tab..."
        ];
        setLogs(newLogs);
        printLinesSlowly(cvSummaryLines);
        setTimeout(() => {
          window.open("/Jamal_Nadeem_Resume.pdf", "_blank");
        }, 800);
        return;

      case "date":
        newLogs.push({ id: Date.now() + 1, text: new Date().toString(), type: "output" });
        break;

      case "pwd":
        newLogs.push({ id: Date.now() + 1, text: "/home/jamal/system/portfolio", type: "output" });
        break;

      case "ping":
        const ms = Math.floor(Math.random() * 40) + 10;
        newLogs.push({ id: Date.now() + 1, text: `PONG! (${ms}ms) - connection stable.`, type: "output" });
        break;

      case "uptime":
        newLogs.push({ id: Date.now() + 1, text: "up 14 days, 3 hours, 42 minutes. load average: 0.01, 0.03, 0.05", type: "output" });
        break;

      case "whoami":
        newLogs.push({ id: Date.now() + 1, text: "guest_user // ACCESS_LEVEL: RESTRICTED", type: "output" });
        break;

      case "skills":
        newLogs.push({ id: Date.now() + 1, text: "[ SYSTEM COMPETENCIES ]", type: "output" });
        newLogs.push({ id: Date.now() + 2, text: "> Next.js, React, NestJS, Node.js, Tailwind CSS", type: "output" });
        newLogs.push({ id: Date.now() + 3, text: "> Python, PostgreSQL, Supabase, MongoDB, Docker", type: "output" });
        newLogs.push({ id: Date.now() + 4, text: "> Agentic AI, Voice Agents, n8n, GoHighLevel, LLM APIs", type: "output" });
        break;

      case "services":
      case "capabilities":
      case "service":
        const serviceLines = [
          "=============================================================",
          "CORE ARCHITECTURAL SERVICES & CAPABILITIES",
          "=============================================================",
          "1. AI Automation & Autonomous Agents",
          "   • Custom LLM integrations, n8n workflows, autonomous voice agents",
          "   • Eliminating operational bottlenecks & high-friction workflows",
          "",
          "2. Full-Stack Engineering & Microservices",
          "   • High-performance APIs, database architectures & real-time sockets",
          "   • Stack: Next.js, NestJS, Python, PostgreSQL, Supabase, Docker",
          "",
          "3. Frontend Architecture & Design Systems",
          "   • Motion-rich, responsive, performance-obsessed interfaces",
          "   • Stack: React, Next.js App Router, Tailwind CSS, Framer Motion",
          "=============================================================",
          "> Navigating to #services section..."
        ];
        setLogs(newLogs);
        printLinesSlowly(serviceLines);
        setTimeout(() => {
          document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
        }, 1200);
        return;

      case "projects":
      case "work":
        const projectLines = [
          "=============================================================",
          "SELECTED PRODUCTION WORKS & ARCHITECTURES",
          "=============================================================",
          "1. CodeSprint [LIVE: https://code-sprint.com/]",
          "   • Real-Time AI Competitive Programming Platform",
          "   • Stack: Next.js, NestJS, Postgres, Judge0 CE, Bull 4, Socket.IO",
          "   • First place, National Idea Bank IV (ASPIRE Pakistan, 2026).",
          "",
          "2. AI Resume Tailor [LIVE: https://ai-resumetailor-sage.vercel.app/]",
          "   • Gemini-based ATS alignment; fictional sample-only public demo",
          "   • Stack: Next.js 16, TypeScript, Gemini API, Tailwind, jsPDF",
          "   • Repo: https://github.com/beginnercodee/ai-resumetailor",
          "",
          "3. Nexium Blog Summarizer [LIVE: https://nexium-blog-summariser.vercel.app/]",
          "   • Bilingual sample demo with browser-local history (original Supabase/MongoDB integration)",
          "   • Stack: Next.js, Supabase, MongoDB, Tailwind CSS",
          "   • Repo: https://github.com/beginnercodee/Nexium_Jamal_Assign2",
          "",
          "4. Nexium Quotes [LIVE: https://nexium-jamal-assign1.vercel.app/]",
          "   • Public quote API with topic and author search, random quotes, and 150 fallback entries",
          "   • Stack: Next.js 15, TypeScript, Tailwind CSS, DummyJSON API",
          "   • Repo: https://github.com/beginnercodee/Nexium_Jamal_Assign1",
          "=============================================================",
          "> Navigating to #projects section..."
        ];
        setLogs(newLogs);
        printLinesSlowly(projectLines);
        setTimeout(() => {
          document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
        }, 1200);
        return;

      case "case-studies":
      case "casestudies":
      case "case-study":
        const caseStudyLines = [
          "=============================================================",
          "ROI ARCHITECTURES & VERIFIED PRODUCTION CASE STUDIES",
          "=============================================================",
          "• Agency Outreach & RFP Quoting Engine",
          "  - Verified Metric: +400% Turnaround Velocity",
          "  - Architecture: Autonomous RFQ extraction, 2-way CRM sync, Supabase",
          "  - Stack: n8n, OpenAI GPT-4, GoHighLevel, Supabase, jsPDF",
          "",
          "• Real-Time Enterprise Data Sync Pipeline",
          "  - Verified Metric: 0 Manual Entry Errors (Sub-2s replication)",
          "  - Architecture: Redis BullMQ retry queues, cryptographic webhooks",
          "  - Stack: Node.js, Redis BullMQ, PostgreSQL, Webhooks",
          "=============================================================",
          "> Opening /case-studies repository..."
        ];
        setLogs(newLogs);
        printLinesSlowly(caseStudyLines);
        setTimeout(() => {
          router.push("/case-studies");
        }, 1200);
        return;

      case "contact":
      case "hire":
      case "email":
        const contactLines = [
          "=============================================================",
          "COMMUNICATION CHANNELS & DIRECT ACCESS PROTOCOLS",
          "=============================================================",
          "• Direct Email:  jamalnadeem2004@gmail.com",
          "• Phone / Tel:   +92 332 0212439",
          "• LinkedIn:      https://www.linkedin.com/in/jamal-nadeem/",
          "• GitHub:        https://github.com/beginnercodee",
          "• X (Twitter):   https://x.com/Nadeem7Jamal",
          "• Availability:  Open for Enterprise Automations & Full-Stack Contracts",
          "=============================================================",
          "> Navigating to #contact transmission console..."
        ];
        setLogs(newLogs);
        printLinesSlowly(contactLines);
        setTimeout(() => {
          document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        }, 1200);
        return;

      case "sudo":
        if (args.slice(1).join(" ").toLowerCase().startsWith("rm -rf")) {
          newLogs.push({ id: Date.now() + 1, text: "PERMISSION DENIED: Nice try. You don't have root access to Jamal's portfolio.", type: "error" });
        } else {
          newLogs.push({ id: Date.now() + 1, text: "sudo: permission denied", type: "error" });
        }
        break;

      case "godmode":
        newLogs.push({ id: Date.now() + 1, text: "[SUCCESS] ROOT ACCESS VERIFIED. INITIATING OVERRIDE SEQUENCE.", type: "output" });
        window.dispatchEvent(new CustomEvent("trigger-god-mode"));
        break;

      case "clear":
        setLogs([]);
        return;

      case "exit":
        setIsOpen(false);
        return;

      default:
        newLogs.push({ id: Date.now() + 1, text: `Command not found: ${commandName}. Type 'help' for available commands.`, type: "error" });
    }

    setLogs(newLogs);
  };

  useEffect(() => {
    executeCommandRef.current = executeCommand;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage) return;
    executeCommand(inputMessage);
    setInputMessage("");
  };

  return (
    <>
      {/* Easter Egg Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-16 md:bottom-14 right-6 md:right-8 z-[60] bg-black/80 backdrop-blur-md border border-surface p-3 rounded-full hover:border-glow-green hover:text-glow-green hover:shadow-[0_0_20px_rgba(57,255,20,0.3)] transition-all group"
        aria-label="Open Terminal OS"
      >
        <TerminalIcon aria-hidden="true" className="w-5 h-5 opacity-70 group-hover:opacity-100" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="JN OS Terminal"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12 bg-black/60 backdrop-blur-sm"
          >
            {/* Terminal Window */}
            <div className="w-full max-w-4xl h-[80vh] bg-[#0A0A0A] border border-glow-green/30 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(57,255,20,0.1)] flex flex-col relative" onClick={() => !isPrinting && inputRef.current?.focus()}>

              {/* Scanline Overlay Effect */}
              <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-20 opacity-5 bg-[linear-gradient(transparent_50%,rgba(0,0,0,1)_50%)] bg-[length:100%_4px] mix-blend-overlay" />

              {/* Terminal Header */}
              <div className="flex bg-[#111] border-b border-white/10 px-4 py-3 items-center justify-between z-30">
                <div aria-hidden="true" className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80 cursor-pointer hover:bg-red-400" onClick={() => setIsOpen(false)} />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80 cursor-pointer hover:bg-yellow-400" onClick={() => setIsOpen(false)} />
                  <div className="w-3 h-3 rounded-full bg-green-500/80 cursor-pointer hover:bg-green-400" onClick={() => setIsOpen(false)} />
                </div>
                <div className="font-mono text-xs text-secondary font-bold tracking-widest">
                  JN_OS_TERMINAL
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Terminal OS"
                  className="text-secondary hover:text-white"
                >
                  <X aria-hidden="true" className="w-4 h-4" />
                </button>
              </div>

              {/* Terminal Body */}
              <div className="flex-1 p-6 font-mono text-sm overflow-y-auto z-30 scrollbar-thin scrollbar-thumb-glow-green/20">
                <div role="log" aria-live="polite" className="flex flex-col gap-2">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className={`
                        ${log.type === "system" ? "text-glow-silver/70 italic" : ""}
                        ${log.type === "input" ? "text-white" : ""}
                        ${log.type === "output" ? "text-glow-green" : ""}
                        ${log.type === "error" ? "text-red-400" : ""}
                      `}
                    >
                      {log.text}
                    </div>
                  ))}
                  <div ref={endOfLogsRef} />
                </div>

                <form onSubmit={handleSubmit} className="mt-4 flex items-center shrink-0">
                  <span className="text-glow-green mr-2 hover:text-white transition-colors duration-300">jamal@sys:~$</span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={isPrinting ? "processing data stream..." : inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    aria-label="Terminal command input"
                    className="flex-1 bg-transparent border-none outline-none text-white font-mono disabled:opacity-50 disabled:cursor-not-allowed"
                    spellCheck={false}
                    autoComplete="off"
                    disabled={isPrinting}
                  />
                  {!isPrinting && <span aria-hidden="true" className="w-2 h-4 bg-glow-green animate-pulse inline-block" />}
                </form>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
