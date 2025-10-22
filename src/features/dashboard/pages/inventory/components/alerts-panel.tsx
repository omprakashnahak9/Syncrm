"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle, Package } from "lucide-react";
import { useInventory } from "../hooks/use-inventory";
import { format } from "date-fns";
import { toast } from "sonner";

export function AlertsPanel() {
  const { alerts, loading, resolveAlert } = useInventory();

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = {
      low: "bg-blue-500/10 text-blue-500",
      medium: "bg-yellow-500/10 text-yellow-500",
      high: "bg-orange-500/10 text-orange-500",
      critical: "bg-red-500/10 text-red-500"
    };
    return colors[severity] || "bg-gray-500/10 text-gray-500";
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'out_of_stock':
      case 'low_stock':
        return AlertTriangle;
      default:
        return Package;
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (alerts.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button
            variant="outline"
            onClick={async () => {
              toast.info('No alerts to send. Create a product with low stock to generate alerts.');
            }}
          >
            Send Test Email
          </Button>
        </div>
        <div className="text-center py-12 border rounded-lg">
          <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
          <p className="text-muted-foreground">No active alerts</p>
          <p className="text-sm text-muted-foreground mt-2">
            Create a product with stock below its minimum threshold to generate alerts
          </p>
        </div>
      </div>
    );
  }

  const sendAllEmails = async () => {
    let successCount = 0;
    let errorCount = 0;

    for (const alert of alerts) {
      if (!alert.isResolved) {
        try {
          const res = await fetch('/api/inventory/alerts/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ alertId: alert.id })
          });
          const data = await res.json();
          if (data.success) {
            successCount++;
          } else {
            errorCount++;
          }
        } catch (error) {
          errorCount++;
        }
      }
    }

    if (successCount > 0) {
      toast.success(`Sent ${successCount} alert email(s) successfully`);
    }
    if (errorCount > 0) {
      toast.error(`Failed to send ${errorCount} email(s)`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          variant="outline"
          onClick={sendAllEmails}
          disabled={alerts.filter(a => !a.isResolved).length === 0}
        >
          Send All Alert Emails ({alerts.filter(a => !a.isResolved).length})
        </Button>
      </div>
      <div className="space-y-3">
      {alerts.map((alert) => {
        const Icon = getAlertIcon(alert.alertType);
        return (
          <Card key={alert.id}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex gap-3 flex-1">
                  <Icon className="h-5 w-5 text-destructive mt-0.5" />
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge className={getSeverityColor(alert.severity)}>
                        {alert.severity}
                      </Badge>
                      <Badge variant="outline" className="capitalize">
                        {alert.alertType.replace('_', ' ')}
                      </Badge>
                    </div>

                    <div>
                      <p className="font-medium">
                        {alert.product?.name || 'Unknown Product'}
                      </p>
                      {alert.location && (
                        <p className="text-sm text-muted-foreground">
                          Location: {alert.location.name}
                        </p>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground">
                      {alert.message}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {format(new Date(alert.createdAt), 'MMM dd, yyyy HH:mm')}
                    </p>
                  </div>
                </div>

                {!alert.isResolved && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        try {
                          const res = await fetch('/api/inventory/alerts/send-email', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ alertId: alert.id })
                          });
                          const data = await res.json();
                          if (data.success) {
                            toast.success('Alert email sent successfully');
                          } else {
                            toast.error(data.error || 'Failed to send email');
                          }
                        } catch (error) {
                          toast.error('Failed to send email');
                        }
                      }}
                    >
                      Send Email
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => resolveAlert(alert.id)}
                    >
                      Resolve
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
      </div>
    </div>
  );
}
