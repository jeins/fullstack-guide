import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'

const allowedHosts = (process.env.API_GUIDE_ALLOWED_HOSTS ?? '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean)

const javaSourceRoot = path.resolve(
  process.env.JAVA_GUIDE_SOURCE ?? '/root/Claude-senior-java-engineer',
)

const reactSourceRoot = path.resolve(
  process.env.REACT_GUIDE_SOURCE ?? '/root/reactjs-interview-questions',
)

const awsSourceRoot = path.resolve(
  process.env.AWS_GUIDE_SOURCE ?? '/root/AWS-Certified-Solutions-Architect-Associate-SAA-C03',
)
const publicRoot = path.resolve('public')
const booksPublicPath = '/books/AI-Book-Learning/books'
const booksRoot = path.join(publicRoot, booksPublicPath)
const bookIdPattern = /^[a-z0-9][a-z0-9_-]*(?: +[a-z0-9_-]+)*$/i
const bookChapterPattern = /^\d+-[^/\\\0]+\.md$/i
const bookIndexNames = ['README.md', 'index.md']
const bookInteractiveName = 'rangkuman-interaktif.html'

function createBooksManifest() {
  if (!existsSync(booksRoot)) return { books: [] }
  const books = readdirSync(booksRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && bookIdPattern.test(entry.name))
    .map((entry) => {
      const root = resolveBookOutput(entry.name)
      if (!root) return null
      const files = readdirSync(root, { withFileTypes: true })
        .filter((file) => file.isFile())
        .map((file) => file.name)
      const indexPath = bookIndexNames.find((name) => files.includes(name)) ?? null
      const hasInteractive = files.includes(bookInteractiveName)
      const chapters = files.filter((name) => bookChapterPattern.test(name))
        .map((name) => {
          const filePath = path.join(root, name)
          return {
            path: name,
            title: extractTitle(filePath, name.replace(/\.md$/i, '').replace(/[-_]/g, ' ')),
            headings: readFileSync(filePath, 'utf8').match(/^#{1,3}\s+.+$/gm)?.join(' ') ?? '',
          }
        })
        .sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }))
      if (!indexPath && !hasInteractive && !chapters.length) return null
      return {
        id: entry.name,
        title: indexPath ? extractTitle(path.join(root, indexPath), entry.name) : entry.name,
        indexPath,
        hasInteractive,
        outputUrl: `${booksPublicPath}/${encodeURIComponent(entry.name)}/output/`,
        chapters,
      }
    })
    .filter(Boolean)
  return { books }
}

function resolveBookOutput(bookId) {
  if (!bookIdPattern.test(bookId ?? '')) return null
  const root = path.join(booksRoot, bookId, 'output')
  if (!existsSync(root) || !statSync(root).isDirectory()) return null
  const realRoot = realpathSync(root)
  const expectedRoot = path.join(realpathSync(booksRoot), bookId, 'output')
  return path.relative(expectedRoot, realRoot) === '' ? realRoot : null
}

function isBookMarkdown(fileName) {
  return bookIndexNames.includes(fileName) || bookChapterPattern.test(fileName ?? '')
}

function resolveBookFile(bookId, fileName) {
  if (!isBookMarkdown(fileName)) return null
  const root = resolveBookOutput(bookId)
  if (!root) return null
  const candidate = path.join(root, fileName)
  if (!existsSync(candidate) || !statSync(candidate).isFile()) return null
  const realCandidate = realpathSync(candidate)
  return path.dirname(realCandidate) === root ? realCandidate : null
}

const readingStateFile = path.resolve(
  process.env.API_GUIDE_READING_STATE_FILE
    ?? path.join(process.env.XDG_STATE_HOME ?? '/root/.local/state', 'api-guide', 'reading-state.json'),
)

const javaCategories = [
  { id: 'fundamentals', title: 'Java Fundamentals', from: 1, to: 5 },
  { id: 'oop', title: 'Object-Oriented Java', from: 6, to: 10 },
  { id: 'exceptions', title: 'Exception Handling', from: 11, to: 12 },
  { id: 'functional', title: 'Functional Java & Streams', from: 13, to: 16 },
  { id: 'memory-model', title: 'Java Memory Model', from: 17, to: 19 },
  { id: 'concurrency', title: 'Concurrency & Virtual Threads', from: 20, to: 26 },
  { id: 'modern-java', title: 'Modern Java 8–21', from: 27, to: 30 },
  { id: 'principles', title: 'Engineering Principles', from: 31, to: 35 },
  { id: 'patterns', title: 'Design Patterns', from: 36, to: 38 },
  { id: 'production', title: 'JVM & Production Java', from: 39, to: 45 },
]

