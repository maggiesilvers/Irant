# IRANT — Deployment Guide

## What this is
A Next.js app powered by Claude AI. Users confront simulated characters for emotional release.

## Deploy to Vercel in 5 steps

### Step 1 — Upload to GitHub
1. Go to github.com and sign in (create free account if needed)
2. Click the + button → New repository
3. Name it: irant-app
4. Click Create repository
5. Click "uploading an existing file"
6. Drag ALL the files from this folder into the browser window
7. Click Commit changes

### Step 2 — Connect to Vercel
1. Go to vercel.com and sign in with your GitHub account
2. Click Add New → Project
3. Find irant-app and click Import
4. Leave all settings as default

### Step 3 — Add your API key (IMPORTANT)
Before clicking Deploy:
1. Scroll down to Environment Variables
2. Add:
   - Name:  ANTHROPIC_API_KEY
   - Value: your key from console.anthropic.com
3. Click Add

### Step 4 — Deploy
Click Deploy and wait ~2 minutes. You will get a live URL like irant-app.vercel.app

### Step 5 — Test it
Open your URL and run a full session to make sure the AI responses are working.

---

## Local development (optional)
1. Install Node.js from nodejs.org
2. Run: npm install
3. Create .env.local file and add: ANTHROPIC_API_KEY=your_key
4. Run: npm run dev
5. Open http://localhost:3000

## Files
- pages/index.js — the entire app UI
- pages/api/chat.js — the Claude AI backend
- styles/globals.css — base styles
