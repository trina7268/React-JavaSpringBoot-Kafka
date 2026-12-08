import { FormEvent, useEffect, useState } from 'react';

type Application = { id: number; name: string; description: string | null };
const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export default function App() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [username, setUsername] = useState('appuser');
  const [password, setPassword] = useState('local-dev-password');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function authHeaders(): HeadersInit {
    return { Authorization: `Basic ${btoa(`${username}:${password}`)}` };
  }

  async function loadApplications() {
    const response = await fetch(`${apiUrl}/api/applications`, { headers: authHeaders() });
    if (!response.ok) throw new Error(response.status === 401 ? 'Authentication failed. Check your API credentials.' : 'Could not load applications. Is the API running?');
    setApplications(await response.json() as Application[]);
  }

  useEffect(() => {
    loadApplications().catch((e: Error) => setError(e.message));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`${apiUrl}/api/applications`, {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(response.status === 401 ? 'Authentication failed. Check your API credentials.' : body?.message ?? 'Could not create application.');
      }
      const created = await response.json() as Application;
      setApplications((current) => [created, ...current]);
      setName('');
      setDescription('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unexpected error.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="container">
      <header><p className="eyebrow">APPLICATIONS</p><h1>Application registry</h1><p className="subtitle">Create an application and publish an event for downstream consumers.</p></header>
      <section className="panel">
        <h2>API credentials</h2>
        <div className="credentials">
          <label htmlFor="username">Username</label>
          <input id="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" className="secondary" onClick={() => loadApplications().catch((e: Error) => setError(e.message))}>Connect</button>
        </div>
      </section>
      <section className="panel">
        <h2>Add application</h2>
        <form onSubmit={submit}>
          <label htmlFor="name">Name</label>
          <input id="name" required maxLength={200} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Customer Portal" />
          <label htmlFor="description">Description <span>(optional)</span></label>
          <textarea id="description" maxLength={2000} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this application do?" />
          <button disabled={saving}>{saving ? 'Saving…' : 'Create application'}</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
      </section>
      <section className="applications">
        <h2>Applications <span className="count">{applications.length}</span></h2>
        {applications.length === 0 ? <p className="empty">No applications yet. Add one above to get started.</p> : applications.map((app) => (
          <article className="application" key={app.id}>
            <div><h3>{app.name}</h3><p>{app.description || 'No description provided.'}</p></div>
            <span className="id">#{app.id}</span>
          </article>
        ))}
      </section>
    </main>
  );
}
