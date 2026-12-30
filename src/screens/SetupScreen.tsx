import { Database } from 'lucide-react'

export function SetupScreen() {
  return (
    <>
      <h1 className="page-title">Connect Supabase</h1>
      <div className="state-card state-card--setup">
        <span className="state-card__icon" aria-hidden="true">
          <Database size={22} strokeWidth={1.7} />
        </span>
        <h2 className="state-card__title">Your journal needs a database</h2>
        <p className="state-card__text">
          Add your Supabase project URL and anon key to <code>.env.local</code>, apply the
          included migration, then restart the dev server.
        </p>
        <pre className="setup-code" aria-label="Environment variables">
          <code>{`VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key`}</code>
        </pre>
        <p className="setup-note">
          Hosted project: run <code>npx supabase db push</code> to create the table. Local
          project: run <code>npx supabase start</code>.
        </p>
      </div>
    </>
  )
}
