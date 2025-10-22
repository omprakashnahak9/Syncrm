"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, AlertCircle, Loader2, Database, ExternalLink } from "lucide-react"
import Link from "next/link"

interface DatabaseStatus {
  status: "loading" | "ready" | "setup_required" | "error"
  message: string
  instructions?: string[]
  error?: string
}

export default function SetupPage() {
  const [dbStatus, setDbStatus] = useState<DatabaseStatus>({ status: "loading", message: "Checking database..." })

  const checkDatabaseStatus = async () => {
    setDbStatus({ status: "loading", message: "Checking database..." })
    
    try {
      const response = await fetch("/api/db-status")
      const data = await response.json()
      setDbStatus(data)
    } catch (error) {
      setDbStatus({
        status: "error",
        message: "Failed to check database status",
        error: error instanceof Error ? error.message : "Unknown error"
      })
    }
  }

  useEffect(() => {
    checkDatabaseStatus()
  }, [])

  const getStatusIcon = () => {
    switch (dbStatus.status) {
      case "loading":
        return <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
      case "ready":
        return <CheckCircle className="h-6 w-6 text-green-500" />
      case "setup_required":
      case "error":
        return <AlertCircle className="h-6 w-6 text-yellow-500" />
      default:
        return <Database className="h-6 w-6 text-gray-500" />
    }
  }

  const getStatusColor = () => {
    switch (dbStatus.status) {
      case "ready":
        return "border-green-200 bg-green-50"
      case "setup_required":
        return "border-yellow-200 bg-yellow-50"
      case "error":
        return "border-red-200 bg-red-50"
      default:
        return "border-blue-200 bg-blue-50"
    }
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">CRM Dashboard Setup</h1>
          <p className="text-muted-foreground">
            Let's get your database ready for authentication
          </p>
        </div>

        <Card className={`${getStatusColor()} transition-colors`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon()}
              Database Status
            </CardTitle>
            <CardDescription>{dbStatus.message}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {dbStatus.status === "setup_required" && dbStatus.instructions && (
              <Alert>
                <AlertDescription>
                  <div className="space-y-2">
                    <p className="font-medium">Setup Required:</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm">
                      {dbStatus.instructions.map((instruction, index) => (
                        <li key={index}>{instruction}</li>
                      ))}
                    </ol>
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {dbStatus.status === "error" && (
              <Alert variant="destructive">
                <AlertDescription>
                  <strong>Error:</strong> {dbStatus.error}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button onClick={checkDatabaseStatus} variant="outline">
                <Loader2 className={`h-4 w-4 mr-2 ${dbStatus.status === "loading" ? "animate-spin" : ""}`} />
                Recheck Status
              </Button>

              {dbStatus.status === "setup_required" && (
                <Button asChild>
                  <Link href="https://supabase.com/dashboard" target="_blank">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open Supabase Dashboard
                  </Link>
                </Button>
              )}

              {dbStatus.status === "ready" && (
                <>
                  <Button asChild>
                    <Link href="/auth/signup">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Continue to Signup
                    </Link>
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={async () => {
                      try {
                        const response = await fetch("/api/dashboard/sample-data", { method: "POST" })
                        const result = await response.json()
                        if (result.success) {
                          alert("Sample data created! You can now test the dashboard.")
                        } else {
                          alert("Failed to create sample data. Make sure you're signed in.")
                        }
                      } catch (error) {
                        alert("Error creating sample data")
                      }
                    }}
                  >
                    <Database className="h-4 w-4 mr-2" />
                    Add Sample Data
                  </Button>
                  <Button 
                    variant="destructive"
                    onClick={async () => {
                      if (confirm("Are you sure you want to delete all your data? This cannot be undone.")) {
                        try {
                          const response = await fetch("/api/dashboard/reset-data", { method: "POST" })
                          const result = await response.json()
                          if (result.success) {
                            alert("All data has been reset!")
                          } else {
                            alert("Failed to reset data.")
                          }
                        } catch (error) {
                          alert("Error resetting data")
                        }
                      }
                    }}
                  >
                    Reset All Data
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Environment Check</CardTitle>
            <CardDescription>
              Verify your environment variables are configured correctly
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button 
                variant="outline"
                onClick={async () => {
                  try {
                    const response = await fetch("/api/env-check")
                    const result = await response.json()
                    if (result.success) {
                      alert("✅ All environment variables are configured correctly!")
                    } else {
                      alert(`❌ Missing: ${result.missing.join(', ')}\n\nPlease check your .env.local file.`)
                    }
                  } catch (error) {
                    alert("Error checking environment variables")
                  }
                }}
              >
                Check Environment Variables
              </Button>
              <Button 
                variant="outline"
                onClick={async () => {
                  try {
                    const response = await fetch("/api/debug/analytics")
                    const result = await response.json()
                    console.log("Debug data:", result)
                    alert(`Debug data logged to console. Check browser dev tools.\n\nCustomers: ${result.rawData?.customers?.length || 0}\nLeads: ${result.rawData?.leads?.length || 0}`)
                  } catch (error) {
                    alert("Error fetching debug data")
                  }
                }}
              >
                Debug Analytics Data
              </Button>
            </div>
          </CardContent>
        </Card>

        {dbStatus.status === "setup_required" && (
          <Card>
            <CardHeader>
              <CardTitle>SQL Migration Code</CardTitle>
              <CardDescription>
                Copy this SQL code and paste it into your Supabase SQL Editor
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-md text-sm font-mono overflow-x-auto">
                <pre>{`-- Copy and paste this entire SQL into your Supabase SQL Editor and click RUN

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
DO $$ BEGIN
    CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN', 'MANAGER');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create User table
CREATE TABLE IF NOT EXISTS "User" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name TEXT,
    email TEXT UNIQUE NOT NULL,
    "emailVerified" TIMESTAMPTZ,
    image TEXT,
    password TEXT,
    role "UserRole" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Success message
SELECT 'Database tables created successfully!' as message;`}</pre>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="text-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}