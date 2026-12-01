import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Card, CharacterSet } from '../types';
import { INTEGRATED_CHINESE_PARTS } from '../data/integratedChineseLessons';
import { getDisplayHanzi } from '../lib/hanziVariants';

interface CardPickerProps {
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  characterSet: CharacterSet;
  excludedIds?: Set<string>;
}

const PAGE_SIZE = 50;

export default function CardPicker({ selectedIds, onToggle, characterSet, excludedIds }: CardPickerProps) {
  const [page, setPage] = useState(1);
  const [part, setPart] = useState<number | undefined>();
  const [lesson, setLesson] = useState<number | undefined>();
  const [search, setSearch] = useState('');
  const { data, isLoading, isError } = useQuery({
    queryKey: ['cardPicker', page, part, lesson, search],
    queryFn: () => api.getCards({
      page,
      limit: PAGE_SIZE,
      textbookPart: part,
      lessonNumbers: lesson === undefined ? undefined : [lesson],
      search: search.trim() || undefined,
    }),
  });

  const visibleCards = (data?.cards || []).filter((card: Card) => !excludedIds?.has(card.id));
  const visibleIds = visibleCards.map((card: Card) => card.id);
  const allVisibleSelected = visibleIds.length > 0 && visibleIds.every((id: string) => selectedIds.has(id));
  const lessons = INTEGRATED_CHINESE_PARTS.find((item) => item.part === part)?.lessons || [];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <select aria-label="Textbook part" value={part ?? ''} onChange={(e) => {
          setPart(e.target.value ? Number(e.target.value) : undefined);
          setLesson(undefined);
          setPage(1);
        }} className="w-full text-sm">
          <option value="">All parts</option>
          {INTEGRATED_CHINESE_PARTS.map((item) => <option key={item.part} value={item.part}>{item.label}</option>)}
        </select>
        <select aria-label="Lesson" value={lesson ?? ''} disabled={part === undefined} onChange={(e) => {
          setLesson(e.target.value ? Number(e.target.value) : undefined);
          setPage(1);
        }} className="w-full text-sm disabled:opacity-50">
          <option value="">All lessons</option>
          {lessons.map((number) => <option key={number} value={number}>Lesson {number}</option>)}
        </select>
      </div>
      <input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        placeholder="Search cards (optional)" aria-label="Search cards" className="w-full text-sm" />
      <div className="flex items-center justify-between gap-2 text-xs text-ink-light">
        <span>{data ? `${data.pagination.total} cards · Page ${page} of ${Math.max(1, data.pagination.totalPages)}` : 'Loading cards...'}</span>
        <button type="button" onClick={() => visibleIds.forEach((id: string) => { if (allVisibleSelected === selectedIds.has(id)) onToggle(id); })}
          disabled={visibleIds.length === 0} className="text-stamp-red disabled:opacity-50">
          {allVisibleSelected ? 'Clear this page' : 'Select this page'}
        </button>
      </div>
      <div className="max-h-64 overflow-y-auto space-y-2" aria-label="Browse cards">
        {isLoading ? <p className="text-ink-light text-sm text-center py-8">Loading cards...</p>
          : isError ? <p className="text-stamp-red text-sm text-center py-8">Could not load cards. Try again.</p>
          : visibleCards.length === 0 ? <p className="text-ink-light text-sm text-center py-8">No cards on this page to add.</p>
          : visibleCards.map((card: Card) => (
            <label key={card.id} className={`w-full text-left p-3 border-2 transition-all flex items-center gap-4 min-w-0 cursor-pointer ${selectedIds.has(card.id) ? 'border-stamp-red bg-stamp-red-light' : 'border-border hover:border-stamp-red'}`}>
              <input type="checkbox" checked={selectedIds.has(card.id)} onChange={() => onToggle(card.id)} aria-label={`Select ${getDisplayHanzi(card, characterSet)} ${card.english}`} />
              <span className="text-2xl font-kaiti text-stamp-red shrink-0">{getDisplayHanzi(card, characterSet)}</span>
              <span className="min-w-0"><span className="block text-xs text-ink-light break-words">{card.pinyinDisplay}</span><span className="block text-sm text-ink break-words">{card.english}</span></span>
            </label>
          ))}
      </div>
      <div className="flex justify-between items-center gap-2 text-sm">
        <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="vintage-btn disabled:opacity-50">Previous</button>
        <span className="text-xs text-ink-light">{selectedIds.size} selected</span>
        <button type="button" disabled={!data || page >= data.pagination.totalPages} onClick={() => setPage((value) => value + 1)} className="vintage-btn disabled:opacity-50">Next</button>
      </div>
    </div>
  );
}
