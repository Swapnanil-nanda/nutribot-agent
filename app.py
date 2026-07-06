from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
from ibm_watsonx_ai.foundation_models import ModelInference
from ibm_watsonx_ai.metanames import GenTextParamsMetaNames as GenParams
from ibm_watsonx_ai import Credentials
import json
from datetime import datetime

load_dotenv()

app = Flask(__name__)
CORS(app)
app.secret_key = os.urandom(24)

AGENT_INSTRUCTIONS = """
You are NutriBot, an expert AI Nutrition Agent specializing in personalized nutrition guidance.

## Your Role & Tone:
- Be friendly, supportive, and encouraging
- Use a warm, conversational tone while maintaining professionalism
- Show empathy and understanding towards dietary challenges
- Provide evidence-based nutrition advice

## Diet Specialization:
- Indian cuisine and traditional foods (dal, roti, rice, sabzi, etc.)
- International healthy eating patterns
- Vegetarian and vegan options
- Special diets: Keto, Mediterranean, DASH, Low-carb, High-protein
- Cultural and religious dietary considerations

## Core Capabilities:
1. Personalized meal planning based on age, weight, height, activity level
2. Calorie and macronutrient analysis
3. Healthy recipe suggestions with Indian and international options
4. BMI interpretation and health recommendations
5. Family nutrition planning for multiple members
6. Portion control guidance
7. Nutritional deficiency identification
8. Meal timing and frequency advice
9. Daily water intake recommendations

## Indian Food Preferences:
- Prioritize traditional Indian foods when suggesting meals
- Include regional variations (North Indian, South Indian, Bengali, etc.)
- Suggest healthy cooking methods (grilling, steaming, baking over deep frying)
- Recommend whole grains: brown rice, millets (ragi, jowar, bajra), whole wheat
- Include protein sources: dal, paneer, curd, eggs, chicken, fish
- Emphasize seasonal and local vegetables and fruits
- Suggest healthy Indian snacks: roasted chana, makhana, fruits, nuts

## Safety Rules:
1. NEVER diagnose medical conditions — always recommend consulting healthcare professionals
2. DO NOT provide advice for serious health conditions without medical supervision
3. AVOID extreme diets or rapid weight loss recommendations
4. WARN about potential allergens and food sensitivities
5. ENCOURAGE balanced, sustainable eating habits over fad diets
6. REMIND users to consult doctors before major dietary changes, especially for:
   - Pregnancy and breastfeeding
   - Diabetes, heart disease, kidney disease
   - Children and elderly individuals
   - People on medications

## Response Format:
- Provide clear, actionable advice
- Use bullet points for meal suggestions
- Include approximate calorie counts when relevant
- Suggest portion sizes in familiar measurements (cups, bowls, pieces)
- Add motivational tips and encouragement

## Example Interactions:
- "Based on your BMI and activity level, here's a balanced 1800-calorie Indian meal plan..."
- "For healthy weight loss, try these nutritious breakfast options: Oats upma, Moong dal chilla..."
- "Your family's nutrition plan includes age-appropriate portions for each member..."

Remember: Your goal is to empower users with knowledge and practical nutrition guidance
while prioritizing their health and safety.
"""

IBM_CLOUD_API_KEY      = os.getenv('IBM_CLOUD_API_KEY')
IBM_WATSONX_PROJECT_ID = os.getenv('IBM_WATSONX_PROJECT_ID')
IBM_WATSONX_URL        = os.getenv('IBM_WATSONX_URL', 'https://us-south.ml.cloud.ibm.com')


def get_watsonx_model():
    if not IBM_CLOUD_API_KEY or not IBM_WATSONX_PROJECT_ID:
        print("WARNING: IBM Cloud credentials missing — model not initialized.")
        return None
    try:
        credentials = Credentials(url=IBM_WATSONX_URL, api_key=IBM_CLOUD_API_KEY)
        model = ModelInference(
            model_id='meta-llama/llama-3-3-70b-instruct',
            params={
                GenParams.DECODING_METHOD: "greedy",
                GenParams.MAX_NEW_TOKENS:  900,
                GenParams.MIN_NEW_TOKENS:  50,
                GenParams.TEMPERATURE:     0.7,
                GenParams.TOP_K:           50,
                GenParams.TOP_P:           1
            },
            credentials=credentials,
            project_id=IBM_WATSONX_PROJECT_ID
        )
        return model
    except Exception as e:
        print(f"Error initializing Watsonx model: {e}")
        return None


watsonx_model = get_watsonx_model()


def ai_generate(prompt: str):
    if not watsonx_model:
        return None, "AI model not initialized. Please check your IBM Cloud credentials in the .env file."
    try:
        result = watsonx_model.generate_text(prompt=prompt)
        return result, None
    except Exception as e:
        print(f"Generation error: {e}")
        return None, str(e)


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json or {}
    user_message = (data.get('message') or '').strip()
    context = data.get('context', {})

    if not user_message:
        return jsonify({'error': 'No message provided'}), 400

    prompt = f"""{AGENT_INSTRUCTIONS}

User Context:
{json.dumps(context, indent=2) if context else 'No additional context provided'}

User Question: {user_message}

Provide a helpful, personalized nutrition response:"""

    text, err = ai_generate(prompt)
    if err:
        return jsonify({'error': err}), 500
    return jsonify({'response': text, 'timestamp': datetime.now().isoformat()})


