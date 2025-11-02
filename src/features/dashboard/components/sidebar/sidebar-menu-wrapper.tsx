"use client";

// External dependencies
import { ChevronRight, LucideIcon } from "lucide-react";

// Internal components
import { cn } from "@/lib/utils";
import {
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { SidebarSubmenuWrapper } from "./sidebar-submenu-wrapper";

/**
 * Props interface for SidebarMenuWrapper component
 * @interface Props
 * @property {Object} item - Navigation item data
 * @property {string} item.title - Title of the navigation item
 * @property {string} item.url - URL for the navigation item
 * @property {LucideIcon} item.icon - Icon component for the navigation item
 * @property {boolean} [item.isActive] - Whether the navigation item itself is active
 * @property {Object[]} [item.items] - Optional sub-items for the navigation item
 * @property {string} item.items[].title - Title of the sub-item
 * @property {string} item.items[].url - URL for the sub-item
 * @property {boolean} item.items[].isActive - Whether the sub-item is active
 */
type Props = {
  item: {
    title: string;
    url: string;
    icon: LucideIcon;
    isActive?: boolean;
    items?: {
      title: string;
      url: string;
      isActive: boolean;
    }[];
  };
};

/**
 * SidebarMenuWrapper Component
 *
 * Wrapper for sidebar menu items with collapsible functionality.
 * Handles different display modes (expanded vs collapsed) and hover cards.
 *
 * @param {Props} props - Component props
 */
export function SidebarMenuWrapper({ item }: Props) {
  const { state, isMobile } = useSidebar();

  const isSubmenuActive = item.items?.some((item) => item.isActive);
  const isActive = item.isActive || isSubmenuActive;

  const isPopover = state === "collapsed" && !isMobile;

  if (isPopover) {
    // If no sub-items in popover mode, render as a direct link
    if (!item.items?.length) {
      return (
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            className={cn(
              "cursor-pointer hover:bg-transparent hover:font-bold hover:underline hover:underline-offset-4",
              isActive && "font-bold underline underline-offset-4 bg-sidebar-accent",
            )}
            aria-label={item.title}
          >
            <a href={item.url}>
              <item.icon
                strokeWidth={isActive ? 2.5 : 1.8}
                aria-hidden="true"
              />
              <span className="text-sm text-balance">{item.title}</span>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      );
    }

    return (
      <SidebarMenuItem>
        <HoverCard openDelay={50} closeDelay={100}>
          <HoverCardTrigger asChild>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton
                className={cn(
                  "cursor-pointer hover:bg-transparent hover:font-bold hover:underline hover:underline-offset-4 active:bg-transparent data-[state=open]:hover:bg-transparent",
                  isActive && "font-bold underline underline-offset-4 bg-sidebar-accent",
                )}
                aria-label={item.title}
                aria-expanded="false"
                aria-haspopup="true"
              >
                <item.icon
                  strokeWidth={isActive ? 2.5 : 1.8}
                  aria-hidden="true"
                />
                <span className="text-sm text-balance">{item.title}</span>
              </SidebarMenuButton>
            </CollapsibleTrigger>
          </HoverCardTrigger>
          <HoverCardContent
            side="right"
            align="start"
            className="w-fit min-w-52 px-0"
            role="menu"
            aria-label={`${item.title} submenu`}
          >
            <div className="flex flex-col gap-2">
              <div
                className={cn(
                  "flex items-center gap-2 border-b px-4 pb-2",
                  isActive && "font-bold underline underline-offset-4",
                )}
              >
                <item.icon
                  className="size-4"
                  strokeWidth={isActive ? 2.5 : 1.8}
                  aria-hidden="true"
                />
                <span className="text-sm text-balance">{item.title}</span>
              </div>
              <SidebarSubmenuWrapper isPopover={isPopover} item={item} />
            </div>
          </HoverCardContent>
        </HoverCard>
      </SidebarMenuItem>
    );
  }

  // If no sub-items, render as a direct link
  if (!item.items?.length) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          tooltip={item.title}
          className={cn(
            "cursor-pointer hover:bg-gradient-to-r hover:from-[#E9D5FF] hover:to-[#C084FC] hover:border-2 hover:border-[#111111] hover:rounded-xl hover:shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all font-semibold text-[#111111] mx-1 my-0.5",
            isActive && "bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111] font-bold",
          )}
          aria-label={item.title}
        >
          <a href={item.url}>
            <item.icon
              strokeWidth={isActive ? 2.5 : 1.8}
              aria-hidden="true"
            />
            <span>{item.title}</span>
          </a>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <SidebarMenuItem>
      <CollapsibleTrigger asChild>
        <SidebarMenuButton
          tooltip={item.title}
          className={cn(
            "cursor-pointer hover:bg-gradient-to-r hover:from-[#E9D5FF] hover:to-[#C084FC] hover:border-2 hover:border-[#111111] hover:rounded-xl hover:shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all font-semibold text-[#111111] mx-1 my-0.5 p-2 active:bg-transparent data-[state=open]:hover:bg-transparent",
            isActive && "bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111] font-bold",
          )}
          aria-label={item.title}
          aria-expanded="false"
          aria-haspopup="true"
        >
          <item.icon
            strokeWidth={isActive ? 2.5 : 1.8}
            aria-hidden="true"
          />
          <span>{item.title}</span>
        </SidebarMenuButton>
      </CollapsibleTrigger>
      <CollapsibleTrigger asChild>
        <SidebarMenuAction
          className="cursor-pointer hover:bg-transparent data-[state=open]:rotate-90"
          aria-label={`Toggle ${item.title} submenu`}
        >
          <ChevronRight aria-hidden="true" />
          <span className="sr-only">Toggle</span>
        </SidebarMenuAction>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarSubmenuWrapper isPopover={isPopover} item={item} />
      </CollapsibleContent>
    </SidebarMenuItem>
  );
}
