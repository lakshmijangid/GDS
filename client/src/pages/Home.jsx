import Hero from "../components/Hero";
import TrustStrip from "../components/TrustStrip";
import Features from "../components/Features";
import Gallery from "../components/Gallery";
import HowItWorks from "../components/HowItWorks";
import Specs from "../components/Specs";
import Reviews from "../components/Reviews";
import FAQ from "../components/FAQ";
import BulkEnquiry from "../components/BulkEnquiry";
import FinalCTA from "../components/FinalCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Features />
      <Gallery />
      <HowItWorks />
      <Specs />
      <Reviews />
      <FAQ />
      <BulkEnquiry />
      <FinalCTA />
    </>
  );
}
