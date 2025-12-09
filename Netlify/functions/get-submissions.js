const { getStore } = require("@netlify/blobs");

function getBlobStore(name) {
  const siteID = process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_BLOBS_TOKEN;
  if (siteID && token) return getStore({ name, siteID, token });
  return getStore(name);
}

exports.handler = async (event, context) => {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  
  if (event.queryStringParameters?.auth !== 'teacher_milton') {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Unauthorized' }) };
  }

  try {
    const store = getBlobStore("homework-submissions");
    const { blobs } = await store.list();
    const submissions = [];

    for (const blob of blobs) {
      const data = await store.get(blob.key);
      if (data) submissions.push(JSON.parse(data));
    }

    submissions.sort((a, b) => new Date(b.serverTimestamp) - new Date(a.serverTimestamp));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ submissions })
    };
  } catch (error) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
  }
};