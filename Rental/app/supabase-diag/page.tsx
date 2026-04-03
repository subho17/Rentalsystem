"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function SupabaseDiagPage() {
  const [status, setStatus] = useState<any>({
    envUrl: "checking...",
    envKey: "checking...",
    connection: "checking...",
    client: "checking...",
  })

  useEffect(() => {
    const runDiagnostics = async () => {
      try {
        // Check env vars
        const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

        setStatus((s) => ({
          ...s,
          envUrl: envUrl ? `✓ ${envUrl}` : "✗ Missing NEXT_PUBLIC_SUPABASE_URL",
          envKey: envKey ? `✓ Loaded (${envKey.substring(0, 20)}...)` : "✗ Missing NEXT_PUBLIC_SUPABASE_ANON_KEY",
        }))

        // Try to create client
        try {
          const { createClient } = await import("@/lib/supabase/client")
          const supabase = createClient()
          setStatus((s) => ({ ...s, client: "✓ Client initialized" }))

          // Try to get session
          try {
            const { data, error } = await supabase.auth.getSession()
            if (error) {
              setStatus((s) => ({
                ...s,
                connection: `⚠ Session check failed: ${error.message}`,
              }))
            } else {
              setStatus((s) => ({
                ...s,
                connection: data.session ? "✓ Session exists" : "✓ No session (expected)",
              }))
            }
          } catch (e: any) {
            setStatus((s) => ({
              ...s,
              connection: `✗ Network error: ${e.message}`,
            }))
          }
        } catch (e: any) {
          setStatus((s) => ({
            ...s,
            client: `✗ Client init failed: ${e.message}`,
          }))
        }
      } catch (e: any) {
        console.error("Diagnostic error:", e)
        setStatus((s) => ({ ...s, error: e.message }))
      }
    }

    runDiagnostics()
  }, [])

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">🔧 Supabase Diagnostics</h1>

        <Card className="p-6 mb-6 space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-start">
              <span className="font-mono text-sm">ENV URL:</span>
              <span className="text-sm text-right font-mono break-all">{status.envUrl}</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="font-mono text-sm">ENV Key:</span>
              <span className="text-sm text-right font-mono">{status.envKey}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-mono text-sm">Client:</span>
              <span className="text-sm font-mono">{status.client}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-mono text-sm">Connection:</span>
              <span className="text-sm font-mono">{status.connection}</span>
            </div>
          </div>
        </Card>

        <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-600 font-mono mb-3">
            💡 <strong>Next Step:</strong>
          </p>
          <ol className="text-sm text-blue-600 space-y-1 list-decimal list-inside">
            <li>Open browser DevTools (F12)</li>
            <li>Go to Console tab</li>
            <li>Return to signup page and try to create account</li>
            <li>Look for ❌ or ✓ messages showing exact error</li>
            <li>Copy/paste the error here for fix</li>
          </ol>
        </div>

        <div className="flex gap-4">
          <Link href="/auth/signup" className="flex-1">
            <Button className="w-full"> → Try Signup Again</Button>
          </Link>
          <Link href="/" className="flex-1">
            <Button variant="outline" className="w-full">
              ← Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
