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
  TrendingUp,
  Users,
  ShoppingCart,
  FileText,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart as RechartsLineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";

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
    pendingOrders?: number;
    paidInvoices?: number;
  };
  recentActivity: Array<{
    id: string;
    type: string;
    description: string;
    createdAt: string;
  }>;
  growth?: {
    customerGrowth: string;
  };
}

interface ChartData {
  name: string;
  value: number;
  color: string;
}

interface TimeSeriesData {
  month: string;
  customers: number;
  leads: number;
  orders: number;
  revenue: number;
}

export function OverviewPage() {
  const { data: session } = useSession();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<{
    statusDistribution: ChartData[];
    monthlyTrends: TimeSeriesData[];
    leadSources: ChartData[];
  }>({
    statusDistribution: [],
    monthlyTrends: [],
    leadSources: [],
  });
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    if (session?.user) {
      fetchAnalytics();
    }
  }, [session]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    if (!session?.user) return;
    
    const interval = setInterval(() => {
      fetchAnalytics();
    }, 5 * 60 * 1000); // 5 minutes

    return () => clearInterval(interval);
  }, [session]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      // Fetch both analytics and chart data
      const [analyticsResponse, chartsResponse] = await Promise.all([
        fetch(`/api/dashboard/analytics?t=${Date.now()}`),
        fetch(`/api/dashboard/charts?t=${Date.now()}`)
      ]);

      const analyticsResult = await analyticsResponse.json();
      const chartsResult = await chartsResponse.json();

      if (!analyticsResponse.ok) {
        throw new Error(analyticsResult.error || "Failed to fetch analytics");
      }

      if (!chartsResponse.ok) {
        throw new Error(chartsResult.error || "Failed to fetch chart data");
      }

      setAnalytics(analyticsResult.data);
      
      // Use real chart data from the API
      if (chartsResult.success) {
        setChartData({
          statusDistribution: chartsResult.data.statusDistribution,
          monthlyTrends: chartsResult.data.monthlyTrends,
          leadSources: chartsResult.data.leadSources.length > 0 
            ? chartsResult.data.leadSources 
            : [
                { name: "Website", value: 35, color: "#E9D5FF" },
                { name: "Referrals", value: 25, color: "#BBF7D0" },
                { name: "Social Media", value: 20, color: "#FEF08A" },
                { name: "Direct", value: 15, color: "#BFDBFE" },
                { name: "Other", value: 5, color: "#FED7D7" },
              ],
        });
      }
      
      setLastUpdated(new Date());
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
        <div className="bg-white border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
              <Loader2 className="h-6 w-6 animate-spin text-[#111111]" />
            </div>
            <span className="text-lg font-bold text-[#111111]">Loading your dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-gradient-to-r from-[#FED7D7] to-[#FCA5A5] border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
          <p className="text-[#111111] font-bold text-lg mb-2">Oops! Something went wrong</p>
          <p className="text-gray-700 font-medium">{error}</p>
        </div>
        <Button 
          onClick={fetchAnalytics} 
          className="bg-[#111111] text-white border-2 border-[#111111] rounded-xl shadow-[3px_3px_0px_0px_#666666] hover:scale-105 transition-all font-semibold w-fit"
        >
          Try Again
        </Button>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
        <div className="bg-white border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform rotate-1 text-center">
          <p className="text-[#111111] font-bold text-lg mb-2">No data available</p>
          <p className="text-gray-600 font-medium mb-4">Let&apos;s get your dashboard set up!</p>
          <Button 
            onClick={fetchAnalytics}
            className="bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] text-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all font-semibold"
          >
            Refresh Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div className="bg-white border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
          <h1 className="text-2xl md:text-3xl font-bold text-[#111111] mb-2">
            Your Analytics Dashboard
          </h1>
          <p className="text-gray-600 font-medium mb-2">
            Welcome back, {session?.user?.name || session?.user?.email} 👋
          </p>
          {lastUpdated && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button 
            variant="outline" 
            className="flex-1 sm:flex-none bg-white border-2 border-[#111111] text-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:bg-gray-50 hover:scale-105 transition-all font-semibold"
          >
            Last 7 Days
          </Button>
          <Button 
            variant="outline" 
            className="flex-1 sm:flex-none bg-white border-2 border-[#111111] text-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:bg-gray-50 hover:scale-105 transition-all font-semibold"
          >
            Last 30 Days
          </Button>
          <Button 
            onClick={fetchAnalytics}
            disabled={loading}
            className="flex-1 sm:flex-none bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] text-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all font-semibold disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                🔄 Refresh Data
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-gradient-to-br from-[#FEF08A] to-[#FDE047] border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#111111]">Customer Acquisition Cost</h3>
            <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
              <DollarSign className="h-5 w-5 text-[#111111]" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-bold text-[#111111] mb-2">
            ₹{analytics.metrics.customerAcquisitionCost.value}
          </div>
          <p className="flex items-center text-sm text-gray-700">
            <span className={`mr-2 flex items-center font-bold ${getTrendColor(analytics.metrics.customerAcquisitionCost.trend, analytics.metrics.customerAcquisitionCost.change)}`}>
              {getTrendIcon(analytics.metrics.customerAcquisitionCost.trend, analytics.metrics.customerAcquisitionCost.change)}
              {Math.abs(analytics.metrics.customerAcquisitionCost.change)}%
            </span>
            from last month
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#FED7D7] to-[#FCA5A5] border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#111111]">Customer Lifetime Value</h3>
            <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
              <Heart className="h-5 w-5 text-[#111111]" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-bold text-[#111111] mb-2">
            ₹{analytics.metrics.customerLifetimeValue.value}
          </div>
          <p className="flex items-center text-sm text-gray-700">
            <span className={`mr-2 flex items-center font-bold ${getTrendColor(analytics.metrics.customerLifetimeValue.trend, analytics.metrics.customerLifetimeValue.change)}`}>
              {getTrendIcon(analytics.metrics.customerLifetimeValue.trend, analytics.metrics.customerLifetimeValue.change)}
              +{analytics.metrics.customerLifetimeValue.change}%
            </span>
            from last month
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#BBF7D0] to-[#86EFAC] border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#111111]">Customer Retention</h3>
            <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
              <Target className="h-5 w-5 text-[#111111]" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-bold text-[#111111] mb-2">
            {analytics.metrics.customerRetention.value}%
          </div>
          <p className="flex items-center text-sm text-gray-700">
            <span className={`mr-2 flex items-center font-bold ${getTrendColor(analytics.metrics.customerRetention.trend, analytics.metrics.customerRetention.change)}`}>
              {getTrendIcon(analytics.metrics.customerRetention.trend, analytics.metrics.customerRetention.change)}
              +{analytics.metrics.customerRetention.change}%
            </span>
            from last month
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform hover:scale-105 transition-transform duration-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#111111]">Lead Conversion Rate</h3>
            <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
              <Zap className="h-5 w-5 text-[#111111]" />
            </div>
          </div>
          <div className="text-2xl md:text-3xl font-bold text-[#111111] mb-2">
            {analytics.metrics.leadConversionRate.value}%
          </div>
          <p className="flex items-center text-sm text-gray-700">
            <span className={`mr-2 flex items-center font-bold ${getTrendColor(analytics.metrics.leadConversionRate.trend, analytics.metrics.leadConversionRate.change)}`}>
              {getTrendIcon(analytics.metrics.leadConversionRate.trend, analytics.metrics.leadConversionRate.change)}
              +{analytics.metrics.leadConversionRate.change}%
            </span>
            from last month
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="bg-gradient-to-br from-[#BBF7D0] to-[#86EFAC] border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform rotate-1 hover:scale-105 transition-all">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
              <Users className="h-5 w-5 text-[#111111]" />
            </div>
            {analytics.growth?.customerGrowth && (
              <div className="flex items-center text-xs font-bold text-[#111111]">
                <TrendingUp className="h-3 w-3 mr-1" />
                +{analytics.growth.customerGrowth}%
              </div>
            )}
          </div>
          <div className="text-3xl font-bold text-[#111111] mb-1">{analytics.counts.totalCustomers}</div>
          <p className="text-sm font-semibold text-gray-700">Total Customers</p>
        </div>
        <div className="bg-gradient-to-br from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform -rotate-1 hover:scale-105 transition-all">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
              <Target className="h-5 w-5 text-[#111111]" />
            </div>
            <div className="text-xs font-bold text-[#111111]">
              {analytics.metrics.leadConversionRate.value}% CVR
            </div>
          </div>
          <div className="text-3xl font-bold text-[#111111] mb-1">{analytics.counts.totalLeads}</div>
          <p className="text-sm font-semibold text-gray-700">Active Leads</p>
        </div>
        <div className="bg-gradient-to-br from-[#FEF08A] to-[#FDE047] border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform rotate-1 hover:scale-105 transition-all">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
              <ShoppingCart className="h-5 w-5 text-[#111111]" />
            </div>
            <div className="text-xs font-bold text-[#111111]">
              {analytics.counts.pendingOrders || 0} pending
            </div>
          </div>
          <div className="text-3xl font-bold text-[#111111] mb-1">{analytics.counts.totalOrders}</div>
          <p className="text-sm font-semibold text-gray-700">Total Orders</p>
        </div>
        <div className="bg-gradient-to-br from-[#BFDBFE] to-[#93C5FD] border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform -rotate-1 hover:scale-105 transition-all">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
              <FileText className="h-5 w-5 text-[#111111]" />
            </div>
            <div className="text-xs font-bold text-[#111111]">
              {analytics.counts.paidInvoices || 0} paid
            </div>
          </div>
          <div className="text-3xl font-bold text-[#111111] mb-1">{analytics.counts.totalInvoices}</div>
          <p className="text-sm font-semibold text-gray-700">Total Invoices</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-1 md:col-span-2 lg:col-span-4 bg-white border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
          <div className="p-6 border-b-2 border-[#111111]">
            <h3 className="text-xl font-bold text-[#111111] mb-2">Monthly Growth Trends</h3>
            <p className="text-gray-600 font-medium">
              Track your business growth over time
            </p>
          </div>
          <div className="p-6">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="month" 
                    stroke="#111111" 
                    fontSize={12}
                    fontWeight="600"
                  />
                  <YAxis 
                    stroke="#111111" 
                    fontSize={12}
                    fontWeight="600"
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '2px solid #111111',
                      borderRadius: '12px',
                      boxShadow: '2px 2px 0px 0px #111111',
                      fontWeight: '600',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="customers"
                    stackId="1"
                    stroke="#86EFAC"
                    fill="#86EFAC"
                    fillOpacity={0.8}
                    name="Customers"
                  />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    stackId="1"
                    stroke="#C084FC"
                    fill="#C084FC"
                    fillOpacity={0.8}
                    name="Leads"
                  />
                  <Area
                    type="monotone"
                    dataKey="orders"
                    stackId="1"
                    stroke="#FDE047"
                    fill="#FDE047"
                    fillOpacity={0.8}
                    name="Orders"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-span-1 md:col-span-1 lg:col-span-3 bg-white border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
          <div className="p-6 border-b-2 border-[#111111]">
            <h3 className="text-xl font-bold text-[#111111] mb-2">Lead Sources</h3>
            <p className="text-gray-600 font-medium">Where your leads are coming from</p>
          </div>
          <div className="p-6">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={chartData.leadSources}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.leadSources.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#111111" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '2px solid #111111',
                      borderRadius: '12px',
                      boxShadow: '2px 2px 0px 0px #111111',
                      fontWeight: '600',
                    }}
                    formatter={(value) => [`${value}%`, 'Percentage']}
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {chartData.leadSources.map((source, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full border border-[#111111]" 
                      style={{ backgroundColor: source.color }}
                    />
                    <span className="font-medium text-[#111111]">{source.name}</span>
                  </div>
                  <span className="font-bold text-[#111111]">{source.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Status Distribution Chart */}
      <div className="bg-white border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
        <div className="p-6 border-b-2 border-[#111111]">
          <h3 className="text-xl font-bold text-[#111111] mb-2">Business Overview</h3>
          <p className="text-gray-600 font-medium">Current status of your business metrics</p>
        </div>
        <div className="p-6">
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.statusDistribution} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="name" 
                  stroke="#111111" 
                  fontSize={12}
                  fontWeight="600"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  stroke="#111111" 
                  fontSize={12}
                  fontWeight="600"
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '2px solid #111111',
                    borderRadius: '12px',
                    boxShadow: '2px 2px 0px 0px #111111',
                    fontWeight: '600',
                  }}
                />
                <Bar 
                  dataKey="value" 
                  stroke="#111111"
                  strokeWidth={2}
                  radius={[4, 4, 0, 0]}
                >
                  {chartData.statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-1 md:col-span-1 lg:col-span-4 bg-white border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
          <div className="p-6 border-b-2 border-[#111111]">
            <h3 className="text-xl font-bold text-[#111111] mb-2">Your Recent Activity</h3>
            <p className="text-gray-600 font-medium">
              Latest activities in your CRM
            </p>
          </div>
          <div className="p-6">
            {analytics.recentActivity.length > 0 ? (
              <div className="space-y-4">
                {analytics.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4 bg-gradient-to-r from-[#BBF7D0] to-[#86EFAC] border-2 border-[#111111] rounded-xl p-4 shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-transform">
                    <div className="bg-white border-2 border-[#111111] flex-shrink-0 rounded-xl p-2 shadow-[2px_2px_0px_0px_#111111]">
                      <MessageSquare className="h-4 w-4 text-[#111111]" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="truncate text-sm font-bold text-[#111111]">
                        {activity.type}
                      </p>
                      <p className="line-clamp-2 text-xs text-gray-700 font-medium">
                        {activity.description}
                      </p>
                    </div>
                    <div className="ml-2 flex-shrink-0 text-xs text-[#111111] font-semibold whitespace-nowrap">
                      {formatTimeAgo(activity.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-[200px] w-full items-center justify-center rounded-xl border-2 border-dashed border-[#111111] p-4 text-center bg-gradient-to-br from-[#FEF08A] to-[#FDE047]">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                    <MessageSquare className="h-8 w-8 text-[#111111]" />
                  </div>
                  <p className="text-[#111111] font-bold text-sm">No recent activity</p>
                  <p className="text-[#111111] text-xs font-medium">Start by adding customers or leads</p>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="col-span-1 md:col-span-1 lg:col-span-3 bg-white border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
          <div className="p-6 border-b-2 border-[#111111]">
            <h3 className="text-xl font-bold text-[#111111] mb-2">Quick Actions</h3>
            <p className="text-gray-600 font-medium">
              Common tasks for your CRM
            </p>
          </div>
          <div className="p-6 space-y-3">
            <Button className="w-full justify-start bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] text-[#111111] font-semibold rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all">
              <UserPlus className="mr-3 h-4 w-4" />
              Add New Customer
            </Button>
            <Button className="w-full justify-start bg-gradient-to-r from-[#BFDBFE] to-[#93C5FD] border-2 border-[#111111] text-[#111111] font-semibold rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all">
              <Mail className="mr-3 h-4 w-4" />
              Create Lead
            </Button>
            <Button className="w-full justify-start bg-gradient-to-r from-[#BBF7D0] to-[#86EFAC] border-2 border-[#111111] text-[#111111] font-semibold rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all">
              <Phone className="mr-3 h-4 w-4" />
              Log Activity
            </Button>
            <Button className="w-full justify-start bg-gradient-to-r from-[#FEF08A] to-[#FDE047] border-2 border-[#111111] text-[#111111] font-semibold rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all">
              <BarChart3 className="mr-3 h-4 w-4" />
              View Reports
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
