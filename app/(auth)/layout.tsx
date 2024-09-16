import Image from "next/image";
import TopBar from "@/app/(landing)/_components/TopBar";  // Import TopBar component
import MovingShapes from "@/app/(landing)/MovingShapes";  // Import MovingShapes component

const LandingLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <main className="h-screen overflow-auto">
      {/* Customized TopBar with login button and mode toggle removed */}
      <div className="relative z-50">
        <nav className="w-full bg-primary text-white h-16 fixed top-0 left-0 flex items-center justify-between px-8">
          {/* Logo on the left side */}
          <div className="flex items-center">
            <div className="relative h-24 w-24 mr-0">
              <Image
                priority
                alt="Logo"
                src="/logo.svg"
                fill
                className="object-contain"
              />
            </div>
          </div>
        </nav>
      </div>
      
      {/* Content below TopBar */}
      <div className="relative w-screen min-h-screen flex justify-center items-center pt-16 z-10">
        {/* MovingShapes placed in the page content, not in TopBar */}
        <MovingShapes />  {/* MovingShapes will animate in the background */}
        
        {/* Render children elements (page content) */}
        {children}
      </div>
    </main>
  );
};

export default LandingLayout;
