import { LandingNavbar } from "./_components/landing-navbar";
import { LandingHero } from "./_components/landing-hero";
import { LandingContent } from "./_components/landing-content";
import MovingShapes from "./MovingShapes";

const LandingPage = () => {
  return (
    <div className="h-screen overflow-hidden">
      {/* Moving Shapes */}
      <MovingShapes />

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
