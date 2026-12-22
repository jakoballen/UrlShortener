
const fetch = (...args) =>
    import('node-fetch').then(({ default: fetch }) => fetch(...args));

exports.handler = async (event) => {
    const jsonResponse = (statusCode, data) => ({
        statusCode,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (event.httpMethod !== 'POST') {
        return jsonResponse(405, { error: 'Method Not Allowed' });
    }

    let body;

    try {
        body = JSON.parse(event.body || '{}');
    } catch {
        return jsonResponse(400, { error: 'Invalid JSON' });
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return jsonResponse(400, { error: 'Invalid request body' });
    }

    if (!body.url) {
        return jsonResponse(400, { error: 'Missing URL' });
    }

    try {
        const API_URL = process.env.SHORTEN_API_URL;
        const API_KEY = process.env.SHORTEN_API_KEY;

        if (!API_URL || !API_KEY) {
            return jsonResponse(500, {
                error: 'Service configuration error'
            });
        }

        const awsResponse = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            },
            body: JSON.stringify({ url: body.url })
        });

        const responseText = await awsResponse.text();

        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            return jsonResponse(502, {
                error: 'Invalid response from shortening service'
            });
        }

        if (!awsResponse.ok) {
            return jsonResponse(awsResponse.status, {
                error: data.error || 'Unable to create short URL'
            });
        }

        const shortCode =
            data.shortCode ||
            data.short_id ||
            data.shortUrl?.split('/').pop();

        if (
            typeof shortCode !== 'string' ||
            !/^[A-Za-z0-9]{6}$/.test(shortCode)
        ) {
            return jsonResponse(502, {
                error: 'Invalid shortening service response'
            });
        }

        return jsonResponse(200, {
            shortUrl: `https://ls.t-9.cc/${shortCode}`
        });

    } catch {
        return jsonResponse(502, {
            error: 'Shortening service unavailable'
        });
    }
};
