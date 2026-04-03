"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"

export default function DiagnosticsPage() {
  const [status, setStatus] = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const supabase = createClient()

        // Check if env vars are loaded
        const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

        setStatus((prev) => ({
          ...prev,
          envUrl: envUrl ? "✓ Loaded" : "✗ Missing",
          envKey: envKey ? "✓ Loaded" : "✗ Missing",
        }))

        // Try to get session
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession()

        setStatus((prev) => ({
          ...prev,
          session: sessionError ? `✗ ${sessionError.message}` : sessionData ? "✓ Session exists" : "✓ No session (expected)",
          sessionError: sessionError?.message || "",
        }))

        // Try to ping a simple query
        const { data: testData, error: testError } = await supabase
          .from("profiles")
          .select("count()")
          .single()

        setStatus((prev) => ({
          ...prev,
          database: testError
            ? `✗ ${testError.message} (${testError.code})`
            : "✓ Database connected",
          databaseError: testError?.message || "",
        }))
      } catch (error: any) {
        setStatus((prev) => ({
          ...prev,
          error: error.message || String(error),
        }))
      } finally {
        setLoading(false)
      }
    }

    checkConnection()
  }, [])

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">🔍 Supabase Diagnostics</h1>

        {loading ? (
          <div className="text-muted-foreground">Checking connection...</div>
        ) : (
          <div className="space-y-4">
            <div className="border rounded-lg p-4 bg-secondary/50">
              <div className="font-mono text-sm space-y-3">
                {Object.entries(status).map(([key, value]) => (
                  <div key={key} className="flex justify-between">
                    <span className="text-muted-foreground">{key}:</span>
                    <span className="font-bold">{String(value)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <h2 className="font-bold mb-2">Environment Variables:</h2>
              <div className="font-mono text-xs space-y-1 break-all">
                <div>URL: {process.env.NEXT_PUBLIC_SUPABASE_URL}</div>
                <div>Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20)}...</div>
              </div>
            </div>

            <div className="flex gap-4">
              <a href="/auth/signup" className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/80">
                → Go to Signup
              </a>
              <a href="/" className="px-4 py-2 bg-secondary text-secondary-foreground rounded hover:bg-secondary/80">
                ← Back to Home
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
