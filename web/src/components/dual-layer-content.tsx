import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Story 2.5: DualLayerContent — 儿童版/专业版双层文案 Tab
// FR2 实现：URL ?track=educator → 默认 child；?track=keeper 或无 query → 默认 pro
// 中文蚁圈首例双层文案 (UX spec L122 + L816)

interface Props {
  child: string;
  pro: string;
}

// v1 极简 markdown 子集：处理 **bold** + *italic* + 段落分隔（\n\n）
// 复杂 markdown 不引入 parser（避免依赖膨胀）；fixture 实测用 italic 学名 + bold 强调 + 段落
// 注意 ** 必须先处理（避免 * 匹配到 ** 的内层）
function renderSimpleMarkdown(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em class="font-latin italic">$1</em>')
    .split(/\n\n+/)
    .map((para) => `<p class="mb-4 last:mb-0">${para.trim()}</p>`)
    .join('');
}

export function DualLayerContent({ child, pro }: Props) {
  // SSR 默认 'pro'（饲养轨假定专业偏好）；CSR mount 后读 URL ?track=educator 切换
  const [activeTab, setActiveTab] = useState<'child' | 'pro'>('pro');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('track') === 'educator') {
      setActiveTab('child');
    }
  }, []);

  return (
    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'child' | 'pro')}>
      <TabsList className="mb-6">
        <TabsTrigger value="child" className="text-h3">
          儿童版
        </TabsTrigger>
        <TabsTrigger value="pro" className="text-h3">
          专业版
        </TabsTrigger>
      </TabsList>

      <TabsContent value="child" className="text-body leading-relaxed">
        <div dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(child) }} />
      </TabsContent>

      <TabsContent value="pro" className="text-body leading-relaxed">
        <div dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(pro) }} />
      </TabsContent>
    </Tabs>
  );
}