const reactCategoryMeta = {
  'Core React': { id: 'core', title: 'Core React' },
  'React Router': { id: 'router', title: 'React Router' },
  'React Internationalization': { id: 'i18n', title: 'Internationalization' },
  'React Testing': { id: 'testing', title: 'Testing' },
  'React Redux': { id: 'redux', title: 'Redux & State Management' },
  'React Native': { id: 'native', title: 'React Native' },
  'React supported libraries & Integration': { id: 'integration', title: 'Libraries & Integration' },
  Miscellaneous: { id: 'advanced', title: 'Advanced & Miscellaneous' },
  'Modern React Features (React 18/19)': { id: 'modern', title: 'Modern React 18/19' },
  'Old Q&A': { id: 'legacy', title: 'Legacy Q&A' },
}

const awsCategories = [
  { id: 'foundations', title: 'Fondasi AWS', from: 1, to: 2 },
  { id: 'infrastructure-data', title: 'Compute, Storage & Database', from: 3, to: 5 },
  { id: 'network-security', title: 'Networking & Security', from: 6, to: 7 },
  { id: 'operations', title: 'Integration, Monitoring & Migration', from: 8, to: 10 },
  { id: 'architecture-cost', title: 'Analytics, Architecture & Cost', from: 11, to: 13 },
  { id: 'exam-prep', title: 'Practice & Exam Prep', from: 14, to: 14 },
]

const awsPrimaryFiles = {
  full: 'README.md',
  fast: 'FAST-LEARN.md',
  ultra: 'ULTRA-FAST-LEARN.md',
  diagrams: 'DIAGRAMS.md',
  quiz: 'PRACTICE-QUESTIONS.md',
}

function extractTitle(filePath, fallback) {
  if (!existsSync(filePath)) return fallback
  const match = readFileSync(filePath, 'utf8').match(/^#\s+(.+)$/m)
  return match?.[1]?.replace(/^\d+(?:\.\d+)*\.?\s*/, '').trim() || fallback
}

function listFiles(root, extension) {
  if (!existsSync(root)) return []
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
    .map((entry) => path.relative(javaSourceRoot, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }))
}

function createJavaManifest() {
  if (!existsSync(javaSourceRoot)) {
    throw new Error(`Java guide source is unavailable: ${javaSourceRoot}`)
  }
  const modules = readdirSync(javaSourceRoot, { withFileTypes: true })
    .filter((entry) => {
      const number = Number(entry.name.slice(0, 2))
      return entry.isDirectory() && /^\d{2}-/.test(entry.name) && number >= 1 && number <= 45
    })
    .map((entry) => {
      const number = Number(entry.name.slice(0, 2))
      const moduleRoot = path.join(javaSourceRoot, entry.name)
      const overviewPath = `${entry.name}/README.md`
      const lessons = readdirSync(moduleRoot)
        .filter((name) => /^README_.+\.md$/.test(name))
        .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }))
        .map((name) => ({
          path: `${entry.name}/${name}`,
          title: extractTitle(path.join(moduleRoot, name), name.replace(/^README_|\.md$/g, '')),
        }))
      const category = javaCategories.find((item) => number >= item.from && number <= item.to)
      const wordCount = lessons.reduce((total, lesson) => {
        const filePath = path.join(javaSourceRoot, lesson.path)
        return total + readFileSync(filePath, 'utf8').trim().split(/\s+/).length
      }, 0)

      return {
        id: `J${String(number).padStart(2, '0')}`,
        number,
        slug: entry.name,
        title: extractTitle(path.join(moduleRoot, 'README.md'), entry.name.replace(/^\d{2}-/, '')),
        categoryId: category?.id ?? 'other',
        overviewPath,
        lessons,
        examples: listFiles(path.join(moduleRoot, 'src/main'), '.java'),
        tests: listFiles(path.join(moduleRoot, 'src/test'), '.java'),
        wordCount,
        readingMinutes: Math.max(1, Math.round(wordCount / 220)),
      }
    })
    .sort((left, right) => left.number - right.number)

  return {
    generatedAt: new Date().toISOString(),
    source: {
      title: 'Claude Senior Java Engineer',
      creator: 'msorkhpar',
      url: 'https://github.com/msorkhpar/Claude-senior-java-engineer',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
    categories: javaCategories.map(({ from, to, ...category }) => ({
      ...category,
      modules: modules.filter((module) => module.categoryId === category.id).map((module) => module.id),
    })),
    modules,
  }
}

