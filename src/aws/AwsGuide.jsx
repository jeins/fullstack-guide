import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  FileText,
  Gauge,
  LoaderCircle,
  Zap,
} from 'lucide-react';

const MANIFEST_URL = '/api/aws-guide/manifest';
const fileUrl = (filePath) => `/api/aws-guide/file?path=${encodeURIComponent(filePath)}`;
const primaryViews = ['full', 'fast', 'ultra', 'diagrams', 'quiz'];
const MERMAID_SCRIPT_ID = 'local-mermaid-runtime';

function loadMermaid() {
  if (window.mermaid) return Promise.resolve(window.mermaid);

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(MERMAID_SCRIPT_ID);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.mermaid), { once: true });
      existing.addEventListener('error', () => reject(new Error('Mermaid gagal dimuat.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = MERMAID_SCRIPT_ID;
    script.src = '/vendor/mermaid.min.js';
    script.async = true;
    script.onload = () => resolve(window.mermaid);
    script.onerror = () => reject(new Error('Mermaid gagal dimuat.'));
    document.head.appendChild(script);
  });
}

export function useAwsGuide() {
  const [manifest, setManifest] = useState(null);
  const [moduleId, setModuleId] = useState(null);
  const [view, setView] = useState('full');
  const [resourcePath, setResourcePath] = useState(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch(MANIFEST_URL)
      .then((response) => {
        if (!response.ok) throw new Error('Katalog materi AWS tidak dapat dibaca.');
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        setManifest(data);
        setModuleId(data.modules[0]?.id ?? null);
        setLoading(false);
      })
      .catch((reason) => {
        if (cancelled) return;
        setError(reason.message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const selectedModule = useMemo(
    () => manifest?.modules.find((module) => module.id === moduleId) ?? manifest?.modules[0] ?? null,
    [manifest, moduleId],
  );

  useEffect(() => {
    if (!selectedModule) return;
    setResourcePath((current) => (
      selectedModule.resources.some((resource) => resource.path === current)
        ? current
        : selectedModule.resources[0]?.path ?? null
    ));
    setView((current) => {
      if (current === 'resource' && selectedModule.resources.length) return current;
      if (primaryViews.includes(current) && selectedModule.files[current]) return current;
      return 'full';
    });
  }, [selectedModule]);

  const activePath = view === 'resource' ? resourcePath : selectedModule?.files[view];

  useEffect(() => {
    if (!activePath) {
      setContent('');
      return undefined;
    }
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch(fileUrl(activePath), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('File materi AWS tidak dapat dibaca.');
        return response.text();
      })
      .then((text) => {
        setContent(text);
        setLoading(false);
      })
      .catch((reason) => {
        if (reason.name === 'AbortError') return;
        setError(reason.message);
        setLoading(false);
      });
    return () => controller.abort();
  }, [activePath]);

  const restoreState = (state) => {
    if (!manifest || !state) return false;
    const targetModule = manifest.modules.find((module) => module.id === state.moduleId);
    if (!targetModule) return false;

    let targetView = primaryViews.includes(state.view) && targetModule.files[state.view]
      ? state.view
      : 'full';
    let targetResource = targetModule.resources[0]?.path ?? null;
    if (state.view === 'resource' && targetModule.resources.some((resource) => resource.path === state.path)) {
      targetView = 'resource';
      targetResource = state.path;
    }

    setModuleId(targetModule.id);
    setResourcePath(targetResource);
    setView(targetView);
    return true;
  };

  return {
    manifest,
    selectedModule,
    view,
    resourcePath,
    activePath,
    content,
    loading,
    error,
    setView,
    setResourcePath,
    selectModule: setModuleId,
    restoreState,
  };
}

export function AwsSidebar({ guide, query, onNavigate }) {
  const { manifest, selectedModule, selectModule } = guide;
  if (!manifest) return <div className="empty-mini">Memuat katalog AWS…</div>;

  const term = query.trim().toLowerCase();
  const visibleModules = manifest.modules.filter((module) => (
    !term || [module.title, module.slug, ...module.resources.map((resource) => resource.title)]
      .join(' ')
      .toLowerCase()
      .includes(term)
  ));

  return (
    <div className="java-nav aws-nav">
      {manifest.categories.map((category) => {
        const modules = visibleModules.filter((module) => module.categoryId === category.id);
        if (!modules.length) return null;
        const isCurrentCategory = modules.some((module) => module.id === selectedModule?.id);
        return (
          <details className="java-nav-group" key={category.id} open={isCurrentCategory || Boolean(term)}>
            <summary>
              <span>{category.title}</span>
              <small>{modules.length}</small>
            </summary>
            <div className="java-nav-modules">
              {modules.map((module) => (
                <button
                  type="button"
                  key={module.id}
                  className={`java-nav-module aws-nav-module ${module.id === selectedModule?.id ? 'active' : ''}`}
                  onClick={() => {
                    selectModule(module.id);
                    onNavigate();
                  }}
                >
                  <span>{String(module.number).padStart(2, '0')}</span>
                  <strong>{module.title}</strong>
                </button>
              ))}
            </div>
          </details>
        );
      })}
      {!visibleModules.length && <div className="empty-mini">Topik AWS tidak ditemukan.</div>}
    </div>
  );
}

function MarkdownContent({ source, renderMermaid = false }) {
  const [html, setHtml] = useState('');
  const [diagramError, setDiagramError] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([import('dompurify'), import('marked')]).then(([domPurifyModule, markedModule]) => {
      if (cancelled) return;
      setHtml(domPurifyModule.default.sanitize(markedModule.marked.parse(source, { gfm: true })));
    });
    return () => { cancelled = true; };
  }, [source]);

  useEffect(() => {
    if (!renderMermaid || !html || !containerRef.current) return undefined;
    let cancelled = false;
    const container = containerRef.current;
    const codeBlocks = [...container.querySelectorAll('pre code.language-mermaid')];
    if (!codeBlocks.length) return undefined;

    const nodes = codeBlocks.map((codeBlock) => {
      const host = document.createElement('div');
      host.className = 'aws-mermaid-diagram mermaid';
      host.textContent = codeBlock.textContent;
      codeBlock.closest('pre')?.replaceWith(host);
      return host;
    });

    setDiagramError('');
    loadMermaid()
      .then((mermaid) => {
        if (cancelled) return;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'dark',
          flowchart: { htmlLabels: true, useMaxWidth: true },
          sequence: { useMaxWidth: true },
        });
        return mermaid.run({ nodes, suppressErrors: true });
      })
      .catch(() => {
        if (!cancelled) setDiagramError('Sebagian diagram tidak dapat dirender; source Mermaid tetap tersedia setelah halaman dimuat ulang.');
      });

    return () => { cancelled = true; };
  }, [html, renderMermaid]);

  return (
    <>
      {diagramError && <div className="java-status error"><AlertTriangle size={18} /> {diagramError}</div>}
      <div ref={containerRef} className="java-markdown aws-markdown" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}

