import React, { useState } from 'react';
import { COLORS } from '../utils/constants';

const TokenQueue = ({ tokens, onProceed, onCancel, isAnalyzing, currentIndex }) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const formatNumber = (num) => {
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

  const getSortedTokens = () => {
    if (!sortConfig.key) return tokens;

    const sorted = [...tokens].sort((a, b) => {
      let aVal, bVal;

      switch (sortConfig.key) {
        case 'index':
          return sortConfig.direction === 'asc'
            ? tokens.indexOf(a) - tokens.indexOf(b)
            : tokens.indexOf(b) - tokens.indexOf(a);

        case 'chain':
          aVal = a.chain || '';
          bVal = b.chain || '';
          return sortConfig.direction === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);

        case 'symbol':
          aVal = a.token_symbol || '';
          bVal = b.token_symbol || '';
          return sortConfig.direction === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);

        case 'priceChange':
          aVal = a.price_change || 0;
          bVal = b.price_change || 0;
          break;

        case 'marketCap':
          aVal = a.market_cap_usd || 0;
          bVal = b.market_cap_usd || 0;
          break;

        case 'volume':
          aVal = a.volume || 0;
          bVal = b.volume || 0;
          break;

        case 'liquidity':
          aVal = a.liquidity || 0;
          bVal = b.liquidity || 0;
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

  return (
    <div style={{
      background: COLORS.UI_BACKGROUND,
      padding: '20px',
      borderRadius: '8px',
      marginBottom: '20px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '15px'
      }}>
        <div>
          <h3 style={{ color: COLORS.ACCENT, margin: 0, fontSize: '18px' }}>
            Token Queue
          </h3>
          <p style={{ color: COLORS.WHITE, margin: '5px 0 0 0', fontSize: '14px', opacity: 0.8 }}>
            {tokens.length} tokens found
            {isAnalyzing && ` - Analyzing ${currentIndex + 1} of ${tokens.length}...`}
          </p>
        </div>
        {!isAnalyzing && (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={onCancel}
              style={{
                padding: '8px 16px',
                background: 'transparent',
                color: COLORS.ERROR,
                border: `1px solid ${COLORS.ERROR}`,
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Cancel
            </button>
            <button
              onClick={onProceed}
              style={{
                padding: '8px 16px',
                background: COLORS.ACCENT,
                color: COLORS.BACKGROUND,
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              Proceed with Analysis
            </button>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {isAnalyzing && (
        <div style={{
          width: '100%',
          height: '6px',
          background: COLORS.BACKGROUND,
          borderRadius: '3px',
          marginBottom: '15px',
          overflow: 'hidden'
        }}>
          <div
            style={{
              height: '100%',
              background: COLORS.ACCENT,
              width: `${((currentIndex + 1) / tokens.length) * 100}%`,
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      )}

      {/* Token List */}
      <div style={{
        maxHeight: '400px',
        overflowY: 'auto',
        background: COLORS.BACKGROUND,
        borderRadius: '6px',
        padding: '10px'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th
                onClick={() => handleSort('index')}
                style={{
                  textAlign: 'left',
                  padding: '10px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                # <SortIcon columnKey="index" />
              </th>
              <th
                onClick={() => handleSort('chain')}
                style={{
                  textAlign: 'left',
                  padding: '10px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Chain <SortIcon columnKey="chain" />
              </th>
              <th
                onClick={() => handleSort('symbol')}
                style={{
                  textAlign: 'left',
                  padding: '10px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Symbol <SortIcon columnKey="symbol" />
              </th>
              <th
                onClick={() => handleSort('priceChange')}
                style={{
                  textAlign: 'right',
                  padding: '10px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                24h Change <SortIcon columnKey="priceChange" />
              </th>
              <th
                onClick={() => handleSort('marketCap')}
                style={{
                  textAlign: 'right',
                  padding: '10px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Market Cap <SortIcon columnKey="marketCap" />
              </th>
              <th
                onClick={() => handleSort('volume')}
                style={{
                  textAlign: 'right',
                  padding: '10px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Volume <SortIcon columnKey="volume" />
              </th>
              <th
                onClick={() => handleSort('liquidity')}
                style={{
                  textAlign: 'right',
                  padding: '10px',
                  color: COLORS.ACCENT,
                  fontSize: '12px',
                  borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                  cursor: 'pointer',
                  userSelect: 'none'
                }}>
                Liquidity <SortIcon columnKey="liquidity" />
              </th>
              <th style={{
                textAlign: 'center',
                padding: '10px',
                color: COLORS.ACCENT,
                fontSize: '12px',
                borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
              }}>
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {getSortedTokens().map((token, index) => {
              const status = isAnalyzing
                ? index < currentIndex
                  ? 'complete'
                  : index === currentIndex
                  ? 'analyzing'
                  : 'pending'
                : 'pending';

              return (
                <tr
                  key={`${token.chain}-${token.token_address}`}
                  style={{
                    background: status === 'analyzing' ? `${COLORS.ACCENT}20` : 'transparent',
                    opacity: status === 'complete' ? 0.5 : 1
                  }}
                >
                  <td style={{
                    padding: '10px',
                    color: COLORS.WHITE,
                    fontSize: '12px',
                    borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                  }}>
                    {index + 1}
                  </td>
                  <td style={{
                    padding: '10px',
                    color: COLORS.WHITE,
                    fontSize: '12px',
                    borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                  }}>
                    <span style={{
                      background: COLORS.UI_BACKGROUND,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '10px'
                    }}>
                      {token.chain.toUpperCase()}
                    </span>
                  </td>
                  <td style={{
                    padding: '10px',
                    color: COLORS.WHITE,
                    fontSize: '12px',
                    borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                    fontFamily: 'monospace'
                  }}>
                    <span
                      onClick={() => {
                        navigator.clipboard.writeText(token.token_address);
                        console.log('Copied token address:', token.token_address);
                      }}
                      style={{
                        cursor: 'pointer',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: 'transparent',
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
                      {token.token_symbol || 'N/A'}
                    </span>
                  </td>
                  <td style={{
                    padding: '10px',
                    fontSize: '12px',
                    textAlign: 'right',
                    borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`,
                    color: token.price_change >= 0 ? COLORS.ACCENT : COLORS.ERROR,
                    fontWeight: '600'
                  }}>
                    {token.price_change >= 0 ? '+' : ''}{((token.price_change || 0) * 100).toFixed(2)}%
                  </td>
                  <td style={{
                    padding: '10px',
                    color: COLORS.WHITE,
                    fontSize: '12px',
                    textAlign: 'right',
                    borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                  }}>
                    {formatNumber(token.market_cap_usd || 0)}
                  </td>
                  <td style={{
                    padding: '10px',
                    color: COLORS.WHITE,
                    fontSize: '12px',
                    textAlign: 'right',
                    borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                  }}>
                    {formatNumber(token.volume || 0)}
                  </td>
                  <td style={{
                    padding: '10px',
                    color: COLORS.WHITE,
                    fontSize: '12px',
                    textAlign: 'right',
                    borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                  }}>
                    {formatNumber(token.liquidity || 0)}
                  </td>
                  <td style={{
                    padding: '10px',
                    fontSize: '12px',
                    textAlign: 'center',
                    borderBottom: `1px solid ${COLORS.UI_BACKGROUND}`
                  }}>
                    {status === 'complete' && <span style={{ color: COLORS.ACCENT }}>✓</span>}
                    {status === 'analyzing' && <span style={{ color: COLORS.WARNING }}>⟳</span>}
                    {status === 'pending' && <span style={{ color: COLORS.WHITE, opacity: 0.3 }}>○</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TokenQueue;
