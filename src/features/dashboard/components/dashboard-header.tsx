"use client";

// External dependencies
import React from "react";
import {
  BellIcon,
  SearchIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
} from "lucide-react";

// Internal components
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";

/**
 * DashboardHeader Component
 *
 * Main header for the dashboard layout.
 * Contains sidebar toggle, breadcrumbs navigation, search, notifications, and theme toggle.
 */
export const DashboardHeader = () => {
  const { open } = useSidebar();

  return (
    <header
      className="flex h-20 shrink-0 items-center justify-between px-6 bg-white border-b-2 border-[#111111] shadow-[0px_2px_0px_0px_#111111] transition-all duration-200"
      role="banner"
    >
      <div className="flex items-center gap-4 overflow-hidden">
        <SidebarTrigger
          icon={
            open ? (
              <PanelLeftCloseIcon aria-hidden="true" />
            ) : (
              <PanelLeftOpenIcon aria-hidden="true" />
            )
          }
          aria-label={open ? "Close sidebar" : "Open sidebar"}
          aria-expanded={open}
          aria-controls="main-sidebar"
          className="h-10 w-10 border-2 border-[#111111] rounded-xl hover:bg-gray-50 shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all"
        />
        <Separator orientation="vertical" className="h-6 w-0.5 bg-[#111111]" aria-hidden="true" />
        <Breadcrumbs
          homeLabel="Dashboard"
          homeHref="/dashboard"
          className="overflow-hidden font-medium text-[#111111]"
          showHome={false}
        />
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="h-10 w-10 border-2 border-[#111111] rounded-xl hover:bg-gray-50 shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all"
          aria-label="Search"
        >
          <SearchIcon className="h-4 w-4 text-[#111111]" aria-hidden="true" />
          <span className="sr-only">Search</span>
        </Button>

        <Button
          variant="outline"
          size="icon"
          className="relative h-10 w-10 border-2 border-[#111111] rounded-xl hover:bg-gray-50 shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all"
          aria-label="Notifications"
        >
          <BellIcon className="h-4 w-4 text-[#111111]" aria-hidden="true" />
          <span className="sr-only">Notifications</span>
        </Button>

        <div className="border-2 border-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all">
          <ModeToggle />
        </div>
      </div>
    </header>
  );
};
