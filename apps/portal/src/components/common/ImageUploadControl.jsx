import React, { useRef, useState } from 'react';
import { RiImageAddFill, RiUploadCloud2Line, RiDeleteBin6Line } from 'react-icons/ri';
import { storageApi, normalizeMediaUrl } from '../../lib/api';

/**
 * Standardized image upload & replace control (file upload only, no URL prompt).
 * Uploads to `/api/storage/upload` via `storageApi.uploadFile` and returns the hosted URL.
 */
export default function ImageUploadControl({
  value = '',
  onChange,
  label = 'Image',
  folder = 'artwork',
  accept = 'image/*,.png,.jpg,.jpeg,.webp',
  compact = false,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const res = await storageApi.uploadFile(file, folder);
      const url = res?.url || res?.file_url || '';
      if (!url) throw new Error('Storage did not return an image path.');
      if (typeof onChange === 'function') onChange(url);
    } catch (err) {
      setError(err?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const triggerPicker = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.click();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
      {label && (
        <label style={{ fontSize: compact ? '11px' : '12px', fontWeight: 700, color: '#cbd5e1', margin: 0 }}>
          {label}
        </label>
      )}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          padding: compact ? '8px 10px' : '10px 12px',
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          borderRadius: '6px',
          boxSizing: 'border-box',
          maxWidth: '100%',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          style={{ display: 'none' }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
        {value ? (
          <img
            src={normalizeMediaUrl(value) || value}
            alt={label || 'Uploaded preview'}
            onClick={triggerPicker}
            title="Click to replace image"
            style={{
              width: compact ? '42px' : '52px',
              height: compact ? '42px' : '52px',
              borderRadius: '4px',
              objectFit: 'cover',
              border: '1px solid rgba(34,211,238,0.4)',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            onClick={triggerPicker}
            style={{
              width: compact ? '42px' : '52px',
              height: compact ? '42px' : '52px',
              borderRadius: '4px',
              background: 'rgba(34,211,238,0.08)',
              border: '1px dashed rgba(34,211,238,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#22d3ee',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <RiImageAddFill size={compact ? 18 : 22} />
          </div>
        )}

        <div style={{ flex: 1, minWidth: '120px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#fff' }}>
            {uploading ? 'Uploading image...' : value ? 'Image uploaded' : 'No image selected'}
          </div>
          <div style={{ fontSize: '10.5px', color: '#94a3b8' }}>
            PNG, JPG, or WEBP (uploaded directly to storage)
          </div>
        </div>

        <div style={{ display: 'flex', gap: '6px', flexShrink: 0, flexWrap: 'wrap' }}>
          <button
            type="button"
            disabled={uploading}
            onClick={triggerPicker}
            style={{
              background: 'rgba(34,211,238,0.14)',
              border: '1px solid rgba(34,211,238,0.45)',
              color: '#22d3ee',
              padding: '6px 11px',
              borderRadius: '4px',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: uploading ? 'wait' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              whiteSpace: 'nowrap',
            }}
          >
            <RiUploadCloud2Line size={14} />
            <span>{value ? 'Replace Image' : 'Upload Image'}</span>
          </button>
          {value && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => typeof onChange === 'function' && onChange('')}
              title="Remove image"
              style={{
                background: 'rgba(239,68,68,0.14)',
                border: '1px solid rgba(239,68,68,0.4)',
                color: '#fca5a5',
                padding: '6px 9px',
                borderRadius: '4px',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <RiDeleteBin6Line size={13} />
            </button>
          )}
        </div>
      </div>
      {error && (
        <div style={{ fontSize: '11px', color: '#fca5a5' }}>{error}</div>
      )}
    </div>
  );
}
