"use client";

import Link from "next/link";
import { type MouseEvent, type ComponentProps } from "react";

import { useRouteLoading } from "@/components/loading/RouteLoadingProvider";

type SmartNavLinkProps = ComponentProps<typeof Link>;

export default function SmartNavLink({ href, onClick, ...rest }: SmartNavLinkProps) {
  const { startRouteLoading } = useRouteLoading();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!event.defaultPrevented) {
      const hrefString = typeof href === "string" ? href : href.pathname || "/";
      startRouteLoading(hrefString);
    }

    onClick?.(event);
  };

  return <Link href={href} onClick={handleClick} {...rest} />;
}
