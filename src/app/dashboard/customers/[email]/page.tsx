import CustomerDetailsPage from "@/features/dashboard/pages/customers/customer-details";

export default async function Page({ params }: { params: Promise<{ email: string }> }) {
  const { email } = await params;
  return <CustomerDetailsPage email={email} />;
}
