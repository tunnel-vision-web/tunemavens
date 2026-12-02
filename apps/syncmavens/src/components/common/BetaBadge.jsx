import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { RiSparkling2Fill } from 'react-icons/ri';

export default function BetaBadge({
  fontSize = '9px',
  letterSpacing = '1px',
  marginTop = '-3px',
  brandName = 'SyncMavens',
  className = '',
  style = {},
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, placeAbove: false });
  const badgeRef = useRef(null);
  const closeTimerRef = useRef(null);

  const updatePosition = () => {
    if (!badgeRef.current) return;
    const rect = badgeRef.current.getBoundingClientRect();
    const tooltipWidth = 300;
    const tooltipHeight = 145;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;

    let left = rect.left;
    if (left + tooltipWidth > viewportW - 16) {
      left = Math.max(16, viewportW - tooltipWidth - 16);
    }
    if (left < 16) left = 16;

    const spaceBelow = viewportH - rect.bottom;
    const placeAbove = spaceBelow < tooltipHeight + 16 && rect.top > tooltipHeight + 16;
    const top = placeAbove ? rect.top - 10 : rect.bottom + 10;

    setCoords({ top, left, placeAbove });
  };

  const handleOpen = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    updatePosition();
    setOpen(true);
  };

  const handleClose = () => {
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, 100);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  return (
    <>
      <span
        ref={badgeRef}
        role="note"
        tabIndex={0}
        aria-label={`${brandName} Public Beta Information`}
        data-testid="beta-badge-hover"
        className={className}
        onMouseEnter={handleOpen}
        onMouseLeave={handleClose}
        onFocus={handleOpen}
        onBlur={handleClose}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (open) setOpen(false);
          else handleOpen();
        }}
        style={{
          fontSize,
          fontWeight: 800,
          letterSpacing,
          textTransform: 'uppercase',
          color: '#00f0ff',
          marginTop,
          alignSelf: 'flex-end',
          cursor: 'help',
          position: 'relative',
          display: 'inline-block',
          borderBottom: '1px dotted rgba(0, 240, 255, 0.45)',
          paddingBottom: '1px',
          ...style,
        }}
      >
        beta
      </span>

      {open && typeof document !== 'undefined' && createPortal(
        <div
          role="tooltip"
          onMouseEnter={handleOpen}
          onMouseLeave={handleClose}
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            top: `${coords.top}px`,
            left: `${coords.left}px`,
            transform: coords.placeAbove ? 'translateY(-100%)' : 'none',
            width: 'min(300px, calc(100vw - 32px))',
            background: 'rgba(9, 13, 22, 0.97)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '1px solid rgba(0, 240, 255, 0.4)',
            borderRadius: '4px',
            padding: '12px 14px',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.65), 0 0 18px rgba(0, 240, 255, 0.12)',
            zIndex: 99999,
            color: '#e2e8f0',
            textAlign: 'left',
            textTransform: 'none',
            letterSpacing: 'normal',
            lineHeight: '1.5',
            pointerEvents: 'auto',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', color: '#00f0ff', fontSize: '11.5px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            <RiSparkling2Fill size={13} />
            {brandName} Public Beta
          </div>
          <div style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 400 }}>
            You are exploring our active <strong style={{ color: '#fff' }}>Beta Phase</strong>. Your real-world usage, testing, and feedback during this stage directly assist us in spotting and perfecting any bugs, edge cases, or errors ahead of full release.
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
