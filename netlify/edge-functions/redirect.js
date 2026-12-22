
export default async (request, context) => {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/' || path === '') {
        return context.next();
    }

    const staticExtensions = [
        '.js', '.css', '.png', '.jpg', '.jpeg',
        '.svg', '.ico', '.json', '.txt', '.woff2'
    ];

    if (staticExtensions.some(ext => path.endsWith(ext))) {
        return context.next();
    }

    if (path.startsWith('/.netlify/functions/')) {
        return context.next();
    }

    if (request.method !== 'GET') {
        return context.next();
    }

    const shortCode = path.slice(1);

    if (!/^[A-Za-z0-9]{6}$/.test(shortCode)) {
        return context.next();
    }

    try {
        const apiUrl = `https://f8n273yvq5.execute-api.us-east-2.amazonaws.com/test_v1/${shortCode}`;

        const apiResponse = await fetch(apiUrl, {
            redirect: 'manual'
        });

        // New Lambda returns an HTML interstitial page.
        if (
            apiResponse.ok &&
            apiResponse.headers.get('content-type')?.includes('text/html')
        ) {
            return new Response(apiResponse.body, {
                status: apiResponse.status,
                headers: {
                    'Content-Type': 'text/html; charset=utf-8',
                    'Cache-Control': 'no-store',
                    'X-Content-Type-Options': 'nosniff'
                }
            });
        }

        if (apiResponse.status === 302) {
            const originalUrl = apiResponse.headers.get('location');

            if (originalUrl) {
                return Response.redirect(originalUrl, 302);
            }
        }

        if (apiResponse.status === 404) {
            return new Response('Short URL not found', { status: 404 });
        }

        return new Response('Unable to process shortened URL', {
            status: apiResponse.status || 502
        });

    } catch (error) {
        console.error('Redirect error:', error);

        return new Response('Unable to process shortened URL', {
            status: 502
        });
    }
};
