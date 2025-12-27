import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ChevronDown, FileText, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import Card from '../components/Card';
import Button from '../components/Button';
import { createSecret, createPdfSecret } from '../lib/secrets';
import { CreateSecretRequest } from '../types';

export default function CreateSecret() {
  const navigate = useNavigate();
  const [secretType, setSecretType] = useState<'text' | 'pdf'>('text');
  const [secret, setSecret] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [expiresIn, setExpiresIn] = useState<'5m' | '30m' | '1h' | '24h' | '3d' | '7d' | 'none'>('24h');
  // Keep default at 1 (existing behavior). UI offers an "∞" option which maps to 100 (current backend max).
  const [maxViews, setMaxViews] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Key protection state
  const [useKeyProtection, setUseKeyProtection] = useState(false);
  const [keyMode, setKeyMode] = useState<'generated' | 'custom'>('generated');
  const [customKey, setCustomKey] = useState('');

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        toast.error('Only PDF files are allowed');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error('PDF file must be less than 10MB');
        return;
      }
      setPdfFile(file);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validation based on type
    if (secretType === 'text') {
      if (!secret.trim()) {
        toast.error('Please enter a secret');
        return;
      }
      if (secret.length > 10000) {
        toast.error('Secret is too long (max 10,000 characters)');
        return;
      }
    } else {
      if (!pdfFile) {
        toast.error('Please select a PDF file');
        return;
      }
    }

    if (maxViews < 1 || maxViews > 100) {
      toast.error('Max views must be between 1 and 100');
      return;
    }

    // Validate custom key if protection is enabled
    if (useKeyProtection && keyMode === 'custom') {
      if (!customKey.trim()) {
        toast.error('Please enter a custom key');
        return;
      }
      if (customKey.length < 8) {
        toast.error('Custom key must be at least 8 characters');
        return;
      }
    }

    setLoading(true);

    try {
      let response;

      if (secretType === 'text') {
        const request: CreateSecretRequest = {
          secret,
          expiresIn: expiresIn === 'none' ? null : expiresIn,
          maxViews,
          keyMode: useKeyProtection ? keyMode : 'none',
          customKey: useKeyProtection && keyMode === 'custom' ? customKey : undefined,
        };
        response = await createSecret(request);
      } else {
        // PDF upload
        const formData = new FormData();
        formData.append('pdf', pdfFile!);
        formData.append('expiresIn', expiresIn === 'none' ? '' : expiresIn);
        formData.append('maxViews', maxViews.toString());
        formData.append('keyMode', useKeyProtection ? keyMode : 'none');
        if (useKeyProtection && keyMode === 'custom' && customKey) {
          formData.append('customKey', customKey);
        }
        response = await createPdfSecret(formData);
      }
      
      toast.success(`${secretType === 'pdf' ? 'PDF' : 'Secret'} created successfully!`);
      
      // Navigate to success page with data
      navigate('/success', {
        state: {
          token: response.token,
          secretType: response.secretType,
          fileName: response.fileName,
          fileSize: response.fileSize,
          expiresAt: response.expiresAt,
          maxViews: response.maxViews,
          keyMode: response.keyMode,
          decryptionKey: response.decryptionKey,
          createdAt: new Date().toISOString(),
        },
      });
    } catch (error: any) {
      console.error('Error creating secret:', error);
      
      if (error.response?.data?.details) {
        // Zod validation errors
        const details = error.response.data.details;
        toast.error(details[0]?.message || 'Validation failed');
      } else if (error.response?.data?.error) {
        toast.error(error.response.data.error);
      } else if (error.request) {
        toast.error('Network error. Please check your connection.');
      } else {
        toast.error('Failed to create secret. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h2 className="text-sm uppercase tracking-widest text-slate-900 font-normal mb-1">NEW SECRET</h2>
          <p className="text-xs text-slate-600">Create a one-time link that self-destructs</p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Type Selector */}
            <div className="flex gap-2 border-b border-slate-200 pb-4">
              <button
                type="button"
                onClick={() => setSecretType('text')}
                className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wide transition-colors ${
                  secretType === 'text'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
                disabled={loading}
              >
                <FileText className="w-4 h-4" />
                Text
              </button>
              <button
                type="button"
                onClick={() => setSecretType('pdf')}
                className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wide transition-colors ${
                  secretType === 'pdf'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
                disabled={loading}
              >
                <Upload className="w-4 h-4" />
                PDF
              </button>
            </div>

            {/* Content Input - Text or PDF */}
            {secretType === 'text' ? (
              <div>
                <label htmlFor="secret" className="block text-xs uppercase tracking-wide text-slate-900 mb-4">
                  CONTENT
                </label>
                <textarea
                  id="secret"
                  value={secret}
                  onChange={(e) => setSecret(e.target.value)}
                  placeholder="Enter secret..."
                  rows={7}
                  className="w-full px-6 py-5 border border-slate-200 focus:outline-none focus:border-slate-400 resize-none text-slate-900 placeholder:text-slate-400"
                  disabled={loading}
                />
              </div>
            ) : (
              <div>
                <label htmlFor="pdf" className="block text-xs uppercase tracking-wide text-slate-900 mb-4">
                  PDF FILE
                </label>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    id="pdf"
                    accept="application/pdf"
                    onChange={handlePdfChange}
                    className="hidden"
                    disabled={loading}
                  />
                  <label
                    htmlFor="pdf"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Upload className="w-8 h-8 text-slate-400" />
                    {pdfFile ? (
                      <div className="text-sm">
                        <p className="font-medium text-slate-900">{pdfFile.name}</p>
                        <p className="text-xs text-slate-500">
                          {(pdfFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    ) : (
                      <div className="text-sm text-slate-600">
                        <p className="font-medium">Click to upload PDF</p>
                        <p className="text-xs text-slate-500">Max 10MB</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>
            )}

            {/* TTL + Max Views */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
              <div>
                <label htmlFor="expiry" className="block text-xs uppercase tracking-wide text-slate-900 mb-4">
                  TTL (Time to Live)
                </label>
                <div className="relative">
                  <select
                    id="expiry"
                    value={expiresIn}
                    onChange={(e) => setExpiresIn(e.target.value as any)}
                    className="w-full appearance-none px-6 py-5 border border-slate-200 focus:outline-none focus:border-slate-400 bg-white text-xs uppercase tracking-wide text-slate-900"
                    disabled={loading}
                  >
                    <option value="5m">5M</option>
                    <option value="30m">30M</option>
                    <option value="1h">1H</option>
                    <option value="24h">24H</option>
                    <option value="3d">3D</option>
                    <option value="7d">7D</option>
                    <option value="none">NONE</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                </div>
              </div>

              <div>
                <label htmlFor="maxViews" className="block text-xs uppercase tracking-wide text-slate-900 mb-4">
                  MAX VIEWS
                </label>
                <div className="relative">
                  <select
                    id="maxViews"
                    value={String(maxViews)}
                    onChange={(e) => setMaxViews(parseInt(e.target.value, 10))}
                    className="w-full appearance-none px-6 py-5 border border-slate-200 focus:outline-none focus:border-slate-400 bg-white text-xs uppercase tracking-wide text-slate-900"
                    disabled={loading}
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="5">5</option>
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">∞</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                </div>
              </div>
            </div>

            {/* Key Protection */}
            <div className="border-t border-slate-200 pt-6">
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="checkbox"
                  id="useKeyProtection"
                  checked={useKeyProtection}
                  onChange={(e) => setUseKeyProtection(e.target.checked)}
                  className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                  disabled={loading}
                />
                <label htmlFor="useKeyProtection" className="text-sm font-medium text-slate-700 font-mono cursor-pointer">
                  Generate decryption key
                </label>
              </div>

              {useKeyProtection && (
                <div className="ml-6 space-y-4 bg-slate-50 p-4 rounded-lg">
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="keyMode"
                        value="generated"
                        checked={keyMode === 'generated'}
                        onChange={() => setKeyMode('generated')}
                        className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
                        disabled={loading}
                      />
                      <span className="text-sm text-slate-700">Generate a key for me</span>
                    </label>
                    
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="keyMode"
                        value="custom"
                        checked={keyMode === 'custom'}
                        onChange={() => setKeyMode('custom')}
                        className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
                        disabled={loading}
                      />
                      <span className="text-sm text-slate-700">I will provide my own key</span>
                    </label>
                  </div>

                  {keyMode === 'custom' && (
                    <div>
                      <label htmlFor="customKey" className="block text-sm font-medium text-slate-700 mb-2">
                        Custom Decryption Key
                      </label>
                      <input
                        type="password"
                        id="customKey"
                        value={customKey}
                        onChange={(e) => setCustomKey(e.target.value)}
                        placeholder="Enter your custom key (min 8 characters)"
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        disabled={loading}
                        minLength={8}
                      />
                      <p className="mt-2 text-xs text-slate-500">
                        Minimum 8 characters. You'll need this key to view the secret.
                      </p>
                    </div>
                  )}

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <p className="text-xs text-amber-800">
                      <span className="font-medium">⚠️ Warning:</span> {keyMode === 'generated' 
                        ? 'The generated key will be shown only once. Save it securely!' 
                        : 'If you lose your custom key, the secret cannot be recovered.'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-5">
              <div className="flex items-center gap-2 text-blue-900 mb-2">
                <AlertCircle className="w-4 h-4" />
                <p className="text-xs tracking-[0.2em] uppercase">Security Notice</p>
              </div>
              <p className="text-sm text-blue-800 font-mono leading-relaxed">
                Your secret will be encrypted at rest and can only be viewed the specified number of times.
                Once the limit is reached or the time expires, it will be permanently deleted.
              </p>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={loading}
              className="w-full text-xs uppercase tracking-widest font-mono"
            >
              {loading ? 'Creating...' : 'Create Link →'}
            </Button>
          </form>
        </Card>
      </div>
    </Layout>
  );
}
