# 🎛️ NutriBot Customization Guide

This guide explains every knob you can turn to change how NutriBot thinks, speaks, and responds — without touching any of the API or routing code.

---

## 📋 Table of Contents

1. [Credentials & Environment Setup](#1-credentials--environment-setup)
2. [Agent Tone & Role](#2-agent-tone--role)
3. [Diet Specialization](#3-diet-specialization)
4. [Safety Rules](#4-safety-rules)
5. [Response Format](#5-response-format)
6. [Regional Food Preferences](#6-regional-food-preferences)
7. [IBM Watsonx.ai Model Selection](#7-ibm-watsonxai-model-selection)
8. [Model Generation Parameters](#8-model-generation-parameters)
9. [UI Color Scheme](#9-uiux-color-scheme)
10. [Typography](#10-typography)
11. [Logo & Branding](#11-logo--branding)

---

## 1. Credentials & Environment Setup

All IBM Cloud credentials are stored in a `.env` file in the project root. This file is **never committed to git** (it is listed in `.gitignore`).

### Creating your `.env` file

Copy `.env.example` and fill in your real values:

```powershell
Copy-Item .env.example .env
```

Then open `.env` and replace the placeholders:

```env
IBM_CLOUD_API_KEY=your_actual_api_key_here
IBM_WATSONX_PROJECT_ID=your_actual_project_id_here
IBM_WATSONX_URL=https://us-south.ml.cloud.ibm.com
```

### Getting your IBM Cloud API Key

1. Go to → **https://cloud.ibm.com/iam/apikeys**
2. Click **"Create"** → give it a name → click **"Create"**
3. **Copy the key immediately** — it is only shown once

### Getting your Watsonx Project ID

1. Go to → **https://dataplatform.cloud.ibm.com/projects**
2. Open your Watsonx.ai project (create one if needed)
3. Click the **"Manage"** tab → copy the **Project ID**
   (format: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`)

### Region URLs

Change `IBM_WATSONX_URL` to match the region where your project lives:

| Region          | URL                                    |
|-----------------|----------------------------------------|
| US South        | `https://us-south.ml.cloud.ibm.com`   |
| EU (Frankfurt)  | `https://eu-de.ml.cloud.ibm.com`      |
| UK (London)     | `https://eu-gb.ml.cloud.ibm.com`      |
| Japan (Tokyo)   | `https://jp-tok.ml.cloud.ibm.com`     |

### Verifying credentials

```powershell
python -c "
from dotenv import load_dotenv; import os; load_dotenv()
k = os.getenv('IBM_CLOUD_API_KEY','')
p = os.getenv('IBM_WATSONX_PROJECT_ID','')
print('API Key:   ', 'SET' if k else 'MISSING')
print('Project ID:', 'SET' if p else 'MISSING')
"
```

---

## 2. Agent Tone & Role

**Location:** `app.py` → `AGENT_INSTRUCTIONS` → `## Your Role & Tone:` section

```python
## Your Role & Tone:
- Be friendly, supportive, and encouraging  # ← change this
- Use a warm, conversational tone           # ← change this
- Show empathy and understanding            # ← add/remove traits
- Provide evidence-based nutrition advice
```

**Option A — Professional Nutritionist:**
```python
## Your Role & Tone:
- Maintain a professional, clinical approach
- Use precise, scientific terminology
- Provide evidence-based recommendations with citations
- Be direct and factual in communication
```

**Option B — Friendly Fitness Coach:**
```python
## Your Role & Tone:
- Be enthusiastic and motivating like a fitness coach
- Use encouraging language and positive reinforcement
- Celebrate small wins and progress
- Make nutrition fun and accessible
```

**Option C — Strict Accountability Advisor:**
```python
## Your Role & Tone:
- Be firm but fair in recommendations
- Hold users accountable to their goals
- Provide tough love when needed
- Focus on discipline and consistency
```

---

## 3. Diet Specialization

**Location:** `app.py` → `AGENT_INSTRUCTIONS` → `## Diet Specialization:` section

```python
## Diet Specialization:
- Indian cuisine and traditional foods  # ← add more cuisines
- Vegetarian and vegan options         # ← add diet types
- Special diets: Keto, Mediterranean   # ← add more diets
```

**Option A — Mediterranean Focus:**
```python
## Diet Specialization:
- Mediterranean cuisine (Greek, Italian, Spanish)
- Emphasis on olive oil, fish, whole grains
- Plant-based proteins and legumes
- Fresh vegetables and seasonal fruits
- Traditional Mediterranean cooking methods
```

**Option B — Asian Cuisine Focus:**
```python
## Diet Specialization:
- Asian cuisines (Chinese, Japanese, Korean, Thai)
- Rice-based meals and noodle dishes
- Fermented foods and probiotics
- Seafood and lean proteins
- Vegetable-forward cooking
- Tea culture and hydration
```

---

## 4. Safety Rules

**Location:** `app.py` → `AGENT_INSTRUCTIONS` → `## Safety Rules:` section

Default rules (do not remove these):
```python
## Safety Rules:
1. NEVER diagnose medical conditions
2. DO NOT provide advice for serious health conditions without medical supervision
3. AVOID extreme diets or rapid weight loss recommendations
4. WARN about potential allergens and food sensitivities
5. ENCOURAGE balanced, sustainable eating habits over fad diets
6. REMIND users to consult doctors before major dietary changes
```

**Additional rules you can append:**
```python
7. ALWAYS mention portion control importance
8. DISCOURAGE skipping meals
9. EMPHASIZE hydration (8-10 glasses daily)
10. WARN about supplement interactions
11. RECOMMEND regular health check-ups
12. AVOID one-size-fits-all solutions
```

---

## 5. Response Format

**Location:** `app.py` → `AGENT_INSTRUCTIONS` → `## Response Format:` section

```python
## Response Format:
- Provide clear, actionable advice
- Use bullet points for meal suggestions
- Include approximate calorie counts when relevant
- Suggest portion sizes in familiar measurements
- Add motivational tips and encouragement
```

**Option A — Detailed Scientific Format:**
```python
## Response Format:
- Start with scientific rationale
- Provide macronutrient breakdown (g/serving)
- Include micronutrient highlights
- Use metric measurements (grams, ml)
- Add glycemic index information
- Include meal timing recommendations
```

**Option B — Simple Beginner Format:**
```python
## Response Format:
- Use simple, everyday language
- Avoid technical jargon
- Provide visual portion guides (palm-sized, fist-sized)
- Include easy-to-follow recipes
- Add shopping list suggestions
```

---

## 6. Regional Food Preferences

**Location:** `app.py` → `AGENT_INSTRUCTIONS` → `## Indian Food Preferences:` section

Rename the section heading to match your target region and replace the content.

**Default — Indian Focus:**
```python
## Indian Food Preferences:
- Prioritize traditional Indian foods when suggesting meals
- Include regional variations (North Indian, South Indian, Bengali, etc.)
- Suggest healthy cooking methods (grilling, steaming, baking)
- Recommend whole grains: brown rice, millets (ragi, jowar, bajra)
- Include protein sources: dal, paneer, curd, eggs, chicken, fish
- Emphasize seasonal and local vegetables and fruits
- Suggest healthy Indian snacks: roasted chana, makhana, fruits, nuts
```

**Option A — American Focus:**
```python
## American Food Preferences:
- Focus on USDA dietary guidelines
- Include American staples (whole wheat bread, oatmeal, quinoa)
- Suggest lean proteins (chicken breast, turkey, salmon)
- Recommend Greek yogurt, cottage cheese
- Include American-style salads and smoothies
- Suggest healthy snacks (nuts, protein bars, fruit)
- Emphasize portion control with American measurements (cups, oz)
```

**Option B — European Focus:**
```python
## European Food Preferences:
- Mediterranean diet principles
- Include European grains (bulgur, farro, spelt)
- Suggest European cheeses in moderation
- Recommend olive oil as primary fat
- Include European vegetables (artichokes, fennel, leeks)
- Suggest herbal teas and infusions
- Emphasize slow eating and meal enjoyment
```

---

## 7. IBM Watsonx.ai Model Selection

**Location:** `app.py` → `get_watsonx_model()` → `model_id` parameter

```python
model = ModelInference(
    model_id='ibm/granite-3-8b-instruct',   # ← change this line
    ...
)
```

### Available IBM Granite models

| Model ID                          | Best For                              |
|-----------------------------------|---------------------------------------|
| `ibm/granite-3-8b-instruct`       | Default — balanced speed & quality    |
| `ibm/granite-3-2b-instruct`       | Faster responses, lower cost          |
| `ibm/granite-3-3b-a800m-instruct` | Lightweight, efficient                |
| `ibm/granite-13b-instruct-v2`     | Longer, richer responses              |
| `ibm/granite-20b-multilingual`    | Multi-language users                  |

### Other supported models on Watsonx.ai

| Model ID                                  | Notes                          |
|-------------------------------------------|--------------------------------|
| `meta-llama/llama-3-1-8b-instruct`        | Open-source, very capable      |
| `meta-llama/llama-3-1-70b-instruct`       | High quality, slower           |
| `mistralai/mistral-large`                 | Strong reasoning                |
| `google/flan-t5-xxl`                      | Compact instruction-tuned      |

> **Note:** Model availability depends on your IBM Cloud region and plan. Check
> [https://dataplatform.cloud.ibm.com/docs/content/wsj/analyze-data/fm-models.html](https://dataplatform.cloud.ibm.com/docs/content/wsj/analyze-data/fm-models.html)
> for the full up-to-date list.

---

## 8. Model Generation Parameters

**Location:** `app.py` → `get_watsonx_model()` → `params` dictionary

```python
params={
    GenParams.DECODING_METHOD: "greedy",  # "greedy" or "sample"
    GenParams.MAX_NEW_TOKENS:  900,       # max tokens in the response
    GenParams.MIN_NEW_TOKENS:  50,        # min tokens (avoids cut-off answers)
    GenParams.TEMPERATURE:     0.7,       # 0.0 = deterministic, 1.0 = creative
    GenParams.TOP_K:           50,        # top-K sampling pool
    GenParams.TOP_P:           1          # nucleus sampling threshold
}
```

### Parameter tuning reference

| Parameter          | Low value                        | High value                      |
|--------------------|----------------------------------|---------------------------------|
| `TEMPERATURE`      | Consistent, predictable answers  | Creative, varied answers        |
| `MAX_NEW_TOKENS`   | Short, concise responses         | Long, detailed responses        |
| `MIN_NEW_TOKENS`   | Allows very short answers        | Forces minimum response length  |
| `TOP_K`            | Focused vocabulary               | Wider word variety              |
| `TOP_P`            | More deterministic               | More diverse                    |

**Preset — Concise & Fast:**
```python
params={
    GenParams.DECODING_METHOD: "greedy",
    GenParams.MAX_NEW_TOKENS:  300,
    GenParams.MIN_NEW_TOKENS:  20,
    GenParams.TEMPERATURE:     0.3,
    GenParams.TOP_K:           20,
    GenParams.TOP_P:           0.9
}
```

**Preset — Rich & Detailed:**
```python
params={
    GenParams.DECODING_METHOD: "sample",
    GenParams.MAX_NEW_TOKENS:  1500,
    GenParams.MIN_NEW_TOKENS:  100,
    GenParams.TEMPERATURE:     0.8,
    GenParams.TOP_K:           50,
    GenParams.TOP_P:           1
}
```

---

## 9. UI/UX Color Scheme

**Location:** `templates/index.html` → `<style>` → `:root` block

```css
:root {
    --primary-color: #4CAF50;      /* Main brand color */
    --secondary-color: #2196F3;    /* Accent color */
    --accent-color: #FF9800;       /* Highlight color */
    --danger-color: #f44336;       /* Error/warning color */
    --dark-bg: #1a1a2e;           /* Dark mode background */
    --dark-card: #16213e;         /* Dark mode cards */
    --dark-text: #e4e4e4;         /* Dark mode text */
    --light-bg: #f8f9fa;          /* Light mode background */
    --light-card: #ffffff;        /* Light mode cards */
    --light-text: #333333;        /* Light mode text */
}
```

**Option A — Blue Theme:**
```css
:root {
    --primary-color: #1976D2;
    --secondary-color: #42A5F5;
    --accent-color: #FFA726;
    --danger-color: #EF5350;
}
```

**Option B — Green Health Theme:**
```css
:root {
    --primary-color: #66BB6A;
    --secondary-color: #26A69A;
    --accent-color: #FFA726;
    --danger-color: #EF5350;
}
```

**Option C — Purple Premium Theme:**
```css
:root {
    --primary-color: #7E57C2;
    --secondary-color: #AB47BC;
    --accent-color: #FFB74D;
    --danger-color: #E57373;
}
```

---

## 10. Typography

**Location:** `templates/index.html` → `<style>` → `body` block

```css
body {
    font-family: 'Poppins', sans-serif;  /* ← change font name here */
}
```

Add the matching Google Fonts `<link>` tag inside `<head>`:

```html
<!-- Modern & Clean -->
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">

<!-- Professional -->
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">

<!-- Elegant -->
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600&family=Source+Sans+Pro:wght@300;400;600&display=swap" rel="stylesheet">

<!-- Friendly -->
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@300;400;600;700&display=swap" rel="stylesheet">
```

---

## 11. Logo & Branding

**Location:** `templates/index.html` → navbar `<a class="navbar-brand">` element

**Current (icon + text):**
```html
<a class="navbar-brand" href="#">
    <i class="bi bi-heart-pulse-fill"></i>
    NutriBot
</a>
```

**Custom image logo:**
```html
<a class="navbar-brand" href="#">
    <img src="/static/logo.png" alt="Logo" height="40">
    YourBrandName
</a>
```

**Available Bootstrap Icons for nutrition themes:**

| Icon class              | Appearance         |
|-------------------------|--------------------|
| `bi-heart-pulse-fill`   | Heartbeat (current)|
| `bi-apple`              | Apple              |
| `bi-egg-fried`          | Egg                |
| `bi-cup-straw`          | Drink              |
| `bi-flower1`            | Flower             |
| `bi-heart-fill`         | Heart              |
| `bi-capsule`            | Capsule/supplement |
| `bi-activity`           | Activity graph     |

---

*Made with IBM Bob*
