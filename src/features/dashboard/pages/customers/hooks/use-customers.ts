import { useState, useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Customer, CustomerFilters } from "@/features/dashboard/pages/customers/types/customer";
import { supabase } from "@/lib/supabase";
import {
  SortingState,
  PaginationState,
  OnChangeFn,
} from "@tanstack/react-table";

export function useCustomers() {
  const { data: session } = useSession();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<CustomerFilters>({
    status: "all",
    search: "",
    dateRange: {
      from: undefined,
      to: undefined,
    },
  });

  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  // Fetch customers from POS sales
  useEffect(() => {
    if (session?.user?.id) {
      fetchCustomers();
    }
  }, [session]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      
      // Fetch customers from POS sales
      const response = await fetch('/api/customers/from-sales');
      
      if (!response.ok) {
        throw new Error('Failed to fetch customers');
      }

      const { customers: salesCustomers } = await response.json();
      
      // Also try to fetch from Customer table (if it exists)
      const { data: dbCustomers, error } = await supabase
        .from('Customer')
        .select('*')
        .eq('userId', session?.user?.id)
        .order('createdAt', { ascending: false });

      if (error) {
        console.log('Customer table not found or error:', error);
      }

      // Transform database customers
      const transformedDbCustomers: Customer[] = (dbCustomers || []).map((customer) => ({
        id: customer.id,
        customerNumber: `CUST-${customer.id.slice(-6).toUpperCase()}`,
        fullName: customer.name,
        email: customer.email || '',
        phone: customer.phone || '',
        company: customer.company || '',
        location: 'N/A',
        status: customer.status as 'active' | 'inactive' | 'pending',
        totalValue: customer.totalValue || 0,
        totalSpent: customer.totalValue || 0,
        dateJoined: customer.createdAt,
        lastContact: customer.lastContact || customer.createdAt,
        lastPurchase: customer.lastContact || customer.createdAt,
        avatar: `/avatars/avatar-${Math.floor(Math.random() * 5) + 1}.png`,
      }));

      // Merge customers from both sources, preferring POS sales data
      const emailMap = new Map();
      
      // Add POS customers first
      salesCustomers.forEach((customer: Customer) => {
        emailMap.set(customer.email, customer);
      });
      
      // Add database customers if not already present
      transformedDbCustomers.forEach((customer) => {
        if (!emailMap.has(customer.email)) {
          emailMap.set(customer.email, customer);
        }
      });

      const mergedCustomers = Array.from(emailMap.values());
      setCustomers(mergedCustomers);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      // Status filter
      if (filters.status !== "all" && customer.status !== filters.status) {
        return false;
      }

      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const searchableFields = [
          customer.customerNumber,
          customer.fullName,
          customer.email,
          customer.company,
          customer.location,
        ].map((field) => field.toLowerCase());

        if (!searchableFields.some((field) => field.includes(searchLower))) {
          return false;
        }
      }

      // Date range filter - using dateJoined for filtering
      if (filters.dateRange.from || filters.dateRange.to) {
        const customerJoinDate = new Date(customer.dateJoined);
        if (filters.dateRange.from && customerJoinDate < filters.dateRange.from) {
          return false;
        }
        if (filters.dateRange.to && customerJoinDate > filters.dateRange.to) {
          return false;
        }
      }

      return true;
    });
  }, [customers, filters]);

  // For TanStack table, we need to handle pagination and sorting separately
  const paginatedAndSortedCustomers = useMemo(() => {
    // Early return if no filters
    if (filteredCustomers.length === 0) return [];

    // Skip sorting if no sort criteria
    if (sorting.length === 0) {
      // Just apply pagination
      const startIdx = pagination.pageIndex * pagination.pageSize;
      const endIdx = startIdx + pagination.pageSize;
      return filteredCustomers.slice(startIdx, endIdx);
    }

    // Create a sorting function that makes comparisons based on field type
    const compareValues = (
      a: number | string | Date,
      b: number | string | Date,
      desc: boolean
    ): number => {
      const direction = desc ? -1 : 1;

      // Handle different value types
      if (a === b) return 0;

      // Handle null/undefined values
      if (a == null) return direction;
      if (b == null) return -direction;

      // Check if values are dates (try to detect ISO strings)
      if (typeof a === "string" && typeof b === "string") {
        // ISO date format detection (more reliable than checking for "T")
        const isDateA = /^\d{4}-\d{2}-\d{2}(T|\s)/.test(a);
        const isDateB = /^\d{4}-\d{2}-\d{2}(T|\s)/.test(b);

        if (isDateA && isDateB) {
          const dateA = new Date(a).getTime();
          const dateB = new Date(b).getTime();
          return (dateA - dateB) * direction;
        }

        // Regular string comparison
        return a.localeCompare(b) * direction;
      }

      // Number comparison
      if (typeof a === "number" && typeof b === "number") {
        return (a - b) * direction;
      }

      // Default comparison (converts to string)
      return String(a).localeCompare(String(b)) * direction;
    };

    // Apply sorting
    const sortedCustomers = [...filteredCustomers].sort((a, b) => {
      // Handle multi-sorting using sortingState array
      for (const sort of sorting) {
        const key = sort.id as keyof Customer;
        const compared = compareValues(a[key], b[key], sort.desc);
        if (compared !== 0) return compared;
      }
      return 0;
    });

    // Apply pagination
    const startIdx = pagination.pageIndex * pagination.pageSize;
    const endIdx = startIdx + pagination.pageSize;
    return sortedCustomers.slice(startIdx, endIdx);
  }, [filteredCustomers, sorting, pagination]);

  const updateFilters = (newFilters: Partial<CustomerFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    // Reset to first page when filters change
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleSortingChange: OnChangeFn<SortingState> = (updaterOrValue) => {
    setSorting(
      updaterOrValue instanceof Function
        ? updaterOrValue(sorting)
        : updaterOrValue
    );
  };

  const handlePaginationChange: OnChangeFn<PaginationState> = (
    updaterOrValue
  ) => {
    setPagination(
      updaterOrValue instanceof Function
        ? updaterOrValue(pagination)
        : updaterOrValue
    );
  };

  const handleClearFilters = () => {
    setFilters({
      status: "all",
      search: "",
      dateRange: { from: undefined, to: undefined },
    });
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  return {
    // Raw filtered customers (no pagination applied)
    allCustomers: filteredCustomers,
    // Customers with pagination and sorting applied
    customers: paginatedAndSortedCustomers,
    // Total count for pagination
    pageCount: Math.ceil(filteredCustomers.length / pagination.pageSize),
    // States
    filters,
    sorting,
    pagination,
    loading,
    // Update handlers
    updateFilters,
    handleSortingChange,
    handlePaginationChange,
    handleClearFilters,
    // Refresh function
    refreshCustomers: fetchCustomers,
  };
} 