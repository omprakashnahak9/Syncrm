"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  LineChart,
  PieChart,
  Heart,
  Target,
  Zap,
  UserPlus,
  Mail,
  Phone,
  MessageSquare,
  Loader2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AnalyticsData {
  metrics: {
    customerAcquisitionCost: { value: string; change: number; trend: string };
    customerLifetimeValue: { value: string; change: number; trend: string };
    customerRetention: { value: string; change: number; trend: string };
    leadConversionRate: { value: string; change: number; trend: string };
  };
  counts: {
    totalCustomers: number;
    totalLeads: number;
    totalOrders: number;
    totalInvoices: number;
  };
  recentActivity: Array<{
    id: string;
    type: string;
    description: string;
    createdAt: string;
  }>;
}

export function OverviewPage() {
  const { data: session } = useSession();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      fetchAnalytics();
    }
  }, [session]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      // Add cache busting parameter
      const response = await fetch(`/api/dashboard/analytics?t=${Date.now()}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to fetch analytics");
      }

      setAnalytics(result.data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const getTrendIcon = (trend: string, change: number) => {
    if (trend === 'up' || change > 0) {
      return <ArrowUpRight className="mr-1 h-3 w-3" />;
    }
    return <ArrowDownRight className="mr-1 h-3 w-3" />;
  };

  const getTrendColor = (trend: string, change: number) => {
    if (trend === 'up' || change > 0) {
      return "text-emerald-500";
    }
    return "text-red-500";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={fetchAnalytics} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-muted-foreground">No data available</p>
        <Button onClick={fetchAnalytics}>Refresh</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            Your Analytics
          </h1>
          <p className="text-sm text-muted-foreground">
            Welcome back, {session?.user?.name || session?.user?.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="flex-1 sm:flex-none">
            Last 7 Days
          </Button>
          <Button variant="outline" className="flex-1 sm:flex-none">
            Last 30 Days
          </Button>
          <Button className="flex-1 sm:flex-none">Custom Range</Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Customer Acquisition Cost
            </CardTitle>
            <DollarSign className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">
              ${analytics.metrics.customerAcquisitionCost.value}
            </div>
            <p className="text-muted-foreground mt-1 flex items-center text-xs">
              <span className={`mr-1 flex items-center font-medium ${getTrendColor(analytics.metrics.customerAcquisitionCost.trend, analytics.metrics.customerAcquisitionCost.change)}`}>
                {getTrendIcon(analytics.metrics.customerAcquisitionCost.trend, analytics.metrics.customerAcquisitionCost.change)}
                {Math.abs(analytics.metrics.customerAcquisitionCost.change)}%
              </span>
              from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Customer Lifetime Value
            </CardTitle>
            <Heart className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">
              ${analytics.metrics.customerLifetimeValue.value}
            </div>
            <p className="text-muted-foreground mt-1 flex items-center text-xs">
              <span className={`mr-1 flex items-center font-medium ${getTrendColor(analytics.metrics.customerLifetimeValue.trend, analytics.metrics.customerLifetimeValue.change)}`}>
                {getTrendIcon(analytics.metrics.customerLifetimeValue.trend, analytics.metrics.customerLifetimeValue.change)}
                +{analytics.metrics.customerLifetimeValue.change}%
              </span>
              from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Customer Retention
            </CardTitle>
            <Target className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">
              {analytics.metrics.customerRetention.value}%
            </div>
            <p className="text-muted-foreground mt-1 flex items-center text-xs">
              <span className={`mr-1 flex items-center font-medium ${getTrendColor(analytics.metrics.customerRetention.trend, analytics.metrics.customerRetention.change)}`}>
                {getTrendIcon(analytics.metrics.customerRetention.trend, analytics.metrics.customerRetention.change)}
                +{analytics.metrics.customerRetention.change}%
              </span>
              from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Lead Conversion Rate
            </CardTitle>
            <Zap className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold sm:text-2xl">
              {analytics.metrics.leadConversionRate.value}%
            </div>
            <p className="text-muted-foreground mt-1 flex items-center text-xs">
              <span className={`mr-1 flex items-center font-medium ${getTrendColor(analytics.metrics.leadConversionRate.trend, analytics.metrics.leadConversionRate.change)}`}>
                {getTrendIcon(analytics.metrics.leadConversionRate.trend, analytics.metrics.leadConversionRate.change)}
                +{analytics.metrics.leadConversionRate.change}%
              </span>
              from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{analytics.counts.totalCustomers}</div>
            <p className="text-xs text-muted-foreground">Total Customers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{analytics.counts.totalLeads}</div>
            <p className="text-xs text-muted-foreground">Active Leads</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{analytics.counts.totalOrders}</div>
            <p className="text-xs text-muted-foreground">Total Orders</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{analytics.counts.totalInvoices}</div>
            <p className="text-xs text-muted-foreground">Total Invoices</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-1 md:col-span-2 lg:col-span-4">
          <CardHeader>
            <CardTitle>Customer Journey Stages</CardTitle>
            <CardDescription>
              Distribution of your customers across sales funnel
            </CardDescription>
          </CardHeader>
          <CardContent className="px-2">
            <div className="flex h-[200px] w-full items-center justify-center rounded-md border border-dashed p-4 text-center sm:h-[240px]">
              <div className="flex flex-col items-center gap-2">
                <BarChart3 className="text-muted-foreground h-6 w-6 sm:h-8 sm:w-8" />
                <p className="text-muted-foreground text-xs sm:text-sm">
                  Your customer funnel visualization
                </p>
                <p className="text-muted-foreground text-[10px] sm:text-xs">
                  Awareness → Consideration → Decision → Loyalty
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-1 md:col-span-1 lg:col-span-3">
          <CardHeader>
            <CardTitle>Lead Sources</CardTitle>
            <CardDescription>Where your leads are coming from</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-[200px] w-full items-center justify-center rounded-md border border-dashed p-4 text-center sm:h-[240px]">
              <div className="flex flex-col items-center gap-2">
                <PieChart className="text-muted-foreground h-6 w-6 sm:h-8 sm:w-8" />
                <p className="text-muted-foreground text-xs sm:text-sm">
                  Your lead sources distribution
                </p>
                <p className="text-muted-foreground text-[10px] sm:text-xs">
                  Website, referrals, social media, direct, etc.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-1 md:col-span-1 lg:col-span-4">
          <CardHeader>
            <CardTitle>Your Recent Activity</CardTitle>
            <CardDescription>
              Latest activities in your CRM
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.recentActivity.length > 0 ? (
              <div className="space-y-3 sm:space-y-4">
                {analytics.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 rounded-lg border p-2 sm:items-center sm:p-3">
                    <div className="bg-primary/10 flex-shrink-0 rounded-full p-1.5 sm:p-2">
                      <MessageSquare className="text-primary h-3 w-3 sm:h-4 sm:w-4" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
                      <p className="truncate text-xs leading-tight font-medium sm:text-sm">
                        {activity.type}
                      </p>
                      <p className="text-muted-foreground line-clamp-2 text-[10px] sm:text-xs">
                        {activity.description}
                      </p>
                    </div>
                    <div className="text-muted-foreground ml-2 flex-shrink-0 text-[10px] whitespace-nowrap sm:text-xs">
                      {formatTimeAgo(activity.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-[200px] w-full items-center justify-center rounded-md border border-dashed p-4 text-center">
                <div className="flex flex-col items-center gap-2">
                  <MessageSquare className="text-muted-foreground h-6 w-6" />
                  <p className="text-muted-foreground text-sm">No recent activity</p>
                  <p className="text-muted-foreground text-xs">Start by adding customers or leads</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="col-span-1 md:col-span-1 lg:col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks for your CRM
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button className="w-full justify-start" variant="outline">
              <UserPlus className="mr-2 h-4 w-4" />
              Add New Customer
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Mail className="mr-2 h-4 w-4" />
              Create Lead
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Phone className="mr-2 h-4 w-4" />
              Log Activity
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <BarChart3 className="mr-2 h-4 w-4" />
              View Reports
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
