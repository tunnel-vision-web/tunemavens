import React from 'react';

/**
 * WizardShell — Unified 5-tab Studio wrapper with strict zero-overflow layout,
 * flat solid accent styling (zero gradient buttons, zero lightning icons).
 */
export default function WizardShell({
  appId = 'social',
  appName = 'Social AI',
  subtitle = 'Multi-platform campaign copywriter, Retina visuals, content calendar & AI insights',
  color = '#f43f5e',
  tabs = [],
  activeTab,
  onTabChange,
  headerRight = null,
  children,
}) {
  return (
    <div
      data-wizard-app={appId}
      style={{
        width: '100%',
        minWidth: 0,
        maxWidth: '100%',
        overflowX: 'hidden',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
        padding: '4px 0 28px',
      }}
    >
      {/* Studio Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          padding: '18px 22px',
          borderRadius: '3px',
          background: 'rgba(15, 23, 42, 0.72)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          minWidth: 0,
          maxWidth: '100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0, flex: '1 1 260px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '3px',
              background: `${color}22`,
              border: `1px solid ${color}55`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color,
              fontWeight: 800,
              fontSize: '18px',
              flexShrink: 0,
            }}
          >
            {appName.slice(0, 2).toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: '20px',
                  fontWeight: 800,
                  color: '#f8fafc',
                  letterSpacing: '-0.02em',
                }}
              >
                {appName} Studio
              </h2>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '3px',
                  background: `${color}22`,
                  color,
                  border: `1px solid ${color}44`,
                }}
              >
                TuneMavens AI
              </span>
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>
              {subtitle}
            </p>
          </div>
        </div>

        {headerRight && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, flexWrap: 'wrap' }}>
            {headerRight}
          </div>
        )}
      </div>

      {/* 5-Tab Navigation Bar */}
      {tabs.length > 0 && (
        <div
          role="tablist"
          aria-label={`${appName} Studio Tabs`}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '6px',
            borderRadius: '3px',
            background: 'rgba(15, 23, 42, 0.55)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            minWidth: 0,
            maxWidth: '100%',
          }}
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange && onTabChange(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '9px 14px',
                  borderRadius: '3px',
                  border: isActive ? `1px solid ${color}` : '1px solid transparent',
                  background: isActive ? color : 'transparent',
                  color: isActive ? '#ffffff' : '#cbd5e1',
                  fontSize: '13px',
                  fontWeight: isActive ? 700 : 600,
                  cursor: 'pointer',
                  transition: 'background 0.15s ease, color 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                {Icon && <Icon size={15} />}
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '1px 6px',
                      borderRadius: '3px',
                      background: isActive ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.1)',
                      color: '#fff',
                    }}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Tab Content */}
      <div style={{ minWidth: 0, maxWidth: '100%', overflowX: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}