function parseReactQuestions() {
  const readmePath = path.join(reactSourceRoot, 'README.md')
  if (!existsSync(readmePath)) throw new Error(`React guide source is unavailable: ${reactSourceRoot}`)

  const lines = readFileSync(readmePath, 'utf8').split(/\r?\n/)
  const questions = []
  let section = null

  lines.forEach((line, lineIndex) => {
    const sectionMatch = line.match(/^##\s+(.+?)\s*$/)
    if (sectionMatch) section = sectionMatch[1]

    const questionMatch = line.match(/^\s*(\d+)\.\s+###\s+(.+?)\s*$/)
    const category = section ? reactCategoryMeta[section] : null
    if (!questionMatch || !category) return

    questions.push({
      id: `R${String(questions.length + 1).padStart(3, '0')}`,
      number: Number(questionMatch[1]),
      title: questionMatch[2].replace(/<[^>]+>/g, '').trim(),
      categoryId: category.id,
      startLine: lineIndex,
    })
  })

  return { lines, questions }
}

function listReactExercises() {
  const roots = [
    path.join(reactSourceRoot, 'coding-exercise/src/exercises'),
    path.join(reactSourceRoot, 'coding-hooks/src/hooks'),
  ]
  const allowed = /\.(?:js|jsx|ts|tsx)$/

  return roots.flatMap((root) => {
    if (!existsSync(root)) return []
    return readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && allowed.test(entry.name) && !entry.parentPath.includes('__template__'))
      .map((entry) => {
        const absolutePath = path.join(entry.parentPath, entry.name)
        const relativePath = path.relative(reactSourceRoot, absolutePath).split(path.sep).join('/')
        return {
          path: relativePath,
          title: relativePath
            .replace(/^coding-(?:exercise\/src\/exercises|hooks\/src\/hooks)\//, '')
            .replace(/\.(?:js|jsx|ts|tsx)$/, '')
            .replace(/[\/_-]+/g, ' '),
        }
      })
  }).sort((left, right) => left.path.localeCompare(right.path, undefined, { numeric: true }))
}

function createReactManifest() {
  const { questions } = parseReactQuestions()
  const categories = Object.values(reactCategoryMeta).map((category) => ({
    ...category,
    questions: questions.filter((question) => question.categoryId === category.id).map((question) => question.id),
  }))

  return {
    generatedAt: new Date().toISOString(),
    source: {
      title: 'React Interview Questions & Answers',
      creator: 'Sudheer Jonna and contributors',
      url: 'https://github.com/sudheerj/reactjs-interview-questions',
      license: 'MIT License',
      licenseUrl: 'https://github.com/sudheerj/reactjs-interview-questions/blob/master/LICENSE',
    },
    categories,
    questions: questions.map(({ startLine, ...question }) => question),
    exercises: listReactExercises(),
  }
}

function createAwsManifest() {
  if (!existsSync(awsSourceRoot)) {
    throw new Error(`AWS guide source is unavailable: ${awsSourceRoot}`)
  }

  const modules = readdirSync(awsSourceRoot, { withFileTypes: true })
    .filter((entry) => {
      const number = Number(entry.name.slice(0, 2))
      return entry.isDirectory() && /^\d{2}-/.test(entry.name) && number >= 1 && number <= 14
    })
    .map((entry) => {
      const number = Number(entry.name.slice(0, 2))
      const moduleRoot = path.join(awsSourceRoot, entry.name)
      const category = awsCategories.find((item) => number >= item.from && number <= item.to)
      const files = Object.fromEntries(
        Object.entries(awsPrimaryFiles).map(([view, fileName]) => {
          const relativePath = `${entry.name}/${fileName}`
          return [view, existsSync(path.join(moduleRoot, fileName)) ? relativePath : null]
        }),
      )
      const primaryNames = new Set(Object.values(awsPrimaryFiles))
      const resources = readdirSync(moduleRoot)
        .filter((name) => name.endsWith('.md') && !primaryNames.has(name))
        .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }))
        .map((name) => ({
          path: `${entry.name}/${name}`,
          title: extractTitle(path.join(moduleRoot, name), name.replace(/\.md$/, '').replace(/-/g, ' ')),
        }))
      const readablePaths = [...Object.values(files).filter(Boolean), ...resources.map((resource) => resource.path)]
      const wordCount = readablePaths.reduce((total, relativePath) => (
        total + readFileSync(path.join(awsSourceRoot, relativePath), 'utf8').trim().split(/\s+/).length
      ), 0)
      const rawTitle = extractTitle(path.join(moduleRoot, 'README.md'), entry.name.replace(/^\d{2}-/, ''))

      return {
        id: `A${String(number).padStart(2, '0')}`,
        number,
        slug: entry.name,
        title: rawTitle.replace(/^Module\s+\d+:\s*/i, '').trim(),
        categoryId: category?.id ?? 'other',
        files,
        resources,
        wordCount,
        readingMinutes: Math.max(1, Math.round(wordCount / 220)),
      }
    })
    .sort((left, right) => left.number - right.number)

  return {
    generatedAt: new Date().toISOString(),
    source: {
      title: 'AWS Certified Solutions Architect Associate SAA-C03 Study Guide',
      creator: 'ChathurangaVKD and contributors',
      url: 'https://github.com/ChathurangaVKD/AWS-Certified-Solutions-Architect-Associate-SAA-C03',
      license: 'MIT License',
      licenseUrl: 'https://github.com/ChathurangaVKD/AWS-Certified-Solutions-Architect-Associate-SAA-C03/blob/main/LICENSE',
    },
    categories: awsCategories.map(({ from, to, ...category }) => ({
      ...category,
      modules: modules.filter((module) => module.categoryId === category.id).map((module) => module.id),
    })),
    modules,
  }
}

