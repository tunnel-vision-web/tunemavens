import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Maximize2, Minimize2, X } from 'lucide-react';

/**
 * Wraps any horizontally-scrolling table with a top-right "Expand" button.
 * Clicking Expand opens the exact same table/data in a 94vw x 90vh modal
 * using TuneMavens' standard modal protocol (backdrop click + Esc + X button).
 */
export default function ExpandableTableWrap({
  title = 'Expanded Table View',
  subtitle = '',
  className = '',
  style = {},
  children,
}) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded]);

  return (
    <>
      {!expanded && (
        <div className={`tm-expandable-table-shell ${className}`} style={{ position: 'relative', ...style }}>
          <div className="tm-table-expand-bar">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="tm-table-expand-btn"
              data-testid="btn-expand-table"
              title="Expand table to full-width modal view"
            >
              <Maximize2 size={13} />
              <span>Expand</span>
            </button>
          </div>
          {children}
        </div>
      )}

      {expanded &&
        createPortal(
          <div
            className="admin-modal-backdrop tm-expanded-table-backdrop"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(5, 7, 12, 0.85)',
              backdropFilter: 'blur(6px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setExpanded(false);
            }}
            role="dialog"
            aria-modal="true"
            data-testid="expanded-table-modal"
          >
            <div
              className="admin-modal tm-expanded-table-modal"
              style={{
                width: '94vw',
                maxWidth: '1600px',
                height: '90vh',
                maxHeight: '90vh',
                background: '#11141d',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                borderRadius: '12px',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                boxShadow: '0 24px 80px rgba(0, 0, 0, 0.75)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="admin-modal-header"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 20px',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  background: '#151924',
                  flexShrink: 0,
                }}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#f8fafc' }}>{title}</div>
                  {subtitle && (
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{subtitle}</div>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    className="tm-table-expand-btn"
                    title="Collapse modal (Esc)"
                  >
                    <Minimize2 size={13} />
                    <span>Collapse</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    className="admin-modal-close"
                    aria-label="Close expanded table"
                    data-testid="btn-close-expanded-table"
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#cbd5e1',
                      borderRadius: 6,
                      width: 30,
                      height: 30,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflow: 'auto',
                  padding: '18px 22px',
                }}
              >
                {children}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
