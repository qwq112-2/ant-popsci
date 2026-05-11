import { useEffect, useRef, useState } from 'react';
import { AiUploader } from './ai-uploader';

interface CountBox {
  x: number;
  y: number;
  w: number;
  h: number;
  confidence: number;
}

interface CountResponse {
  request_id: string;
  model_version: string;
  timestamp: string;
  count: number;
  boxes: CountBox[];
}

function CountResultView({ result, imageDataUrl }: { result: CountResponse; imageDataUrl: string }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) {
      setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
    } else {
      img.onload = () => setImgSize({ w: img.naturalWidth, h: img.naturalHeight });
    }
  }, [imageDataUrl]);

  return (
    <div className="p-6 bg-card border border-border rounded-xl space-y-4">
      <div className="flex items-baseline gap-3">
        <span className="text-display font-bold text-vermillion-700 tabular-nums">{result.count}</span>
        <span className="text-h3 text-muted-foreground">只蚂蚁</span>
      </div>

      {/* 原图 + boxes 叠加 */}
      <div className="relative inline-block max-w-full border border-border rounded-lg overflow-hidden">
        <img
          ref={imgRef}
          src={imageDataUrl}
          alt={`已标注 ${result.count} 只蚂蚁`}
          className="block max-w-full h-auto"
        />
        {imgSize && (
          <svg
            viewBox={`0 0 ${imgSize.w} ${imgSize.h}`}
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {result.boxes.map((b, i) => (
              <g key={i}>
                <rect
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  fill="rgba(220, 90, 60, 0.15)"
                  stroke="rgb(178, 70, 50)"
                  strokeWidth="2"
                />
                <text
                  x={b.x + 2}
                  y={b.y - 4}
                  fill="rgb(178, 70, 50)"
                  fontSize="11"
                  fontWeight="600"
                >
                  {(b.confidence * 100).toFixed(0)}%
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>

      <p className="text-small text-muted-foreground">
        共标注 {result.boxes.length} 个目标。半透明红框为 AI 推理位置，数字为置信度。
      </p>

      <p className="text-xs text-muted-foreground font-mono pt-2 border-t border-border">
        request_id: {result.request_id} · {result.model_version}
      </p>
    </div>
  );
}

export function CountUploader() {
  return (
    <AiUploader<CountResponse>
      endpoint="/ai/v1/count"
      buttonLabel="开始计数"
      renderResult={(result, imageDataUrl) => (
        <CountResultView result={result} imageDataUrl={imageDataUrl} />
      )}
    />
  );
}
