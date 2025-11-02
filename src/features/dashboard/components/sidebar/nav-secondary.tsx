"use client";

// External dependencies
import * as React from "react";
import { type LucideIcon } from "lucide-react";

// Internal components
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

/**
 * NavSecondary Component
 *
 * Secondary navigation section in the dashboard sidebar.
 * Displays auxiliary links like help, settings, etc.
 *
 * @param {Object} props - Component props
 * @param {Object[]} props.items - Array of navigation items
 * @param {string} props.items[].title - Title of the navigation item
 * @param {string} props.items[].url - URL for the navigation item
 * @param {LucideIcon} props.items[].icon - Icon component for the navigation item
 */
export function NavSecondary({
  items,
  ...props
}: {
  items: {
    title: string;
    url: string;
    icon: LucideIcon;
  }[];
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
  return (
    <SidebarGroup {...props} aria-label="Secondary navigation">
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild size="sm">
                <a
                  href={item.url}
                  className="cursor-pointer hover:bg-gradient-to-r hover:from-[#FEF08A] hover:to-[#FDE047] hover:border-2 hover:border-[#111111] hover:rounded-xl hover:shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all font-semibold text-[#111111] mx-1 my-0.5 flex items-center gap-2 p-2"
                  aria-label={item.title}
                >
                  <item.icon aria-hidden="true" className="h-4 w-4" />
                  <span>{item.title}</span>
                </a>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
