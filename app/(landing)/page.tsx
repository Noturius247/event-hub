import { LandingNavbar } from "./_components/landing-navbar";
import { LandingHero } from "./_components/landing-hero";
import { LandingContent } from "./_components/landing-content";

const LandingPage = () => {
  return (
    <div className="h-screen overflow-hidden">
      {/* Moving Shapes */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="shape shape-1 bg-primary"></div>
        <div className="shape shape-2 bg-secondary"></div>
        <div className="shape shape-3 bg-primary"></div>
        <div className="shape shape-4 bg-secondary"></div>
        <div className="shape shape-5 bg-secondary"></div>
        <div className="shape shape-6 bg-primary"></div>
        <div className="shape shape-7 bg-primary"></div>
        <div className="shape shape-8 bg-secondary"></div>
        <div className="shape shape-9 bg-primary"></div>
        <div className="shape shape-10 bg-secondary"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10">
        <LandingNavbar />
        <LandingHero />
        <LandingContent />
      </div>
    </div>
  );
};

export default LandingPage;
