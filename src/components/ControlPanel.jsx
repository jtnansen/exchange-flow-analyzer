import React from 'react';
import { COLORS, CHAINS, TIMEFRAMES, DEFAULT_FILTERS, ANALYSIS_PARAMS } from '../utils/constants';

const ControlPanel = ({
  filters,
  setFilters,
  analysisParams,
  setAnalysisParams,
  onSearch,
  isSearching
}) => {
  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const updateAnalysisParam = (key, value) => {
    setAnalysisParams(prev => ({ ...prev, [key]: value }));
  };

  const toggleChain = (chain) => {
    setFilters(prev => ({
      ...prev,
      chains: prev.chains.includes(chain)
        ? prev.chains.filter(c => c !== chain)
        : [...prev.chains, chain]
    }));
  };

  // Format number with commas for display
  const formatNumberWithCommas = (num) => {
    if (!num && num !== 0) return '';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // Remove commas and parse number
  const parseFormattedNumber = (str) => {
    if (!str) return null;
    const cleaned = str.replace(/,/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  };

  return (
    <div style={{
      background: COLORS.UI_BACKGROUND,
      padding: '20px',
      borderRadius: '8px',
      marginBottom: '20px'
    }}>
      <h2 style={{ color: COLORS.ACCENT, marginTop: 0, marginBottom: '20px' }}>
        Exchange Flow Analyzer
      </h2>

      {/* Analysis Parameters */}
      <div style={{
        background: COLORS.BACKGROUND,
        padding: '15px',
        borderRadius: '6px',
        marginBottom: '20px'
      }}>
        <h3 style={{ color: COLORS.WHITE, fontSize: '16px', marginTop: 0 }}>
          Analysis Parameters
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <div>
            <label style={{ color: COLORS.WHITE, fontSize: '12px', display: 'block', marginBottom: '5px' }}>
              Time Period (Days)
            </label>
            <input
              type="number"
              value={analysisParams.timeDays}
              onChange={(e) => {
                const val = e.target.value;
                // Allow empty string while typing
                if (val === '') {
                  updateAnalysisParam('timeDays', '');
                } else {
                  const num = parseInt(val);
                  if (!isNaN(num)) {
                    updateAnalysisParam('timeDays', Math.min(Math.max(num, 1), 30));
                  }
                }
              }}
              onBlur={(e) => {
                // Set default if empty on blur
                if (e.target.value === '') {
                  updateAnalysisParam('timeDays', 7);
                }
              }}
              min="1"
              max="30"
              placeholder="1-30"
              style={{
                width: '100%',
                padding: '8px',
                background: COLORS.UI_BACKGROUND,
                color: COLORS.WHITE,
                border: `1px solid ${COLORS.ACCENT}`,
                borderRadius: '4px'
              }}
            />
          </div>
          <div>
            <label style={{ color: COLORS.WHITE, fontSize: '12px', display: 'block', marginBottom: '5px' }}>
              Exchange % Change Threshold
            </label>
            <input
              type="number"
              value={analysisParams.exchangeChangePercent}
              onChange={(e) => {
                const val = e.target.value;
                // Allow empty string while typing
                if (val === '') {
                  updateAnalysisParam('exchangeChangePercent', '');
                } else {
                  const num = parseFloat(val);
                  if (!isNaN(num)) {
                    updateAnalysisParam('exchangeChangePercent', num);
                  }
                }
              }}
              onBlur={(e) => {
                // Set default if empty on blur
                if (e.target.value === '') {
                  updateAnalysisParam('exchangeChangePercent', 10);
                }
              }}
              step="0.5"
              placeholder="e.g., 10"
              style={{
                width: '100%',
                padding: '8px',
                background: COLORS.UI_BACKGROUND,
                color: COLORS.WHITE,
                border: `1px solid ${COLORS.ACCENT}`,
                borderRadius: '4px'
              }}
            />
          </div>
          <div>
            <label style={{ color: COLORS.WHITE, fontSize: '12px', display: 'block', marginBottom: '5px' }}>
              Concurrent Requests
            </label>
            <input
              type="number"
              value={analysisParams.batchSize}
              onChange={(e) => {
                const val = e.target.value;
                // Allow empty string while typing
                if (val === '') {
                  updateAnalysisParam('batchSize', '');
                } else {
                  const num = parseInt(val);
                  if (!isNaN(num)) {
                    updateAnalysisParam('batchSize', Math.min(Math.max(num, 1), 10));
                  }
                }
              }}
              onBlur={(e) => {
                // Set default if empty on blur
                if (e.target.value === '') {
                  updateAnalysisParam('batchSize', 10);
                }
              }}
              min="1"
              max="10"
              placeholder="1-10"
              style={{
                width: '100%',
                padding: '8px',
                background: COLORS.UI_BACKGROUND,
                color: COLORS.WHITE,
                border: `1px solid ${COLORS.ACCENT}`,
                borderRadius: '4px'
              }}
            />
            <small style={{ color: COLORS.WHITE, opacity: 0.6, fontSize: '10px', marginTop: '2px', display: 'block' }}>
              Max 10 concurrent requests (higher = faster, but may hit rate limits)
            </small>
          </div>
        </div>
      </div>

      {/* Token Discovery Filters */}
      <div style={{
        background: COLORS.BACKGROUND,
        padding: '15px',
        borderRadius: '6px'
      }}>
        <h3 style={{ color: COLORS.WHITE, fontSize: '16px', marginTop: 0 }}>
          Token Discovery Filters
        </h3>

        {/* Chains */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ color: COLORS.WHITE, fontSize: '12px', display: 'block', marginBottom: '8px' }}>
            Chains
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {CHAINS.map(chain => (
              <button
                key={chain.value}
                onClick={() => toggleChain(chain.value)}
                style={{
                  padding: '6px 12px',
                  background: filters.chains.includes(chain.value) ? COLORS.ACCENT : COLORS.UI_BACKGROUND,
                  color: filters.chains.includes(chain.value) ? COLORS.BACKGROUND : COLORS.WHITE,
                  border: `1px solid ${COLORS.ACCENT}`,
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                {chain.label}
              </button>
            ))}
          </div>
        </div>

        {/* Timeframe */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ color: COLORS.WHITE, fontSize: '12px', display: 'block', marginBottom: '5px' }}>
            Timeframe
          </label>
          <select
            value={filters.timeframe}
            onChange={(e) => updateFilter('timeframe', e.target.value)}
            style={{
              padding: '8px',
              background: COLORS.UI_BACKGROUND,
              color: COLORS.WHITE,
              border: `1px solid ${COLORS.ACCENT}`,
              borderRadius: '4px',
              minWidth: '150px'
            }}
          >
            {TIMEFRAMES.map(tf => (
              <option key={tf.value} value={tf.value}>{tf.label}</option>
            ))}
          </select>
        </div>

        {/* Numeric Filters */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <div>
            <label style={{ color: COLORS.WHITE, fontSize: '12px', display: 'block', marginBottom: '5px' }}>
              Market Cap Range (USD)
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={formatNumberWithCommas(filters.marketCapMin)}
                onChange={(e) => updateFilter('marketCapMin', parseFormattedNumber(e.target.value))}
                placeholder="Min"
                style={{
                  flex: 1,
                  padding: '8px',
                  background: COLORS.UI_BACKGROUND,
                  color: COLORS.WHITE,
                  border: `1px solid ${COLORS.ACCENT}`,
                  borderRadius: '4px'
                }}
              />
              <input
                type="text"
                value={formatNumberWithCommas(filters.marketCapMax)}
                onChange={(e) => updateFilter('marketCapMax', parseFormattedNumber(e.target.value))}
                placeholder="Max"
                style={{
                  flex: 1,
                  padding: '8px',
                  background: COLORS.UI_BACKGROUND,
                  color: COLORS.WHITE,
                  border: `1px solid ${COLORS.ACCENT}`,
                  borderRadius: '4px'
                }}
              />
            </div>
          </div>
          <div>
            <label style={{ color: COLORS.WHITE, fontSize: '12px', display: 'block', marginBottom: '5px' }}>
              Min Liquidity (USD)
            </label>
            <input
              type="text"
              value={formatNumberWithCommas(filters.liquidityMin)}
              onChange={(e) => updateFilter('liquidityMin', parseFormattedNumber(e.target.value))}
              placeholder="e.g., 50,000"
              style={{
                width: '100%',
                padding: '8px',
                background: COLORS.UI_BACKGROUND,
                color: COLORS.WHITE,
                border: `1px solid ${COLORS.ACCENT}`,
                borderRadius: '4px'
              }}
            />
          </div>
          <div>
            <label style={{ color: COLORS.WHITE, fontSize: '12px', display: 'block', marginBottom: '5px' }}>
              Token Age (Days)
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="number"
                value={filters.tokenAgeMin}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    updateFilter('tokenAgeMin', '');
                  } else {
                    const num = parseInt(val);
                    if (!isNaN(num) && num >= 0) {
                      updateFilter('tokenAgeMin', num);
                    }
                  }
                }}
                onBlur={(e) => {
                  if (e.target.value === '') {
                    updateFilter('tokenAgeMin', 1);
                  }
                }}
                placeholder="Min"
                style={{
                  flex: 1,
                  padding: '8px',
                  background: COLORS.UI_BACKGROUND,
                  color: COLORS.WHITE,
                  border: `1px solid ${COLORS.ACCENT}`,
                  borderRadius: '4px'
                }}
              />
              <input
                type="number"
                value={filters.tokenAgeMax}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    updateFilter('tokenAgeMax', '');
                  } else {
                    const num = parseInt(val);
                    if (!isNaN(num) && num >= 0) {
                      updateFilter('tokenAgeMax', num);
                    }
                  }
                }}
                onBlur={(e) => {
                  if (e.target.value === '') {
                    updateFilter('tokenAgeMax', 365);
                  }
                }}
                placeholder="Max"
                style={{
                  flex: 1,
                  padding: '8px',
                  background: COLORS.UI_BACKGROUND,
                  color: COLORS.WHITE,
                  border: `1px solid ${COLORS.ACCENT}`,
                  borderRadius: '4px'
                }}
              />
            </div>
          </div>
          <div>
            <label style={{ color: COLORS.WHITE, fontSize: '12px', display: 'block', marginBottom: '5px' }}>
              Min Volume (USD)
            </label>
            <input
              type="text"
              value={formatNumberWithCommas(filters.volumeMin)}
              onChange={(e) => updateFilter('volumeMin', parseFormattedNumber(e.target.value))}
              placeholder="e.g., 10,000"
              style={{
                width: '100%',
                padding: '8px',
                background: COLORS.UI_BACKGROUND,
                color: COLORS.WHITE,
                border: `1px solid ${COLORS.ACCENT}`,
                borderRadius: '4px'
              }}
            />
          </div>
        </div>

        {/* Smart Money Filter */}
        <div style={{ marginTop: '15px' }}>
          <label style={{ display: 'flex', alignItems: 'center', color: COLORS.WHITE, fontSize: '12px' }}>
            <input
              type="checkbox"
              checked={filters.onlySmartMoney}
              onChange={(e) => updateFilter('onlySmartMoney', e.target.checked)}
              style={{ marginRight: '8px' }}
            />
            Only Smart Money Tokens
          </label>
        </div>
      </div>

      {/* Search Button */}
      <button
        onClick={onSearch}
        disabled={isSearching || filters.chains.length === 0}
        style={{
          marginTop: '20px',
          padding: '12px 24px',
          background: isSearching || filters.chains.length === 0 ? COLORS.UI_BACKGROUND : COLORS.ACCENT,
          color: isSearching || filters.chains.length === 0 ? COLORS.WHITE : COLORS.BACKGROUND,
          border: 'none',
          borderRadius: '6px',
          cursor: isSearching || filters.chains.length === 0 ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: '600',
          width: '100%'
        }}
      >
        {isSearching ? 'Searching Tokens...' : 'Search Tokens'}
      </button>
    </div>
  );
};

export default ControlPanel;
