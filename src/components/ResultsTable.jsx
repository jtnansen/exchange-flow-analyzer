import React, { useState } from 'react';
import { COLORS } from '../utils/constants';

const ResultsTable = ({ results }) => {
  const [sortConfig, setSortConfig] = useState({ key: 'percentChange', direction: 'asc' });

  const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(2)}K`;
    return num.toFixed(2);
  };

  const formatCurrency = (num) => {
    if (num >= 1000000) return `$${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `$${(num / 1000).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getSortedResults = () => {
    const sorted = [...results].sort((a, b) => {
      let aVal, bVal;

      switch (sortConfig.key) {
        case 'symbol':
          aVal = a.token.token_symbol || '';
          bVal = b.token.token_symbol || '';
          return sortConfig.direction === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);

        case 'chain':
          aVal = a.token.chain || '';
          bVal = b.token.chain || '';
          return sortConfig.direction === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);

        case 'priceChange':
          aVal = a.token.price_change || 0;
          bVal = b.token.price_change || 0;
          break;

        case 'currentBalance':
          aVal = a.exchangeFlows.currentBalance;
          bVal = b.exchangeFlows.currentBalance;
          break;

        case 'change':
          aVal = a.exchangeFlows.change;
          bVal = b.exchangeFlows.change;
          break;

        case 'percentChange':
          aVal = parseFloat(a.exchangeFlows.percentChange);
          bVal = parseFloat(b.exchangeFlows.percentChange);
          break;

        case 'dataPoints':
          aVal = a.exchangeFlows.dataPoints;
          bVal = b.exchangeFlows.dataPoints;
          break;

        case 'marketCap':
          aVal = a.token.market_cap_usd || 0;
          bVal = b.token.market_cap_usd || 0;
          break;

        case 'volume':
          aVal = a.token.volume || 0;
          bVal = b.token.volume || 0;
          break;

        default:
          return 0;
      }

      if (sortConfig.direction === 'asc') {
        return aVal - bVal;
      } else {
        return bVal - aVal;
      }
    });

    return sorted;
  };

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey) {
      return <span style={{ opacity: 0.3, marginLeft: '4px' }}>⇅</span>;
    }
    return <span style={{ marginLeft: '4px' }}>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>;
  };

  if (results.length === 0) {
    return (
      <div style={{
        background: COLORS.UI_BACKGROUND,
        padding: '40px',
        borderRadius: '8px',
        textAlign: 'center',
        color: COLORS.WHITE,
        opacity: 0.6
      }}>
        <p>No results yet. Configure filters and search for tokens to begin analysis.</p>
      </div>
    );
  }

  const sortedResults = getSortedResults();

  return (
    <div style={{
      background: COLORS.UI_BACKGROUND,
      padding: '20px',
      borderRadius: '8px'
    }}>
      <h3 style={{ color: COLORS.ACCENT, margin: '0 0 15px 0', fontSize: '18px' }}>
        Analysis Results ({results.length} tokens with significant exchange outflows)
      </h3>

      <div style={{
        overflowX: 'auto',
        background: COLORS.BACKGROUND,
        borderRadius: '6px',
        padding: '10px'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
          <thead>
            <tr>
              <th
                onClick={() => handleSort('symbol')}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `2px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Token <SortIcon columnKey="symbol" />
              </th>
              <th
                onClick={() => handleSort('chain')}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `2px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Chain <SortIcon columnKey="chain" />
              </th>
              <th
                onClick={() => handleSort('priceChange')}
                style={{
                  textAlign: 'right',
                  padding: '12px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `2px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Price Change <SortIcon columnKey="priceChange" />
              </th>
              <th
                onClick={() => handleSort('currentBalance')}
                style={{
                  textAlign: 'right',
                  padding: '12px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `2px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Exchange Balance <SortIcon columnKey="currentBalance" />
              </th>
              <th
                onClick={() => handleSort('change')}
                style={{
                  textAlign: 'right',
                  padding: '12px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `2px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Change <SortIcon columnKey="change" />
              </th>
              <th
                onClick={() => handleSort('percentChange')}
                style={{
                  textAlign: 'right',
                  padding: '12px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `2px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                % Change <SortIcon columnKey="percentChange" />
              </th>
              <th
                onClick={() => handleSort('dataPoints')}
                style={{
                  textAlign: 'center',
                  padding: '12px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `2px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Data Points <SortIcon columnKey="dataPoints" />
              </th>
              <th
                onClick={() => handleSort('marketCap')}
                style={{
                  textAlign: 'right',
                  padding: '12px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `2px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Market Cap <SortIcon columnKey="marketCap" />
              </th>
              <th
                onClick={() => handleSort('volume')}
                style={{
                  textAlign: 'right',
                  padding: '12px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `2px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Volume <SortIcon columnKey="volume" />
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedResults.map((result, index) => (
              <tr
                key={`${result.token.chain}-${result.token.token_address}`}
                style={{
                  background: index % 2 === 0 ? 'transparent' : `${COLORS.UI_BACKGROUND}40`
                }}
              >
                <td style={{
                  padding: '12px',
                  color: COLORS.WHITE,
                  fontSize: '13px',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                }}>
                  <div>
                    <div
                      onClick={() => {
                        navigator.clipboard.writeText(result.token.token_address);
                        console.log('Copied token address:', result.token.token_address);
                      }}
                      style={{
                        fontWeight: '600',
                        marginBottom: '2px',
                        cursor: 'pointer',
                        padding: '2px 4px',
                        borderRadius: '4px',
                        display: 'inline-block',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.target.style.background = `${COLORS.ACCENT}30`;
                      }}
                      onMouseLeave={(e) => {
                        e.target.style.background = 'transparent';
                      }}
                      title="Click to copy contract address"
                    >
                      {result.token.token_symbol || 'N/A'}
                    </div>
                    <div style={{
                      fontSize: '10px',
                      opacity: 0.6,
                      fontFamily: 'monospace'
                    }}>
                      {result.token.token_address.slice(0, 6)}...{result.token.token_address.slice(-4)}
                    </div>
                  </div>
                </td>
                <td style={{
                  padding: '12px',
                  fontSize: '12px',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                }}>
                  <span style={{
                    background: COLORS.UI_BACKGROUND,
                    color: COLORS.WHITE,
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: '600'
                  }}>
                    {result.token.chain.toUpperCase()}
                  </span>
                </td>
                <td style={{
                  padding: '12px',
                  fontSize: '13px',
                  textAlign: 'right',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  color: result.token.price_change >= 0 ? COLORS.ACCENT : COLORS.ERROR,
                  fontWeight: '600'
                }}>
                  {result.token.price_change >= 0 ? '+' : ''}{((result.token.price_change || 0) * 100).toFixed(2)}%
                </td>
                <td style={{
                  padding: '12px',
                  color: COLORS.WHITE,
                  fontSize: '13px',
                  textAlign: 'right',
                  fontFamily: 'monospace',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                }}>
                  {formatNumber(result.exchangeFlows.currentBalance)}
                </td>
                <td style={{
                  padding: '12px',
                  fontSize: '13px',
                  textAlign: 'right',
                  fontFamily: 'monospace',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  color: result.exchangeFlows.change < 0 ? COLORS.ERROR : COLORS.ACCENT
                }}>
                  {result.exchangeFlows.change < 0 ? '-' : '+'}{formatNumber(Math.abs(result.exchangeFlows.change))}
                </td>
                <td style={{
                  padding: '12px',
                  fontSize: '13px',
                  textAlign: 'right',
                  fontWeight: '600',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  color: result.exchangeFlows.percentChange < 0 ? COLORS.ERROR : COLORS.ACCENT
                }}>
                  {result.exchangeFlows.percentChange}%
                </td>
                <td style={{
                  padding: '12px',
                  color: COLORS.WHITE,
                  fontSize: '13px',
                  textAlign: 'center',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                }}>
                  {result.exchangeFlows.dataPoints}
                </td>
                <td style={{
                  padding: '12px',
                  color: COLORS.WHITE,
                  fontSize: '13px',
                  textAlign: 'right',
                  fontFamily: 'monospace',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                }}>
                  {formatCurrency(result.token.market_cap_usd || 0)}
                </td>
                <td style={{
                  padding: '12px',
                  color: COLORS.WHITE,
                  fontSize: '13px',
                  textAlign: 'right',
                  fontFamily: 'monospace',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                }}>
                  {formatCurrency(result.token.volume || 0)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultsTable;
