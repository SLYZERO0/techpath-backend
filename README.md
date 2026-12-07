# TechPath — Setup Guide
## How to run this on your PC

---

## STEP 1 — Install Required Software

Download and install these (all free):

1. **Node.js** → https://nodejs.org  (choose "LTS" version)
2. **VS Code** → https://code.visualstudio.com
3. **Git** → https://git-scm.com

Verify they installed — open your terminal/command prompt and type:
```
node --version    ← should show v18 or higher
npm --version     ← should show a number
```

---

## STEP 2 — Set Up Your Project Folder

1. Create a folder on your PC called `techpath`
2. Copy all these files into it:
   - server.js
   - package.json
   - database.js
   - .env.example
   - routes/ (whole folder)
   - middleware/ (whole folder)
   - public/ (put your index.html here)

3. Open a terminal in that folder and run:
```bash
npm install
```
This downloads all the required packages (express, bcrypt, etc.)

---

## STEP 3 — Set Up Supabase (Free Database)

1. Go to **https://supabase.com** and create a free account
2. Click "New Project" — name it "techpath"
3. Wait ~2 minutes for it to set up
4. Go to **SQL Editor** (left sidebar)
5. Copy the entire contents of `database-setup.sql` and paste it → click Run
6. Go to **Settings → API** and copy:
   - Project URL
   - anon/public key
   - service_role key (secret!)
7. Go to **Storage → New Bucket** → name it `id-documents` → set to **Private**

---

## STEP 4 — Configure Environment Variables

1. Copy `.env.example` and rename it to `.env`
2. Open `.env` and fill in:

```
PORT=3000
JWT_SECRET=make_up_any_long_random_string_here

SUPABASE_URL=paste_your_project_url_here
SUPABASE_ANON_KEY=paste_your_anon_key_here
SUPABASE_SERVICE_KEY=paste_your_service_role_key_here

PAYFAST_MERCHANT_ID=leave_empty_for_now
PAYFAST_MERCHANT_KEY=leave_empty_for_now
PAYFAST_PASSPHRASE=leave_empty_for_now
PAYFAST_SANDBOX=true

ANTHROPIC_API_KEY=your_key_from_console.anthropic.com
FRONTEND_URL=http://localhost:3000
```

---

## STEP 5 — Put Your Frontend In Place

1. Copy your `it-learning-platform.html` file into the `public/` folder
2. Rename it to `index.html`

---

## STEP 6 — Start The Server

In your terminal, in the techpath folder, run:
```bash
npm run dev
```

You should see:
```
✅ TechPath server running!
🌐 Open: http://localhost:3000
```

Open your browser and go to **http://localhost:3000** — your platform is live!

---

## STEP 7 — Set Up PayFast (For Real Payments)

1. Go to **https://www.payfast.co.za** and create a merchant account
2. Complete their verification (they verify your SA bank account)
3. Go to Account → Integration → get your Merchant ID, Merchant Key, and Passphrase
4. Add them to your `.env` file
5. For testing, use their **Sandbox**: https://sandbox.payfast.co.za

---

## STEP 8 — Go Live Online (Deploy)

### Frontend (free):
1. Go to **https://netlify.com**
2. Drag your `public/` folder onto their site
3. You get a free URL like `techpath.netlify.app`

### Backend (free tier):
1. Go to **https://railway.app**
2. Connect your GitHub repo
3. Add all your `.env` variables in their dashboard
4. Deploy — they give you a live URL

### Custom Domain:
- Buy `techpath.co.za` at **https://domains.co.za** (~R150/year)
- Point it to your Netlify/Railway URL

---

## File Structure Overview

```
techpath/
├── server.js              ← Main server (start here)
├── package.json           ← Project config & dependencies
├── database.js            ← Supabase connection
├── database-setup.sql     ← Run once in Supabase dashboard
├── .env                   ← Your secret keys (NEVER share this!)
├── .env.example           ← Template (safe to share)
├── middleware/
│   └── auth.js            ← JWT token verification
├── routes/
│   ├── auth.js            ← Register & Login
│   ├── payments.js        ← PayFast integration
│   ├── courses.js         ← Course & lesson data
│   └── verify.js          ← ID document upload
└── public/
    └── index.html         ← Your frontend (rename from it-learning-platform.html)
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `npm install` fails | Make sure Node.js is installed correctly |
| `Cannot find module` | Run `npm install` again |
| Supabase connection error | Check your `.env` SUPABASE_URL and keys |
| Port 3000 already in use | Change PORT=3001 in `.env` |
| PayFast signature error | Double-check your passphrase in `.env` |

---

## Need Help?
- Node.js docs: https://nodejs.org/docs
- Supabase docs: https://supabase.com/docs
- PayFast docs: https://developers.payfast.co.za
- Express.js docs: https://expressjs.com
