import { useState, useEffect, useRef } from 'react';
import Fuse from 'fuse.js';

// Story 3.3: SearchBox — Header 搜索框 + debounce 200ms 即时下拉 + Enter 跳 /search?q=
// FR18: 中文 + 学名双关键词命中

interface SearchEntry {
  id: string;
  zh_name: string;
  latin_name: string;
  is_invasive: boolean;
}

interface Props {
  searchIndex: SearchEntry[];
}

export function SearchBox({ searchIndex }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchEntry[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const fuseRef = useRef<Fuse<SearchEntry> | null>(null);

  useEffect(() => {
    fuseRef.current = new Fuse(searchIndex, {
      keys: ['zh_name', 'latin_name'],
      threshold: 0.3,
      includeMatches: true,
    });
  }, [searchIndex]);

  useEffect(() => {
    if (query.length === 0) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    const timer = setTimeout(() => {
      if (fuseRef.current) {
        const matches = fuseRef.current.search(query).slice(0, 8);
        setResults(matches.map((m) => m.item));
        setShowDropdown(true);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(query.trim())}`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setQuery('');
      setShowDropdown(false);
    }
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query && setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          placeholder="搜索物种..."
          className="w-48 lg:w-56 px-3 py-1.5 text-small bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-vermillion-500 transition-all"
          aria-label="搜索物种（中文名或学名）"
        />
      </form>
      {showDropdown && (
        <div className="absolute top-full mt-2 right-0 w-72 bg-card border border-border rounded-xl shadow-lg max-h-96 overflow-y-auto z-50">
          {results.length > 0 ? (
            <ul className="py-2">
              {results.map((r) => (
                <li key={r.id}>
                  <a
                    href={`/species/${r.id}`}
                    className="block px-4 py-2 hover:bg-muted transition-colors"
                  >
                    <div className="font-medium text-foreground">{r.zh_name}</div>
                    <div className="text-xs text-muted-foreground italic font-latin">{r.latin_name}</div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-3 text-small text-muted-foreground">
              未找到匹配物种，可尝试 <a href="/species" className="text-primary underline">常见物种</a> 链接
            </div>
          )}
        </div>
      )}
    </div>
  );
}
