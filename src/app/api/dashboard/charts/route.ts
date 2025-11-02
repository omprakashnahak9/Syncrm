import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = session.user.id

    // Get detailed data for charts
    const [
      customersResult,
      leadsResult,
      ordersResult,
      productsResult,
      invoicesResult
    ] = await Promise.all([
      // Customers with creation dates
      supabaseAdmin
        .from('Customer')
        .select('id, totalValue, createdAt, status')
        .eq('userId', userId)
        .order('createdAt', { ascending: true }),
      
      // Leads with status and source
      supabaseAdmin
        .from('Lead')
        .select('id, value, status, source, createdAt')
        .eq('userId', userId)
        .order('createdAt', { ascending: true }),
      
      // Orders with dates and amounts
      supabaseAdmin
        .from('Order')
        .select('id, amount, status, orderDate, createdAt')
        .eq('userId', userId)
        .order('createdAt', { ascending: true }),
      
      // Products for inventory data
      supabaseAdmin
        .from('Product')
        .select('id, name, price, stock, category')
        .eq('userId', userId),
      
      // Invoices with status and amounts
      supabaseAdmin
        .from('Invoice')
        .select('id, amount, status, createdAt')
        .eq('userId', userId)
        .order('createdAt', { ascending: true })
    ])

    const customers = customersResult.data || []
    const leads = leadsResult.data || []
    const orders = ordersResult.data || []
    const products = productsResult.data || []
    const invoices = invoicesResult.data || []

    // Generate monthly trends data
    const monthlyData = generateMonthlyTrends(customers, leads, orders, invoices)
    
    // Generate lead sources data
    const leadSources = generateLeadSources(leads)
    
    // Generate status distribution
    const statusDistribution = [
      { name: "Active Customers", value: customers.length, color: "#86EFAC" },
      { name: "Active Leads", value: leads.filter(l => l.status !== 'converted' && l.status !== 'lost').length, color: "#C084FC" },
      { name: "Pending Orders", value: orders.filter(o => o.status === 'pending').length, color: "#FDE047" },
      { name: "Paid Invoices", value: invoices.filter(i => i.status === 'paid').length, color: "#93C5FD" },
    ]

    // Generate product categories data
    const categoryData = generateCategoryData(products)

    return NextResponse.json({
      success: true,
      data: {
        monthlyTrends: monthlyData,
        leadSources,
        statusDistribution,
        categoryData,
        totals: {
          customers: customers.length,
          leads: leads.length,
          orders: orders.length,
          products: products.length,
          invoices: invoices.length,
          totalRevenue: customers.reduce((sum, c) => sum + (c.totalValue || 0), 0),
          pendingOrders: orders.filter(o => o.status === 'pending').length,
          paidInvoices: invoices.filter(i => i.status === 'paid').length,
        }
      }
    })

  } catch (error) {
    console.error("Charts API error:", error)
    return NextResponse.json(
      { error: "Failed to fetch chart data" },
      { status: 500 }
    )
  }
}

function generateMonthlyTrends(customers: any[], leads: any[], orders: any[], invoices: any[]) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  
  const monthlyData = []
  
  for (let i = 0; i < 6; i++) {
    const monthIndex = (currentMonth - 5 + i + 12) % 12
    const year = currentMonth - 5 + i < 0 ? currentYear - 1 : currentYear
    const monthStart = new Date(year, monthIndex, 1)
    const monthEnd = new Date(year, monthIndex + 1, 0)
    
    const monthCustomers = customers.filter(c => {
      const date = new Date(c.createdAt)
      return date >= monthStart && date <= monthEnd
    }).length
    
    const monthLeads = leads.filter(l => {
      const date = new Date(l.createdAt)
      return date >= monthStart && date <= monthEnd
    }).length
    
    const monthOrders = orders.filter(o => {
      const date = new Date(o.createdAt)
      return date >= monthStart && date <= monthEnd
    }).length
    
    const monthRevenue = invoices.filter(i => {
      const date = new Date(i.createdAt)
      return date >= monthStart && date <= monthEnd && i.status === 'paid'
    }).reduce((sum, i) => sum + (i.amount || 0), 0)
    
    monthlyData.push({
      month: months[monthIndex],
      customers: monthCustomers,
      leads: monthLeads,
      orders: monthOrders,
      revenue: Math.floor(monthRevenue)
    })
  }
  
  return monthlyData
}

function generateLeadSources(leads: any[]) {
  const sources = leads.reduce((acc: any, lead) => {
    const source = lead.source || 'Direct'
    acc[source] = (acc[source] || 0) + 1
    return acc
  }, {})
  
  const total = leads.length || 1
  const colors = ['#E9D5FF', '#BBF7D0', '#FEF08A', '#BFDBFE', '#FED7D7']
  
  return Object.entries(sources).map(([name, count], index) => ({
    name,
    value: Math.round(((count as number) / total) * 100),
    color: colors[index % colors.length]
  }))
}

function generateCategoryData(products: any[]) {
  const categories = products.reduce((acc: any, product) => {
    const category = product.category || 'Uncategorized'
    if (!acc[category]) {
      acc[category] = { count: 0, value: 0, stock: 0 }
    }
    acc[category].count += 1
    acc[category].value += product.price || 0
    acc[category].stock += product.stock || 0
    return acc
  }, {})
  
  return Object.entries(categories).map(([name, data]: [string, any]) => ({
    name,
    products: data.count,
    value: data.value,
    stock: data.stock
  }))
}