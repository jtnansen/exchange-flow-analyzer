export const COLORS = {
  BACKGROUND: '#0A0E27',
  UI_BACKGROUND: '#1a1f3a',
  ACCENT: '#34CF82',
  WHITE: '#FFFFFF',
  ERROR: '#FF7F7B',
  WARNING: '#FFA726',
  INFO: '#42A5F5'
};

export const CHAINS = [
  { value: 'ethereum', label: 'Ethereum' },
  { value: 'solana', label: 'Solana' },
  { value: 'base', label: 'Base' },
  { value: 'bnb', label: 'BNB Chain' }
];

export const TIMEFRAMES = [
  { value: '1h', label: '1 Hour' },
  { value: '4h', label: '4 Hours' },
  { value: '12h', label: '12 Hours' },
  { value: '24h', label: '24 Hours' }
];

export const DEFAULT_FILTERS = {
  chains: ['solana'],
  timeframe: '24h',
  marketCapMin: 100000,
  marketCapMax: null,
  liquidityMin: 10000,
  liquidityMax: null,
  tokenAgeMin: 1,
  tokenAgeMax: 365,
  volumeMin: 10000,
  volumeMax: null,
  netflowMin: null,
  netflowMax: null,
  onlySmartMoney: true
};

export const ANALYSIS_PARAMS = {
  exchangeChangePercent: 10, // Default 10% change
  topHoldersChangePercent: 10, // Default 10% change
  timeDays: 7, // Default 7 days
  batchSize: 10 // Process 10 tokens concurrently
};
