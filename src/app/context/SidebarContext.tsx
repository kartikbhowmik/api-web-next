"use client";
import { createContext, useContext, useState, ReactNode } from "react";

const SidebarContext = createContext({
  isOpen: false,
  toggle: () => {},
  setOpen: (() => undefined) as (val: boolean) => void,
});

export const SidebarProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen((prev) => !prev);
  return (
    <SidebarContext.Provider value={{ isOpen, toggle, setOpen: setIsOpen }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const useSidebar = () => useContext(SidebarContext);
