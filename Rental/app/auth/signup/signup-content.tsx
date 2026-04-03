"use client"
import type React from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Sparkles, Mail, Lock, Eye, EyeOff, User, Home, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export default function SignupContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const queryRole = searchParams.get("role") as "tenant" | "owner" | null

  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState<"tenant" | "owner">(queryRole || "tenant")
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!fullName.trim()) {
      toast.error("Please enter your full name")
      return
    }

    if (password !== confirmPassword) {
      toast.error("Passwords don't match")
      return
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters")
      return
    }

    setIsLoading(true)

    try {
      const supabase = createClient()

      console.log("📝 Starting signup for:", { email, role })

      // Sign up with Supabase
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role: role,
            full_name: fullName,
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        console.error("❌ Signup error:", {
          message: error.message,
          code: error.code,
          status: error.status,
        })
        toast.error(error.message || "Signup failed - check console for details")
        setIsLoading(false)
        return
      }

      if (!data.user) {
        console.error("❌ No user data returned from signup")
        toast.error("Signup failed: No user data returned")
        setIsLoading(false)
        return
      }

      console.log("✓ Signup successful:", data.user.id)

      // Split full name into first and last name
      const nameParts = fullName.trim().split(" ")
      const firstName = nameParts[0] || ""
      const lastName = nameParts.slice(1).join(" ") || ""

      // Save to localStorage
      localStorage.setItem(
        "userProfile",
        JSON.stringify({
          userId: data.user.id,
          firstName,
          lastName,
          email,
          role,
          lastSignup: new Date().toISOString(),
        })
      )

      toast.success("Account created successfully! Please check your email to confirm.")

      // Wait briefly then redirect
      setTimeout(() => {
        if (role === "owner") {
          router.push("/owner/profile?setup=true")
        } else {
          router.push("/profile?setup=true")
        }
      }, 2000)
    } catch (error: any) {
      console.error("❌ Signup exception:", {
        message: error?.message,
        type: error?.constructor?.name,
        stack: error?.stack,
        fullError: error,
      })
      
      // User-friendly error message
      const errorMsg =
        error?.message?.includes("fetch") || error?.message?.includes("network")
          ? "Network error - check your internet connection and Supabase project status"
          : error?.message || "An error occurred during signup"
      
      toast.error(errorMsg)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden dark:bg-background bg-background">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/10" />
      <motion.div
        className="absolute top-20 right-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl"
        animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10, repeat: Number.POSITIVE_INFINITY }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4 hover-glow">
            <Sparkles className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold">Rentify</span>
          </Link>
          <p className="text-muted-foreground">Create your account to get started</p>
        </motion.div>

        {/* Signup Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="hover-lift"
        >
          <Card className="glass-strong p-8 border border-primary/20 dark:border-primary/30 shadow-xl dark:shadow-primary/20">
            <h1 className="text-2xl font-bold mb-6">Create Account</h1>

            <form onSubmit={handleSignUp} className="space-y-5">
              {/* Role Selection */}
              <div className="space-y-3">
                <Label>I am a</Label>
                <RadioGroup
                  value={role}
                  onValueChange={(value: any) => setRole(value)}
                  className="grid grid-cols-2 gap-3"
                >
                  <div>
                    <RadioGroupItem value="tenant" id="tenant" className="peer sr-only" />
                    <Label
                      htmlFor="tenant"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-background/50 p-4 hover:bg-accent hover:border-primary hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all hover-scale"
                    >
                      <Home className="w-6 h-6 mb-2" />
                      <span className="font-semibold">Tenant</span>
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="owner" id="owner" className="peer sr-only" />
                    <Label
                      htmlFor="owner"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-background/50 p-4 hover:bg-accent hover:border-primary hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all hover-scale"
                    >
                      <Building2 className="w-6 h-6 mb-2" />
                      <span className="font-semibold">Owner</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <div className="relative group">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    className="pl-10 bg-background/50 border-primary/20 hover:border-primary/40 focus:border-primary/60 transition-colors dark:bg-background/30"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className="pl-10 bg-background/50 border-primary/20 hover:border-primary/40 focus:border-primary/60 transition-colors dark:bg-background/30"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    className="pl-10 pr-10 bg-background/50 border-primary/20 hover:border-primary/40 focus:border-primary/60 transition-colors dark:bg-background/30"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <Input
                    id="confirm-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    className="pl-10 pr-10 bg-background/50 border-primary/20 hover:border-primary/40 focus:border-primary/60 transition-colors dark:bg-background/30"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="text-xs text-muted-foreground">
                By creating an account, you agree to our{" "}
                <Link href="#" className="text-primary hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="#" className="text-primary hover:underline">
                  Privacy Policy
                </Link>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 hover-scale"
                size="lg"
              >
                {isLoading ? "Creating Account..." : "Create Account"}
              </Button>
            </form>

            <div className="text-center text-sm mt-6">
              <span className="text-muted-foreground">Already have an account? </span>
              <Link href={`/auth/login?role=${role}`} className="text-primary hover:underline font-semibold hover-glow">
                Sign in
              </Link>
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-6"
        >
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors hover-glow">
            ← Back to home
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
