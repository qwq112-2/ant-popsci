import { AiUploader } from './ai-uploader';

interface IdentifyCandidate {
  genus: string;
  chinese_name: string;
  confidence: number;
}

interface IdentifyResponse {
  request_id: string;
  model_version: string;
  timestamp: string;
  candidates: IdentifyCandidate[];
}

export function IdentifyUploader() {
  return (
    <AiUploader<IdentifyResponse>
      endpoint="/ai/v1/identify"
      buttonLabel="开始识别"
      renderResult={(result) => (
        <div className="p-6 bg-card border border-border rounded-xl space-y-4">
          <h2 className="text-h2 font-semibold">识别结果（Top-3 候选属）</h2>
          <ul className="space-y-3">
            {result.candidates.map((c, i) => (
              <li key={c.genus} className="flex items-center gap-4 p-3 border border-border rounded-lg">
                <span className="text-h3 font-bold text-vermillion-700 w-8 text-center">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-latin italic font-medium">{c.genus}</span>
                    <span className="text-small text-muted-foreground">{c.chinese_name}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-vermillion-700 transition-all"
                      style={{ width: `${(c.confidence * 100).toFixed(0)}%` }}
                    />
                  </div>
                </div>
                <span className="text-small font-mono text-muted-foreground tabular-nums">
                  {(c.confidence * 100).toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground font-mono pt-2 border-t border-border">
            request_id: {result.request_id} · {result.model_version}
          </p>
        </div>
      )}
    />
  );
}
