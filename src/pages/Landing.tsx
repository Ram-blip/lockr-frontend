import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="relative overflow-hidden">
        <div className="absolute -top-16 right-0 h-48 w-48 rounded-full bg-amber-100/60 blur-3xl" />
        <div className="absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-slate-200/60 blur-3xl" />

        <div className="relative">
          <div className="mb-10">
            <p className="text-xs uppercase tracking-widest text-slate-500">
              Secure, one-time sharing
            </p>
            <h1 className="mt-4 text-3xl sm:text-4xl tracking-[0.1em] text-slate-900">
              Share sensitive secrets that disappear on view.
            </h1>
            <p className="mt-4 text-sm text-slate-600 max-w-2xl">
              LOCKR creates single-use links with strict expiry and view limits.
              Your secret stays encrypted and vanishes after access.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                variant="primary"
                onClick={() => navigate('/create')}
                className="text-xs uppercase tracking-widest"
              >
                Create a Secret
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/create')}
                className="text-xs uppercase tracking-widest"
              >
                Start Free
              </Button>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { label: 'Encrypted', value: 'Client-side key' },
              { label: 'Self-Destruct', value: 'TTL + views' },
              { label: 'Zero Logs', value: 'No recovery' },
            ].map((item) => (
              <div key={item.label} className="border border-slate-200 bg-white p-4">
                <div className="text-xs uppercase tracking-wide text-slate-500">
                  {item.label}
                </div>
                <div className="mt-2 text-sm text-slate-900">{item.value}</div>
              </div>
            ))}
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="border border-slate-200 bg-white p-6">
              <div className="text-xs uppercase tracking-wide text-slate-500">
                How it works
              </div>
              <div className="mt-4 space-y-4 text-sm text-slate-700">
                <div className="flex gap-3">
                  <span className="text-slate-400">01</span>
                  <p>Write a secret and set view limits and expiry.</p>
                </div>
                <div className="flex gap-3">
                  <span className="text-slate-400">02</span>
                  <p>Share the generated link with your recipient.</p>
                </div>
                <div className="flex gap-3">
                  <span className="text-slate-400">03</span>
                  <p>Once opened, the secret is destroyed forever.</p>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 bg-white p-6">
              <div className="text-xs uppercase tracking-wide text-slate-500">
                Security notice
              </div>
              <p className="mt-4 text-sm text-slate-700">
                Decryption keys never persist on the server. You control the
                access window, and every reveal reduces remaining views.
              </p>
              <div className="mt-6 text-xs uppercase tracking-widest text-slate-500">
                Built for speed, not storage.
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
