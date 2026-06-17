'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { THEME_LABELS, FEE_TYPE_LABELS } from '@/lib/validations';
import { formatDate, formatCurrency } from '@/lib/utils';

export default function OrganizerMarketsPage() {
  const router = useRouter();
  const [markets, setMarkets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    theme: 'HANDMADE',
    description: '',
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '20:00',
    address: '',
    city: '',
    district: '',
    feeType: 'FREE',
    feeAmount: 0,
    feePercentage: 0,
    deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notice: '',
    totalStalls: 30,
  });

  useEffect(() => {
    fetchMarkets();
  }, []);

  const fetchMarkets = async () => {
    setLoading(true);
    const res = await fetch('/api/markets');
    const data = await res.json();
    setMarkets(data);
    setLoading(false);
  };

  const handleSubmit = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/markets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          feeAmount: Number(form.feeAmount),
          feePercentage: Number(form.feePercentage),
          totalStalls: Number(form.totalStalls),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setShowCreateModal(false);
      fetchMarkets();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const publishMarket = async (marketId: string) => {
    await fetch(`/api/markets/${marketId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'PUBLISHED' }),
    });
    fetchMarkets();
  };

  return (
    <div className="p-8">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">市集管理</h1>
          <p className="text-gray-500">创建和管理您的市集活动</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          创建新市集
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-32 bg-gray-200" />
              <div className="card-body space-y-3">
                <div className="h-5 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : markets.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">还没有创建市集</h3>
          <p className="text-gray-500 mb-6">创建您的第一个市集，开始招募优秀摊主</p>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            创建市集
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {markets.map((market) => (
            <div key={market.id} className="card hover:shadow-md transition-shadow">
              <div className="h-32 bg-gradient-to-br from-primary-200 to-accent-200 relative">
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="badge bg-white/90 text-gray-800 border-white">
                    {THEME_LABELS[market.theme]}
                  </span>
                  {market.status === 'DRAFT' && (
                    <span className="badge bg-gray-100 text-gray-700 border-gray-200">草稿</span>
                  )}
                  {market.status === 'PUBLISHED' && (
                    <span className="badge bg-green-100 text-green-700 border-green-200">已发布</span>
                  )}
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-white font-bold text-lg drop-shadow line-clamp-1">
                    {market.name}
                  </h3>
                </div>
              </div>
              <div className="card-body">
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">举办时间</span>
                    <span className="font-medium text-gray-900">{formatDate(market.startDate)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">地点</span>
                    <span className="font-medium text-gray-900 truncate max-w-[60%] text-right">
                      {market.city}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">摊位</span>
                    <span className="font-medium">
                      <span className="text-accent-600">{market.remainingStalls}</span>
                      <span className="text-gray-400">/{market.totalStalls}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">费用</span>
                    <span className="font-medium text-primary-600">
                      {market.feeType === 'FREE' ? '免费' : formatCurrency(market.feeAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">申请数</span>
                    <span className="font-medium text-gray-900">{market._count?.applications || 0}</span>
                  </div>
                </div>
                <div className="flex gap-2 pt-4 border-t border-gray-100">
                  {market.status === 'DRAFT' && (
                    <button
                      onClick={() => publishMarket(market.id)}
                      className="btn-success text-sm flex-1 py-2"
                    >
                      发布
                    </button>
                  )}
                  <Link
                    href={`/organizer/markets/${market.id}`}
                    className="btn-secondary text-sm flex-1 py-2 text-center"
                  >
                    详情
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">创建新市集</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)] space-y-6">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}

              <div>
                <h4 className="font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-100">基本信息</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="label">市集名称 *</label>
                    <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如：春日手作市集" />
                  </div>
                  <div>
                    <label className="label">主题类型 *</label>
                    <select className="select" value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value as any })}>
                      {Object.entries(THEME_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">摊位总数 *</label>
                    <input type="number" min={1} className="input" value={form.totalStalls} onChange={(e) => setForm({ ...form, totalStalls: Number(e.target.value) })} />
                  </div>
                  <div className="col-span-2">
                    <label className="label">市集介绍</label>
                    <textarea className="textarea" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="简要介绍市集特色、规模、目标人群等" />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-100">时间安排</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">开始日期 *</label>
                    <input type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">结束日期 *</label>
                    <input type="date" className="input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">每日开始时间 *</label>
                    <input type="time" className="input" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
                  </div>
                  <div>
                    <label className="label">每日结束时间 *</label>
                    <input type="time" className="input" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
                  </div>
                  <div className="col-span-2">
                    <label className="label">报名截止日期 *</label>
                    <input type="date" className="input" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-100">场地信息</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="label">城市 *</label>
                    <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="如：上海" />
                  </div>
                  <div>
                    <label className="label">区/县 *</label>
                    <input className="input" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} placeholder="如：徐汇区" />
                  </div>
                  <div>
                    <label className="label">详细地址 *</label>
                    <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="街道门牌号" />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-100">费用设置</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="label">收费方式 *</label>
                    <select className="select" value={form.feeType} onChange={(e) => setForm({ ...form, feeType: e.target.value as any })}>
                      {Object.entries(FEE_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>
                  {form.feeType !== 'FREE' && (
                    <div>
                      <label className="label">
                        {form.feeType === 'FIXED' ? '固定费用（元）' : '抽成比例（%）'}
                      </label>
                      <input
                        type="number"
                        className="input"
                        min={0}
                        value={form.feeType === 'FIXED' ? form.feeAmount : form.feePercentage}
                        onChange={(e) =>
                          form.feeType === 'FIXED'
                            ? setForm({ ...form, feeAmount: Number(e.target.value) })
                            : setForm({ ...form, feePercentage: Number(e.target.value) })
                        }
                      />
                    </div>
                  )}
                  {form.feeType === 'PERCENTAGE' && (
                    <div>
                      <label className="label">基础费用（元）</label>
                      <input type="number" min={0} className="input" value={form.feeAmount} onChange={(e) => setForm({ ...form, feeAmount: Number(e.target.value) })} />
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-100">其他</h4>
                <label className="label">摊主须知</label>
                <textarea className="textarea" rows={4} value={form.notice} onChange={(e) => setForm({ ...form, notice: e.target.value })} placeholder="摊主需要注意的事项、进场要求、撤场要求等" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <button onClick={() => setShowCreateModal(false)} className="btn-secondary">
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || !form.name || !form.city}
                className="btn-primary"
              >
                {submitting ? '创建中...' : '创建市集'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
