import AboutTerminal from "./AboutTerminal";
import { ScrollFade } from "./animations/ScrollFade";

/**
 * Renders the About section combining a mock coding/terminal typing simulator
 * with clean biographical details and automation philosophy summaries.
 */
export default function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-24 grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 relative z-30">
      <AboutTerminal />
      
      <div className="flex flex-col justify-center font-sans text-body-sm text-secondary space-y-6 leading-relaxed">
        <h2 id="about-heading" className="font-display text-2xl md:text-3xl text-white tracking-tight">
          ABOUT ME
        </h2>
        <ScrollFade x={20}>
          <p>
            Computer Science graduate from Sir Syed University of Engineering & Technology (SSUET). <span className="text-primary font-medium">I don&apos;t just write code; I architect solutions.</span>
          </p>
        </ScrollFade>
        
        <ScrollFade x={20} delay={0.2}>
          <p>
            My core philosophy is simple: <span className="text-primary font-medium">if a task can be predicted, it can be automated.</span> I bridge the gap between clean, high-performance web development and agentic AI systems—reducing friction and multiplying efficiency.
          </p>
        </ScrollFade>
        
        <ScrollFade x={20} delay={0.4}>
          <p>
            Whether it&apos;s a production full-stack application, an autonomous voice agent, or complex CRM pipelines powered by Python, n8n, and GoHighLevel, I deliver digital infrastructure that works flawlessly.
          </p>
        </ScrollFade>

        <ScrollFade x={20} delay={0.6}>
          <a
            href="#contact"
            className="inline-flex font-mono text-xs tracking-widest text-glow-green hover:text-white transition-colors"
          >
            LET&apos;S BUILD SOMETHING TOGETHER &rarr;
          </a>
        </ScrollFade>
      </div>
    </section>
  );
}
