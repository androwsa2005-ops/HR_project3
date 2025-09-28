# ==================================================================
# النسخة النهائية الكاملة والمُصححة - app.py
# ==================================================================
from flask import Flask, render_template, request, jsonify
import os
import json
import textwrap

# --- استيراد المكتبات الخاصة بالنماذج ---
import google.generativeai as genai
import openai
from groq import Groq

# --- تهيئة التطبيق ---
app = Flask(__name__)
app.config['SECRET_KEY'] = os.urandom(24)

# --- المسار الرئيسي لعرض الواجهة ---
@app.route('/')
def index():
    return render_template('index.html')

# --- الـ Prompt الموحد لجميع النماذج ---
WISE_SCORING_PROMPT = textwrap.dedent("""
    Task: Act as a wise and experienced Talent Acquisition Manager.
    Your mission: Identify candidate potential realistically. Be strict in relevance scoring.
    Context: Job market is Egypt. Salaries in EGP. All output must be in Arabic.

    **Analysis Instructions:**
    1.  **Calculate Age:**
        - **If "Candidate's Date of Birth" is provided:** Use it and "Today's Date" to calculate the age precisely in years.
        - **If not provided:** Infer the age from the CV content as a fallback.
    2.  **Be Detailed:**
        - The "summary" must be an insightful paragraph of at least 3 sentences.
        - "strengths" and "weaknesses" must each contain at least 3-4 distinct, well-explained points.

    **Wise Scoring Philosophy (Out of 10):**
    1. **Foundation & Relevance (Base Rule – Cannot be broken):**
        - إذا كان مجال المرشح مطابق للمجال المطلوب (مثال: ميكاترونكس ↔ ميكاترونكس) يبدأ التقييم من 5/10 كأساس.
        - إذا كان المجال مختلف كليًا (مثال: دكتور ↔ مهندس)، التقييم النهائي **ممنوع** أن يتجاوز 3/10 مهما كانت المهارات الأخرى.
    2. **Adding Points (Potential Factors):**
        - **Key Skills Alignment (+0 إلى +3 نقاط):** أضف نقاط إذا كانت المهارات الأساسية المطلوبة موجودة في الـ CV.
        - **Projects/Training Relevance (+0 إلى +1.5 نقاط):** أضف نقاط للمشروعات أو التدريبات المرتبطة بالمجال.
        - **Growth Indicators (+0 إلى +0.5 نقاط):** أضف نصف نقطة بحد أقصى إذا ظهر أن المرشح سريع التعلم أو يعمل بروح الفريق.

    Output: Return a JSON object **فقط** بهذا الشكل. لا تضف أي نص خارجي. كل القيم النصية بالعربية.
    {
        "candidateName": "string",
        "candidateAge": "number",
        "strengths": ["string"],
        "weaknesses": ["string"],
        "score": "number",
        "summary": "string",
        "personalityAnalysis": "string",
        "salarySuggestion": { "min": "number", "max": "number", "currency": "EGP", "justification": "string" },
        "interviewQuestions": [ { "question": "string", "idealAnswer": "string" } ],
        "developmentPlan": { "title": "string", "recommendations": [ { "area": "string", "suggestion": "string" } ] }
    }
""")

# --- دالة موحدة لاستدعاء النماذج ---
def generate_content_with_model(model_provider, api_key, prompt, is_json_output=True):
    try:
        response_format = {"type": "json_object"} if is_json_output else {"type": "text"}
        messages = [{"role": "user", "content": prompt}]

        if model_provider == 'gemini':
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel('gemini-1.5-flash', generation_config={"response_mime_type": "application/json" if is_json_output else "text/plain"})
            return model.generate_content(prompt).text

        elif model_provider == 'openai':
            client = openai.OpenAI(api_key=api_key)
            completion = client.chat.completions.create(model="gpt-4o", messages=messages, response_format=response_format)
            return completion.choices[0].message.content

        elif model_provider == 'groq':
            client = Groq(api_key=api_key)
            completion = client.chat.completions.create(model="llama3-70b-8192", messages=messages, response_format=response_format)
            return completion.choices[0].message.content

        raise ValueError("نموذج غير مدعوم")
    except Exception as e:
        if 'api_key' in str(e).lower() or 'authentication' in str(e).lower():
            raise Exception("مفتاح API غير صالح أو منتهي الصلاحية.")
        raise e

# --- المسار الخاص بالتحليل ---
@app.route('/analyze', methods=['POST'])
def analyze_cv():
    data = request.get_json()
    model_provider = data.get('modelProvider', 'gemini')
    api_key = data.get('apiKey')

    if not api_key: return jsonify({"error": "مفتاح API مطلوب."}), 400
    if not data.get('cvText'): return jsonify({"error": "نص السيرة الذاتية مطلوب."}), 400

    try:
        if data.get('jobDescription', '').strip():
            prompt_to_send = f"{WISE_SCORING_PROMPT}\n\n**Today's Date for Age Calculation:** {data['currentDate']}\n**Candidate's Date of Birth (if available):** {data.get('candidateDob') or 'Not Provided'}\n\nJob Description: --- {data['jobDescription']} ---\nCV: --- {data['cvText']} ---"
            response_text = generate_content_with_model(model_provider, api_key, prompt_to_send, is_json_output=True)
        else:
            prompt_to_send = f'Task: Suggest three suitable job titles based on a CV.\nLanguage: Arabic. CV: --- {data["cvText"]} ---\nOutput: Return a JSON object with a single key "suggestions" which is an array of strings.'
            response_text = generate_content_with_model(model_provider, api_key, prompt_to_send, is_json_output=True)

        return jsonify(json.loads(response_text))
    except Exception as e:
        return jsonify({"error": f"حدث خطأ من {model_provider.upper()}: {str(e)}"}), 500

# --- نقطة نهاية لاختبار المفتاح ---
@app.route('/test_api', methods=['POST'])
def test_api():
    data = request.get_json()
    model_provider = data.get('modelProvider')
    api_key = data.get('apiKey')

    if not api_key: return jsonify({"error": "يرجى إدخال مفتاح API."}), 400
    if not model_provider: return jsonify({"error": "يرجى تحديد مزود النموذج."}), 400

    try:
        generate_content_with_model(model_provider, api_key, "مرحباً", is_json_output=False)
        return jsonify({"message": f"تم التحقق من مفتاح {model_provider.upper()} بنجاح!"})
    except Exception as e:
        return jsonify({"error": f"المفتاح غير صالح أو حدث خطأ: {str(e)}"}), 400

# --- تشغيل الخادم ---
if __name__ == '__main__':
    app.run(debug=True)
