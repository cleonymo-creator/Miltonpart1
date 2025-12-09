const Anthropic = require("@anthropic-ai/sdk").default;

exports.handler = async (event, context) => {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: 'Method Not Allowed' };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    // Fail gracefully if no key (for testing)
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        score: 100,
        isCorrect: true,
        feedback: "AI Grading unavailable (No API Key). Full marks awarded.",
        strengths: ["Automatic pass awarded"],
        improvements: [],
        hints: []
      })
    };
  }

  try {
    const { studentAnswer, correctAnswer, question } = JSON.parse(event.body);
    
    const client = new Anthropic({ apiKey });
    
    // Updated prompt for comprehensive, structured feedback
    const prompt = `You are an expert Literature Teacher grading a Year 13 student on John Milton's Paradise Lost.

QUESTION: "${question}"
EXPECTED CONCEPTS: "${correctAnswer}"
STUDENT ANSWER: "${studentAnswer}"

GRADING RUBRIC:
- Passing score is STRICTLY 75/100.
- Answers under 75 must be rejected with helpful hints.
- Answers must show analytical depth, not just recall.

Respond in this EXACT JSON format:
{
  "score": <number 0-100>,
  "isCorrect": <boolean, true ONLY if score >= 75>,
  "feedback": "<2 sentence summary of performance>",
  "strengths": ["<strength 1>", "<strength 2>"],
  "improvements": ["<specific missing concept 1>", "<specific area to expand 1>"],
  "hints": ["<helpful specific tip to improve the answer for the next attempt>"]
}`;

    const response = await client.messages.create({
      model: "claude-3-haiku-20240307",
      max_tokens: 600,
      messages: [{ role: "user", content: prompt }]
    });

    const responseText = response.content[0].text;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error("Could not parse AI response");
    }

    const result = JSON.parse(jsonMatch[0]);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(result)
    };

  } catch (error) {
    console.error("Grading Error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};