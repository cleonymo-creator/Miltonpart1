const { getStore } = require("@netlify/blobs");

function getBlobStore(name) {
  const siteID = process.env.NETLIFY_SITE_ID;
  const token = process.env.NETLIFY_BLOBS_TOKEN;
  if (siteID && token) return getStore({ name, siteID, token });
  return getStore(name);
}

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers, body: '' };

  // GET: For Teacher Dashboard
  if (event.httpMethod === 'GET') {
     if (event.queryStringParameters?.auth !== 'teacher_milton') {
        return { statusCode: 401, headers, body: JSON.stringify({ error: 'Unauthorized' }) };
     }
     try {
        const store = getBlobStore("homework-progress");
        const { blobs } = await store.list();
        const inProgress = [];
        for (const blob of blobs) {
            const data = await store.get(blob.key);
            if (data) inProgress.push(JSON.parse(data));
        }
        return { statusCode: 200, headers, body: JSON.stringify({ inProgress }) };
     } catch (e) {
        return { statusCode: 500, headers, body: JSON.stringify({ error: e.message }) };
     }
  }

  // POST: Save Progress
  if (event.httpMethod === 'POST') {
    try {
        const data = JSON.parse(event.body);
        const store = getBlobStore("homework-progress");
        const key = `prog-${data.studentName.replace(/[^a-zA-Z0-9]/g, '_')}`;

        if (data.completed) {
            await store.delete(key);
        } else {
            await store.set(key, JSON.stringify({ ...data, lastUpdate: new Date().toISOString() }));
        }

        return { statusCode: 200, headers, body: JSON.stringify({ success: true }) };
    } catch (e) {
        return { statusCode: 500, headers, body: JSON.stringify({ error: e.message }) };
    }
  }

  return { statusCode: 405, headers, body: 'Method Not Allowed' };
};