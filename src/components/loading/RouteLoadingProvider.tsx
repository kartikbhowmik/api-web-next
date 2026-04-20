"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";

type RouteLoadingContextValue = {
  startRouteLoading: (href: string) => void;
};

const RouteLoadingContext = createContext<RouteLoadingContextValue | null>(null);
const VISITED_ROUTES_KEY = "visited-routes";

function normalizePath(path: string) {
  return path.split("?")[0].replace(/\/$/, "") || "/";
}

function readVisitedRoutes() {
  if (typeof window === "undefined") {
    return new Set<string>();
  }

  try {
    const stored = window.sessionStorage.getItem(VISITED_ROUTES_KEY);
    if (!stored) {
      return new Set<string>();
    }

    const parsed = JSON.parse(stored) as string[];
    return new Set(parsed.map(normalizePath));
  } catch {
    return new Set<string>();
  }
}

function persistVisitedRoutes(routes: Set<string>) {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(VISITED_ROUTES_KEY, JSON.stringify(Array.from(routes)));
}

export function RouteLoadingProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentPath = normalizePath(pathname || "/");

  const [showOverlay, setShowOverlay] = useState(false);
  const visitedRoutesRef = useRef<Set<string>>(new Set());
  const introTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const visited = readVisitedRoutes();
    visitedRoutesRef.current = visited;

    if (currentPath === "/" && !visited.has("/")) {
      introTimerRef.current = window.setTimeout(() => {
        setShowOverlay(true);

        hideTimerRef.current = window.setTimeout(() => {
          setShowOverlay(false);
        }, 900);
      }, 0);
    }

    visited.add(currentPath);
    persistVisitedRoutes(visited);

    return () => {
      if (introTimerRef.current) {
        window.clearTimeout(introTimerRef.current);
      }
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [currentPath]);

  useEffect(() => {
    visitedRoutesRef.current.add(currentPath);
    persistVisitedRoutes(visitedRoutesRef.current);

    if (showOverlay) {
      hideTimerRef.current = window.setTimeout(() => {
        setShowOverlay(false);
      }, 250);
    }

    return () => {
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [currentPath, showOverlay]);

  const startRouteLoading = useCallback(
    (href: string) => {
      const targetPath = normalizePath(href);

      if (targetPath === currentPath || visitedRoutesRef.current.has(targetPath)) {
        return;
      }

      setShowOverlay(true);
    },
    [currentPath]
  );

  const value = useMemo(
    () => ({
      startRouteLoading,
    }),
    [startRouteLoading]
  );

  return (
    <RouteLoadingContext.Provider value={value}>
      {children}
      <div
        className={`route-loading-overlay ${showOverlay ? "route-loading-overlay-visible" : ""}`}
        aria-hidden={!showOverlay}
      >
        <div className="route-loading-shell">
          <div className="route-loading-logo">
            <span className="route-loading-dot" />
            <span className="route-loading-dot" />
            <span className="route-loading-dot" />
          </div>
          <p className="route-loading-text">Loading your next page...</p>
        </div>
      </div>
    </RouteLoadingContext.Provider>
  );
}

export function useRouteLoading() {
  const context = useContext(RouteLoadingContext);

  if (!context) {
    throw new Error("useRouteLoading must be used within RouteLoadingProvider.");
  }

  return context;
}