function ViewButton({ active, disabled, icon: Icon, label, onClick }) {
  return (
    <button disabled={disabled} className={active ? 'active' : ''} onClick={onClick}>
      <Icon size={16} /> {label}
    </button>
  );
}

export function AwsContent({ guide }) {
  const {
    manifest,
    selectedModule,
    view,
    resourcePath,
    content,
    loading,
    error,
    setView,
    setResourcePath,
    selectModule,
  } = guide;

  if (!manifest || !selectedModule) {
    return (
      <section className="card java-status">
        {error ? <AlertTriangle size={22} /> : <LoaderCircle className="spin" size={22} />}
        <p>{error || 'Memuat materi AWS SAA-C03 dari folder lokal…'}</p>
      </section>
    );
  }

  const category = manifest.categories.find((item) => item.id === selectedModule.categoryId);
  const moduleIndex = manifest.modules.findIndex((module) => module.id === selectedModule.id);
  const previousModule = manifest.modules[moduleIndex - 1];
  const nextModule = manifest.modules[moduleIndex + 1];

  return (
    <>
      <section className="card java-article aws-article">
        <div className="meta">
          <span className="badge">Modul {String(selectedModule.number).padStart(2, '0')}</span>
          <span className="badge mobile-hide">{category?.title}</span>
          <span className="badge">SAA-C03</span>
        </div>

        <h3>{selectedModule.title}</h3>
        <p className="short-desc">
          Pilih kedalaman belajar sesuai waktu yang tersedia. Materi sumber dipertahankan dalam Bahasa Inggris agar istilah ujian tetap familiar.
        </p>

        <div className="java-view-tabs aws-view-tabs" role="tablist" aria-label="Mode belajar AWS">
          <ViewButton active={view === 'full'} disabled={!selectedModule.files.full} icon={BookOpen} label="Lengkap" onClick={() => setView('full')} />
          <ViewButton active={view === 'fast'} disabled={!selectedModule.files.fast} icon={Gauge} label="Fast" onClick={() => setView('fast')} />
          <ViewButton active={view === 'ultra'} disabled={!selectedModule.files.ultra} icon={Zap} label="Ultra" onClick={() => setView('ultra')} />
          <ViewButton active={view === 'diagrams'} disabled={!selectedModule.files.diagrams} icon={ChartNoAxesCombined} label="Diagram" onClick={() => setView('diagrams')} />
          <ViewButton active={view === 'quiz'} disabled={!selectedModule.files.quiz} icon={CircleHelp} label="Quiz" onClick={() => setView('quiz')} />
          {selectedModule.resources.length > 0 && (
            <ViewButton active={view === 'resource'} icon={FileText} label="Tambahan" onClick={() => setView('resource')} />
          )}
        </div>

        {view === 'resource' && (
          <label className="java-file-select">
            <span>Materi tambahan</span>
            <select value={resourcePath ?? ''} onChange={(event) => setResourcePath(event.target.value)}>
              {selectedModule.resources.map((resource) => (
                <option key={resource.path} value={resource.path}>{resource.title}</option>
              ))}
            </select>
          </label>
        )}

        {loading && <div className="java-status"><LoaderCircle className="spin" size={20} /> Memuat materi…</div>}
        {!loading && error && <div className="java-status error"><AlertTriangle size={20} /> {error}</div>}
        {!loading && !error && <MarkdownContent source={content} renderMermaid={view === 'diagrams'} />}

        <footer className="java-attribution">
          Materi bersumber dari{' '}
          <a href={manifest.source.url} target="_blank" rel="noreferrer">{manifest.source.title} <ExternalLink size={13} /></a>
          {' '}oleh {manifest.source.creator}, tersedia berdasarkan <a href={manifest.source.licenseUrl} target="_blank" rel="noreferrer">{manifest.source.license}</a>.
        </footer>
      </section>

      <section className="java-module-pagination card-lite">
        <button disabled={!previousModule} onClick={() => previousModule && selectModule(previousModule.id)}>
          <ChevronLeft size={16} />
          <span><small>Sebelumnya</small>{previousModule?.title ?? 'Awal kurikulum'}</span>
        </button>
        <button disabled={!nextModule} onClick={() => nextModule && selectModule(nextModule.id)}>
          <span><small>Berikutnya</small>{nextModule?.title ?? 'Kurikulum selesai'}</span>
          <ChevronRight size={16} />
        </button>
      </section>
    </>
  );
}
