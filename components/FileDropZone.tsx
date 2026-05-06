'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2, X } from 'lucide-react';
import { brand } from '../lib/brand';

type Status = 'idle' | 'uploading' | 'done' | 'error';

const ACCEPT = '.pdf,.docx,.pptx,.xlsx,.html,.csv,.json,.xml,.png,.jpg,.jpeg,.gif,.webp,.mp3,.mp4,.wav';
const LABEL = 'PDF, DOCX, PPTX, XLSX, HTML, CSV, images…';

export default function FileDropZone() {
  const [status, setStatus] = useState<Status>('idle');
  const [filename, setFilename] = useState('');
  const [result, setResult] = useState<{ title: string; filepath: string; preview: string } | null>(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const ingest = useCallback(async (file: File) => {
    setStatus('uploading');
    setFilename(file.name);
    setResult(null);
    setError('');

    const body = new FormData();
    body.append('file', file);

    try {
      const res = await fetch('/api/ingest', { method: 'POST', body });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Ingest failed');

      setResult({
        title: data.title,
        filepath: data.filepath,
        preview: data.markdown.slice(0, 300),
      });
      setStatus('done');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
      setStatus('error');
    }
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) ingest(file);
  }, [ingest]);

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) ingest(file);
    e.target.value = '';
  };

  const reset = () => {
    setStatus('idle');
    setFilename('');
    setResult(null);
    setError('');
  };

  const isActive = dragging;
  const border = isActive
    ? brand.colors.primary
    : status === 'done'
    ? brand.colors.success
    : status === 'error'
    ? '#FF4444'
    : brand.colors.border;

  return (
    <div style={{ padding: '20px', borderBottom: `1px solid ${brand.colors.border}` }}>
      <p style={{
        color: brand.colors.muted,
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: '0.3em',
        textTransform: 'uppercase',
        marginBottom: '12px',
      }}>
        Ingest Document
      </p>

      {status === 'idle' || status === 'uploading' ? (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => status === 'idle' && inputRef.current?.click()}
          style={{
            border: `1px dashed ${border}`,
            borderRadius: '8px',
            padding: '18px 12px',
            textAlign: 'center',
            cursor: status === 'idle' ? 'pointer' : 'default',
            background: isActive ? `${brand.colors.primary}10` : brand.colors.card,
            transition: 'all 0.15s ease',
          }}
        >
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            style={{ display: 'none' }}
            onChange={onPick}
          />

          {status === 'uploading' ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <Loader2 size={20} style={{ color: brand.colors.primary, animation: 'spin 0.8s linear infinite' }} />
              <span style={{ color: brand.colors.muted, fontSize: '11px' }}>
                Converting {filename}…
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <Upload size={18} style={{ color: brand.colors.dim }} />
              <span style={{ color: brand.colors.muted, fontSize: '11px' }}>
                Drop file or click to browse
              </span>
              <span style={{ color: brand.colors.dim, fontSize: '10px' }}>{LABEL}</span>
            </div>
          )}
        </div>
      ) : status === 'done' && result ? (
        <div style={{
          background: brand.colors.card,
          border: `1px solid ${brand.colors.success}44`,
          borderRadius: '8px',
          padding: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle size={13} style={{ color: brand.colors.success, flexShrink: 0 }} />
              <span style={{ color: brand.colors.text, fontSize: '11px', fontWeight: 600 }}>{result.title}</span>
            </div>
            <button onClick={reset} style={{ background: 'none', border: 'none', cursor: 'pointer', color: brand.colors.dim, padding: 0 }}>
              <X size={11} />
            </button>
          </div>
          <div style={{
            color: brand.colors.muted,
            fontSize: '10px',
            lineHeight: 1.6,
            maxHeight: '80px',
            overflow: 'hidden',
            maskImage: 'linear-gradient(to bottom, black 60%, transparent)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent)',
          }}>
            {result.preview}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '8px' }}>
            <FileText size={9} style={{ color: brand.colors.dim }} />
            <span style={{ color: brand.colors.dim, fontSize: '9px' }}>Saved to _inbox · indexed in Pinecone</span>
          </div>
          <button
            onClick={reset}
            style={{
              marginTop: '10px',
              width: '100%',
              padding: '6px',
              background: 'transparent',
              border: `1px solid ${brand.colors.border}`,
              borderRadius: '6px',
              color: brand.colors.muted,
              fontSize: '10px',
              cursor: 'pointer',
            }}
          >
            Ingest another
          </button>
        </div>
      ) : (
        <div style={{
          background: brand.colors.card,
          border: '1px solid #FF444444',
          borderRadius: '8px',
          padding: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <AlertCircle size={13} style={{ color: '#FF4444' }} />
            <span style={{ color: '#FF4444', fontSize: '11px', fontWeight: 600 }}>Ingest failed</span>
          </div>
          <p style={{ color: brand.colors.muted, fontSize: '10px', lineHeight: 1.5 }}>{error}</p>
          <button
            onClick={reset}
            style={{
              marginTop: '10px',
              width: '100%',
              padding: '6px',
              background: 'transparent',
              border: `1px solid ${brand.colors.border}`,
              borderRadius: '6px',
              color: brand.colors.muted,
              fontSize: '10px',
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
