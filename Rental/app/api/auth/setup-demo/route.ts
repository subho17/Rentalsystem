import { createServerClient } from "@supabase/ssr"
import { NextResponse } from "next/server"

export async function POST() {
  try {
    // Create server client with service role
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        cookies: {
          getAll() {
            return []
          },
          setAll() {},
        },
      }
    )

    const demoUsers = [
      {
        email: "demo-tenant@smartrent.com",
        password: "Demo@123456",
        role: "tenant",
        fullName: "Demo Tenant",
      },
      {
        email: "demo-owner@smartrent.com",
        password: "Demo@123456",
        role: "owner",
        fullName: "Demo Owner",
      },
    ]

    const results = []

    for (const user of demoUsers) {
      try {
        // Check if user already exists
        const { data: existingUser } = await supabase.auth.admin.listUsers()
        const userExists = existingUser?.users?.some((u) => u.email === user.email)

        if (userExists) {
          results.push({
            email: user.email,
            status: "already_exists",
          })
          continue
        }

        // Create user
        const { data, error } = await supabase.auth.admin.createUser({
          email: user.email,
          password: user.password,
          email_confirm: true,
          user_metadata: {
            full_name: user.fullName,
            role: user.role,
          },
        })

        if (error) {
          results.push({
            email: user.email,
            status: "failed",
            error: error.message,
          })
          continue
        }

        // Create profile
        if (data?.user) {
          await supabase.from("profiles").insert({
            id: data.user.id,
            email: user.email,
            full_name: user.fullName,
            role: user.role,
          })
        }

        results.push({
          email: user.email,
          status: "created",
          id: data?.user?.id,
        })
      } catch (error: any) {
        results.push({
          email: user.email,
          status: "error",
          error: error.message,
        })
      }
    }

    return NextResponse.json({
      success: true,
      results,
      demo_credentials: {
        tenant: {
          email: "demo-tenant@smartrent.com",
          password: "Demo@123456",
        },
        owner: {
          email: "demo-owner@smartrent.com",
          password: "Demo@123456",
        },
      },
    })
  } catch (error: any) {
    console.error("Setup demo users error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}
