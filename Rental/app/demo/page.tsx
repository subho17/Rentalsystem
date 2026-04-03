"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toast } from "sonner"
import { Copy, CheckCircle } from "lucide-react"

type UserRole = "tenant" | "owner"

export default function DemoPage() {
  const [loading, setLoading] = useState(false)
  const [setupComplete, setSetupComplete] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const demoCredentials = {
    tenant: {
      email: "demo-tenant@smartrent.com",
      password: "Demo@123456",
      role: "tenant",
      description: "Browse and search rentals",
    },
    owner: {
      email: "demo-owner@smartrent.com",
      password: "Demo@123456",
      role: "owner",
      description: "Manage properties and listings",
    },
  }

  const setupDemoUsers = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/auth/setup-demo", {
        method: "POST",
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || "Failed to setup demo users")
        setLoading(false)
        return
      }

      setSetupComplete(true)
      toast.success("Demo users are ready! Use credentials below to login.")
    } catch (error) {
      console.error("Setup error:", error)
      toast.error("Error setting up demo users")
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopied(id)
    toast.success("Copied to clipboard!")
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">🎯 Demo Login</h1>
          <p className="text-muted-foreground text-lg">Test the rental system with demo accounts</p>
        </div>

        {!setupComplete && (
          <Card className="p-8 mb-8 bg-blue-500/10 border-blue-500/30">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold mb-2">Step 1: Initialize Demo Users</h2>
                <p className="text-muted-foreground mb-4">
                  Click below to create demo accounts in your Supabase project. These are test accounts you can use to explore the application.
                </p>
              </div>
              <Button
                onClick={setupDemoUsers}
                disabled={loading}
                size="lg"
                className="w-full"
              >
                {loading ? "Setting up..." : "Create Demo Users"}
              </Button>
            </div>
          </Card>
        )}

        {setupComplete && (
          <div className="mb-8 p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-500" />
            <p className="text-green-600">Demo users created successfully! Use the credentials below to login.</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {(Object.entries(demoCredentials) as [UserRole, typeof demoCredentials[UserRole]][]).map(
            ([role, creds]) => (
              <Card key={role} className="p-6 border-primary/30 hover:border-primary/60 transition-colors">
                <div className="mb-4">
                  <h3 className="text-xl font-bold capitalize mb-2">{role} Account</h3>
                  <p className="text-sm text-muted-foreground">{creds.description}</p>
                </div>

                <div className="space-y-4">
                  <div className="bg-secondary/50 p-4 rounded-lg">
                    <div className="text-xs text-muted-foreground mb-1">Email</div>
                    <div className="flex items-center justify-between">
                      <code className="font-mono text-sm break-all">{creds.email}</code>
                      <button
                        onClick={() => copyToClipboard(creds.email, `email-${role}`)}
                        className="ml-2 p-1 hover:bg-primary/20 rounded"
                        title="Copy email"
                      >
                        {copied === `email-${role}` ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="bg-secondary/50 p-4 rounded-lg">
                    <div className="text-xs text-muted-foreground mb-1">Password</div>
                    <div className="flex items-center justify-between">
                      <code className="font-mono text-sm">{creds.password}</code>
                      <button
                        onClick={() => copyToClipboard(creds.password, `password-${role}`)}
                        className="ml-2 p-1 hover:bg-primary/20 rounded"
                        title="Copy password"
                      >
                        {copied === `password-${role}` ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                        )}
                      </button>
                    </div>
                  </div>

                  <Link href={`/auth/login?role=${role}`} className="w-full inline-block">
                    <Button className="w-full" variant="outline">
                      Login as {role === "tenant" ? "Tenant" : "Owner"}
                    </Button>
                  </Link>
                </div>
              </Card>
            )
          )}
        </div>

        <div className="flex justify-center gap-4">
          <Link href="/">
            <Button variant="outline" size="lg">
              ← Back to Home
            </Button>
          </Link>
          <Link href="/auth/signup">
            <Button size="lg">
              Create New Account →
            </Button>
          </Link>
        </div>

        <Card className="mt-8 p-6 bg-yellow-500/10 border-yellow-500/30">
          <h3 className="font-bold mb-3">ℹ️ About Demo Accounts</h3>
          <ul className="text-sm text-muted-foreground space-y-2 list-disc list-inside">
            <li>Both demo accounts use the same password: <code className="bg-secondary/50 px-2 py-1 rounded">Demo@123456</code></li>
            <li>Demo Tenant account can search and view rental properties</li>
            <li>Demo Owner account can add, edit, and manage properties</li>
            <li>All demo data is stored in your Supabase project</li>
            <li>You can delete these accounts anytime from Supabase dashboard</li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
