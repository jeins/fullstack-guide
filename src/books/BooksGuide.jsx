import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';

const manifestUrl = '/api/books/manifest';
const fileUrl = (book, file) => `/api/books/file?book=${encodeURIComponent(book)}&path=${encodeURIComponent(file)}`;

export function useBooksGuide() {
  const [manifest, setManifest] = useState(null);
  const [bookId, setBookId] = useState(null);
  const [page, setPage] = useState('index.md');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetch(manifestUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Katalog buku gagal dimuat.');
        return response.json();
      })
      .then((data) => {
        setManifest(data);
        setBookId(data.books[0]?.id ?? null);
        setLoading(false);
      })
      .catch((reason) => {
        if (reason.name !== 'AbortError') {
          setError(reason.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, []);

  const book = manifest?.books.find((item) => item.id === bookId) ?? manifest?.books[0] ?? null;
  const pages = useMemo(() => book ? [
    ...(book.hasIndex ? [{ path: 'index.md', title: 'Tentang buku' }] : []),
    ...book.chapters,
    ...(book.hasInteractive ? [{ path: 'rangkuman-interaktif.html', title: 'Rangkuman interaktif' }] : []),
  ] : [], [book]);
  const activePage = pages.some((item) => item.path === page) ? page : pages[0]?.path;

  useEffect(() => {
    if (!book || !activePage || activePage.endsWith('.html')) return undefined;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch(fileUrl(book.id, activePage), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Materi buku gagal dimuat.');
        return response.text();
      })
      .then((text) => {
        setContent(text);
        setLoading(false);
      })
      .catch((reason) => {
        if (reason.name !== 'AbortError') {
          setError(reason.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [book?.id, activePage]);

  return {
    manifest, book, pages, page: activePage, content, loading, error,
    selectBook: (id) => { setBookId(id); setPage('index.md'); },
    setPage,
    restoreState: (state) => {
      const target = manifest?.books.find((item) => item.id === state?.bookId);
      if (!target) return;
      const valid = state.page === 'index.md' && target.hasIndex
        || state.page === 'rangkuman-interaktif.html' && target.hasInteractive
        || target.chapters.some((chapter) => chapter.path === state.page);
      setBookId(target.id);
      setPage(valid ? state.page : target.hasIndex ? 'index.md' : target.chapters[0]?.path);
    },
  };
}

export function BooksSidebar({ guide, query, onNavigate }) {
  if (!guide.manifest) return <div className="empty-mini">Memuat katalog buku…</div>;
  const term = query.trim().toLowerCase();
  return <div className="books-nav">
    {guide.manifest.books.map((book) => {
      const pages = [
        ...(book.hasIndex ? [{ path: 'index.md', title: 'Tentang buku' }] : []),
        ...book.chapters,
        ...(book.hasInteractive ? [{ path: 'rangkuman-interaktif.html', title: 'Rangkuman interaktif' }] : []),
      ].filter((item) => !term || `${book.title} ${item.title} ${item.headings ?? ''}`.toLowerCase().includes(term));
      if (!pages.length) return null;
      return <details key={book.id} open={guide.book?.id === book.id || Boolean(term)}>
        <summary>{book.title} <small>{book.chapters.length} bab</small></summary>
        {pages.map((item) => <button key={item.path} className={`nav-item ${guide.book?.id === book.id && guide.page === item.path ? 'active' : ''}`}
          onClick={() => { guide.selectBook(book.id); guide.setPage(item.path); onNavigate(); }}>
          <span className="nav-title">{item.title}</span>
        </button>)}
      </details>;
    })}
    {!guide.manifest.books.length && <div className="empty-mini">Belum ada buku.</div>}
  </div>;
}

function BookMarkdown({ source, book, onNavigate }) {
  const [html, setHtml] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all([import('marked'), import('dompurify')]).then(([markedModule, purifier]) => {
      if (!active) return;
      const body = source.replace(/^---\s*\n[\s\S]*?\n---\s*\n/, '');
      setHtml(purifier.default.sanitize(markedModule.marked.parse(body, { gfm: true })));
    });
    return () => { active = false; };
  }, [source]);
  const handleClick = (event) => {
    const link = event.target.closest('a[href]');
    const href = link?.getAttribute('href');
    if (!href || !/^\d+-.+\.md(?:#.*)?$/i.test(href)) return;
    event.preventDefault();
    onNavigate(href.split('#')[0]);
  };
  return <div className="java-markdown books-markdown" onClick={handleClick}
    ref={(element) => {
      if (!element) return;
      element.querySelectorAll('img[src]').forEach((img) => {
        const src = img.getAttribute('src');
        if (src && !/^(?:https?:|\/|data:)/i.test(src)) img.src = `/books/${encodeURIComponent(book)}/output/${src}`;
      });
    }} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function BooksContent({ guide }) {
  if (!guide.manifest || !guide.book) return <section className="card java-status">
    {guide.error ? <AlertTriangle size={20} /> : <BookOpen size={20} />}
    {guide.error || 'Memuat buku…'}
  </section>;
  const index = guide.pages.findIndex((item) => item.path === guide.page);
  const current = guide.pages[index];
  return <section className="card java-article books-article">
    <div className="meta"><span className="badge">Buku</span><span className="badge">{guide.book.title}</span></div>
    <h3>{current?.title}</h3>
    {guide.page.endsWith('.html')
      ? <iframe className="books-interactive" title={`Rangkuman interaktif ${guide.book.title}`}
          src={`/books/${encodeURIComponent(guide.book.id)}/output/rangkuman-interaktif.html`}
          sandbox="allow-scripts" />
      : guide.loading ? <div className="java-status">Memuat materi…</div>
        : guide.error ? <div className="java-status error">{guide.error}</div>
          : <BookMarkdown source={guide.content} book={guide.book.id} onNavigate={guide.setPage} />}
    <div className="java-module-nav">
      {guide.pages[index - 1] && <button onClick={() => guide.setPage(guide.pages[index - 1].path)}><ChevronLeft size={16} /> {guide.pages[index - 1].title}</button>}
      {guide.pages[index + 1] && <button onClick={() => guide.setPage(guide.pages[index + 1].path)}>{guide.pages[index + 1].title} <ChevronRight size={16} /></button>}
    </div>
  </section>;
}
