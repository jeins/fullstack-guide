import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileCode2,
  LoaderCircle,
} from 'lucide-react';

const MANIFEST_URL = '/api/react-guide/manifest';
const questionUrl = (questionId) => `/api/react-guide/question?id=${encodeURIComponent(questionId)}`;
const fileUrl = (filePath) => `/api/react-guide/file?path=${encodeURIComponent(filePath)}`;

export function useReactGuide() {
  const [manifest, setManifest] = useState(null);
  const [questionId, setQuestionId] = useState(null);
  const [view, setView] = useState('lesson');
  const [exercisePath, setExercisePath] = useState(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch(MANIFEST_URL)
      .then((response) => {
        if (!response.ok) throw new Error('Katalog materi React tidak dapat dibaca.');
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        setManifest(data);
        setQuestionId(data.questions[0]?.id ?? null);
        setExercisePath(data.exercises[0]?.path ?? null);
        setLoading(false);
      })
      .catch((reason) => {
        if (cancelled) return;
        setError(reason.message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const selectedQuestion = useMemo(
    () => manifest?.questions.find((question) => question.id === questionId) ?? manifest?.questions[0] ?? null,
    [manifest, questionId],
  );

  useEffect(() => {
    const activeUrl = view === 'exercise' ? fileUrl(exercisePath) : questionUrl(selectedQuestion?.id);
    if ((view === 'exercise' && !exercisePath) || (view === 'lesson' && !selectedQuestion)) {
      setContent('');
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch(activeUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Materi React tidak dapat dibaca.');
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
  }, [exercisePath, selectedQuestion, view]);

  const selectQuestion = (nextQuestionId) => {
    setQuestionId(nextQuestionId);
    setView('lesson');
  };

  const restoreState = (state) => {
    if (!manifest || !state) return false;
    const targetQuestion = manifest.questions.find((question) => question.id === state.questionId);
    if (!targetQuestion) return false;

    setQuestionId(targetQuestion.id);
    if (state.view === 'exercise' && manifest.exercises.some((exercise) => exercise.path === state.path)) {
      setExercisePath(state.path);
      setView('exercise');
    } else {
      setView('lesson');
    }
    return true;
  };

  return {
    manifest,
    selectedQuestion,
    view,
    exercisePath,
    content,
    loading,
    error,
    setView,
    setExercisePath,
    selectQuestion,
    restoreState,
  };
}

export function ReactSidebar({ guide, query, onNavigate }) {
  const { manifest, selectedQuestion, selectQuestion } = guide;
  if (!manifest) return <div className="empty-mini">Memuat katalog React…</div>;

  const term = query.trim().toLowerCase();
  const visibleQuestions = manifest.questions.filter((question) => (
    !term || question.title.toLowerCase().includes(term)
  ));

  return (
    <div className="java-nav react-nav">
      {manifest.categories.map((category) => {
        const questions = visibleQuestions.filter((question) => question.categoryId === category.id);
        if (!questions.length) return null;
        const isCurrentCategory = questions.some((question) => question.id === selectedQuestion?.id);
        return (
          <details className="java-nav-group" key={category.id} open={isCurrentCategory || Boolean(term)}>
            <summary>
              <span>{category.title}</span>
              <small>{questions.length}</small>
            </summary>
            <div className="java-nav-modules">
              {questions.map((question) => (
                <button
                  type="button"
                  key={question.id}
                  className={`java-nav-module react-nav-question ${question.id === selectedQuestion?.id ? 'active' : ''}`}
                  onClick={() => {
                    selectQuestion(question.id);
                    onNavigate();
                  }}
                >
                  <span>{question.id.slice(1)}</span>
                  <strong>{question.title}</strong>
                </button>
              ))}
            </div>
          </details>
        );
      })}
      {!visibleQuestions.length && <div className="empty-mini">Topik React tidak ditemukan.</div>}
    </div>
  );
}

function MarkdownContent({ source }) {
  const [html, setHtml] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([import('dompurify'), import('marked')]).then(([domPurifyModule, markedModule]) => {
      if (cancelled) return;
      const container = document.createElement('div');
      container.innerHTML = markedModule.marked.parse(source, { gfm: true });
      container.querySelectorAll('img').forEach((image) => {
        const sourcePath = image.getAttribute('src')?.replace(/^\.\//, '');
        if (sourcePath?.startsWith('images/')) {
          image.setAttribute('src', `/api/react-guide/asset?path=${encodeURIComponent(sourcePath)}`);
          image.setAttribute('loading', 'lazy');
        }
      });
      setHtml(domPurifyModule.default.sanitize(container.innerHTML));
    });
    return () => { cancelled = true; };
  }, [source]);

  return <div className="java-markdown react-markdown" dangerouslySetInnerHTML={{ __html: html }} />;
}

export function ReactContent({ guide }) {
  const {
    manifest,
    selectedQuestion,
    view,
    exercisePath,
    content,
    loading,
    error,
    setView,
    setExercisePath,
    selectQuestion,
  } = guide;

  if (!manifest || !selectedQuestion) {
    return (
      <section className="card java-status">
        {error ? <AlertTriangle size={22} /> : <LoaderCircle className="spin" size={22} />}
        <p>{error || 'Memuat materi React dari folder lokal…'}</p>
      </section>
    );
  }

  const category = manifest.categories.find((item) => item.id === selectedQuestion.categoryId);
  const questionIndex = manifest.questions.findIndex((question) => question.id === selectedQuestion.id);
  const previousQuestion = manifest.questions[questionIndex - 1];
  const nextQuestion = manifest.questions[questionIndex + 1];

  return (
    <>
      <section className="card java-article react-article">
        <div className="meta">
          <span className="badge">Topik {selectedQuestion.id.slice(1)}</span>
          <span className="badge mobile-hide">{category?.title}</span>
          <span className="badge">React 18/19</span>
        </div>

        <h3>{selectedQuestion.title}</h3>
        <p className="short-desc">
          {questionIndex + 1} dari {manifest.questions.length} Q&amp;A · {manifest.exercises.length} file latihan tersedia
        </p>

        <div className="java-view-tabs react-view-tabs" role="tablist" aria-label="Jenis konten React">
          <button className={view === 'lesson' ? 'active' : ''} onClick={() => setView('lesson')}><BookOpen size={16} /> Materi</button>
          <button className={view === 'exercise' ? 'active' : ''} onClick={() => setView('exercise')}><FileCode2 size={16} /> Latihan</button>
        </div>

        {view === 'exercise' && (
          <label className="java-file-select">
            <span>File latihan</span>
            <select value={exercisePath ?? ''} onChange={(event) => setExercisePath(event.target.value)}>
              {manifest.exercises.map((exercise) => (
                <option key={exercise.path} value={exercise.path}>{exercise.title}</option>
              ))}
            </select>
          </label>
        )}

        {loading && <div className="java-status"><LoaderCircle className="spin" size={20} /> Memuat file…</div>}
        {!loading && error && <div className="java-status error"><AlertTriangle size={20} /> {error}</div>}
        {!loading && !error && view === 'lesson' && <MarkdownContent source={content} />}
        {!loading && !error && view === 'exercise' && (
          <div className="code-block java-source-code">
            <div className="code-head"><span>{exercisePath?.split('/').at(-1)}</span></div>
            <pre><code>{content}</code></pre>
          </div>
        )}

        <footer className="java-attribution">
          Materi bersumber dari{' '}
          <a href={manifest.source.url} target="_blank" rel="noreferrer">{manifest.source.title} <ExternalLink size={13} /></a>
          {' '}oleh {manifest.source.creator}, tersedia berdasarkan <a href={manifest.source.licenseUrl} target="_blank" rel="noreferrer">{manifest.source.license}</a>.
        </footer>
      </section>

      <section className="java-module-pagination card-lite">
        <button disabled={!previousQuestion} onClick={() => previousQuestion && selectQuestion(previousQuestion.id)}>
          <ChevronLeft size={16} />
          <span><small>Sebelumnya</small>{previousQuestion?.title ?? 'Awal kurikulum'}</span>
        </button>
        <button disabled={!nextQuestion} onClick={() => nextQuestion && selectQuestion(nextQuestion.id)}>
          <span><small>Berikutnya</small>{nextQuestion?.title ?? 'Kurikulum selesai'}</span>
          <ChevronRight size={16} />
        </button>
      </section>
    </>
  );
}
