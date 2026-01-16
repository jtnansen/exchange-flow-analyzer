import React, { useState } from 'react';
import ControlPanel from './components/ControlPanel';
import TokenQueue from './components/TokenQueue';
import ResultsTable from './components/ResultsTable';
import ApiCredits from './components/ApiCredits';
import { DEFAULT_FILTERS, ANALYSIS_PARAMS, COLORS } from './utils/constants';
import { fetchTokens, fetchExchangeFlows, calculateExchangeFlowMetrics } from './utils/api';

function App() {
  // Filter states
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [analysisParams, setAnalysisParams] = useState(ANALYSIS_PARAMS);

  // UI states
  const [isSearching, setIsSearching] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysisIndex, setCurrentAnalysisIndex] = useState(0);
  const [error, setError] = useState(null);

  // Data states
  const [tokenQueue, setTokenQueue] = useState([]);
  const [results, setResults] = useState([]);
  const [creditsUsed, setCreditsUsed] = useState(0);

  // Search for tokens using token-screener
  const handleSearch = async () => {
    setIsSearching(true);
    setError(null);
    setTokenQueue([]);
    setResults([]);

    try {
      console.log('Searching for tokens with filters:', filters);
      const response = await fetchTokens(filters);

      if (response._credits?.used) {
        const creditsUsed = typeof response._credits.used === 'number'
          ? response._credits.used
          : parseInt(response._credits.used);
        setCreditsUsed(prev => prev + creditsUsed);
        console.log(`Token screener used ${creditsUsed} credits`);
      }

      if (response.data && response.data.length > 0) {
        setTokenQueue(response.data);
        console.log(`Found ${response.data.length} tokens`);
      } else {
        setError('No tokens found matching your filters. Try adjusting the criteria.');
      }
    } catch (err) {
      console.error('Error searching tokens:', err);
      setError(err.message || 'Failed to search for tokens');
    } finally {
      setIsSearching(false);
    }
  };

  // Cancel token queue
  const handleCancel = () => {
    setTokenQueue([]);
    setError(null);
  };

  // Proceed with analyzing all tokens in queue (with concurrent processing)
  const handleProceedAnalysis = async () => {
    // Validate batch size
    if (analysisParams.batchSize > 10) {
      setError('Concurrent API requests cannot exceed 10. Please adjust the setting in Analysis Parameters.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResults([]);
    setCurrentAnalysisIndex(0);

    const newResults = [];
    const BATCH_SIZE = analysisParams.batchSize || 5;

    try {
      console.log(`Starting concurrent analysis of ${tokenQueue.length} tokens (batch size: ${BATCH_SIZE})`);

      // Process tokens in batches
      for (let batchStart = 0; batchStart < tokenQueue.length; batchStart += BATCH_SIZE) {
        const batch = tokenQueue.slice(batchStart, batchStart + BATCH_SIZE);

        console.log(`Processing batch ${Math.floor(batchStart / BATCH_SIZE) + 1}/${Math.ceil(tokenQueue.length / BATCH_SIZE)}`);

        // Process batch concurrently
        const batchPromises = batch.map(async (token, batchIndex) => {
          const globalIndex = batchStart + batchIndex;

          try {
            console.log(`[${globalIndex + 1}/${tokenQueue.length}] Analyzing ${token.token_symbol} (${token.chain})`);

            // Fetch exchange flow data over time for this token
            const flowsResponse = await fetchExchangeFlows(
              token.chain,
              token.token_address,
              analysisParams.timeDays
            );

            if (flowsResponse._credits?.used) {
              const creditsUsed = typeof flowsResponse._credits.used === 'number'
                ? flowsResponse._credits.used
                : parseInt(flowsResponse._credits.used);
              setCreditsUsed(prev => prev + creditsUsed);
            }

            // Calculate exchange flow metrics from time-series data
            const exchangeFlows = calculateExchangeFlowMetrics(flowsResponse.data || []);

            // Check if this token meets our criteria (negative % change = outflow from exchanges)
            const meetsThreshold = parseFloat(exchangeFlows.percentChange) <= -Math.abs(analysisParams.exchangeChangePercent);

            if (meetsThreshold) {
              console.log(`✓ ${token.token_symbol} meets threshold: ${exchangeFlows.percentChange}%`);
              return { token, exchangeFlows };
            } else {
              console.log(`✗ ${token.token_symbol} doesn't meet threshold: ${exchangeFlows.percentChange}%`);
              return null;
            }

          } catch (err) {
            console.error(`Error analyzing ${token.token_symbol}:`, err);
            return null; // Return null for failed tokens
          }
        });

        // Wait for batch to complete
        const batchResults = await Promise.allSettled(batchPromises);

        // Collect successful results
        batchResults.forEach((result) => {
          if (result.status === 'fulfilled' && result.value) {
            newResults.push(result.value);
          }
        });

        // Update progress
        setCurrentAnalysisIndex(Math.min(batchStart + BATCH_SIZE - 1, tokenQueue.length - 1));

        // Small delay between batches
        if (batchStart + BATCH_SIZE < tokenQueue.length) {
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      }

      // Sort results by percent change (most negative first = biggest outflow)
      newResults.sort((a, b) => parseFloat(a.exchangeFlows.percentChange) - parseFloat(b.exchangeFlows.percentChange));

      setResults(newResults);
      console.log(`✅ Analysis complete! Found ${newResults.length} tokens with significant exchange outflows.`);

      if (newResults.length === 0) {
        setError('No tokens found with significant exchange outflows matching your threshold.');
      }

    } catch (err) {
      console.error('Error during analysis:', err);
      setError(err.message || 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
      setTokenQueue([]); // Clear queue after analysis
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: COLORS.BACKGROUND,
      padding: '20px',
      color: COLORS.WHITE
    }}>
      {/* API Credits Display */}
      <ApiCredits creditsUsed={creditsUsed} />

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Title */}
        <div style={{ marginBottom: '20px', marginTop: '40px' }}>
          <h1 style={{ color: COLORS.ACCENT, margin: 0, fontSize: '32px' }}>
            Exchange Flow Analyzer
          </h1>
          <p style={{ color: COLORS.WHITE, opacity: 0.7, margin: '8px 0 0 0', fontSize: '14px' }}>
            Find tokens with significant exchange outflows - potential bullish signals for short-term trades
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{
            background: `${COLORS.ERROR}20`,
            border: `1px solid ${COLORS.ERROR}`,
            padding: '12px 16px',
            borderRadius: '6px',
            marginBottom: '20px',
            color: COLORS.ERROR,
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        {/* Control Panel */}
        <ControlPanel
          filters={filters}
          setFilters={setFilters}
          analysisParams={analysisParams}
          setAnalysisParams={setAnalysisParams}
          onSearch={handleSearch}
          isSearching={isSearching}
        />

        {/* Token Queue */}
        {tokenQueue.length > 0 && (
          <TokenQueue
            tokens={tokenQueue}
            onProceed={handleProceedAnalysis}
            onCancel={handleCancel}
            isAnalyzing={isAnalyzing}
            currentIndex={currentAnalysisIndex}
          />
        )}

        {/* Results Table */}
        {!isAnalyzing && (
          <ResultsTable results={results} />
        )}
      </div>
    </div>
  );
}

export default App;
