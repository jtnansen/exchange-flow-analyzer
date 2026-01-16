import React from 'react';
import { COLORS } from '../utils/constants';

const ApiCredits = ({ creditsUsed }) => {
  return (
    <div style={{
      position: 'fixed',
      top: '15px',
      right: '15px',
      background: COLORS.UI_BACKGROUND,
      padding: '12px 16px',
      borderRadius: '6px',
      border: `1px solid ${COLORS.ACCENT}`,
      minWidth: '150px',
      zIndex: 1000
    }}>
      <div style={{
        fontSize: '11px',
        color: COLORS.ACCENT,
        fontWeight: '600',
        marginBottom: '4px',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>
        API Credits
      </div>
      <div style={{
        fontSize: '24px',
        color: COLORS.WHITE,
        fontWeight: '700',
        fontFamily: 'monospace'
      }}>
        {creditsUsed}
      </div>
      <div style={{
        fontSize: '10px',
        color: COLORS.WHITE,
        opacity: 0.6,
        marginTop: '2px'
      }}>
        Used this session
      </div>
    </div>
  );
};

export default ApiCredits;
