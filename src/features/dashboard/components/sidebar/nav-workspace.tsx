"use client";

// External dependencies
import {
  Folder,
  MoreHorizontal,
  Share,
  Trash2,
  type LucideIcon,
} from "lucide-react";

// Internal components
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

/**
 * NavWorkspace Component
 *
 * Workspace navigation section in the dashboard sidebar.
 * Displays workspaces with dropdown actions for each workspace.
 *
 * @param {Object} props - Component props
 * @param {Object[]} props.workspaces - Array of workspace items
 * @param {string} props.workspaces[].name - Name of the workspace
 * @param {string} props.workspaces[].url - URL for the workspace
 * @param {LucideIcon} props.workspaces[].icon - Icon component for the workspace
 */
export function NavWorkspace({
  workspaces,
}: {
  workspaces: {
    name: string;
    url: string;
    icon: LucideIcon;
  }[];
}) {
  const { isMobile } = useSidebar();

  return (
    <SidebarGroup
      className="group-data-[collapsible=icon]:hidden"
      aria-label="Workspace navigation"
    >
      <SidebarGroupLabel className="text-[#111111] font-bold text-sm mb-2 px-2">Workspaces</SidebarGroupLabel>
      <SidebarMenu>
        {workspaces.map((item) => (
          <SidebarMenuItem key={item.name}>
            <SidebarMenuButton asChild>
              <a
                href={item.url}
                className="cursor-pointer hover:bg-gradient-to-r hover:from-[#BFDBFE] hover:to-[#93C5FD] hover:border-2 hover:border-[#111111] hover:rounded-xl hover:shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all font-semibold text-[#111111] mx-1 my-0.5 flex items-center gap-2 p-2"
                aria-label={`Workspace: ${item.name}`}
              >
                <item.icon aria-hidden="true" className="h-4 w-4" />
                <span>{item.name}</span>
              </a>
            </SidebarMenuButton>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuAction
                  className="cursor-pointer hover:bg-transparent"
                  aria-label={`${item.name} options`}
                >
                  <MoreHorizontal aria-hidden="true" />
                  <span className="sr-only">More</span>
                </SidebarMenuAction>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-48"
                side={isMobile ? "bottom" : "right"}
                align={isMobile ? "end" : "start"}
                role="menu"
                aria-label={`${item.name} options`}
              >
                <DropdownMenuItem role="menuitem">
                  <Folder
                    className="text-muted-foreground"
                    aria-hidden="true"
                  />
                  <span>View Workspace</span>
                </DropdownMenuItem>
                <DropdownMenuItem role="menuitem">
                  <Share className="text-muted-foreground" aria-hidden="true" />
                  <span>Share Workspace</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        ))}
        <SidebarMenuItem>
          <SidebarMenuButton
            className="cursor-pointer hover:bg-gradient-to-r hover:from-[#FED7D7] hover:to-[#FCA5A5] hover:border-2 hover:border-[#111111] hover:rounded-xl hover:shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all font-semibold text-[#111111] mx-1 my-0.5 flex items-center gap-2 p-2"
            aria-label="More workspaces"
          >
            <MoreHorizontal aria-hidden="true" className="h-4 w-4" />
            <span>More</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
