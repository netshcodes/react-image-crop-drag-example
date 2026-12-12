import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import ImageCropView from 'react-image-crop-drag';

import {
  FRAMES,
  PICTURES,
  UPLOADED_ID,
  ZOOM_MAX,
  ZOOM_MIN,
  ZOOM_STEP,
  fit,
  type Picture
} from './catalog';

// Strings and JSX tag names get their own color in the output block. Everything
// else stays the base code color, which is all a demo snippet needs.
const SNIPPET_TOKEN = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|<\/?[A-Za-z][\w.]*)/g;

export default function App() {
  const [selectedId, setSelectedId] = useState(PICTURES[0].id);
  const [uploaded, setUploaded] = useState<Picture | null>(null);
  const [frame, setFrame] = useState(FRAMES[0]);
  const [isEditing, setIsEditing] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [installCopied, setInstallCopied] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);
  const uploadedUrl = useRef<string | null>(null);

  // An uploaded image joins the samples rather than replacing one, so changing
  // the frame or picking a sample keeps the image you loaded.
  const gallery = uploaded ? [...PICTURES, uploaded] : PICTURES;
  const picture = gallery.find((item) => item.id === selectedId) ?? PICTURES[0];
  const geometry = fit(picture, frame, zoom);

  const snippet = [
    "import ImageCropView from 'react-image-crop-drag';",
    '',
    '<ImageCropView',
    `  src="${picture.src}"`,
    `  alt="${picture.label}"`,
    `  containerWidth={${frame.width}}`,
    `  containerHeight={${frame.height}}`,
    `  isEditing={${isEditing}}`,
    `  zoom={${zoom}}`,
    '/>'
  ].join('\n');

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const url = URL.createObjectURL(file);
    const probe = new Image();

    // The component needs the natural size to scale the image, so the file is
    // decoded here first. That also catches a file the browser cannot read,
    // which accept="image/*" still lets through.
    probe.onload = () => {
      if (uploadedUrl.current) URL.revokeObjectURL(uploadedUrl.current);
      uploadedUrl.current = url;
      setUploadFailed(false);
      setUploaded({
        id: UPLOADED_ID,
        label: file.name,
        src: url,
        width: probe.naturalWidth,
        height: probe.naturalHeight
      });
      setSelectedId(UPLOADED_ID);
    };

    probe.onerror = () => {
      URL.revokeObjectURL(url);
      setUploadFailed(true);
    };

    probe.src = url;
  }

  function copySnippet() {
    navigator.clipboard.writeText(snippet).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      },
      () => setCopied(false)
    );
  }

  function copyInstall() {
    navigator.clipboard.writeText('npm i react-image-crop-drag').then(
      () => {
        setInstallCopied(true);
        window.setTimeout(() => setInstallCopied(false), 1600);
      },
      () => setInstallCopied(false)
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">react-image-crop-drag</span>
          <span className="badge">demo</span>
        </div>
        <div className="topbar-actions">
          <a
            className="chip-link"
            href="https://github.com/netshcodes/react-image-crop-drag-example"
            target="_blank"
            rel="noreferrer"
            aria-label="Demo source on GitHub"
          >
            <GitHubIcon />
            GitHub
          </a>
          <a
            className="chip-link"
            href="https://www.npmjs.com/package/react-image-crop-drag"
            target="_blank"
            rel="noreferrer"
            aria-label="react-image-crop-drag on npm"
          >
            npm
            <ExternalIcon />
          </a>
          <button
            type="button"
            className={`install${installCopied ? ' is-copied' : ''}`}
            onClick={copyInstall}
            title={installCopied ? 'Copied' : 'Copy install command'}
          >
            <code>npm i react-image-crop-drag</code>
            {installCopied ? <CheckIcon /> : <CopyIcon />}
          </button>
        </div>
      </header>

      <div className="intro">
        <h1>Crop, drag, copy.</h1>
        <p className="lede">
          An image scaled to cover a fixed frame, with a drag that moves the crop. Set the props,
          then copy the JSX.
        </p>
      </div>

      <main className="workbench">
        <section className="stage card" aria-label="Live crop frame">
          <div className="card-head">
            <h2>Preview</h2>
            <span className="badge mono">
              {frame.shape} {frame.width} × {frame.height}
            </span>
          </div>

          <div className="canvas">
            <div className="stage-inner">
              <ImageCropView
                src={picture.src}
                alt={picture.label}
                containerWidth={frame.width}
                containerHeight={frame.height}
                isEditing={isEditing}
                zoom={zoom}
                onOffsetChange={setOffset}
              />
            </div>
          </div>

          <dl className="stats">
            <div className="stat">
              <dt>Source</dt>
              <dd>
                {picture.width} × {picture.height}
              </dd>
            </div>
            <div className="stat">
              <dt>Cover</dt>
              <dd>
                {Math.round(geometry.width)} × {Math.round(geometry.height)}
              </dd>
            </div>
            <div className="stat">
              <dt>Frame</dt>
              <dd>
                {frame.width} × {frame.height}
              </dd>
            </div>
            <div className="stat">
              <dt>Drag</dt>
              <dd>{dragAxis(geometry.dragX, geometry.dragY)}</dd>
            </div>
            <div className="stat">
              <dt>Offset</dt>
              <dd>{offset ? `${Math.round(offset.x)}, ${Math.round(offset.y)}` : 'centred'}</dd>
            </div>
          </dl>

          <p className="hint">{hint(geometry.dragX || geometry.dragY, isEditing)}</p>
        </section>

        <aside className="panel card" aria-label="Component props">
          <div className="card-head">
            <h2>Props</h2>
            <span className="badge mono">&lt;ImageCropView /&gt;</span>
          </div>

          <section className="control">
            <div className="control-head">
              <h3>src</h3>
              <span className="control-value">{picture.label}</span>
            </div>
            <p className="control-note">
              Image URL. Anything an img accepts, including the blob from your upload.
            </p>
            <div className="gallery">
              {gallery.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === selectedId}
                  aria-label={`${item.label}, ${item.width} by ${item.height}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <img src={item.src} alt="" />
                </button>
              ))}
            </div>
            <label className="upload">
              <input type="file" accept="image/*" onChange={handleUpload} />
              <span className="upload-label">
                <UploadIcon />
                {uploaded ? 'Replace image' : 'Upload image'}
              </span>
            </label>
            {uploadFailed ? (
              <p className="upload-failed" role="status">
                That file could not be read as an image.
              </p>
            ) : (
              uploaded && <p className="filename">{uploaded.label}</p>
            )}
          </section>

          <section className="control">
            <div className="control-head">
              <h3>containerWidth, containerHeight</h3>
            </div>
            <p className="control-note">
              The fixed frame in pixels. The image is scaled to cover it.
            </p>
            <div className="frames">
              {FRAMES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={frame.id === item.id}
                  onClick={() => setFrame(item)}
                >
                  <strong>{item.shape}</strong>
                  <span>
                    {item.width} × {item.height}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="control">
            <div className="control-head">
              <h3>isEditing</h3>
            </div>
            <p className="control-note">
              When on, drag and arrow keys move the image. When off, the crop stays and input is
              ignored.
            </p>
            <label className="switch">
              <input
                type="checkbox"
                checked={isEditing}
                onChange={(event) => setIsEditing(event.target.checked)}
              />
              <span className="switch-track" aria-hidden="true">
                <span className="switch-thumb" />
              </span>
              <span className="switch-label">{isEditing ? 'Draggable' : 'Locked'}</span>
            </label>
          </section>

          <section className="control">
            <div className="control-head">
              <h3>zoom</h3>
              <span className="control-value">{zoom.toFixed(2)}×</span>
            </div>
            <p className="control-note">
              Multiplies the cover scale. Below the fit, the image centres and stops moving.
            </p>
            <input
              className="slider"
              type="range"
              min={ZOOM_MIN}
              max={ZOOM_MAX}
              step={ZOOM_STEP}
              value={zoom}
              aria-label="Zoom"
              onChange={(event) => setZoom(round(event.target.valueAsNumber))}
            />
            <div className="zoom-row">
              <span>{ZOOM_MIN}×</span>
              <button type="button" className="btn-text" onClick={() => setZoom(1)}>
                Reset to 1×
              </button>
              <span>{ZOOM_MAX}×</span>
            </div>
          </section>
        </aside>

        <section className="code card" aria-label="Generated code">
          <div className="card-head">
            <h2>Output</h2>
            <button
              type="button"
              className={`btn${copied ? ' is-copied' : ''}`}
              onClick={copySnippet}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre>
            <code>{snippetLines(snippet)}</code>
          </pre>
        </section>
      </main>
    </div>
  );
}

function snippetLines(snippet: string) {
  return snippet.split('\n').map((line, lineIndex) => (
    <span key={lineIndex}>
      {line.split(SNIPPET_TOKEN).map((part, partIndex) => (
        <span key={partIndex} className={tokenClass(part)}>
          {part}
        </span>
      ))}
      {'\n'}
    </span>
  ));
}

function tokenClass(part: string) {
  if (part.startsWith('"') || part.startsWith("'")) return 'tok-string';
  if (part.startsWith('<')) return 'tok-tag';
  return undefined;
}

function dragAxis(dragX: boolean, dragY: boolean) {
  if (dragX && dragY) return 'Both';
  if (dragX) return 'Horizontal';
  if (dragY) return 'Vertical';
  return 'Locked';
}

function hint(draggable: boolean, isEditing: boolean) {
  if (!draggable) {
    return 'The image fits inside the frame at this zoom, so it stays centred and cannot be dragged.';
  }

  if (!isEditing) {
    return 'Edit mode is off. The frame keeps its crop, leaves the tab order, and ignores pointer and key input.';
  }

  return 'Edit mode is on. Drag the frame, or click it and use the arrow keys for 20px steps.';
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function CopyIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 13 4 4L19 7" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg
      width="11"
      height="11"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 15V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M4 20h16" />
    </svg>
  );
}
