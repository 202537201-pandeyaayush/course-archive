import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Route, Routes, useParams } from 'react-router-dom';
import useFetch from './hooks/useFetch.js';
import './week14_1.css';

const USERNAME = '202537201-pandeyaayush';

function Loading({ label = 'Loading...' }) {
  return <div className="api-state loading" role="status"><span />{label}</div>;
}

function ErrorState({ error }) {
  return <div className="api-state error" role="alert">{error}</div>;
}

function Profile() {
  const { data, loading, error } = useFetch(`https://api.github.com/users/${USERNAME}`);

  if (loading) return <Loading label="Loading GitHub profile..." />;
  if (error) return <ErrorState error={error} />;
  if (!data) return null;

  return (
    <article className="profile-card">
      <img src={data.avatar_url} alt={`${data.login} GitHub avatar`} />
      <div>
        <p className="eyebrow">GITHUB PROFILE</p>
        <h2>{data.name || data.login}</h2>
        <p>{data.bio || 'Building interfaces and learning new things.'}</p>
        <dl>
          <div><dt>{data.followers}</dt><dd>followers</dd></div>
          <div><dt>{data.public_repos}</dt><dd>repos</dd></div>
          <div><dt>{data.following}</dt><dd>following</dd></div>
        </dl>
      </div>
    </article>
  );
}

function Projects() {
  const [filter, setFilter] = useState('All');
  const url = `https://api.github.com/users/${USERNAME}/repos?sort=updated&per_page=10`;
  const { data, loading, error } = useFetch(url);
  const repos = Array.isArray(data)
    ? data.filter((repo) => filter === 'All' || repo.language === filter)
    : [];

  return (
    <section className="portfolio-api" aria-labelledby="projects-title">
      <div className="portfolio-toolbar">
        <div>
          <p className="eyebrow">LIVE GITHUB DATA</p>
          <h2 id="projects-title">Projects</h2>
        </div>
        <div className="filters" aria-label="Filter repositories by language">
          {['All', 'JavaScript', 'CSS', 'Python'].map((language) => (
            <button
              type="button"
              key={language}
              className={filter === language ? 'active' : ''}
              onClick={() => setFilter(language)}
              aria-pressed={filter === language}
            >
              {language}
            </button>
          ))}
        </div>
      </div>
      {loading && <Loading label="Loading repositories..." />}
      {error && <ErrorState error={error} />}
      {!loading && !error && (
        repos.length ? (
          <div className="repo-grid">
            {repos.map((repo) => (
              <article className="repo-card" key={repo.id}>
                <div className="repo-card-top">
                  {repo.language && <span className="language-badge">{repo.language}</span>}
                  <span>{repo.stargazers_count} ★ · {repo.forks_count} forks</span>
                </div>
                <h3>{repo.name}</h3>
                <p>{repo.description || 'No description added.'}</p>
                {repo.topics?.length > 0 && (
                  <div className="topics">{repo.topics.slice(0, 4).map((topic) => <span key={topic}>{topic}</span>)}</div>
                )}
                <div className="repo-links">
                  <Link to={`/projects/${encodeURIComponent(repo.name)}`}>View details</Link>
                  <a href={repo.html_url} target="_blank" rel="noreferrer">GitHub ↗</a>
                  {repo.homepage && <a href={repo.homepage} target="_blank" rel="noreferrer">Live demo ↗</a>}
                </div>
              </article>
            ))}
          </div>
        ) : <p className="api-empty">No {filter === 'All' ? '' : filter + ' '}repositories found.</p>
      )}
    </section>
  );
}

