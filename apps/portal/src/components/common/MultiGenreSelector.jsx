import React, { useState, useEffect, useMemo } from 'react';
import { addGenre, fetchGenres, getCachedGenres } from '../../lib/genres.js';

/**
 * Standardized multi-genre selector with inline "Add New Genre" persistence.
 * Synchronizes with /api/catalog/genres and the `tunemavens-genres-updated` event
 * so any newly added genre is immediately available across the entire ecosystem.
 */
export default function MultiGenreSelector({
  value = 'Afro-fusion',
  onChange,
  label = 'Genres (Select one or more)',
  compact = false,
  maxHeight,
}) {
  const [availableGenres, setAvailableGenres] = useState(() => getCachedGenres());
  const [newGenreInput, setNewGenreInput] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchGenres().then((list) => {
      if (mounted && Array.isArray(list) && list.length > 0) {
        setAvailableGenres(list);
      }
    });
    const handleUpdate = (e) => {
      const next = Array.isArray(e.detail) ? e.detail : e.detail?.genres;
      if (Array.isArray(next) && next.length > 0) {
        setAvailableGenres(next);
      }
    };
    window.addEventListener('tunemavens-genres-updated', handleUpdate);
    return () => {
      mounted = false;
      window.removeEventListener('tunemavens-genres-updated', handleUpdate);
    };
  }, []);

  const selectedGenres = useMemo(() => {
    if (Array.isArray(value)) {
      return value.map((v) => String(v).trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
      return value.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return ['Afro-fusion'];
  }, [value]);

  const displayGenres = useMemo(() => {
    const merged = [...availableGenres];
    selectedGenres.forEach((g) => {
      if (!merged.some((m) => m.toLowerCase() === g.toLowerCase())) {
        merged.push(g);
      }
    });
    return merged;
  }, [availableGenres, selectedGenres]);

  const emitChange = (nextArray) => {
    const clean = nextArray.length > 0 ? nextArray : ['Afro-fusion'];
    if (typeof onChange === 'function') {
      onChange(clean.join(', '), clean);
    }
  };

  const handleToggle = (genreName) => {
    const exists = selectedGenres.some((g) => g.toLowerCase() === genreName.toLowerCase());
    if (exists) {
      if (selectedGenres.length <= 1) return; // keep at least one genre active
      emitChange(selectedGenres.filter((g) => g.toLowerCase() !== genreName.toLowerCase()));
    } else {
      emitChange([...selectedGenres, genreName]);
    }
  };

  const handleAddNew = async () => {
    const clean = newGenreInput.trim();
    if (!clean || isAdding) return;
    setIsAdding(true);
    try {
      const res = await addGenre(clean);
      if (Array.isArray(res?.genres) && res.genres.length > 0) {
        setAvailableGenres(res.genres);
      } else if (!availableGenres.some((g) => g.toLowerCase() === clean.toLowerCase())) {
        const next = [...availableGenres, clean];
        setAvailableGenres(next);
        window.dispatchEvent(new CustomEvent('tunemavens-genres-updated', { detail: next }));
      }
      if (!selectedGenres.some((g) => g.toLowerCase() === clean.toLowerCase())) {
        emitChange([...selectedGenres, clean]);
      }
      setNewGenreInput('');
    } finally {
      setIsAdding(false);
    }
  };

  const resolvedMaxHeight = maxHeight || (compact ? '96px' : '130px');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
        <label style={{ fontSize: compact ? '11px' : '12px', fontWeight: 700, color: '#cbd5e1', margin: 0 }}>
          {label}: <span style={{ color: '#22d3ee' }}>{selectedGenres.join(', ') || 'None'}</span>
        </label>
        <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
          <input
            type="text"
            value={newGenreInput}
            onChange={(e) => setNewGenreInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddNew();
              }
            }}
            placeholder="Add new genre..."
            style={{
              background: '#0d1326',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#fff',
              fontSize: '11px',
              padding: compact ? '4px 8px' : '5px 10px',
              borderRadius: '4px',
              width: compact ? '130px' : '155px',
            }}
          />
          <button
            type="button"
            disabled={isAdding || !newGenreInput.trim()}
            onClick={handleAddNew}
            style={{
              background: 'rgba(34,211,238,0.15)',
              border: '1px solid rgba(34,211,238,0.4)',
              color: '#22d3ee',
              fontSize: '11px',
              fontWeight: 800,
              padding: compact ? '4px 8px' : '5px 10px',
              borderRadius: '4px',
              cursor: isAdding || !newGenreInput.trim() ? 'not-allowed' : 'pointer',
              opacity: !newGenreInput.trim() ? 0.6 : 1,
              whiteSpace: 'nowrap',
            }}
          >
            {isAdding ? 'Adding...' : '+ Add Genre'}
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '5px',
          maxHeight: resolvedMaxHeight,
          overflowY: 'auto',
          padding: compact ? '7px' : '10px',
          background: '#0d1326',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '4px',
        }}
      >
        {displayGenres.map((g) => {
          const isSelected = selectedGenres.some((s) => s.toLowerCase() === g.toLowerCase());
          return (
            <button
              key={g}
              type="button"
              onClick={() => handleToggle(g)}
              style={{
                padding: compact ? '3px 8px' : '4px 10px',
                borderRadius: '999px',
                fontSize: compact ? '10.5px' : '11px',
                fontWeight: isSelected ? 800 : 600,
                cursor: 'pointer',
                border: isSelected ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.12)',
                background: isSelected ? 'rgba(34, 211, 238, 0.18)' : 'rgba(255,255,255,0.03)',
                color: isSelected ? '#22d3ee' : '#cbd5e1',
              }}
            >
              {isSelected ? '✓ ' : ''}
              {g}
            </button>
          );
        })}
      </div>
    </div>
  );
}
