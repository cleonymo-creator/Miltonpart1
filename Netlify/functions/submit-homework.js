const { getStore } = require("@netlify/blobs");

function getBlobStore(name) {
  const siteID = process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_BLOBS_TOKEN;
  if (siteID && token) return getStore({ name, siteID, token });
  return getStore(name);
}

exports.handler = async (event, context) => {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: 'Method Not Allowed' };

  try {
    const submission = JSON.parse(event.body);
    const store = getBlobStore("homework-submissions");
    
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    submission.id = id;
    submission.serverTimestamp = new Date().toISOString();

    await store.set(`sub-${id}`, JSON.stringify(submission));

    // Clear progress
    try {
        const progStore = getBlobStore("homework-progress");
        const progKey = `prog-${submission.studentName.replace(/[^a-zA-Z0-9]/g, '_')}`;
        await progStore.delete(progKey);
    } catch (e) { console.log("Progress cleanup failed", e); }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, submissionId: id })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};