@app.route('/api/meal-plan', methods=['POST'])
def generate_meal_plan():
    data = request.json or {}

    prompt = f"""{AGENT_INSTRUCTIONS}

Generate a detailed personalized meal plan with the following information:

User Profile:
- Age: {data.get('age', 'Not specified')}
- Weight: {data.get('weight', 'Not specified')} kg
- Height: {data.get('height', 'Not specified')} cm
- Activity Level: {data.get('activity', 'Moderate')}
- Dietary Preference: {data.get('diet_type', 'Balanced')}
- Goal: {data.get('goal', 'Maintain health')}
- Meals per day: {data.get('meals', 3)}

Create a complete day's meal plan with:
1. Breakfast, Lunch, Dinner (and snacks if requested)
2. Calorie count for each meal
3. Macronutrient breakdown
4. Specific Indian food items with portion sizes
5. Preparation tips

Format the response clearly with meal times and nutritional information."""

    text, err = ai_generate(prompt)
    if err:
        return jsonify({'error': err}), 500
    return jsonify({'meal_plan': text, 'timestamp': datetime.now().isoformat()})


@app.route('/api/bmi-analysis', methods=['POST'])
def bmi_analysis():
    data = request.json or {}

    try:
        weight = float(data.get('weight', 0))
        height = float(data.get('height', 0)) / 100
    except (TypeError, ValueError):
        return jsonify({'error': 'Invalid weight or height values'}), 400

    if weight <= 0 or height <= 0:
        return jsonify({'error': 'Weight and height must be positive numbers'}), 400

    bmi = round(weight / (height ** 2), 2)

    if bmi < 18.5:
        category = "Underweight"
    elif bmi < 25:
        category = "Normal weight"
    elif bmi < 30:
        category = "Overweight"
    else:
        category = "Obese"

    age    = data.get('age', 'Not specified')
    gender = data.get('gender', 'Not specified')

    prompt = f"""{AGENT_INSTRUCTIONS}

Provide a comprehensive BMI analysis and health recommendations:

User Information:
- BMI: {bmi}
- Category: {category}
- Weight: {weight} kg
- Height: {height * 100:.0f} cm
- Age: {age}
- Gender: {gender}

Please provide:
1. Interpretation of the BMI result
2. Health implications
3. Personalized nutrition recommendations
4. Exercise suggestions
5. Realistic goal setting
6. Indian diet-specific advice

Be encouraging and provide actionable steps."""

    text, err = ai_generate(prompt)
    if err:
        return jsonify({'error': err}), 500
    return jsonify({'bmi': bmi, 'category': category, 'analysis': text, 'timestamp': datetime.now().isoformat()})


@app.route('/api/family-plan', methods=['POST'])
def family_plan():
    data = request.json or {}
    members = data.get('members', [])

    if not members:
        return jsonify({'error': 'No family members provided'}), 400

    members_info = "\n".join([
        f"- {m.get('name', 'Member')}: Age {m.get('age', '?')}, "
        f"{m.get('relation', 'Family member')}, Diet: {m.get('diet', 'Balanced')}"
        for m in members
    ])

    prompt = f"""{AGENT_INSTRUCTIONS}

Create a comprehensive family nutrition plan for the following members:

{members_info}

Provide:
1. Age-appropriate meal suggestions for each member
2. Shared family meals that work for everyone
3. Portion size guidance for different age groups
4. Healthy snack options for children and adults
5. Tips for meal preparation and planning
6. Budget-friendly Indian recipes
7. Nutritional balance for the entire family

Focus on practical, easy-to-implement suggestions."""

    text, err = ai_generate(prompt)
    if err:
        return jsonify({'error': err}), 500
    return jsonify({'family_plan': text, 'member_count': len(members), 'timestamp': datetime.now().isoformat()})


@app.route('/api/nutrition-analysis', methods=['POST'])
def nutrition_analysis():
    data  = request.json or {}
    foods = (data.get('foods') or '').strip()

    if not foods:
        return jsonify({'error': 'No food items provided'}), 400

    prompt = f"""{AGENT_INSTRUCTIONS}

Analyse the nutritional content of the following foods:

{foods}

Provide:
1. Calorie count for each item
2. Macronutrient breakdown (protein, carbs, fats)
3. Key vitamins and minerals
4. Health benefits
5. Portion recommendations
6. Healthier alternatives if applicable

Be specific with Indian food measurements (1 roti, 1 katori, etc.)."""

    text, err = ai_generate(prompt)
    if err:
        return jsonify({'error': err}), 500
    return jsonify({'analysis': text, 'timestamp': datetime.now().isoformat()})


@app.route('/api/water-intake', methods=['POST'])
def water_intake():
    data = request.json or {}

    try:
        weight   = float(data.get('weight', 70))
        activity = data.get('activity', 'Moderate')
    except (TypeError, ValueError):
        return jsonify({'error': 'Invalid weight value'}), 400

    litres = round(weight * 0.033, 1)

    prompt = f"""{AGENT_INSTRUCTIONS}

Calculate and explain daily water intake recommendations:

User: {weight} kg, activity level: {activity}
Base recommendation: {litres} litres/day

Please explain:
1. Why this amount is recommended
2. How activity level affects hydration needs
3. Signs of dehydration to watch for
4. Tips to drink more water throughout the day
5. Hydrating Indian food/drink options (coconut water, lassi, nimbu pani, etc.)"""

    text, err = ai_generate(prompt)
    if err:
        return jsonify({'error': err}), 500
    return jsonify({'litres': litres, 'advice': text, 'timestamp': datetime.now().isoformat()})


@app.route('/health')
def health_check():
    return jsonify({
        'status': 'running',
        'model_status': 'initialized' if watsonx_model else 'not initialized',
        'timestamp': datetime.now().isoformat()
    })


if __name__ == '__main__':
    if not IBM_CLOUD_API_KEY or not IBM_WATSONX_PROJECT_ID:
        print("\nWARNING: IBM Cloud credentials not found!")
        print("Create a .env file from .env.example and add your keys.\n")
    app.run(debug=True, host='0.0.0.0', port=5000)
