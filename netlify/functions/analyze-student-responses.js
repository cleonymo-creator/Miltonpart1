const Anthropic = require("@anthropic-ai/sdk").default;

exports.handler = async (event, context) => {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return { statusCode: 500, headers, body: JSON.stringify({ error: 'API key missing' }) };

  try {
    const { submissions } = JSON.parse(event.body);
    
    // Prepare a summarized version of data to save tokens
    // We only care about the free text answers and scores really
    const dataForAI = submissions.map(s => ({
        student: s.studentName,
        score: s.score,
        freeTextAnswers: s.answers.filter(a => a.type === 'free-text').map(a => ({
            q: a.questionId,
            ans: a.studentAnswer,
            aiScore: a.aiGrading?.score
        }))
    }));

    const client = new Anthropic({ apiKey });
    
    const prompt = `You are a senior literature teacher. Analyze these student submissions for Paradise Lost.
    
    DATA: ${JSON.stringify(dataForAI).slice(0, 15000)}
    
    Identify patterns. Respond in this EXACT JSON format:
    {
      "summary": "<1 paragraph summary of class performance>",
      "commonStrengths": ["<strength 1>", "<strength 2>"],
      "commonMisconceptions": ["<misconception 1>", "<misconception 2>"],
      "teachingSuggestions": ["<actionable step 1>", "<actionable step 2>"]
    }`;

    const response = await client.messages.create({
      model: "claude-3-haiku-20240307",
      max_tokens: 600,
      messages: [{ role: "user", content: prompt }]
    });

    const text = response.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) throw new Error("Failed to parse AI Analysis");
    
    return {
      statusCode: 200,
      headers,
      body: jsonMatch[0]
    };

  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