function getReactQuestion(questionId) {
  const { lines, questions } = parseReactQuestions()
  const questionIndex = questions.findIndex((question) => question.id === questionId)
  if (questionIndex < 0) return null

  const question = questions[questionIndex]
  const nextQuestion = questions[questionIndex + 1]
  let endLine = nextQuestion?.startLine ?? lines.length
  for (let index = question.startLine + 1; index < endLine; index += 1) {
    if (/^##\s+/.test(lines[index])) {
      endLine = index
      break
    }
  }

  const content = lines
    .slice(question.startLine, endLine)
    .map((line, index) => (index === 0 ? `# ${question.title}` : line.replace(/^ {1,4}/, '')))
    .filter((line) => !/Back to Top/i.test(line))
    .join('\n')
    .trim()

  return { question, content }
}

function resolveReactFile(relativePath, extensions) {
  if (!relativePath || path.isAbsolute(relativePath) || !extensions.test(relativePath)) return null
  if (!existsSync(reactSourceRoot)) return null
  const candidate = path.resolve(reactSourceRoot, relativePath)
  if (!existsSync(candidate) || !statSync(candidate).isFile()) return null
  const realRoot = realpathSync(reactSourceRoot)
  const realCandidate = realpathSync(candidate)
  return realCandidate.startsWith(`${realRoot}${path.sep}`) ? realCandidate : null
}

function resolveJavaFile(relativePath) {
  if (!relativePath || path.isAbsolute(relativePath) || !/\.(md|java)$/.test(relativePath)) return null
  if (!existsSync(javaSourceRoot)) return null
  const candidate = path.resolve(javaSourceRoot, relativePath)
  if (!existsSync(candidate) || !statSync(candidate).isFile()) return null
  const realRoot = realpathSync(javaSourceRoot)
  const realCandidate = realpathSync(candidate)
  return realCandidate.startsWith(`${realRoot}${path.sep}`) ? realCandidate : null
}

function resolveAwsFile(relativePath) {
  if (!relativePath || path.isAbsolute(relativePath) || !/\.md$/.test(relativePath)) return null
  if (!existsSync(awsSourceRoot)) return null
  const candidate = path.resolve(awsSourceRoot, relativePath)
  if (!existsSync(candidate) || !statSync(candidate).isFile()) return null
  const realRoot = realpathSync(awsSourceRoot)
  const realCandidate = realpathSync(candidate)
  return realCandidate.startsWith(`${realRoot}${path.sep}`) ? realCandidate : null
}

