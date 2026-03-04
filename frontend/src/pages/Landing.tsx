import Hero from "../components/Hero";
import Features from "../components/Features";
import Benefits from "../components/Benefits";
import Footer from "../components/Footer";

const Landing = () => {
  return (
    <main className="min-h-screen">
      <Hero />
      <Features />
      <Benefits />
      <Footer />
    </main>
  );
};

export default Landing;
