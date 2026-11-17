import React, { useState, useRef } from 'react';
import { ProjectPattern } from '../types';
import { sound } from '../utils/audio';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Trash2,
  Maximize2,
  X,
  Plus,
  BookOpen,
} from 'lucide-react';

interface PatternVaultProps {
  projectTitle: string;
  craftLabel: string;
  patterns: ProjectPattern[];
  onUpdatePatterns: (patterns: ProjectPattern[]) => void;
}

// Resize image gently via canvas so it safely fits in localStorage
function compressImageToDataUrl(file: File, maxDim = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export const PatternVault: React.FC<PatternVaultProps> = ({
  projectTitle,
  craftLabel,
  patterns,
  onUpdatePatterns,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showTextForm, setShowTextForm] = useState(false);
  const [patternName, setPatternName] = useState('');
  const [patternText, setPatternText] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewPattern, setPreviewPattern] = useState<ProjectPattern | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    try {
      if (file.type.startsWith('image/')) {
        const dataUrl = await compressImageToDataUrl(file);
        const newPattern: ProjectPattern = {
          id: `pat-${Date.now()}`,
          name: file.name,
          kind: 'image',
          dataUrl,
          addedAt: Date.now(),
        };
        onUpdatePatterns([newPattern, ...patterns]);
        sound.playTaskComplete();
      } else if (
        file.type === 'text/plain' ||
        file.name.endsWith('.txt') ||
        file.name.endsWith('.md')
      ) {
        const text = await file.text();
        const newPattern: ProjectPattern = {
          id: `pat-${Date.now()}`,
          name: file.name,
          kind: 'text',
          textContent: text,
          addedAt: Date.now(),
        };
        onUpdatePatterns([newPattern, ...patterns]);
        sound.playTaskComplete();
      } else if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        if (file.size > 1.8 * 1024 * 1024) {
          setUploadError(
            'PDF is over 1.8 MB for browser storage. Try screenshotting pages as images or pasting the text steps!'
          );
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const newPattern: ProjectPattern = {
            id: `pat-${Date.now()}`,
            name: file.name,
            kind: 'pdf',
            dataUrl: reader.result as string,
            addedAt: Date.now(),
          };
          onUpdatePatterns([newPattern, ...patterns]);
          sound.playTaskComplete();
        };
        reader.readAsDataURL(file);
      } else {
        setUploadError('Please upload an image (PNG/JPG), PDF, or TXT/MD pattern file.');
      }
    } catch (err) {
      console.error(err);
      setUploadError('Could not process that file. Try a smaller image or paste text instructions.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveTextPattern = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patternText.trim()) return;
    const newPattern: ProjectPattern = {
      id: `pat-${Date.now()}`,
      name: patternName.trim() || `${craftLabel} Instructions`,
      kind: 'text',
      textContent: patternText.trim(),
      addedAt: Date.now(),
    };
    onUpdatePatterns([newPattern, ...patterns]);
    setPatternName('');
    setPatternText('');
    setShowTextForm(false);
    sound.playTaskComplete();
  };

  const handleDelete = (id: string) => {
    onUpdatePatterns(patterns.filter((p) => p.id !== id));
    if (previewPattern?.id === id) setPreviewPattern(null);
    sound.playStitchClick();
  };

  return (
    <div className="bg-[#1b172e] border border-[#3b325c] rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">📐</span>
          <div>
            <h3 className="text-sm font-bold text-white leading-tight">
              Pattern & Instructions Vault
            </h3>
            <p className="text-[11px] text-purple-300/70">
              Keep charts, diagrams, or steps handy for {projectTitle}
            </p>
          </div>
        </div>
      </div>

      {/* Upload & Paste Action Buttons */}
      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.txt,.md"
          onChange={handleFileUpload}
          className="hidden"
          id="pattern-file-upload"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 py-2.5 px-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Upload Pattern / Chart</span>
        </button>

        <button
          type="button"
          onClick={() => setShowTextForm(!showTextForm)}
          className="py-2.5 px-3 bg-[#251f40] hover:bg-[#322a57] text-pink-200 rounded-xl text-xs font-bold border border-pink-500/30 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-pink-400" />
          <span>Paste Steps</span>
        </button>
      </div>

      <p className="text-[10px] text-purple-300/60">
        Supports PNG, JPG, PDF charts, or TXT/MD instructions. Saved locally on your device.
      </p>

      {uploadError && (
        <div className="p-2.5 bg-rose-950/40 border border-rose-700/50 rounded-xl text-[11px] text-rose-200">
          {uploadError}
        </div>
      )}

      {/* Inline Text Instructions Form */}
      {showTextForm && (
        <form
          onSubmit={handleSaveTextPattern}
          className="p-3 bg-[#130f24] border border-pink-500/30 rounded-xl space-y-2.5 animate-fade-in"
        >
          <input
            type="text"
            placeholder="Pattern title (e.g. Row 1-20 Chart, Fold Steps)..."
            value={patternName}
            onChange={(e) => setPatternName(e.target.value)}
            className="w-full bg-[#1b172e] border border-purple-800/40 rounded-lg px-3 py-1.5 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-pink-500"
          />
          <textarea
            rows={4}
            required
            placeholder="Paste stitch pattern, cross-stitch key, origami folds, or sewing steps..."
            value={patternText}
            onChange={(e) => setPatternText(e.target.value)}
            className="w-full bg-[#1b172e] border border-purple-800/40 rounded-lg px-3 py-2 text-xs text-white placeholder-purple-400/50 focus:outline-none focus:border-pink-500 font-mono"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTextForm(false)}
              className="flex-1 py-1.5 bg-[#251f40] text-purple-200 rounded-lg text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-1.5 bg-pink-600 hover:bg-pink-500 text-white rounded-lg text-xs font-bold cursor-pointer"
            >
              Save Pattern
            </button>
          </div>
        </form>
      )}

      {/* Pattern List */}
      {patterns.length === 0 ? (
        <div className="p-4 rounded-xl border border-dashed border-purple-800/40 text-center text-xs text-purple-300/60">
          No patterns uploaded yet for this {craftLabel.toLowerCase()} project.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
          {patterns.map((pat) => (
            <div
              key={pat.id}
              className="p-3 rounded-xl bg-[#130f24] border border-purple-800/40 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {pat.kind === 'image' ? (
                    <ImageIcon className="w-4 h-4 text-pink-400 shrink-0" />
                  ) : pat.kind === 'pdf' ? (
                    <BookOpen className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : (
                    <FileText className="w-4 h-4 text-teal-400 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-white truncate">{pat.name}</span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewPattern(pat)}
                    className="p-1.5 text-purple-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                    title="Expand pattern view"
                    aria-label={`Expand ${pat.name}`}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pat.id)}
                    className="p-1.5 text-purple-400/50 hover:text-rose-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                    title="Remove pattern"
                    aria-label={`Delete ${pat.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {pat.kind === 'image' && pat.dataUrl && (
                <div
                  onClick={() => setPreviewPattern(pat)}
                  className="cursor-pointer rounded-lg overflow-hidden border border-purple-900/50 bg-black/20 max-h-36 flex items-center justify-center"
                >
                  <img
                    src={pat.dataUrl}
                    alt={pat.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-36 object-contain"
                  />
                </div>
              )}

              {pat.kind === 'text' && pat.textContent && (
                <pre className="text-[11px] text-purple-100/90 font-mono whitespace-pre-wrap bg-[#1b172e] p-2.5 rounded-lg border border-purple-900/40 max-h-32 overflow-y-auto leading-relaxed">
                  {pat.textContent}
                </pre>
              )}

              {pat.kind === 'pdf' && (
                <button
                  type="button"
                  onClick={() => setPreviewPattern(pat)}
                  className="w-full py-1.5 bg-[#201a38] hover:bg-[#2a224a] text-amber-200 rounded-lg text-[11px] font-bold border border-amber-500/30 cursor-pointer"
                >
                  Open PDF Pattern Viewer
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen / Large Pattern Viewer Modal */}
      {previewPattern && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in"
        >
          <div className="w-full max-w-3xl bg-[#1b172e] border border-purple-500/40 rounded-2xl p-5 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-purple-900/40 mb-4">
              <h4 className="text-sm font-bold text-white truncate">{previewPattern.name}</h4>
              <button
                type="button"
                onClick={() => setPreviewPattern(null)}
                className="p-1.5 text-purple-300 hover:text-white rounded-lg hover:bg-white/10 cursor-pointer"
                aria-label="Close pattern viewer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto flex items-center justify-center bg-[#130f24] rounded-xl p-3">
              {previewPattern.kind === 'image' && previewPattern.dataUrl && (
                <img
                  src={previewPattern.dataUrl}
                  alt={previewPattern.name}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[70vh] object-contain rounded-lg"
                />
              )}

              {previewPattern.kind === 'text' && (
                <pre className="w-full text-xs sm:text-sm text-purple-100 font-mono whitespace-pre-wrap p-3 leading-relaxed">
                  {previewPattern.textContent}
                </pre>
              )}

              {previewPattern.kind === 'pdf' && previewPattern.dataUrl && (
                <iframe
                  src={previewPattern.dataUrl}
                  title={previewPattern.name}
                  className="w-full h-[70vh] rounded-lg border-0 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
