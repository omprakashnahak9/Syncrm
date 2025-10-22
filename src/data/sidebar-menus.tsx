import {
  SquareTerminal,
  Users,
  FileText,
  BarChart,
  Settings2,
  LifeBuoy,
  Send,
  Frame,
  PieChart,
  Map,
  HandCoins,
  ShoppingCart,
  Bot,
  StickyNote,
  Package,
  CreditCard,
} from "lucide-react";

export const sidebarMenus = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard/overview",
      icon: SquareTerminal,
      isActive: true,
      items: [
        {
          title: "Overview",
          url: "/dashboard/overview",
        },
        {
          title: "Activity Logs",
          url: "/dashboard/activity-logs",
        },
      ],
    },
    {
      title: "Leads",
      url: "/dashboard/leads",
      icon: HandCoins,
      items: [
        {
          title: "All Leads",
          url: "/dashboard/leads",
        },
      ],
    },
    {
      title: "AI Calls",
      url: "/dashboard/ai-calls",
      icon: Bot,
      items: [
        {
          title: "All Calls",
          url: "/dashboard/ai-calls",
        },
      ],
    },
    {
      title: "Notes",
      url: "/dashboard/notes",
      icon: StickyNote,
    },
    {
      title: "Products",
      url: "/dashboard/products",
      icon: ShoppingCart,
    },
    {
      title: "Inventory",
      url: "/dashboard/inventory",
      icon: Package,
    },
    {
      title: "POS",
      url: "/dashboard/pos",
      icon: CreditCard,
    },
    {
      title: "Customers",
      url: "/dashboard/customers",
      icon: Users,
    },
    {
      title: "Orders",
      url: "/dashboard/orders",
      icon: ShoppingCart,
    },

    {
      title: "Invoices",
      url: "/dashboard/invoices",
      icon: FileText,
      items: [
        {
          title: "All Invoices",
          url: "/dashboard/invoices",
        },
        {
          title: "Pending",
          url: "/dashboard/invoices/pending",
        },
        {
          title: "Paid",
          url: "/dashboard/invoices/paid",
        },
      ],
    },
    {
      title: "Reports",
      url: "/dashboard/reports/sales",
      icon: BarChart,
      items: [
        {
          title: "Sales Report",
          url: "/dashboard/reports/sales",
        },
        {
          title: "Customer Insights",
          url: "/dashboard/reports/customer-insights",
        },
        {
          title: "Revenue",
          url: "/dashboard/reports/revenue",
        },
      ],
    },
    {
      title: "Settings",
      url: "/dashboard/settings/general",
      icon: Settings2,
      items: [
        {
          title: "General",
          url: "/dashboard/settings/general",
        },
        {
          title: "Users & Permissions",
          url: "/dashboard/settings/users",
        },
        {
          title: "Integrations",
          url: "/dashboard/settings/integrations",
        },
        {
          title: "API Settings",
          url: "/dashboard/settings/api",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "/dashboard/support",
      icon: LifeBuoy,
    },
    {
      title: "Feedback",
      url: "/dashboard/feedback",
      icon: Send,
    },
  ],
  workspaces: [
    {
      name: "My CRM Workspace",
      url: "/dashboard/overview",
      icon: Frame,
    },
    {
      name: "Sales Pipeline",
      url: "/dashboard/leads",
      icon: PieChart,
    },
    {
      name: "Customer Analytics",
      url: "/dashboard/reports/sales",
      icon: Map,
    },
  ],
};
