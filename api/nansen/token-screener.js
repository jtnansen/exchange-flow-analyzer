export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const NANSEN_API_KEY = process.env.NANSEN_API_KEY;

  if (!NANSEN_API_KEY) {
    return res.status(500).json({ error: 'API key not configured' });
  }

  try {
    const response = await fetch('https://api.nansen.ai/api/v1/token-screener', {
      method: 'POST',
      headers: {
        'apiKey': NANSEN_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Nansen API error:', data);
      return res.status(response.status).json(data);
    }

    // Return data along with credit headers if available
    const creditsUsed = response.headers.get('x-credits-used');
    const creditsRemaining = response.headers.get('x-credits-remaining');

    res.status(200).json({
      ...data,
      _credits: {
        used: creditsUsed || null,
        remaining: creditsRemaining || null
      }
    });

  } catch (error) {
    console.error('Error calling Nansen API:', error);
    res.status(500).json({ error: 'Failed to fetch data from Nansen API' });
  }
}
