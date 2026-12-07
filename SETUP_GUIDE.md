# TechPath — Complete Setup Guide

## What you need installed on your PC
1. Node.js → https://nodejs.org  (download LTS version)
2. VS Code → https://code.visualstudio.com
3. Git → https://git-scm.com

---

## STEP 1 — Set up Supabase (your database, FREE)

1. Go to https://supabase.com and create a free account
2. Click "New Project" → give it a name → set a password → create
3. Wait ~2 minutes for it to set up
4. Go to "SQL Editor" on the left sidebar
5. Copy everything from `database/schema.sql`
6. Paste it in and click "Run"
7. Go to Project Settings → API
8. Copy your "Project URL" and "anon public" key

---

## STEP 2 — Configure your environment

1. Open the `backend` folder in VS Code
2. Copy `.env.example` and rename the copy to `.env`
3. Fill in:
   - SUPABASE_URL = your Project URL from step above
   - SUPABASE_KEY = your anon public key
   - JWT_SECRET = any long random text (e.g. "techpath-super-secret-2025-xyz")
4. Save the file

---

## STEP 3 — Install and run the backend

Open a terminal (in VS Code: Terminal → New Terminal) and type:

```bash
cd backend
npm install
npm run dev
```

You should see: ✅ TechPath server running on http://localhost:3000

---

## STEP 4 — Open the frontend

1. Open the `frontend` folder
2. Open `index.html` in VS Code
3. Find this line near the bottom:
   ```javascript
   const API = 'http://localhost:3000/api';
   ```
4. Save the file
5. Open `index.html` directly in your browser
   OR install the "Live Server" VS Code extension and click "Go Live"

The platform is now running fully on your PC!

---

## STEP 5 — Set up PayFast (to take real payments in ZAR)

1. Go to https://www.payfast.co.za and create a merchant account
2. Verify your South African bank account
3. Go to Settings → Integration in your PayFast dashboard
4. Copy your Merchant ID, Merchant Key, and Passphrase
5. Add them to your `.env` file
6. For testing first, use the PayFast sandbox:
   - Sandbox URL: https://sandbox.payfast.co.za
   - Test credentials: https://developers.payfast.co.za/docs#testing

---

## STEP 6 — Put it live on the internet

### Frontend (free on Netlify):
1. Go to https://netlify.com → Sign up free
2. Drag and drop your `frontend` folder onto the Netlify dashboard
3. You get a URL like: https://techpath-xyz.netlify.app
4. Optional: Connect your own .co.za domain

### Backend (free on Railway):
1. Go to https://railway.app → Sign up with GitHub
2. Click "New Project" → "Deploy from GitHub repo"
3. Push your code to GitHub first (or use Railway's upload)
4. Add your `.env` variables in Railway's "Variables" tab
5. Railway gives you a URL like: https://techpath.up.railway.app

### Update your frontend:
Change the API URL from localhost to your Railway URL:
```javascript
const API = 'https://techpath.up.railway.app/api';
```

---

## STEP 7 — ID Verification (Smile Identity, optional upgrade)

1. Go to https://smileidentity.com → request developer access
2. They verify South African IDs against the DHA (Home Affairs)
3. Once approved, add their SDK to the backend:
   ```bash
   npm install smile-identity-core
   ```
4. Replace the auto-approve section in `server.js` with their API call

---

## Folder Structure

```
techpath/
├── frontend/
│   └── index.html          ← The full platform UI
├── backend/
│   ├── server.js           ← API routes (register, login, verify, payment)
│   ├── payfast.js          ← PayFast payment integration
│   ├── package.json        ← Node.js dependencies
│   └── .env                ← Your secret keys (never share this!)
└── database/
    └── schema.sql          ← Paste into Supabase SQL Editor
```

---

## Costs when you go live

| Service       | Cost              |
|---------------|-------------------|
| Supabase      | Free (up to 500MB)|
| Netlify       | Free              |
| Railway       | ~$5/month         |
| Domain .co.za | ~R150/year        |
| PayFast       | 3.5% per transaction |
| Smile Identity| ~R5 per verification |

**Total to start:** About R150/year + R5 per new user verified.

---

## Common Issues

**"Cannot connect to server"**
→ Make sure `npm run dev` is running in the backend folder

**"Supabase error"**
→ Double check your SUPABASE_URL and SUPABASE_KEY in .env

**"Payment not working"**
→ Use PayFast sandbox mode first, check your merchant ID is correct

**"File upload fails"**
→ Create an `uploads/` folder inside the backend directory: `mkdir uploads`
