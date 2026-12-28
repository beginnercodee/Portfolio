import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: '404 - Memory Address Not Found',
  description: 'The page you requested could not be found. Navigate back to the portfolio home.',
  robots: { index: false, follow: false },
};

/**
 * Renders the custom retro terminal-style 404 page displaying a simulated system kernel panic,
 * exception stack details, and a recovery link routing users back to the root homepage.
 */
export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#020202] flex flex-col items-center justify-center p-6 relative overflow-hidden font-mono antialiased">
      {/* Scanline Effect */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-10 opacity-5 bg-[linear-gradient(transparent_50%,rgba(0,0,0,1)_50%)] bg-[length:100%_4px] mix-blend-overlay" />
      
      {/* Grid Pattern Override */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(rgba(255,255,255,0.1)_1px,transparent_1px)] [background-size:32px_32px]" />
      
      <div className="max-w-xl w-full z-20 border border-red-500/30 bg-[#0A0A0A] p-6 md:p-10 rounded-lg shadow-[0_0_50px_rgba(255,0,0,0.1)] relative mt-[-10vh]">
        {/* Top Warning Strip */}
        <div aria-hidden="true" className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 via-red-400 to-red-600 rounded-t-lg" />
        
        <div className="space-y-6">
          <h1 className="text-red-500 font-bold text-xl md:text-2xl tracking-widest uppercase">
            [ FATAL EXCEPTION: 404 ]
          </h1>
          
          <div className="space-y-2 text-glow-silver/80 text-sm md:text-base leading-relaxed">
            <p className="text-white">OS_KERNEL_PANIC: The requested memory address could not be allocated in the primary stack.</p>
            <div className="pt-2 opacity-80">
              <p><span aria-hidden="true">{">"}</span> Tracing system routing tables...</p>
              <p><span aria-hidden="true">{">"}</span> Attempting to locate physical document...</p>
              <p className="text-red-400 font-bold drop-shadow-[0_0_8px_rgba(255,0,0,0.6)]">
                <span aria-hidden="true">{">"}</span> ERROR: Null Reference. Directory pointer severed.
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 mt-6 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] md:text-xs text-secondary uppercase tracking-widest text-glow-silver/50">
                Available recovery operations:
              </p>
              <span className="text-[10px] text-glow-green font-mono opacity-60">SELECT_ROUTE</span>
            </div>

            <nav aria-label="404 recovery navigation" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link 
                href="/"
                aria-label="Navigate to root home"
                className="group flex items-center justify-between bg-[#111] hover:bg-[#1A1A1A] text-glow-green border border-glow-green/20 hover:border-glow-green/60 px-4 py-2.5 rounded-md transition-all text-xs sm:text-sm hover:shadow-[0_0_15px_rgba(57,255,20,0.15)]"
              >
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="opacity-40 group-hover:opacity-80 transition-opacity">$</span>
                  <span>cd /root</span>
                </div>
                <span className="text-[10px] text-secondary opacity-60 group-hover:opacity-100 font-mono">home</span>
              </Link>

              <Link 
                href="/case-studies"
                aria-label="Navigate to case studies"
                className="group flex items-center justify-between bg-[#111] hover:bg-[#1A1A1A] text-glow-green border border-glow-green/20 hover:border-glow-green/60 px-4 py-2.5 rounded-md transition-all text-xs sm:text-sm hover:shadow-[0_0_15px_rgba(57,255,20,0.15)]"
              >
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="opacity-40 group-hover:opacity-80 transition-opacity">$</span>
                  <span>cd /case-studies</span>
                </div>
                <span className="text-[10px] text-secondary opacity-60 group-hover:opacity-100 font-mono">roi</span>
              </Link>

              <Link 
                href="/#projects"
                aria-label="Navigate to selected projects"
                className="group flex items-center justify-between bg-[#111] hover:bg-[#1A1A1A] text-glow-green border border-glow-green/20 hover:border-glow-green/60 px-4 py-2.5 rounded-md transition-all text-xs sm:text-sm hover:shadow-[0_0_15px_rgba(57,255,20,0.15)]"
              >
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="opacity-40 group-hover:opacity-80 transition-opacity">$</span>
                  <span>cd /projects</span>
                </div>
                <span className="text-[10px] text-secondary opacity-60 group-hover:opacity-100 font-mono">work</span>
              </Link>

              <Link 
                href="/logs"
                aria-label="Navigate to execution logs"
                className="group flex items-center justify-between bg-[#111] hover:bg-[#1A1A1A] text-glow-green border border-glow-green/20 hover:border-glow-green/60 px-4 py-2.5 rounded-md transition-all text-xs sm:text-sm hover:shadow-[0_0_15px_rgba(57,255,20,0.15)]"
              >
                <div className="flex items-center gap-2">
                  <span aria-hidden="true" className="opacity-40 group-hover:opacity-80 transition-opacity">$</span>
                  <span>cd /logs</span>
                </div>
                <span className="text-[10px] text-secondary opacity-60 group-hover:opacity-100 font-mono">posts</span>
              </Link>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}
