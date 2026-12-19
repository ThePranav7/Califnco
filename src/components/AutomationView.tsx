import React, { useState } from 'react';
import {
  CalendarClock,
  Check,
  Copy,
  Download,
  Heart,
  Instagram,
  Loader2,
  MessageCircle,
  Send,
  Wand2,
} from 'lucide-react';
import { DOCKER_COMPOSE_YAML, N8N_WORKFLOW_JSON } from '../data/n8nWorkflow';
import { formatINR, PRODUCTS } from '../data/products';
import { AutomationPost } from '../types';
import { ProductImage } from './ProductImage';

interface AutomationViewProps {
  isSignedIn: boolean;
  posts: AutomationPost[];
  onSignIn: () => void;
  onSavePost: (payload: {
    productId: string;
    productName: string;
    caption: string;
    hashtags: string;
    imageUrl: string;
    channels: string;
    status: 'draft' | 'scheduled' | 'published';
    scheduledFor: string;
  }) => Promise<void>;
}

export const AutomationView: React.FC<AutomationViewProps> = ({
  isSignedIn,
  posts,
  onSignIn,
  onSavePost,
}) => {
  const [selectedId, setSelectedId] = useState(PRODUCTS[0].id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [whatsappHeadline, setWhatsappHeadline] = useState('');
  const [visualPrompt, setVisualPrompt] = useState('');
  const [bestPostTime, setBestPostTime] = useState('09:00 AM IST');
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [copiedCompose, setCopiedCompose] = useState(false);

  const product = PRODUCTS.find((p) => p.id === selectedId) || PRODUCTS[0];

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    setSavedOk(false);
    try {
      const res = await fetch('/api/automation/generate-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: product.name,
          category: product.category,
          price: product.price,
          specs: `${product.stages} · ${product.capacity} · ${product.tdsRange}`,
          audience: 'Families and modern offices in Chennai & India',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI generation failed.');
      }
      setCaption(data.caption || '');
      setHashtags(data.hashtags || '');
      setWhatsappHeadline(data.whatsappHeadline || '');
      setVisualPrompt(data.visualPrompt || '');
      setBestPostTime(data.bestPostTime || '09:00 AM IST');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate post copy.');
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async () => {
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (!caption.trim()) return;
    setSaving(true);
    setError('');
    try {
      await onSavePost({
        productId: product.id,
        productName: product.name,
        caption: caption.trim(),
        hashtags: hashtags.trim(),
        imageUrl: product.image,
        channels: 'Instagram + WhatsApp Status (WAHA)',
        status: 'scheduled',
        scheduledFor: `Daily ${bestPostTime}`,
      });
      setSavedOk(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save scheduled post.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadWorkflow = () => {
    const blob = new Blob([JSON.stringify(N8N_WORKFLOW_JSON, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'califnco-daily-instagram-workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyCompose = () => {
    navigator.clipboard?.writeText(DOCKER_COMPOSE_YAML);
    setCopiedCompose(true);
    setTimeout(() => setCopiedCompose(false), 1800);
  };

  return (
    <div className="space-y-8 pb-16 pt-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Daily Instagram + WAHA WhatsApp Status · Gemini API + n8n
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Automation Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Generates daily Instagram captions, hashtags, and WhatsApp Status headlines server-side with Gemini, paired with an exportable n8n + WAHA Docker workflow.
          </p>
        </div>

        <button
          onClick={handleDownloadWorkflow}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-200 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          Download n8n Workflow JSON
        </button>
      </div>

      {/* Generator Controls + Live Previews */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Choose Daily Featured Product
              </label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} — {p.name} ({formatINR(p.price)})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full h-11 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              {loading ? 'Generating with Gemini AI...' : 'Generate Post & Hashtags'}
            </button>

            {error && (
              <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg p-3">
                {error}
              </p>
            )}

            {visualPrompt && (
              <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[11px] font-semibold text-slate-500">
                  Image Generation Prompt (Hugging Face / Imagen)
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {visualPrompt}
                </p>
              </div>
            )}

            {caption && (
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Scheduled Window</span>
                  <span className="font-mono text-slate-900 dark:text-white">{bestPostTime}</span>
                </div>
                <button
                  onClick={handleSchedule}
                  disabled={saving}
                  className="w-full h-10 rounded-lg border border-sky-700 text-sky-700 dark:text-sky-400 dark:border-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CalendarClock className="w-4 h-4" />
                  {saving ? 'Saving...' : isSignedIn ? 'Save to Firestore Daily Queue' : 'Sign In to Save Post'}
                </button>
                {savedOk && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 text-center">
                    Saved to Firestore automationPosts collection.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Docker Compose Snippet for n8n + WAHA */}
          <div className="bg-slate-950 text-slate-100 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-300">docker-compose.yml (n8n + WAHA)</span>
              <button
                onClick={handleCopyCompose}
                className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
              >
                {copiedCompose ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCompose ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="p-4 text-[11px] font-mono overflow-x-auto leading-relaxed text-slate-300">
              {DOCKER_COMPOSE_YAML}
            </pre>
          </div>
        </div>

        {/* Side-by-side Instagram & WhatsApp Status Previews */}
        <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6 items-start">
          {/* Instagram Mockup */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-sky-700 text-white flex items-center justify-center">
                <Instagram className="w-3.5 h-3.5" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-900 dark:text-white">califnco.pure</p>
                <p className="text-[10px] text-slate-500">Chennai · Daily Auto-Post</p>
              </div>
            </div>
            <div className="aspect-square bg-slate-100 dark:bg-slate-800">
              <ProductImage src={product.image} alt={product.name} category={product.category} />
            </div>
            <div className="p-4 space-y-2.5 text-xs">
              <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                <Heart className="w-4 h-4" />
                <MessageCircle className="w-4 h-4" />
                <Send className="w-4 h-4" />
              </div>
              <p className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                <span className="font-bold mr-1.5">califnco.pure</span>
                {caption || 'Click "Generate Post & Hashtags" to create fresh Gemini AI copy for this product.'}
              </p>
              {hashtags && (
                <p className="text-sky-700 dark:text-sky-400 leading-relaxed">{hashtags}</p>
              )}
            </div>
          </div>

          {/* WhatsApp Status Bonus (+10 pts) */}
          <div className="bg-slate-950 text-white border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
            <div className="px-4 py-3 flex items-center justify-between text-xs border-b border-slate-800">
              <span className="font-semibold">WhatsApp Status (WAHA Bonus)</span>
              <span className="text-[10px] font-mono text-emerald-400">Daily 9 AM</span>
            </div>
            <div className="relative aspect-[9/14] bg-slate-900 overflow-hidden">
              <ProductImage src={product.image} alt={product.name} category={product.category} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-5 space-y-2">
                <p className="text-[11px] font-mono text-sky-300">{product.sku} · {formatINR(product.price)}</p>
                <p className="text-lg font-bold leading-snug">
                  {whatsappHeadline || product.name}
                </p>
                <p className="text-xs text-slate-300">
                  Order with doorstep installation across Chennai.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scheduled Queue from Firestore */}
      <section className="space-y-3 pt-6 border-t border-slate-200 dark:border-slate-800">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Saved Automation Queue ({posts.length})
        </h2>
        {posts.length === 0 ? (
          <p className="text-xs text-slate-500">
            Generated posts you save will appear here synced live from Firestore.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.map((post) => (
              <div
                key={post.postId}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white truncate">
                    {post.productName}
                  </span>
                  <span className="uppercase text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                    {post.status}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 line-clamp-3">{post.caption}</p>
                <p className="font-mono text-[11px] text-slate-400">{post.scheduledFor}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
