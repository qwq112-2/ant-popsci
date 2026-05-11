import { useState, useEffect } from 'react';
import Fuse from 'fuse.js';

// Story 3.3: SearchResultsFilter — /search 页 React island
// 读 URL ?q= + Fuse 客户端过滤已 SSR 渲染的 [data-search-id] 卡片 visibility
// 优势: SpeciesCard 不重写 + SEO 友好（所有卡片 SSR 在 HTML）

interface SearchEntry {
  id: string;
  zh_name: string;
  latin_name: string;
}

interface Props {
  searchIndex: SearchEntry[];
}

export function SearchResultsFilter({ searchIndex }: Props) {
  const [query, setQuery] = useState('');
  const [matchCount, setMatchCount] = useState(searchIndex.length);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get('q') || '');
  }, []);

  useEffect(() => {
    const cards = document.querySelectorAll<HTMLElement>('[data-search-id]');

    if (!query) {
      cards.forEach((c) => c.classList.remove('hidden'));
      setMatchCount(searchIndex.length);
      return;
    }

    const fuse = new Fuse(searchIndex, {
      keys: ['zh_name', 'latin_name'],
      threshold: 0.3,
    });
    const matchedIds = new Set(fuse.search(query).map((m) => m.item.id));

    cards.forEach((c) => {
      const id = c.dataset.searchId;
      if (id && matchedIds.has(id)) {
        c.classList.remove('hidden');
      } else {
        c.classList.add('hidden');
      }
    });
    setMatchCount(matchedIds.size);
  }, [query, searchIndex]);

  return (
    <div className="mb-8">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索物种..."
          className="w-full sm:w-96 px-4 py-2 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-vermillion-500"
          aria-label="搜索物种（中文名或学名）"
        />
        <p className="text-small text-muted-foreground">
          {query ? <>「{query}」匹配 <strong>{matchCount}</strong> 个物种</> : <>共 <strong>{matchCount}</strong> 个物种</>}
        </p>
      </div>
    </div>
  );
}
