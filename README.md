# NutriBot — AI-Powered Nutrition Agent

An intelligent nutrition assistant web application powered by **IBM Watsonx.ai** and **Llama 3 / Granite Models**. Get personalised meal plans, nutrition advice, BMI analysis, and family diet recommendations with a beautiful, responsive interface.

[![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.0-green.svg)](https://flask.palletsprojects.com)
[![IBM Watsonx.ai](https://img.shields.io/badge/IBM-Watsonx.ai-blue.svg)](https://www.ibm.com/watsonx)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Deploy on Render](https://img.shields.io/badge/Deploy-Render-46E3B7.svg)](https://render.com)
[![Deploy on Railway](https://img.shields.io/badge/Deploy-Railway-0B0D0E.svg)](https://railway.app)

---

## Live Demo

> Deploy using one of the one-click methods below — takes under 5 minutes.

---

## Features

- **AI Chat** — Real-time nutrition guidance via IBM Watsonx.ai
- **Meal Planning** — Personalised day plans based on age, weight, activity, and goal
- **BMI Calculator** — Calculate BMI with a visual scale and AI health advice
- **Nutrition Dashboard** — Interactive charts, weekly calorie tracker, food analyser
- **Family Plans** — Multi-member nutrition planning with age-appropriate suggestions
- **Dark Mode** — Full light/dark theme with localStorage persistence
- **Indian Food Focus** — Dal, roti, millets, regional cuisines, healthy Indian snacks

---

## Quick Start (Local)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/nutribot.git
cd nutribot
```

### 2. Create a virtual environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure credentials

```bash
cp .env.example .env
```

Edit `.env`:

```env
IBM_CLOUD_API_KEY=your_ibm_cloud_api_key_here
IBM_WATSONX_PROJECT_ID=your_watsonx_project_id_here
IBM_WATSONX_URL=https://us-south.ml.cloud.ibm.com
```

### 5. Run

```bash
python app.py
```

Visit **http://localhost:5000**

---

## Getting IBM Cloud Credentials

1. Create a free account at [https://cloud.ibm.com](https://cloud.ibm.com)
2. Open **Watsonx.ai** → create a project → copy the **Project ID**
3. Go to **Manage → Access (IAM) → API Keys** → create an API key → copy it
4. Paste both values into your `.env` file

---

## Deployment

### Option 1 — Render (Recommended, Free Tier)

1. Push this repo to GitHub
2. Go to [https://render.com](https://render.com) → **New → Web Service**
3. Connect your GitHub repo
4. Render auto-detects `render.yaml` — click **Deploy**
5. Add environment variables in **Settings → Environment**:
   - `IBM_CLOUD_API_KEY`
   - `IBM_WATSONX_PROJECT_ID`
   - `IBM_WATSONX_URL`

Your live URL will be: `https://nutribot.onrender.com`

---

### Option 2 — Railway

1. Push this repo to GitHub
2. Go to [https://railway.app](https://railway.app) → **New Project → Deploy from GitHub**
3. Select your repo — Railway picks up `railway.toml` automatically
4. Add environment variables in **Variables** tab
5. Railway assigns a public URL automatically

---

### Option 3 — Vercel

> Note: Vercel runs Python serverless functions with a 10-second timeout.
> For long AI responses use Render or Railway instead.

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project root
3. Set env vars: `vercel env add IBM_CLOUD_API_KEY`

---

### Option 4 — Heroku

```bash
heroku create nutribot-app
heroku config:set IBM_CLOUD_API_KEY=your_key
heroku config:set IBM_WATSONX_PROJECT_ID=your_id
heroku config:set IBM_WATSONX_URL=https://us-south.ml.cloud.ibm.com
git push heroku main
```

---

### Option 5 — Docker

```bash
docker build -t nutribot .
docker run -p 5000:5000 --env-file .env nutribot
```

---

### Option 6 — IBM Cloud Code Engine

```bash
ibmcloud login --apikey $IBM_CLOUD_API_KEY -r us-south
ibmcloud ce project create --name nutribot
ibmcloud ce app create --name nutribot \
  --image us.icr.io/YOUR_NAMESPACE/nutribot \
  --env IBM_CLOUD_API_KEY=$IBM_CLOUD_API_KEY \
  --env IBM_WATSONX_PROJECT_ID=$IBM_WATSONX_PROJECT_ID
```

---

## Project Structure

```
nutribot/
├── app.py                  Flask backend + IBM Watsonx.ai integration
├── requirements.txt        Python dependencies
├── Procfile                Heroku / Cloud Foundry process file
├── Dockerfile              Container image definition
├── render.yaml             Render.com deployment config
├── railway.toml            Railway deployment config
├── vercel.json             Vercel deployment config
├── api/
│   └── index.py            Vercel serverless entry point
├── templates/
│   └── index.html          Single-page application
├── static/
│   ├── style.css           All custom styles
│   └── app.js              All frontend logic
├── .env.example            Credential template
├── .gitignore              Git ignore rules
├── CUSTOMIZATION_GUIDE.md  How to tune the AI agent
└── DEPLOYMENT.md           Full deployment reference
```

---

## Customising the Agent

Edit the `AGENT_INSTRUCTIONS` string at the top of `app.py` to change tone, diet specialisation, safety rules, Indian food preferences, and response format.

See [CUSTOMIZATION_GUIDE.md](CUSTOMIZATION_GUIDE.md) for a detailed reference.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Main application |
| POST | `/api/chat` | AI nutrition chat |
| POST | `/api/meal-plan` | Generate day meal plan |
| POST | `/api/bmi-analysis` | BMI + AI health advice |
| POST | `/api/family-plan` | Multi-member family plan |
| POST | `/api/nutrition-analysis` | Analyse food items |
| POST | `/api/water-intake` | Water intake advice |
| GET | `/health` | Health check |

---

## Security Notes

- Never commit `.env` — it is in `.gitignore`
- Rotate IBM API keys if accidentally exposed
- Set `debug=False` in production (use gunicorn via `Procfile`)
- Consider adding rate limiting (`flask-limiter`) for public deployments

---

## License

MIT License — see [LICENSE](LICENSE)

---

Built with IBM Watsonx.ai and Llama 3 / Granite Models