function sanitizeReadingState(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null

  const sectionId = typeof input.sectionId === 'string' && /^[a-z0-9-]{1,64}$/.test(input.sectionId)
    ? input.sectionId
    : null
  const topicId = typeof input.topicId === 'string' && /^[A-Za-z0-9-]{1,16}$/.test(input.topicId)
    ? input.topicId
    : null

  let java = null
  if (input.java && typeof input.java === 'object' && !Array.isArray(input.java)) {
    const moduleId = typeof input.java.moduleId === 'string' && /^J\d{2}$/.test(input.java.moduleId)
      ? input.java.moduleId
      : null
    const view = ['lesson', 'code', 'test'].includes(input.java.view) ? input.java.view : 'lesson'
    const selectedPath = typeof input.java.path === 'string'
      && input.java.path.length <= 512
      && !input.java.path.includes('\0')
      ? input.java.path
      : null
    if (moduleId) java = { moduleId, view, path: selectedPath }
  }

  let react = null
  if (input.react && typeof input.react === 'object' && !Array.isArray(input.react)) {
    const questionId = typeof input.react.questionId === 'string' && /^R\d{3}$/.test(input.react.questionId)
      ? input.react.questionId
      : null
    const view = ['lesson', 'exercise'].includes(input.react.view) ? input.react.view : 'lesson'
    const selectedPath = typeof input.react.path === 'string'
      && input.react.path.length <= 512
      && !input.react.path.includes('\0')
      ? input.react.path
      : null
    if (questionId) react = { questionId, view, path: selectedPath }
  }

  let aws = null
  if (input.aws && typeof input.aws === 'object' && !Array.isArray(input.aws)) {
    const moduleId = typeof input.aws.moduleId === 'string' && /^A\d{2}$/.test(input.aws.moduleId)
      ? input.aws.moduleId
      : null
    const view = ['full', 'fast', 'ultra', 'diagrams', 'quiz', 'resource'].includes(input.aws.view)
      ? input.aws.view
      : 'full'
    const selectedPath = typeof input.aws.path === 'string'
      && input.aws.path.length <= 512
      && !input.aws.path.includes('\0')
      ? input.aws.path
      : null
    if (moduleId) aws = { moduleId, view, path: selectedPath }
  }

  let books = null
  if (input.books && typeof input.books === 'object' && !Array.isArray(input.books)) {
    const bookId = typeof input.books.bookId === 'string' && bookIdPattern.test(input.books.bookId)
      ? input.books.bookId : null
    const page = typeof input.books.page === 'string'
      && (isBookMarkdown(input.books.page) || input.books.page === bookInteractiveName)
      ? input.books.page : null
    if (bookId && page) books = { bookId, page }
  }

  if (!sectionId) return null
  return {
    version: 3,
    sectionId,
    topicId,
    java,
    react,
    aws,
    books,
    updatedAt: new Date().toISOString(),
  }
}

function readReadingState() {
  if (!existsSync(readingStateFile)) return null
  try {
    return sanitizeReadingState(JSON.parse(readFileSync(readingStateFile, 'utf8')))
  } catch {
    return null
  }
}

