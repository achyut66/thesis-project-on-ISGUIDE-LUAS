import Hero from "./home/Hero";
import About from "./home/About";
import Service from "./home/Service";
import HowItWorks from "./home/HowItWorks";
import CTA from "./home/CTA";

export default function Home() {
  return (
    <main className="landing min-h-screen text-slate-900">
      <Hero />
      <About />
      <Service />
      <HowItWorks />
      <CTA />
    </main>
  );
}
