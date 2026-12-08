import React from 'react';

/**
 * Shown when /config.json fails to load or parse at bootstrap, instead of silently
 * falling back to defaults (UHIS-2648/2649).
 */
const ConfigLoadError: React.FC = () => (
  <div
    role='alert'
    style={{
      alignItems: 'center',
      display: 'flex',
      height: '100vh',
      justifyContent: 'center',
      padding: '1rem',
      textAlign: 'center',
    }}
  >
    <div>
      <h1>Unable to load application configuration</h1>
      <p>Please try refreshing the page. If the problem persists, contact support.</p>
    </div>
  </div>
);

export default ConfigLoadError;
