import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Copy, Check, RefreshCw, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Button from '../components/Button';
import { getSecret, getSecretMeta, revealSecret, downloadPdfSecret } from '../lib/secrets';
import { GetSecretMetaResponse, GetSecretResponse } from '../types';

export default function ViewSecret() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<GetSecretMetaResponse | null>(null);
  const [secret, setSecret] = useState<GetSecretResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasFetched = useRef(false);
  
  // Key protection state
  const [keyRequired, setKeyRequired] = useState(false);
  const [decryptionKey, setDecryptionKey] = useState('');
  const [revealing, setRevealing] = useState(false);

  const fetchMeta = async () => {
    if (!token) {
      navigate('/');
      return;
    }

    setLoading(true);
    setError(null);
    setMeta(null);
    // Clear any previously-entered key when retrying/loading this page again
    setDecryptionKey('');
    // Ensure we don't show stale revealed content after a retry
    setSecret(null);

    try {
      const m = await getSecretMeta(token);
      
      setMeta(m);
      setKeyRequired(!!m.keyRequired);
      setLoading(false);
    } catch (error: any) {
      console.error('Error fetching secret:', error);

      if (error.response?.status === 404) {
        // Secret not found, expired, or burned
        navigate('/burned');
      } else if (error.request) {
        // Network error
        setError('Network error. Please check your connection and try again.');
        toast.error('Network error');
        setLoading(false);
      } else {
        setError('Failed to retrieve secret. Please try again.');
        toast.error('Failed to retrieve secret');
        setLoading(false);
      }
    }
  };

  const handleRevealNoKey = async () => {
    if (!token) return;
    setRevealing(true);
    setError(null);

    try {
      // Check if it's a PDF
      if (meta?.secretType === 'pdf') {
        const blob = await downloadPdfSecret(token);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = meta.fileName || 'secret.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success('PDF downloaded successfully');
        // Navigate to burned page after download
        setTimeout(() => navigate('/burned'), 1000);
      } else {
        const data = await getSecret(token);
        setSecret(data);
        toast.success('Secret revealed');
      }
    } catch (error: any) {
      console.error('Error revealing secret:', error);

      if (error.response?.status === 404) {
        navigate('/burned');
      } else if (error.request) {
        setError('Network error. Please check your connection and try again.');
        toast.error('Network error');
      } else {
        setError('Failed to reveal secret. Please try again.');
        toast.error('Failed to reveal secret');
      }
    } finally {
      setRevealing(false);
    }
  };

  const handleReveal = async () => {
    if (!token || !decryptionKey.trim()) {
      toast.error('Please enter the decryption key');
      return;
    }

    setRevealing(true);
    setError(null);

    try {
      // Check if it's a PDF
      if (meta?.secretType === 'pdf') {
        const blob = await downloadPdfSecret(token, decryptionKey);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = meta.fileName || 'secret.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success('PDF downloaded successfully');
        // Navigate to burned page after download
        setTimeout(() => navigate('/burned'), 1000);
      } else {
        const data = await revealSecret(token, { key: decryptionKey });
        setSecret(data);
        setKeyRequired(false);
        toast.success('Secret revealed successfully');
      }
    } catch (error: any) {
      console.error('Error revealing secret:', error);

      if (error.response?.status === 401) {
        // Wrong key
        toast.error('Invalid decryption key');
        setError('Invalid decryption key. Please try again.');
      } else if (error.response?.status === 404) {
        // Secret not found, expired, or burned
        navigate('/burned');
      } else if (error.request) {
        // Network error
        setError('Network error. Please check your connection and try again.');
        toast.error('Network error');
      } else {
        setError('Failed to reveal secret. Please try again.');
        toast.error('Failed to reveal secret');
      }
    } finally {
      setRevealing(false);
    }
  };

  useEffect(() => {
    // Prevent double-fetching in React StrictMode (development)
    if (hasFetched.current) return;
    hasFetched.current = true;
    
    fetchMeta();
  }, [token]);

  const handleCopy = async () => {
    if (!secret) return;

    try {
      await navigator.clipboard.writeText(secret.secret);
      setCopied(true);
      toast.success('Secret copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy secret');
    }
  };

  const formatExpiry = (expiresAt: string | null) => {
    if (!expiresAt) return 'Never';
    const date = new Date(expiresAt);
    return date.toLocaleString();
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto">
          <Card>
            <div className="text-center py-8">
              <RefreshCw className="w-12 h-12 text-primary-600 animate-spin mx-auto mb-4" />
              <p className="text-slate-600">Retrieving secret...</p>
            </div>
          </Card>
        </div>
      </Layout>
    );
  }

  // Only show the "Invalid Link" full-screen error when not in key-entry mode.
  // (Wrong-key errors should stay on the key form.)
  if (error && !keyRequired) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto">
          <Card className="border-0">
            <div className="text-center py-8">
              <h2 className="text-sm uppercase tracking-widest text-slate-900 mb-2">Invalid Link</h2>
              <p className="text-xs text-slate-600 mb-6">{error}</p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" onClick={fetchMeta} className="text-xs uppercase tracking-widest">
                  Retry
                </Button>
              <Button variant="outline" onClick={() => navigate('/create')} className="text-xs uppercase tracking-widest">
                Go Home
              </Button>
              </div>
            </div>
          </Card>
        </div>
      </Layout>
    );
  }

  // If no key is required and we haven't revealed yet, show warning + reveal button
  if (!keyRequired && !secret) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-sm uppercase tracking-widest text-slate-900 mb-1">
              View {meta?.secretType === 'pdf' ? 'PDF' : 'Secret'}
            </h2>
            <p className="text-xs text-slate-600">
              {meta?.secretType === 'pdf' && meta.fileName && (
                <span className="block font-mono text-slate-700 mb-1">{meta.fileName}</span>
              )}
              Revealing will consume a view.
            </p>
          </div>

          <Card className="space-y-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-5">
              <div className="flex items-center gap-2 text-red-900 mb-2">
                <AlertTriangle className="w-4 h-4" />
                <p className="text-xs tracking-[0.2em] uppercase">Warning</p>
              </div>
              <p className="text-sm text-red-800 font-mono leading-relaxed">
                This is a one-time/limited view secret. Clicking <span className="font-bold">Reveal</span> will show the secret and
                consume a view{meta?.remainingViews !== undefined ? ` (${meta.remainingViews} remaining)` : ''}.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="primary"
                fullWidth
                onClick={handleRevealNoKey}
                loading={revealing}
                className="w-full text-xs uppercase tracking-widest font-mono"
              >
                {revealing ? 'Revealing...' : 'Reveal →'}
              </Button>
                <Button variant="outline" onClick={() => navigate('/')}>
                  Cancel
                </Button>
            </div>
          </Card>
        </div>
      </Layout>
    );
  }

  // Show key input form if key is required
  if (keyRequired) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-sm uppercase tracking-widest text-slate-900 mb-1">Decryption Key Required</h2>
            <p className="text-xs text-slate-600">
              {meta?.secretType === 'pdf' && meta.fileName && (
                <span className="block font-mono text-slate-700 mb-1">{meta.fileName}</span>
              )}
              This {meta?.secretType === 'pdf' ? 'PDF' : 'secret'} is protected. Enter the decryption key to reveal it.
            </p>
          </div>

          <Card>
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
                <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-1">Key-Protected Secret</p>
                  <p>
                    The creator of this secret provided a decryption key. 
                    You need this key to view the secret content.
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="decryptionKey" className="block text-sm font-medium text-slate-700 mb-2">
                  Decryption Key
                </label>
                <input
                  type="password"
                  id="decryptionKey"
                  value={decryptionKey}
                  onChange={(e) => setDecryptionKey(e.target.value)}
                  placeholder="Enter the decryption key"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  disabled={revealing}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleReveal();
                    }
                  }}
                  autoFocus
                />
              </div>

              {error && (
                <p className="text-xs text-red-600">
                  {error}
                </p>
              )}

              <div className="flex gap-3">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={handleReveal}
                  loading={revealing}
                  disabled={!decryptionKey.trim()}
                >
                  {revealing ? 'Revealing...' : 'Reveal Secret'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDecryptionKey('');
                    setError(null);
                    fetchMeta();
                  }}
                >
                  Retry
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate('/')}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </Layout>
    );
  }

  if (!secret) return null;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-sm uppercase tracking-widest text-slate-900 mb-1">Secret Revealed</h2>
          <p className="text-xs text-slate-600">
            Copy now. This view is recorded.
          </p>
        </div>

        <Card className="space-y-6 border-0">
          {/* Secret Content */}
          <div className="border border-slate-200 p-4 space-y-3">
            <label className="block text-xs uppercase tracking-wide text-slate-900">
              Content
            </label>
            <textarea
              value={secret.secret}
              readOnly
              rows={6}
              className="w-full min-h-[120px] px-4 py-3 border border-slate-200 rounded-lg bg-slate-50 text-xs text-slate-900 font-mono resize-none"
              onClick={(e) => e.currentTarget.select()}
            />
            <div>
              <div className="text-[10px] text-slate-500 uppercase tracking-wide mb-2">
                Copy
              </div>
              <div className="flex items-stretch border border-slate-200 rounded-lg overflow-hidden bg-white">
                <div className="flex-1 px-3 py-2.5 overflow-x-auto">
                  <code className="text-xs font-mono text-slate-900 whitespace-nowrap">
                    {secret.secret}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`px-4 border-l border-slate-200 flex items-center justify-center transition-colors ${
                    copied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Secret Metadata */}
          <div className="border border-slate-200 bg-white">
            <div className="px-4 py-3 border-b border-dashed border-slate-200">
              <div className="text-xs uppercase tracking-wide text-slate-700">
                Secret Information
              </div>
            </div>
            <div className="px-4 py-2">
              <div className="flex justify-between items-baseline py-1.5 text-xs">
                <span className="text-slate-500 uppercase tracking-wide">Time</span>
                <span className="text-right text-slate-900">
                  {new Date().toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-baseline py-1.5 text-xs">
                <span className="text-slate-500 uppercase tracking-wide">Remaining Views</span>
                <span className="text-right text-slate-900">
                  {secret.remainingViews === 0 ? (
                    <span className="text-red-600">Last view!</span>
                  ) : (
                    secret.remainingViews
                  )}
                </span>
              </div>
              <div className="flex justify-between items-baseline py-1.5 text-xs">
                <span className="text-slate-500 uppercase tracking-wide">Expires</span>
                <span className="text-right text-slate-900">
                  {formatExpiry(secret.expiresAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="primary"
              fullWidth
              onClick={() => navigate('/create')}
            >
              Create Your Own Secret
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
