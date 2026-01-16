/**
 * Fetch tokens from token screener endpoint
 */
export async function fetchTokens(filters) {
  const payload = {
    chains: filters.chains,
    timeframe: filters.timeframe,
    pagination: {
      page: 1,
      per_page: 100 // Get up to 100 tokens
    },
    filters: {
      only_smart_money: filters.onlySmartMoney,
      token_age_days: {
        min: filters.tokenAgeMin,
        max: filters.tokenAgeMax
      }
    },
    order_by: [
      {
        field: 'volume',
        direction: 'DESC'
      }
    ]
  };

  // Add optional filters
  if (filters.marketCapMin || filters.marketCapMax) {
    payload.filters.market_cap_usd = {};
    if (filters.marketCapMin) payload.filters.market_cap_usd.min = filters.marketCapMin;
    if (filters.marketCapMax) payload.filters.market_cap_usd.max = filters.marketCapMax;
  }

  if (filters.liquidityMin || filters.liquidityMax) {
    payload.filters.liquidity = {};
    if (filters.liquidityMin) payload.filters.liquidity.min = filters.liquidityMin;
    if (filters.liquidityMax) payload.filters.liquidity.max = filters.liquidityMax;
  }

  if (filters.volumeMin || filters.volumeMax) {
    payload.filters.volume = {};
    if (filters.volumeMin) payload.filters.volume.min = filters.volumeMin;
    if (filters.volumeMax) payload.filters.volume.max = filters.volumeMax;
  }

  if (filters.netflowMin || filters.netflowMax) {
    payload.filters.netflow = {};
    if (filters.netflowMin) payload.filters.netflow.min = filters.netflowMin;
    if (filters.netflowMax) payload.filters.netflow.max = filters.netflowMax;
  }

  // Use local proxy (works in both dev and prod)
  const response = await fetch('/api/nansen/api/v1/token-screener', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch tokens');
  }

  const data = await response.json();

  // Debug: Log first token to see available fields
  if (data.data && data.data.length > 0) {
    console.log('First token from API:', data.data[0]);
    console.log('Available fields:', Object.keys(data.data[0]));
  }

  // token-screener costs 1 credit per call
  return {
    ...data,
    _credits: {
      used: 1,
      remaining: response.headers.get('x-credits-remaining') || null
    }
  };
}

/**
 * Fetch exchange flow data over time for a specific token
 */
export async function fetchExchangeFlows(chain, tokenAddress, timeDays) {
  // Calculate date range
  const toDate = new Date();
  const fromDate = new Date();
  fromDate.setDate(toDate.getDate() - timeDays);

  // Format dates as YYYY-MM-DD
  const formatDate = (date) => date.toISOString().split('T')[0];

  const payload = {
    chain,
    token_address: tokenAddress,
    date: {
      from: formatDate(fromDate),
      to: formatDate(toDate)
    },
    label: 'exchange', // Get exchange flows
    pagination: {
      page: 1,
      per_page: 1000 // Get all data points
    },
    order_by: [
      {
        field: 'date',
        direction: 'ASC' // Oldest first
      }
    ]
  };

  // Use local proxy (works in both dev and prod)
  const response = await fetch('/api/nansen/api/v1/tgm/flows', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch exchange flows');
  }

  const data = await response.json();

  // tgm/flows costs 1 credit per call
  return {
    ...data,
    _credits: {
      used: 1,
      remaining: response.headers.get('x-credits-remaining') || null
    }
  };
}

/**
 * Calculate exchange flow metrics from time-series data
 */
export function calculateExchangeFlowMetrics(flowsData) {
  if (!flowsData || flowsData.length === 0) {
    return {
      currentBalance: 0,
      startingBalance: 0,
      change: 0,
      percentChange: 0,
      dataPoints: 0,
      startDate: null,
      endDate: null
    };
  }

  // Data is sorted by date ASC (oldest first)
  const firstPoint = flowsData[0];
  const lastPoint = flowsData[flowsData.length - 1];

  const startingBalance = firstPoint.token_amount || 0;
  const currentBalance = lastPoint.token_amount || 0;
  const change = currentBalance - startingBalance;

  // Calculate percentage change from starting balance
  // If starting = 100 and current = 70, change = -30, percent = -30/100 = -30%
  const percentChange = startingBalance !== 0 ? (change / startingBalance) * 100 : 0;

  console.log(`Exchange flow calculation:`, {
    startingBalance,
    currentBalance,
    change,
    percentChange: percentChange.toFixed(2) + '%',
    startDate: firstPoint.date,
    endDate: lastPoint.date,
    dataPoints: flowsData.length,
    allDataPoints: flowsData.map(d => ({ date: d.date, amount: d.token_amount }))
  });

  return {
    currentBalance,
    startingBalance,
    change,
    percentChange: percentChange.toFixed(2),
    dataPoints: flowsData.length,
    startDate: firstPoint.date,
    endDate: lastPoint.date
  };
}
