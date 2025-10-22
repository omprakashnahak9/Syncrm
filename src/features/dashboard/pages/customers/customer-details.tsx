"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail, Phone, User } from "lucide-react";
import { CustomerSalesHistory } from "./components/customer-sales-history";
import { SaleDetailsDialog } from "@/features/dashboard/pages/pos/components/sale-details-dialog";

interface CustomerDetailsPageProps {
  email: string;
}

export default function CustomerDetailsPage({ email }: CustomerDetailsPageProps) {
  const router = useRouter();
  const [selectedSale, setSelectedSale] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const decodedEmail = decodeURIComponent(email);

  const handleViewSale = async (saleId: string) => {
    try {
      const response = await fetch(`/api/pos/sales/${saleId}`);
      if (!response.ok) throw new Error("Failed to fetch sale");

      const data = await response.json();
      setSelectedSale(data.sale);
      setDetailsOpen(true);
    } catch (error) {
      console.error("Error fetching sale:", error);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Customer Details</h1>
          <p className="text-muted-foreground">View customer information and purchase history</p>
        </div>
      </div>

      {/* Customer Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{decodedEmail}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Purchase History */}
      <CustomerSalesHistory
        customerEmail={decodedEmail}
        onViewSale={handleViewSale}
      />

      {/* Sale Details Dialog */}
      <SaleDetailsDialog
        sale={selectedSale}
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
      />
    </div>
  );
}
