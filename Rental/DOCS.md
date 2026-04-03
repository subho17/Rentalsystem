# 🏘️ Rentify - AI-Powered Rental Discovery Platform

Welcome to **Rentify**! This project is a modern, responsive, and performance-optimized rental management system built with Next.js, Supabase, and Framer Motion. 

---

## 🚀 **Quick Start**

1.  **Clone & Install:**
    `npm install`
2.  **Environment Setup:**
    Create a `.env.local` file with the following Supabase credentials:
    ```
    NEXT_PUBLIC_SUPABASE_URL=https://ikrggapemeqcfklnssno.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=...your_anon_key...
    ```
3.  **Run Development Server:**
    `npm run dev` (Runs on http://localhost:3000)

---

## 🏗️ **Technical Stack**
- **Frontend:** Next.js 16 (Turbopack), Tailwind CSS, Framer Motion
- **Backend:** Supabase (PostgreSQL, Authentication)
- **State Management:** React Context (AuthContext)
- **Deployment:** Vercel (recommended)

---

## 🗄️ **Supabase Database Schema**

You should run the following SQL scripts (found in the `/scripts` folder) in your **Supabase SQL Editor** to correctly set up the database:

### 1. **User Profiles (`001_auth_setup.sql`)**
Automatically creates a profile in the `profiles` table whenever a new user signs up.
```sql
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id),
  full_name text,
  role text -- 'tenant' or 'owner'
);
```

### 2. **Properties (`003_properties_table.sql`)**
Defines the structure for rental listings.
```sql
CREATE TABLE public.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id),
  title text NOT NULL,
  address text NOT NULL,
  monthly_rent integer,
  status text DEFAULT 'active' -- 'active', 'rented', 'archived'
);
```

---

## 🔐 **Authentication & Security**

### **Row-Level Security (RLS)**
The application is secured with RLS to ensure data privacy:
- **Public Can View:** All "active" properties are visible to everyone without logging in.
- **Owners Can Manage:** Only the creator of a property can Edit or Delete it.
- **Profiles:** Users can only view and update their **own** profile data.

---

## 🎨 **Core Features**

1.  **Smart Tenant Search:**
    - Real-time search by location, title, or property type.
    - AI-powered results with prioritization of the latest listings.
2.  **Owner Management:**
    - Seamless property publishing with **automatic client-side image compression** (prevents timeouts).
    - Image limit set to 10 for rich visual representation.
3.  **Integrated AI Chatbot:**
    - Context-aware assistant to help tenants find homes and landlords manage listings.
4.  **Dark Mode Support:**
    - Full system-wide theme toggling between Light and Dark modes.

---

## 🛠️ **Troubleshooting**

- **Hanging during Login/Signup:** 
  - Check the `.env.local` URL for mistakes (common: `ec` vs `eq` in the URL).
  - Clear `.next` folder if changes aren't appearing (`taskkill /F /IM node.exe /T; Remove-Item .next -Recurse -Force`).
- **Missing Property on Search:** 
  - Ensure the `properties` table has been created in Supabase.
  - Check that the search bar filters aren't accidentally excluding your new property.

---

Developed with ❤️ by the Rentify Team.