function writeReadingState(state) {
  mkdirSync(path.dirname(readingStateFile), { recursive: true })
  const temporaryFile = `${readingStateFile}.${process.pid}.tmp`
  writeFileSync(temporaryFile, `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 })
  renameSync(temporaryFile, readingStateFile)
}

function handleReadingState(request, response) {
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')

  if (request.method === 'GET') {
    response.end(JSON.stringify({ state: readReadingState() }))
    return
  }

  if (request.method !== 'PUT') {
    response.statusCode = 405
    response.setHeader('Allow', 'GET, PUT')
    response.end(JSON.stringify({ error: 'Method not allowed' }))
    return
  }

  let body = ''
  request.on('data', (chunk) => {
    body += chunk
    if (body.length > 8192) request.destroy()
  })
  request.on('end', () => {
    try {
      const state = sanitizeReadingState(JSON.parse(body))
      if (!state) {
        response.statusCode = 400
        response.end(JSON.stringify({ error: 'Invalid reading state' }))
        return
      }
      writeReadingState(state)
      response.end(JSON.stringify({ state }))
    } catch {
      response.statusCode = 400
      response.end(JSON.stringify({ error: 'Invalid JSON payload' }))
    }
  })
}

function localGuidePlugin() {
  const middleware = (request, response, next) => {
    const requestUrl = new URL(request.url, 'http://localhost')
    let pathname
    try {
      pathname = decodeURIComponent(requestUrl.pathname)
    } catch {
      return next()
    }
    if (/(?:^|[/\\])\.git(?:[/\\]|$)/i.test(pathname)) {
      response.statusCode = 404
      response.end()
      return
    }
    if (requestUrl.pathname === '/api/books/manifest') {
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(JSON.stringify(createBooksManifest()))
      return
    }
    if (requestUrl.pathname === '/api/books/file') {
      const filePath = resolveBookFile(requestUrl.searchParams.get('book'), requestUrl.searchParams.get('path'))
      if (!filePath) {
        response.statusCode = 404
        response.end('Materi buku tidak ditemukan')
        return
      }
      response.setHeader('Content-Type', 'text/plain; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(readFileSync(filePath, 'utf8'))
      return
    }
    if (requestUrl.pathname === '/api/java-guide/manifest') {
      try {
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.setHeader('Cache-Control', 'no-store')
        response.end(JSON.stringify(createJavaManifest()))
      } catch (error) {
        response.statusCode = 503
        response.end(JSON.stringify({ error: error.message }))
      }
      return
    }
    if (requestUrl.pathname === '/api/java-guide/file') {
      const filePath = resolveJavaFile(requestUrl.searchParams.get('path'))
      if (!filePath) {
        response.statusCode = 404
        response.end('Java guide file not found')
        return
      }
      response.setHeader('Content-Type', 'text/plain; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(readFileSync(filePath, 'utf8'))
      return
    }
    if (requestUrl.pathname === '/api/react-guide/manifest') {
      try {
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.setHeader('Cache-Control', 'no-store')
        response.end(JSON.stringify(createReactManifest()))
      } catch (error) {
        response.statusCode = 503
        response.end(JSON.stringify({ error: error.message }))
      }
      return
    }
    if (requestUrl.pathname === '/api/react-guide/question') {
      const result = getReactQuestion(requestUrl.searchParams.get('id'))
      if (!result) {
        response.statusCode = 404
        response.end('React guide question not found')
        return
      }
      response.setHeader('Content-Type', 'text/plain; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(result.content)
      return
    }
    if (requestUrl.pathname === '/api/react-guide/file') {
      const filePath = resolveReactFile(requestUrl.searchParams.get('path'), /\.(?:js|jsx|ts|tsx)$/)
      if (!filePath) {
        response.statusCode = 404
        response.end('React guide file not found')
        return
      }
      response.setHeader('Content-Type', 'text/plain; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(readFileSync(filePath, 'utf8'))
      return
    }
    if (requestUrl.pathname === '/api/react-guide/asset') {
      const filePath = resolveReactFile(requestUrl.searchParams.get('path'), /\.(?:png|jpe?g|gif|svg|ico)$/i)
      if (!filePath) {
        response.statusCode = 404
        response.end('React guide asset not found')
        return
      }
      const extension = path.extname(filePath).toLowerCase()
      const types = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' }
      response.setHeader('Content-Type', types[extension] ?? 'application/octet-stream')
      response.setHeader('Cache-Control', 'public, max-age=3600')
      response.end(readFileSync(filePath))
      return
    }
    if (requestUrl.pathname === '/api/aws-guide/manifest') {
      try {
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.setHeader('Cache-Control', 'no-store')
        response.end(JSON.stringify(createAwsManifest()))
      } catch (error) {
        response.statusCode = 503
        response.end(JSON.stringify({ error: error.message }))
      }
      return
    }
    if (requestUrl.pathname === '/api/aws-guide/file') {
      const filePath = resolveAwsFile(requestUrl.searchParams.get('path'))
      if (!filePath) {
        response.statusCode = 404
        response.end('AWS guide file not found')
        return
      }
      response.setHeader('Content-Type', 'text/plain; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(readFileSync(filePath, 'utf8'))
      return
    }
    if (requestUrl.pathname === '/api/reading-state') {
      handleReadingState(request, response)
      return
    }
    next()
  }

  return {
    name: 'local-learning-guides',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
    writeBundle({ dir }) {
      // The Books checkout lives under public, alongside its Git metadata.
      cpSync(publicRoot, dir, {
        recursive: true,
        force: false,
        filter: (source) => path.basename(source).toLowerCase() !== '.git',
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localGuidePlugin()],
  build: { copyPublicDir: false },
  server: {
    host: '0.0.0.0',
    port: 1234,
    allowedHosts
  }
})