function RepoDetail() {
  const { name } = useParams();
  const repoName = decodeURIComponent(name);
  const repoUrl = `https://api.github.com/repos/${USERNAME}/${repoName}`;
  const commitsUrl = `${repoUrl}/commits?per_page=5`;
  const repoRequest = useFetch(repoUrl);
  const commitsRequest = useFetch(commitsUrl);

  if (repoRequest.loading) return <Loading label="Loading repository..." />;
  if (repoRequest.error) return <ErrorState error={repoRequest.error} />;
  if (!repoRequest.data) return null;

  const repo = repoRequest.data;
  return (
    <section className="repo-detail">
      <Link className="back-link" to="/projects">← All projects</Link>
      <p className="eyebrow">REPOSITORY DETAIL</p>
      <h2>{repo.full_name}</h2>
      <p className="detail-description">{repo.description || 'No description added.'}</p>
      <div className="detail-stats">
        <span>{repo.language || 'Unknown'} language</span>
        <span>{repo.stargazers_count} stars</span>
        <span>{repo.forks_count} forks</span>
        <span>{repo.open_issues_count} open issues</span>
      </div>
      <div className="detail-links">
        <a href={repo.html_url} target="_blank" rel="noreferrer">Open on GitHub ↗</a>
        {repo.homepage && <a href={repo.homepage} target="_blank" rel="noreferrer">View live demo ↗</a>}
      </div>
      <h3>Recent commits</h3>
      {commitsRequest.loading && <Loading label="Loading commits..." />}
      {commitsRequest.error && <ErrorState error={commitsRequest.error} />}
      {Array.isArray(commitsRequest.data) && (
        <ol className="commit-list">
          {commitsRequest.data.map((commit) => (
            <li key={commit.sha}>
              <code>{commit.sha.slice(0, 7)}</code>
              <span>{commit.commit.message.split('\n')[0]}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function PortfolioDemo() {
  return (
    <section className="portfolio-demo" aria-label="Live GitHub portfolio demo">
      <Profile />
      <Routes>
        <Route path="/" element={<Projects />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:name" element={<RepoDetail />} />
      </Routes>
    </section>
  );
}

function App() {
  return (
    <HashRouter>
      <div className="page-shell">
        <header className="site-header">
          <a className="wordmark" href="../../index.html" aria-label="Coursework home">AP<span>.</span></a>
          <nav aria-label="Page navigation">
            <a href="#lesson">Lesson</a>
            <a href="#states">States</a>
            <Link to="/projects">Portfolio</Link>
          </nav>
          <a className="header-link" href="../../index.html">Coursework <span aria-hidden="true">↗</span></a>
        </header>

        <main id="main-content">
          <section className="lesson-hero" aria-labelledby="lesson-title" id="lesson">
            <p className="eyebrow">WEEK 14_1 <span>/</span> API INTEGRATION WITH REACT</p>
            <h1 id="lesson-title">Real data.<br /><em>Real screens.</em></h1>
            <p className="lesson-intro">Connect React components to REST APIs with fetch, loading and error states, safe response validation, cleanup, and reusable hooks.</p>
            <p className="student-byline">Aayush Pandey <span>·</span> Student ID 202537201 · Computer Science · Gachon University</p>
            <div className="render-flow" aria-label="API data flow">
              <span><b>1</b> Component</span><i>→</i>
              <span><b>2</b> fetch()</span><i>→</i>
              <span><b>3</b> JSON</span><i>→</i>
              <span><b>4</b> Screen</span>
            </div>
          </section>

          <section className="section" id="states" aria-labelledby="states-title">
            <div className="section-heading">
              <div><p className="eyebrow">THE THREE-STATE PATTERN</p><h2 id="states-title">Always handle the request.</h2></div>
              <p className="section-note">A request can be loading, successful, or failed. Render explicitly for each state.</p>
            </div>
            <div className="state-grid">
              <article><span>01</span><h3>Loading</h3><pre><code>{`setLoading(true)\nsetError(null)`}</code></pre></article>
              <article><span>02</span><h3>Success</h3><pre><code>{`if (!response.ok) throw\nsetData(await response.json())`}</code></pre></article>
              <article><span>03</span><h3>Error</h3><pre><code>{`catch (error)\nsetError(error.message)`}</code></pre></article>
            </div>
          </section>

          <section className="section resource-section" aria-labelledby="fetch-title">
            <div className="section-heading">
              <div><p className="eyebrow">CUSTOM HOOK</p><h2 id="fetch-title">Reuse fetch once.</h2></div>
              <p className="section-note">The <code>useFetch</code> hook adds <code>res.ok</code> checks and abort cleanup for every URL.</p>
            </div>
            <div className="code-example">
              <pre><code>{`function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then(setData)
      .catch(err => err.name !== 'AbortError' && setError(err.message));

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}`}</code></pre>
            </div>
          </section>

          <section className="section safety-section" aria-labelledby="safety-title">
            <div className="section-heading">
              <div><p className="eyebrow">RATE LIMITS · CORS · SECRETS</p><h2 id="safety-title">Use APIs safely.</h2></div>
            </div>
            <div className="safety-grid">
              <article><b>Response validation</b><p>A 404 or 500 still resolves from <code>fetch()</code>. Check <code>response.ok</code> before parsing JSON.</p></article>
              <article><b>Rate limits</b><p>GitHub commonly returns 403 or 429 when requests exceed the limit. Cache results, debounce input, and avoid unnecessary refetches.</p></article>
              <article><b>CORS</b><p>The browser blocks missing CORS headers. A third-party API may require a server proxy or may need to allow your origin.</p></article>
              <article><b>Secrets</b><p>Never place paid API keys in <code>VITE_</code> or <code>REACT_APP_</code> variables. Browser variables become public bundle text.</p></article>
            </div>
          </section>

          <PortfolioDemo />

          <section className="takeaways" aria-labelledby="takeaway-title">
            <p className="eyebrow">KEY TAKEAWAYS</p>
            <h2 id="takeaway-title">Six rules for API integration</h2>
            <ol>
              <li><b>01</b><span>GET reads, POST creates, PATCH updates, DELETE removes.</span></li>
              <li><b>02</b><span>Handle loading, error, and data states.</span></li>
              <li><b>03</b><span>Check <code>response.ok</code>; fetch does not reject for 4xx.</span></li>
              <li><b>04</b><span>Abort stale requests when URLs or components change.</span></li>
              <li><b>05</b><span>Use <code>useParams</code> to turn routes into API URLs.</span></li>
              <li><b>06</b><span>Keep secrets on a backend, never in browser code.</span></li>
            </ol>
          </section>
        </main>

        <footer className="site-footer">
          <a href="../../index.html">Coursework home <span aria-hidden="true">↑</span></a>
          <a href="../../week14_2/index.html">Week 14_2 · Grade calculator <span aria-hidden="true">↗</span></a>
          <span>Aayush Pandey · ID 202537201</span>
        </footer>
      </div>
    </HashRouter>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode><App /></StrictMode>,
);
