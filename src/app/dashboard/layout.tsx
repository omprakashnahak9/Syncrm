import DashboardLayoutWrapper from "@/features/dashboard/components/dashboard-layout";
import { Toaster } from "@/components/ui/sonner";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <DashboardLayoutWrapper>{children}</DashboardLayoutWrapper>
      <Toaster />
    </>
  );
}