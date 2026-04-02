# Supabase Setup Guide

This comprehensive guide explains how to set up the backend infrastructure for the **AI Skin Disease Detection App** utilizing Supabase. Since the app is built to behave like a production quality application, please ensure you read through these steps closely.

## 1. Create a Supabase Project
1. Log in to your account at [Supabase Dashboard](https://supabase.com/dashboard).
2. Create a new project. 
3. Note down the **Project ID** and **Region**.

## 2. API Keys
In your React application, you need to store these keys correctly so the app can communicate with Supabase securely.
1. In your Supabase Dashboard, go to **Settings** -> **API**.
2. Find the **Project URL** and **anon public** key.
3. In your React application root `frontend/`, create a file named `.env`:
```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

## 3. Configure Authentication
1. Go to **Authentication** -> **Providers** in the Supabase Dashboard.
2. Enable **Email Provider** and disable the "Confirm Email" requirement if you want a seamless development cycle.
3. You can also enable **Google** authentication:
   - Go to the [Google Cloud Console](https://console.cloud.google.com/).
   - Create a new project or select an existing one.
   - Go to **APIs & Services** -> **Credentials**.
   - Create **OAuth 2.0 Client IDs**.
   - **CRITICAL**: Under **Authorized redirect URIs**, you MUST add: 
     `https://<YOUR_SUPABASE_PROJECT_ID>.supabase.co/auth/v1/callback`
   - Copy the Client ID and Client Secret, then paste them into the Google provider settings in your Supabase Auth dashboard.

## 4. Setup Database Schema
You will need a table to store the users' past records. Navigate to **SQL Editor** in your Supabase dashboard and run the following queries:

```sql
-- 1. Create the `records` table
CREATE TABLE records (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  image_url TEXT NOT NULL,
  prediction TEXT NOT NULL,
  confidence NUMERIC NOT NULL,
  top_predictions JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Setup Row Level Security (RLS)
ALTER TABLE records ENABLE ROW LEVEL SECURITY;

-- 3. Create Policy: Users can only see their own records
CREATE POLICY "Users can view their own records" ON records
  FOR SELECT USING (auth.uid() = user_id);

-- 4. Create Policy: Users can insert their own records
CREATE POLICY "Users can insert their own records" ON records
  FOR INSERT WITH CHECK (auth.uid() = user_id);
  
-- 5. Create Policy: Users can delete their own records
CREATE POLICY "Users can delete their own records" ON records
  FOR DELETE USING (auth.uid() = user_id);
```

## 5. Storage for Images
1. Navigate to **Storage** in the Supabase Dashboard.
2. Create a new bucket named `skin-images`.
3. Set the bucket to **Public**.
4. Go to the **Policies** section under Storage:
   - Allow **Insert** for *authenticated* users.
   - Allow **Select** for *all* users (or authenticated, if you prefer images to be completely private, though a public bucket with private row references is standard).

That's it! Your Supabase project is fully configured and ready to be used by the frontend.
