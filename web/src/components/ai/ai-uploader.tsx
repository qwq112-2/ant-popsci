import { useRef, useState, type ReactNode } from 'react';

// Story 6.7: AiUploader — dropzone + 预览 + 调 AI Mock 端点 + skeleton（强制 ≥ 2s）+ 错误内联
// UX-DR11: 强制最少 2-3s 模拟，强化"演示感"非真实推理
// FR23 / FR27 出现在外层页面

const MIN_LOADING_MS = 2000;
const MAX_BYTES = 5 * 1024 * 1024;

interface Props<T> {
  endpoint: string;            // /ai/v1/identify | /ai/v1/count
  buttonLabel: string;         // "开始识别" | "开始计数"
  renderResult: (result: T, imageDataUrl: string) => ReactNode;
}

interface ApiError {
  error: string;
  scope?: string;
  message?: string;
}

const apiBase =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.PUBLIC_AI_API_BASE) ||
  'http://localhost:8000';

function friendlyError(status: number, body: ApiError | null, retryAfter: string | null): string {
  if (status === 413) return '图片太大（> 5MB），请压缩后再上传。';
  if (status === 415) return '不支持的文件类型，请上传图片（PNG / JPG / WebP）。';
  if (status === 403) return '当前域名未授权调用 AI 服务（演示限制）。';
  if (status === 429) {
    const retry = retryAfter ? Number(retryAfter) : 0;
    if (body?.scope === 'per_day') return `今日演示次数已用完，请明天再试。`;
    return retry > 0
      ? `请求过于频繁，请 ${retry} 秒后重试。`
      : '请求过于频繁，请稍后重试。';
  }
  if (status === 422) return body?.message || 'AI 服务暂时无法处理这张图片，请换一张试试。';
  return '调用 AI 服务失败，请稍后重试。';
}

export function AiUploader<T = unknown>({ endpoint, buttonLabel, renderResult }: Props<T>) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<T | null>(null);
  const [error, setError] = useState<string>('');
  const [dragOver, setDragOver] = useState(false);

  const reset = () => {
    setFile(null);
    setPreview('');
    setResult(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFiles = (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      setError('请上传图片文件（PNG / JPG / WebP）。');
      return;
    }
    if (f.size > MAX_BYTES) {
      setError('图片太大（> 5MB），请压缩后再上传。');
      return;
    }
    setError('');
    setResult(null);
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(String(e.target?.result || ''));
    reader.readAsDataURL(f);
  };

  const submit = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);

    const startedAt = Date.now();
    try {
      const formData = new FormData();
      formData.append('image', file);
      const resp = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        body: formData,
        credentials: 'omit',
      });

      if (!resp.ok) {
        let body: ApiError | null = null;
        try {
          body = await resp.json();
        } catch {
          /* ignore */
        }
        setError(friendlyError(resp.status, body, resp.headers.get('Retry-After')));
        return;
      }

      const data = (await resp.json()) as T;
      // UX-DR11 强制 ≥ MIN_LOADING_MS 模拟感
      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_LOADING_MS) {
        await new Promise((r) => setTimeout(r, MIN_LOADING_MS - elapsed));
      }
      setResult(data);
    } catch (e) {
      console.error(e);
      setError('网络错误：无法连接 AI 服务。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* dropzone */}
      <label
        htmlFor="ai-uploader-input"
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`block border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
          dragOver
            ? 'border-vermillion-500 bg-vermillion-50 dark:bg-vermillion-950'
            : 'border-border hover:border-vermillion-500 hover:bg-muted'
        }`}
      >
        <input
          ref={fileInputRef}
          id="ai-uploader-input"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
          aria-label="选择图片上传"
        />
        {!preview && (
          <>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-3 text-muted-foreground" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p className="text-body mb-1">点击或拖拽图片到此处</p>
            <p className="text-small text-muted-foreground">支持 PNG / JPG / WebP，5MB 以下</p>
          </>
        )}
        {preview && (
          <div className="space-y-3">
            <img
              src={preview}
              alt="待识别图片预览"
              className="mx-auto max-h-64 rounded-lg border border-border"
            />
            <p className="text-small text-muted-foreground">
              {file?.name} · {file ? (file.size / 1024).toFixed(1) : 0} KB
            </p>
          </div>
        )}
      </label>

      {/* 错误 */}
      {error && (
        <div role="alert" className="p-4 bg-blood-50 dark:bg-blood-950 border border-blood-700 rounded-lg text-blood-700 dark:text-blood-400 text-small">
          {error}
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={!file || loading}
          className="px-8 py-3 bg-primary text-primary-foreground rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-vermillion-800 transition-colors font-medium"
        >
          {loading ? 'AI 推理中…' : buttonLabel}
        </button>
        {file && !loading && (
          <button
            type="button"
            onClick={reset}
            className="px-6 py-3 border border-border rounded-lg hover:border-vermillion-500 transition-colors text-muted-foreground hover:text-foreground"
          >
            重选
          </button>
        )}
      </div>

      {/* skeleton */}
      {loading && (
        <div className="p-6 bg-card border border-border rounded-xl space-y-3" aria-busy="true">
          <div className="h-6 bg-muted rounded animate-pulse w-1/3" />
          <div className="h-4 bg-muted rounded animate-pulse" />
          <div className="h-4 bg-muted rounded animate-pulse w-5/6" />
          <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
          <p className="text-xs text-muted-foreground text-center pt-2">
            (演示模式 · 强制最少 2 秒模拟感)
          </p>
        </div>
      )}

      {/* 结果 */}
      {result && !loading && renderResult(result, preview)}
    </div>
  );
}
