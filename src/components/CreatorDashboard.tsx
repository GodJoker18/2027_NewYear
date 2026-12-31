import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Heart,
  ImagePlus,
  Music,
  RefreshCw,
  RotateCcw,
  Save,
  Share2,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { AnimationIntensity, StoryContent, StoryPhoto } from '../types/story';
import {
  fileToDataUrl,
  fileToOptimizedDataUrl,
  generateShareId,
  publishStoryToCloud,
  resetLocalStory,
  saveLocalStory,
} from '../lib/storage';
import { isSupabaseConfigured } from '../lib/supabase';
import { navigateTo } from '../lib/router';

interface CreatorDashboardProps {
  story: StoryContent;
  onChange: (next: StoryContent) => void;
}

type TabId = 'messages' | 'photos' | 'audio' | 'share';

export const CreatorDashboard: React.FC<CreatorDashboardProps> = ({ story, onChange }) => {
  const [tab, setTab] = useState<TabId>('messages');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(
    story.id && story.id !== 'default-2027'
      ? `${window.location.origin}${window.location.pathname}#/s/${story.id}`
      : null
  );
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const replacingIdRef = useRef<string | null>(null);
  const musicInputRef = useRef<HTMLInputElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setStatusMsg(null);
    } else {
      setStatusMsg(msg);
      setErrorMsg(null);
    }
    window.setTimeout(() => {
      setStatusMsg((cur) => (cur === msg ? null : cur));
      setErrorMsg((cur) => (cur === msg ? null : cur));
    }, 4500);
  };

  const updateField = <K extends keyof StoryContent>(key: K, value: StoryContent[K]) => {
    onChange({ ...story, [key]: value });
  };

  const updateTriple = (
    key: 'wishes' | 'promises' | 'lanternCaptions' | 'futurePlans',
    index: 0 | 1 | 2,
    value: string
  ) => {
    const next = [...story[key]] as [string, string, string];
    next[index] = value;
    onChange({ ...story, [key]: next });
  };

  const handleSaveLocal = async () => {
    setSaving(true);
    try {
      await saveLocalStory(story);
      notify('Saved locally! Your photos, music & messages persist in this browser.');
    } catch {
      notify('Could not save locally. Please try exporting a JSON backup.', true);
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingPhotos(true);
    try {
      const validFiles = Array.from(files).filter((f) =>
        ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(f.type.toLowerCase()) ||
        /\.(jpe?g|png|webp)$/i.test(f.name)
      );
      if (validFiles.length === 0) {
        notify('Please choose JPG, JPEG, PNG, or WEBP images.', true);
        return;
      }

      const newPhotos: StoryPhoto[] = [];
      for (const file of validFiles) {
        const dataUrl = await fileToOptimizedDataUrl(file);
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const currentCount = story.photos.length + newPhotos.length;
        newPhotos.push({
          id,
          url: dataUrl,
          caption: currentCount < 3 ? story.lanternCaptions[currentCount] : '',
          featured: currentCount < 3,
          name: file.name,
        });
      }

      const next: StoryContent = {
        ...story,
        photos: [...story.photos, ...newPhotos],
      };
      onChange(next);
      await saveLocalStory(next);
      notify(`Added ${newPhotos.length} photo${newPhotos.length > 1 ? 's' : ''} and saved.`);
    } catch {
      notify('Failed to process one or more photos.', true);
    } finally {
      setUploadingPhotos(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReplacePhoto = async (files: FileList | null) => {
    const id = replacingIdRef.current;
    if (!id || !files || !files[0]) return;
    try {
      const dataUrl = await fileToOptimizedDataUrl(files[0]);
      const next: StoryContent = {
        ...story,
        photos: story.photos.map((p) => (p.id === id ? { ...p, url: dataUrl, name: files[0].name } : p)),
      };
      onChange(next);
      await saveLocalStory(next);
      notify('Photo replaced successfully.');
    } catch {
      notify('Could not replace photo.', true);
    } finally {
      replacingIdRef.current = null;
      if (replaceInputRef.current) replaceInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = async (id: string) => {
    const next: StoryContent = {
      ...story,
      photos: story.photos.filter((p) => p.id !== id),
    };
    onChange(next);
    await saveLocalStory(next);
  };

  const handleMovePhoto = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= story.photos.length) return;
    const arr = [...story.photos];
    const [moved] = arr.splice(index, 1);
    arr.splice(target, 0, moved);
    const next: StoryContent = { ...story, photos: arr };
    onChange(next);
    await saveLocalStory(next);
  };

  const handleToggleFeatured = async (id: string) => {
    const current = story.photos.find((p) => p.id === id);
    if (!current) return;
    const featuredCount = story.photos.filter((p) => p.featured).length;
    if (!current.featured && featuredCount >= 3) {
      notify('Only 3 photos can be featured in the Scene 6 lanterns. Unstar one first.', true);
      return;
    }
    const next: StoryContent = {
      ...story,
      photos: story.photos.map((p) => (p.id === id ? { ...p, featured: !p.featured } : p)),
    };
    onChange(next);
    await saveLocalStory(next);
  };

  const handleMusicUpload = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    const file = files[0];
    try {
      const dataUrl = await fileToDataUrl(file);
      const next: StoryContent = {
        ...story,
        settings: {
          ...story.settings,
          musicUrl: dataUrl,
          musicFileName: file.name,
          musicEnabled: true,
        },
      };
      onChange(next);
      await saveLocalStory(next);
      notify(`Uploaded music: ${file.name}`);
    } catch {
      notify('Could not read audio file.', true);
    } finally {
      if (musicInputRef.current) musicInputRef.current.value = '';
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    setErrorMsg(null);
    try {
      const res = await publishStoryToCloud(story, (msg) => setStatusMsg(msg));
      onChange(res.story);
      setShareUrl(res.shareUrl);
      notify('Published! Your unique shareable link is ready.');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Publishing failed.';
      notify(`Publish error: ${msg}`, true);
    } finally {
      setPublishing(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('Copy failed — please copy the link manually.', true);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(story, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `new-year-2027-${story.herName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'story'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Backup JSON exported.');
  };

  const handleImportJson = async (files: FileList | null) => {
    if (!files || !files[0]) return;
    try {
      const text = await files[0].text();
      const parsed = JSON.parse(text) as StoryContent;
      onChange(parsed);
      await saveLocalStory(parsed);
      notify('Story backup imported and saved.');
    } catch {
      notify('Invalid JSON backup file.', true);
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all messages, photos, and settings back to defaults?')) return;
    const fresh = await resetLocalStory();
    onChange(fresh);
    setShareUrl(null);
    notify('Reset to default template.');
  };

  const handlePreview = async () => {
    await saveLocalStory(story);
    navigateTo('#/');
  };

  const previewUrl = `${window.location.origin}${window.location.pathname}#/`;

  return (
    <div className="bg-midnight-sky min-h-screen w-full text-champagne">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-30 border-b border-gold-200/15 bg-midnight-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-300/35 bg-gold-300/10">
              <Heart className="h-4 w-4 fill-blush-300 text-blush-300" />
            </div>
            <div>
              <h1 className="font-display text-xl font-semibold leading-none text-gold-100">
                2027 Surprise Studio
              </h1>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-champagne/55">
                Creator Dashboard · Private
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveLocal}
              disabled={saving}
              className="btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
            >
              <Save className="h-3.5 w-3.5 text-gold-300" />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={handlePreview}
              className="btn-golden inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Surprise</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {(
            [
              { id: 'messages', label: 'Details & Messages', icon: Heart },
              { id: 'photos', label: `Photos (${story.photos.length})`, icon: ImagePlus },
              { id: 'audio', label: 'Music & Effects', icon: Music },
              { id: 'share', label: 'Share & Backup', icon: Share2 },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                tab === id
                  ? 'bg-gold-300/18 text-gold-100 ring-1 ring-gold-300/45'
                  : 'text-champagne/65 hover:bg-white/5 hover:text-champagne'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-6 pb-20 sm:px-6">
        {(statusMsg || errorMsg) && (
          <div
            className={`mb-5 rounded-2xl border px-4 py-3 text-sm ${
              errorMsg
                ? 'border-rose-400/40 bg-rose-500/15 text-rose-100'
                : 'border-gold-300/35 bg-gold-300/10 text-gold-100'
            }`}
          >
            {errorMsg || statusMsg}
          </div>
        )}

        {/* TAB 1: DETAILS & MESSAGES */}
        {tab === 'messages' && (
          <div className="space-y-6">
            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Basic Details</h2>
              <p className="mt-1 text-xs text-champagne/60">Personalise names shown across every scene.</p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="My Name" value={story.myName} onChange={(v) => updateField('myName', v)} />
                <Field label="Her Name" value={story.herName} onChange={(v) => updateField('herName', v)} />
                <Field
                  label="Nickname (optional)"
                  value={story.nickname}
                  placeholder="e.g. Sunshine, Bubu, My Girl"
                  onChange={(v) => updateField('nickname', v)}
                />
                <Field
                  label="Anniversary Date (optional)"
                  value={story.anniversaryDate}
                  placeholder="e.g. 14 Feb 2024"
                  onChange={(v) => updateField('anniversaryDate', v)}
                />
              </div>
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Scene 1 — Welcome Message</h2>
              <div className="mt-4 space-y-4">
                <Field label="Opening Line" value={story.welcomeIntro} onChange={(v) => updateField('welcomeIntro', v)} />
                <Field label="Subtitle below Happy New Year" value={story.welcomeSubline} onChange={(v) => updateField('welcomeSubline', v)} />
              </div>
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Scene 2 — Love Letter</h2>
              <div className="mt-4 space-y-4">
                <Field label="Envelope Prompt" value={story.letterIntro} onChange={(v) => updateField('letterIntro', v)} />
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-gold-200/75">
                    Your Love Letter
                  </label>
                  <textarea
                    rows={10}
                    value={story.loveLetter}
                    onChange={(e) => updateField('loveLetter', e.target.value)}
                    className="w-full rounded-xl border border-gold-200/20 bg-midnight-950/70 px-4 py-3 text-sm leading-relaxed text-champagne placeholder:text-champagne/30 focus:border-gold-300/60 focus:outline-none"
                  />
                </div>
              </div>
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Scene 3 — Three Wishes</h2>
              <div className="mt-4 space-y-3">
                {[0, 1, 2].map((i) => (
                  <Field
                    key={i}
                    label={`Wish ${i + 1}`}
                    value={story.wishes[i]}
                    onChange={(v) => updateTriple('wishes', i as 0 | 1 | 2, v)}
                  />
                ))}
              </div>
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Scene 4 — Three Promises</h2>
              <div className="mt-4 space-y-3">
                {[0, 1, 2].map((i) => (
                  <Field
                    key={i}
                    label={`Promise ${i + 1}`}
                    value={story.promises[i]}
                    onChange={(v) => updateTriple('promises', i as 0 | 1 | 2, v)}
                  />
                ))}
              </div>
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Scene 5 — Champagne Toast</h2>
              <div className="mt-4 space-y-3">
                <Field label="Toast Headline" value={story.toastHeadline} onChange={(v) => updateField('toastHeadline', v)} />
                <Field label="Toast Message" value={story.toastSubline} onChange={(v) => updateField('toastSubline', v)} />
              </div>
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Scene 6 — Default Lantern Captions</h2>
              <p className="mt-1 text-xs text-champagne/60">Used when an uploaded photo doesn&apos;t have its own custom caption.</p>
              <div className="mt-4 space-y-3">
                {[0, 1, 2].map((i) => (
                  <Field
                    key={i}
                    label={`Lantern ${i + 1} Caption`}
                    value={story.lanternCaptions[i]}
                    onChange={(v) => updateTriple('lanternCaptions', i as 0 | 1 | 2, v)}
                  />
                ))}
              </div>
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Scene 7 — Our Future Together</h2>
              <div className="mt-4 space-y-3">
                <Field label="Headline" value={story.futureHeadline} onChange={(v) => updateField('futureHeadline', v)} />
                {[0, 1, 2].map((i) => (
                  <Field
                    key={i}
                    label={`Future Plan ${i + 1}`}
                    value={story.futurePlans[i]}
                    onChange={(v) => updateTriple('futurePlans', i as 0 | 1 | 2, v)}
                  />
                ))}
              </div>
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Scene 8 — Final Reveal</h2>
              <div className="mt-4 space-y-3">
                <Field label="Main Headline" value={story.finalHeadline} onChange={(v) => updateField('finalHeadline', v)} />
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-gold-200/75">
                    Emotional Subline
                  </label>
                  <textarea
                    rows={3}
                    value={story.finalSubline}
                    onChange={(e) => updateField('finalSubline', e.target.value)}
                    className="w-full rounded-xl border border-gold-200/20 bg-midnight-950/70 px-4 py-3 text-sm text-champagne focus:border-gold-300/60 focus:outline-none"
                  />
                </div>
                <Field label="Closing Line" value={story.finalClosing} onChange={(v) => updateField('finalClosing', v)} />
                <Field label="Signature Line" value={story.finalSignatureLine} onChange={(v) => updateField('finalSignatureLine', v)} />
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: PHOTO UPLOAD & MANAGEMENT */}
        {tab === 'photos' && (
          <div className="space-y-6">
            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl text-gold-100">Our Photographs</h2>
                  <p className="mt-1 text-xs text-champagne/65">
                    Upload 10–15+ JPG, PNG, or WEBP photos. Star up to 3 photos to appear inside the Scene 6 lanterns — all photos appear on the Memory Wall & floating in Scene 8.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingPhotos}
                  className="btn-golden inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>{uploadingPhotos ? 'Processing...' : 'Upload Photos'}</span>
                </button>
              </div>

              {/* Hidden file inputs */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={(e) => handlePhotoUpload(e.target.files)}
                className="hidden"
              />
              <input
                ref={replaceInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={(e) => handleReplacePhoto(e.target.files)}
                className="hidden"
              />

              {/* Drag & Drop zone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handlePhotoUpload(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gold-200/25 bg-white/[0.02] px-6 py-10 text-center transition-colors hover:border-gold-300/50 hover:bg-gold-300/[0.04]"
              >
                <Upload className="mb-3 h-7 w-7 text-gold-300/80" />
                <p className="text-sm font-medium text-gold-100">
                  Drag &amp; drop photos here, or tap to browse
                </p>
                <p className="mt-1 text-xs text-champagne/55">
                  Original aspect ratio preserved · Optimized automatically for smooth mobile playback
                </p>
              </div>

              {/* Uploaded Photos Grid */}
              {story.photos.length > 0 && (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {story.photos.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-gold-200/18 bg-midnight-950/60"
                    >
                      <div className="relative flex h-48 items-center justify-center bg-black/40 p-2">
                        <img
                          src={photo.url}
                          alt={photo.caption || `Photo ${idx + 1}`}
                          className="max-h-full max-w-full rounded-lg object-contain"
                        />
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-midnight-950/80 px-2.5 py-0.5 text-[11px] font-medium text-gold-200 backdrop-blur">
                          #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(photo.id)}
                          title={photo.featured ? 'Featured in Scene 6 lantern' : 'Feature in Scene 6 lantern'}
                          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur transition ${
                            photo.featured
                              ? 'bg-gold-300 text-midnight-950 shadow-glow'
                              : 'bg-midnight-950/75 text-champagne/70 hover:text-gold-200'
                          }`}
                        >
                          <Star className={`h-4 w-4 ${photo.featured ? 'fill-midnight-950' : ''}`} />
                        </button>
                      </div>

                      <div className="flex flex-1 flex-col gap-3 p-3.5">
                        <input
                          type="text"
                          value={photo.caption}
                          placeholder="Add a sweet caption..."
                          onChange={(e) => {
                            const val = e.target.value;
                            onChange({
                              ...story,
                              photos: story.photos.map((p) => (p.id === photo.id ? { ...p, caption: val } : p)),
                            });
                          }}
                          className="w-full rounded-lg border border-gold-200/15 bg-white/[0.04] px-3 py-2 text-xs text-champagne placeholder:text-champagne/35 focus:border-gold-300/50 focus:outline-none"
                        />

                        <div className="mt-auto flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMovePhoto(idx, -1)}
                              disabled={idx === 0}
                              className="rounded-lg border border-white/10 p-1.5 text-champagne/70 transition hover:border-gold-200/40 hover:text-gold-100 disabled:opacity-30"
                              title="Move up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMovePhoto(idx, 1)}
                              disabled={idx === story.photos.length - 1}
                              className="rounded-lg border border-white/10 p-1.5 text-champagne/70 transition hover:border-gold-200/40 hover:text-gold-100 disabled:opacity-30"
                              title="Move down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                replacingIdRef.current = photo.id;
                                replaceInputRef.current?.click();
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-champagne/80 transition hover:border-gold-200/40 hover:text-gold-100"
                            >
                              <RefreshCw className="h-3 w-3" />
                              Replace
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(photo.id)}
                              className="rounded-lg border border-rose-400/20 p-1.5 text-rose-300/80 transition hover:border-rose-400/50 hover:bg-rose-500/15"
                              title="Remove photo"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 3: MUSIC & EFFECTS */}
        {tab === 'audio' && (
          <div className="space-y-6">
            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Background Music (MP3)</h2>
              <p className="mt-1 text-xs text-champagne/65">
                Upload your favourite romantic song (MP3 / M4A / WAV). It fades in gently after she clicks &ldquo;Open Your Surprise&rdquo;. If none is uploaded, a subtle ambient celestial pad plays when sound is on.
              </p>

              <input
                ref={musicInputRef}
                type="file"
                accept="audio/mpeg,audio/mp3,audio/mp4,audio/wav,audio/*"
                onChange={(e) => handleMusicUpload(e.target.files)}
                className="hidden"
              />

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => musicInputRef.current?.click()}
                  className="btn-golden inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                >
                  <Music className="h-4 w-4" />
                  <span>{story.settings.musicUrl ? 'Replace MP3' : 'Upload MP3'}</span>
                </button>
                {story.settings.musicUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...story,
                        settings: { ...story.settings, musicUrl: null, musicFileName: null },
                      })
                    }
                    className="btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-300" />
                    Remove Audio
                  </button>
                )}
              </div>

              {story.settings.musicUrl && (
                <div className="mt-4 rounded-xl border border-gold-200/20 bg-midnight-950/60 p-4">
                  <p className="mb-2 text-xs text-gold-200">
                    Loaded track: <span className="font-medium">{story.settings.musicFileName || 'Custom audio'}</span>
                  </p>
                  <audio controls src={story.settings.musicUrl} className="w-full" />
                </div>
              )}
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Visual &amp; Audio Effects</h2>
              <div className="mt-4 divide-y divide-white/10">
                <ToggleRow
                  label="Enable Background Music"
                  description="Default music state when she opens the link (she can always toggle it)."
                  checked={story.settings.musicEnabled}
                  onChange={(checked) =>
                    onChange({ ...story, settings: { ...story.settings, musicEnabled: checked } })
                  }
                />
                <ToggleRow
                  label="Interactive Sound Effects"
                  description="Lantern chimes, rocket launch, firework burst, party popper & champagne clink."
                  checked={story.settings.sfxEnabled}
                  onChange={(checked) =>
                    onChange({ ...story, settings: { ...story.settings, sfxEnabled: checked } })
                  }
                />
                <ToggleRow
                  label="Fireworks"
                  description="Canvas firework bursts on Scene 3 wishes and Scene 8 finale."
                  checked={story.settings.fireworksEnabled}
                  onChange={(checked) =>
                    onChange({ ...story, settings: { ...story.settings, fireworksEnabled: checked } })
                  }
                />
                <ToggleRow
                  label="Floating Hearts"
                  description="Delicate soft blush & golden hearts gently rising across the sky."
                  checked={story.settings.floatingHeartsEnabled}
                  onChange={(checked) =>
                    onChange({ ...story, settings: { ...story.settings, floatingHeartsEnabled: checked } })
                  }
                />
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-gold-200/75">
                  Animation Intensity
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['gentle', 'balanced', 'magical'] as AnimationIntensity[]).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() =>
                        onChange({ ...story, settings: { ...story.settings, animationIntensity: level } })
                      }
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-3 text-xs font-medium capitalize transition ${
                        story.settings.animationIntensity === level
                          ? 'border-gold-300/60 bg-gold-300/18 text-gold-100'
                          : 'border-white/10 bg-white/[0.03] text-champagne/70 hover:border-white/25'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: SHARE & BACKUP */}
        {tab === 'share' && (
          <div className="space-y-6">
            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl text-gold-100">Shareable Link (Cloud)</h2>
                  <p className="mt-1 text-xs text-champagne/65">
                    {isSupabaseConfigured
                      ? 'Supabase is connected! Publish to upload all photos & music and generate a permanent link that works on any device without login.'
                      : 'Supabase credentials are not configured yet. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to your .env file (see .env.example and supabase/schema.sql) to enable cross-device cloud sharing.'}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium ${
                    isSupabaseConfigured
                      ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/35'
                      : 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/30'
                  }`}
                >
                  {isSupabaseConfigured ? 'Cloud Ready' : 'Local Preview Mode'}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={publishing || !isSupabaseConfigured}
                  className="btn-golden inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <CloudUpload className="h-4 w-4" />
                  <span>{publishing ? 'Publishing...' : 'Publish & Generate Link'}</span>
                </button>
                <a
                  href={previewUrl}
                  className="btn-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-medium"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Local Preview
                </a>
              </div>

              {shareUrl && (
                <div className="mt-5 rounded-xl border border-gold-300/35 bg-midnight-950/70 p-4">
                  <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-gold-200/80">
                    Unique Recipient Link
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      readOnly
                      value={shareUrl}
                      className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-gold-100 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(shareUrl)}
                      className="btn-glass inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
              )}

              {!isSupabaseConfigured && (
                <div className="mt-5 rounded-xl border border-white/10 bg-midnight-950/60 p-4 text-xs leading-relaxed text-champagne/75">
                  <p className="font-semibold text-gold-200">Quick 3-step Supabase setup:</p>
                  <ol className="mt-2 list-inside list-decimal space-y-1">
                    <li>Create a free Supabase project and run <code>supabase/schema.sql</code> in the SQL Editor.</li>
                    <li>Copy <code>.env.example</code> to <code>.env</code> and paste your project URL &amp; anon key.</li>
                    <li>Restart the dev server or redeploy — then click <strong>Publish &amp; Generate Link</strong>.</li>
                  </ol>
                </div>
              )}
            </section>

            <section className="glass-panel rounded-2xl p-5 sm:p-6">
              <h2 className="font-display text-2xl text-gold-100">Backup &amp; Restore</h2>
              <p className="mt-1 text-xs text-champagne/65">
                Export your entire personalised story (including photos &amp; music) as a JSON file, or restore a previous backup.
              </p>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json"
                onChange={(e) => handleImportJson(e.target.files)}
                className="hidden"
              />
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="btn-glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium"
                >
                  <Download className="h-3.5 w-3.5 text-gold-300" />
                  Export Backup JSON
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="btn-glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium"
                >
                  <Upload className="h-3.5 w-3.5 text-gold-300" />
                  Import Backup JSON
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateField('id', generateShareId(story.herName));
                    notify('Generated a new unique story ID.');
                  }}
                  className="btn-glass inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium"
                >
                  <Sparkles className="h-3.5 w-3.5 text-gold-300" />
                  New Share ID
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-full border border-rose-400/25 px-5 py-2.5 text-xs font-medium text-rose-200/85 transition hover:bg-rose-500/15"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

const Field: React.FC<{
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}> = ({ label, value, placeholder, onChange }) => (
  <div>
    <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-gold-200/75">
      {label}
    </label>
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-gold-200/20 bg-midnight-950/70 px-4 py-2.5 text-sm text-champagne placeholder:text-champagne/30 focus:border-gold-300/60 focus:outline-none"
    />
  </div>
);

const ToggleRow: React.FC<{
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, description, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 py-4">
    <div>
      <p className="text-sm font-medium text-gold-100">{label}</p>
      <p className="mt-0.5 text-xs text-champagne/60">{description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
        checked ? 'border-gold-300/70 bg-gold-300/40' : 'border-white/15 bg-white/10'
      }`}
    >
      <span
        className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6 bg-gold-100' : 'translate-x-1 bg-champagne/70'
        }`}
      />
    </button>
  </div>
);
