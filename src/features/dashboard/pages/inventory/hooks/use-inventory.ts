import { useState, useEffect } from "react";
import { toast } from "sonner";

export function useInventory() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [stocks, setStocks] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/inventory/analytics');
      const data = await res.json();
      if (data.success) {
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    }
  };

  const fetchStocks = async (filters?: any) => {
    try {
      const params = new URLSearchParams(filters || {});
      const res = await fetch(`/api/inventory/stock?${params}`);
      const data = await res.json();
      if (data.success) {
        setStocks(data.stocks);
      }
    } catch (error) {
      console.error('Failed to fetch stocks:', error);
    }
  };

  const fetchLocations = async () => {
    try {
      const res = await fetch('/api/inventory/locations');
      const data = await res.json();
      if (data.success) {
        setLocations(data.locations);
      }
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    }
  };

  const fetchMovements = async (filters?: any) => {
    try {
      const params = new URLSearchParams(filters || {});
      const res = await fetch(`/api/inventory/movements?${params}`);
      const data = await res.json();
      if (data.success) {
        setMovements(data.movements);
      }
    } catch (error) {
      console.error('Failed to fetch movements:', error);
    }
  };

  const fetchAlerts = async (filters?: any) => {
    try {
      const params = new URLSearchParams(filters || {});
      const res = await fetch(`/api/inventory/alerts?${params}`);
      const data = await res.json();
      if (data.success) {
        setAlerts(data.alerts);
      }
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  const createLocation = async (locationData: any) => {
    try {
      const res = await fetch('/api/inventory/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(locationData)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Location created successfully');
        await fetchLocations();
        return data.location;
      } else {
        toast.error(data.error || 'Failed to create location');
      }
    } catch (error) {
      toast.error('Failed to create location');
    }
  };

  const createMovement = async (movementData: any) => {
    try {
      const res = await fetch('/api/inventory/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(movementData)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Movement recorded successfully');
        await Promise.all([fetchMovements(), fetchStocks(), fetchAnalytics()]);
        return data.movement;
      } else {
        toast.error(data.error || 'Failed to record movement');
      }
    } catch (error) {
      toast.error('Failed to record movement');
    }
  };

  const updateStock = async (stockId: string, updates: any) => {
    try {
      const res = await fetch(`/api/inventory/stock/${stockId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Stock updated successfully');
        await fetchStocks();
        return data.stock;
      } else {
        toast.error(data.error || 'Failed to update stock');
      }
    } catch (error) {
      toast.error('Failed to update stock');
    }
  };

  const resolveAlert = async (alertId: string) => {
    try {
      const res = await fetch(`/api/inventory/alerts/${alertId}/resolve`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        toast.success('Alert resolved');
        await fetchAlerts();
        return data.alert;
      } else {
        toast.error(data.error || 'Failed to resolve alert');
      }
    } catch (error) {
      toast.error('Failed to resolve alert');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([
        fetchAnalytics(),
        fetchStocks(),
        fetchLocations(),
        fetchMovements({ limit: '20' }),
        fetchAlerts({ isResolved: 'false' })
      ]);
      setLoading(false);
    };
    loadData();
  }, []);

  return {
    analytics,
    stocks,
    locations,
    movements,
    alerts,
    loading,
    fetchStocks,
    fetchLocations,
    fetchMovements,
    fetchAlerts,
    createLocation,
    createMovement,
    updateStock,
    resolveAlert,
    refresh: () => {
      fetchAnalytics();
      fetchStocks();
      fetchLocations();
      fetchMovements({ limit: '20' });
      fetchAlerts({ isResolved: 'false' });
    }
  };
}
