'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { THEME_LABELS, FEE_TYPE_LABELS } from '@/lib/validations';
import { formatDate, formatCurrency, cn } from '@/lib/utils';

interface Market {
  id: string;
  name: string;
  theme: string;
  startDate: string;
  endDate: string;
  city: string;
  district: string;
  address: string;
  feeType: string;
  feeAmount: number;
  totalStalls: number;
  remainingStalls: number;
  status: string;
  deadline: string;
}

export default function MarketsPage() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    theme: 'ALL',
    city: '',
    district: '',
    keyword: '',
  });

  useEffect(() => {
    fetchMarkets();
  }, [filters]);

  const fetchMarkets = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.theme !== 'ALL') params.set('theme', filters.theme);
    if (filters.city) params.set('city', filters.city);
    if (filters.district) params.set('district', filters.district);
    params.set('status', 'PUBLISHED');

    const res = await fetch(`/api/markets?${params.toString()}`);
    const data = await res.json();
    let filtered = data;
    if (filters.keyword) {
      const kw = filters.keyword.toLowerCase();
      filtered = filtered.filter((m: Market) =>
        m.name.toLowerCase().includes(kw) ||
        m.address.toLowerCase().includes(kw)
      );
    }
    setMarkets(filtered);
    setLoading(false);
  };

  const themeGradient = (theme: string) => {
    const gradients: Record<string, string> = {
      HANDMADE: 'from-pink-200 to-rose-200',
      FOOD: 'from-orange-200 to-amber-200',
      FARM: 'from-green-200 to-emerald-200',
      SECONDHAND: 'from-blue-200 to-cyan-200',
      CULTURAL: 'from-purple-200 to-violet-200',
      OTHER: 'from-gray-200 to-slate-200',
    };
    return gradients[theme] || gradients.OTHER;
  };

  return (
    <div className="container-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">浏览市集</h1>
        <p className="text-gray-500">发现城市里正在招募的优质市集</p>
      </div>

      <div className="card mb-8 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="label">主题类型</label>
            <select
              className="select"
              value={filters.theme}
              onChange={(e) => setFilters({ ...filters, theme: e.target.value })}
            >
              <option value="ALL">全部主题</option>
              {Object.entries(THEME_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">城市</label>
            <input
              type="text"
              className="input"
              placeholder="如：上海"
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            />
          </div>
          <div>
            <label className="label">区域</label>
            <input
              type="text"
              className="input"
              placeholder="如：静安区"
              value={filters.district}
              onChange={(e) => setFilters({ ...filters, district: e.target.value })}
            />
          </div>
          <div>
            <label className="label">搜索关键词</label>
            <input
              type="text"
              className="input"
              placeholder="市集名称或地址"
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-40 bg-gray-200" />
              <div className="card-body space-y-3">
                <div className="h-5 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : markets.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-500 mb-2">没有找到匹配的市集</p>
          <p className="text-gray-400 text-sm">试试调整筛选条件</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {markets.map((market) => (
            <Link
              key={market.id}
              href={`/markets/${market.id}`}
              className="card hover:shadow-lg transition-all duration-300 group"
            >
              <div className={cn('h-40 bg-gradient-to-br relative overflow-hidden', themeGradient(market.theme))}>
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="badge bg-white/90 text-gray-800 border-white">
                    {THEME_LABELS[market.theme]}
                  </span>
                  <span className="badge bg-accent-500/90 text-white border-accent-400">
                    {FEE_TYPE_LABELS[market.feeType]}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-white font-bold text-xl group-hover:text-white/90 line-clamp-1">
                    {market.name}
                  </h3>
                </div>
              </div>
              <div className="card-body">
                <div className="space-y-2.5 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{formatDate(market.startDate)} - {formatDate(market.endDate)}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <svg className="w-4 h-4 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="line-clamp-1">{market.city} {market.district} · {market.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>报名截止: {formatDate(market.deadline)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <span className="text-primary-600 font-bold text-lg">
                    {market.feeType === 'FREE' ? '免费参与' : formatCurrency(market.feeAmount)}
                  </span>
                  <div className="text-sm">
                    <span className="font-semibold text-accent-600">{market.remainingStalls}</span>
                    <span className="text-gray-400"> / {market.totalStalls} 位</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
