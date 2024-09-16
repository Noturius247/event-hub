// TopBar.tsx
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/spinner";
import Link from "next/link";
import { ModeToggle } from "@/components/mode-toggle";
import Image from "next/image";  // Import Image for the logo
import type { User } from "firebase/auth";

interface TopBarProps {
  loading: boolean;
  user: User | null;
}

const TopBar = ({ loading, user }: TopBarProps) => {
  return (
    <div className="bg-primary text-white h-16 w-full fixed top-0 left-0 flex items-center justify-between px-8">
      {/* Navbar Docked */}
      <nav className="w-full flex items-center justify-between">
        {/* Direct Logo addition */}
        <Link href="/" className="flex items-center">
          <div className="relative h-24 w-24 mr-0">
            <Image
              priority
              alt="Logo"
              src="/logo.svg"
              fill
              className="object-contain"
            />
          </div>
        </Link>

        {/* Links and user options on the right */}
        <div className="flex items-center gap-x-4 ml-auto">
          <Link href={user ? "/dashboard" : "/sign-in"}>
            <Button className="bg-primary hover-primary text-white transition-all duration-300">
              {loading ? <Spinner /> : <p>Log in</p>}
            </Button>
          </Link>
          <ModeToggle />
        </div>
      </nav>
    </div>
  );
};

export default TopBar;
