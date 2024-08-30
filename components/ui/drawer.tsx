import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul"; // Import only the Drawer component

import { cn } from "@/lib/utils";

// Wrapper component for DrawerPrimitive without ref forwarding
const Drawer = (props: React.ComponentProps<typeof DrawerPrimitive>) => (
  <DrawerPrimitive {...props} />
);
Drawer.displayName = "Drawer";

// Create custom components if needed
const DrawerOverlay = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("fixed inset-0 z-50 bg-black/80", className)} {...props} />
  )
);
DrawerOverlay.displayName = "DrawerOverlay";

const DrawerContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => (
    <>
      <DrawerOverlay />
      <div
        ref={ref}
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-[10px] border border-primary bg-background",
          className
        )}
        {...props}
      >
        <div className="mx-auto mt-4 h-2 w-[100px] rounded-full bg-muted" />
        {children}
      </div>
    </>
  )
);
DrawerContent.displayName = "DrawerContent";

// Export components
export {
  Drawer,
  DrawerOverlay,
  DrawerContent,
};
