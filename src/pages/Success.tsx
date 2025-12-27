import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Button from '../components/Button';

interface SuccessState {
  token: string;
  secretType?: 'text' | 'pdf';
  fileName?: string;
  fileSize?: number;
  expiresAt: string | null;
  maxViews: number;
  createdAt: string;
  keyMode?: 'none' | 'derived';
  decryptionKey?: string;
}

export default function Success() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [data, setData] = useState<SuccessState | null>(null);

  useEffect(() => {
    // Try to get data from router state first (preferred)
    if (location.state) {
      const stateData = location.state as SuccessState;
      setData({
        ...stateData,
        createdAt: stateData.createdAt || new Date().toISOString(),
      });
    } else {
      // Fallback to query params if page was refreshed
      const token = searchParams.get('token');
      const expiresAt = searchParams.get('expiresAt');
      const maxViews = searchParams.get('maxViews');

      if (token) {
        setData({
          token,
          expiresAt: expiresAt || null,
          maxViews: maxViews ? parseInt(maxViews) : 1,
          createdAt: new Date().toISOString(),
        });
      } else {
        // No data available, redirect to home
        toast.error('No secret data found');
        navigate('/');
      }
    }
  }, [location.state, searchParams, navigate]);

  const handleCopy = async () => {
    if (!data) return;

    try {
      await navigator.clipboard.writeText(shareableLink);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy link');
    }
  };

  const handleCopyKey = async () => {
    if (!data?.decryptionKey) return;

    try {
      await navigator.clipboard.writeText(data.decryptionKey);
      setCopiedKey(true);
      toast.success('Decryption key copied to clipboard!');
      setTimeout(() => setCopiedKey(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      toast.error('Failed to copy key');
    }
  };

  const formatExpiry = (expiresAt: string | null) => {
    if (!expiresAt) return 'Never';
    const date = new Date(expiresAt);
    return date.toLocaleString();
  };

  const formatCreatedAt = (createdAt: string) => {
    return new Date(createdAt).toLocaleString();
  };

  if (!data) {
    return (
      <Layout>
        <div className="text-center">
          <p className="text-slate-600">Loading...</p>
        </div>
      </Layout>
    );
  }

  const shareableLink = `${window.location.origin}/s/${data.token}`;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <div className="text-emerald-600 text-lg mb-2">✓</div>
          <h2 className="text-sm uppercase tracking-widest text-slate-900 mb-1">
            {data.secretType === 'pdf' ? 'PDF' : 'Secret'} Created
          </h2>
          <p className="text-xs text-slate-600">
            {data.secretType === 'pdf' && data.fileName && (
              <span className="block font-mono text-slate-700 mb-1">{data.fileName}</span>
            )}
            Share this link. It will self-destruct.
          </p>
        </div>

        <Card className="space-y-6 border-0">
          {/* Decryption Key (if generated) */}
          {data.decryptionKey && (
            <div className="bg-amber-50 border-2 border-amber-400 rounded-lg p-4">
              <div className="flex items-start gap-3 mb-3">
                <div className="flex-1">
                  <h3 className="font-bold text-amber-900 mb-1">Decryption Key - Save This Now!</h3>
                  <p className="text-sm text-amber-800 mb-3">
                    This key is shown <strong>only once</strong>. You'll need it to view the secret. 
                    If you lose it, the secret cannot be recovered.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={data.decryptionKey}
                      readOnly
                      className="flex-1 px-4 py-3 border-2 border-amber-300 rounded-lg bg-white text-slate-900 font-mono text-sm font-bold"
                      onClick={(e) => e.currentTarget.select()}
                    />
                    <Button
                      variant="outline"
                      onClick={handleCopyKey}
                      className="flex-shrink-0 border-amber-400 hover:bg-amber-100"
                    >
                      {copiedKey ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Shareable Link */}
          <div>
            <label className="block text-xs uppercase tracking-wide text-slate-900 mb-2">
              Shareable Link
            </label>
            <div className="flex items-stretch border border-slate-200 rounded-lg overflow-hidden bg-white">
              <div className="flex-1 px-3 py-2.5 overflow-x-auto">
                <code className="text-xs font-mono text-slate-900 whitespace-nowrap">
                  {shareableLink}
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

          {/* Secret Details */}
          <div className="border border-slate-200 bg-white">
            <div className="px-4 py-3 border-b border-dashed border-slate-200">
              <div className="text-xs uppercase tracking-wide text-slate-700">
                Secret Details
              </div>
            </div>
            <div className="px-4 py-2">
              <div className="flex justify-between items-baseline py-1.5 text-xs">
                <span className="text-slate-500 uppercase tracking-wide">Created</span>
                <span className="text-right text-slate-900">
                  {formatCreatedAt(data.createdAt)}
                </span>
              </div>
              <div className="flex justify-between items-baseline py-1.5 text-xs">
                <span className="text-slate-500 uppercase tracking-wide">Expires</span>
                <span className="text-right text-slate-900">
                  {formatExpiry(data.expiresAt)}
                </span>
              </div>
              <div className="flex justify-between items-baseline py-1.5 text-xs">
                <span className="text-slate-500 uppercase tracking-wide">Max Views</span>
                <span className="text-right text-slate-900">
                  {data.maxViews}
                </span>
              </div>
            </div>
          </div>

          {/* Warning */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-xs text-amber-800">
              Save now. Cannot be retrieved later.
              {data.keyMode === 'derived' && ' The recipient will need the decryption key to view it.'}
            </p>
          </div>

          {/* Actions */}
          <div className="pt-6 text-center">
            <Button
              variant="outline"
              onClick={() => navigate('/create')}
              className="text-xs uppercase tracking-widest"
            >
              + New Secret
            </Button>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
