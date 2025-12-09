const Anthropic = require("@anthropic-ai/sdk").default;

exports.handler = async (event, context) => {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      },
      body: ''
    };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'API key missing', isCorrect: true, score: 100, feedback: "AI Grading unavailable. Full marks awarded." })
    };
  }

  try {
    const { studentAnswer, correctAnswer, question } = JSON.parse(event.body);
    const client = new Anthropic({ apiKey });
    
    const prompt = `You are a literature teacher grading a Year 13 student.
    
    QUESTION: ${question}
    EXPECTED ANSWER CONCEPTS: ${correctAnswer}
    STUDENT ANSWER: ${studentAnswer}
    
    Grade strictly but fairly.
    1. If the answer is gibberish, too short (under 5 words), or irrelevant, give 0 and fail.
    2. If the answer captures the core concept, give > 70 and pass.
    3. Provide constructive feedback (max 2 sentences).
    
    Return JSON ONLY:
    {
      "score": <number 0-100>,
      "isCorrect": <boolean, true if score >= 70>,
      "feedback": "<string>"
    }`;

    const response = await client.messages.create({
      model: "claude-3-haiku-20240307",
      max_tokens: 300,
      messages: [{ role: "user", content: prompt }]
    });

    const text = response.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const result = jsonMatch ? JSON.parse(jsonMatch[0]) : { score: 50, isCorrect: false, feedback: "Could not parse AI response." };

    return {
      statusCode: 200,
      headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
      body: JSON.stringify(result)
    };

  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: error.message })
    };
  }
};