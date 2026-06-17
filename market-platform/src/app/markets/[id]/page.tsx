'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { THEME_LABELS, FEE_TYPE_LABELS, CATEGORIES, STATUS_COLORS, STATUS_LABELS } from '@/lib/validations';
import { formatDate, formatCurrency } from '@/lib/utils';

export default function MarketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [market, setMarket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [myApplication, setMyApplication] = useState<any>(null);
  const [applyForm, setApplyForm] = useState({
    stallName: '',
    category: '烘焙',
    areaRequired: 2,
    needsElectricity: false,
    electricityDesc: '',
    description: '',
    stallPhotos: [] as string[],
    productPhotos: [] as string[],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMarket();
    checkAuth();
  }, [params.id]);

  const checkAuth = async () => {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const data = await res.json();
      setCurrentUser(data.user);
    }
  };

  const fetchMarket = async () => {
    const res = await fetch(`/api/markets/${params.id}`);
    if (res.ok) {
      const data = await res.json();
      setMarket(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (currentUser && market && currentUser.role === 'VENDOR') {
      const app = market.applications?.find((a: any) => a.vendorId === currentUser.id);
      setMyApplication(app || null);
    }
  }, [currentUser, market]);

  const handleApply = async () => {
    if (!currentUser) {
      router.push('/login');
      return;
    }
    if (currentUser.role !== 'VENDOR') {
      alert('请使用摊主账号报名');
      return;
    }
    setShowApplyModal(true);
  };

  const submitApplication = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...applyForm,
          marketId: params.id,
          stallPhotos: applyForm.stallPhotos.length > 0
            ? applyForm.stallPhotos
            : ['https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400'],
          productPhotos: applyForm.productPhotos.length > 0
            ? applyForm.productPhotos
            : ['https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400'],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setShowApplyModal(false);
      fetchMarket();
      alert('报名申请已提交！');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page">
        <div className="card animate-pulse">
          <div className="h-64 bg-gray-200" />
          <div className="card-body space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-200 rounded w-1/4" />
            <div className="h-4 bg-gray-200 rounded w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!market) {
    return (
      <div className="container-page text-center py-20">
        <p className="text-gray-500">市集不存在</p>
        <Link href="/markets" className="link mt-4 inline-block">返回列表</Link>
      </div>
    );
  }

  const gradient = {
    HANDMADE: 'from-pink-400 to-rose-500',
    FOOD: 'from-orange-400 to-amber-500',
    FARM: 'from-green-400 to-emerald-500',
    SECONDHAND: 'from-blue-400 to-cyan-500',
    CULTURAL: 'from-purple-400 to-violet-500',
    OTHER: 'from-gray-400 to-slate-500',
  }[market.theme] || 'from-gray-400 to-slate-500';

  return (
    <div className="container-page">
      <Link href="/markets" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        返回市集列表
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card overflow-hidden">
            <div className={`h-64 bg-gradient-to-br ${gradient} relative`}>
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <span className="badge bg-white/20 text-white border-white/30 backdrop-blur">
                    {THEME_LABELS[market.theme]}
                  </span>
                  <span className="badge bg-white/20 text-white border-white/30 backdrop-blur">
                    {FEE_TYPE_LABELS[market.feeType]}
                  </span>
                </div>
                <h1 className="text-3xl font-bold mb-2">{market.name}</h1>
                <div className="flex items-center gap-4 text-white/80 text-sm">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {market.organizer?.name}
                  </span>
                </div>
              </div>
            </div>
            <div className="card-body">
              {market.description && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">市集介绍</h3>
                  <p className="text-gray-600 leading-relaxed">{market.description}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">举办时间</div>
                  <div className="font-medium text-gray-900">
                    {formatDate(market.startDate)} - {formatDate(market.endDate)}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">每日 {market.startTime} - {market.endTime}</div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">报名截止</div>
                  <div className="font-medium text-gray-900">{formatDate(market.deadline)}</div>
                </div>
                <div className="col-span-2">
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-1">活动地址</div>
                  <div className="font-medium text-gray-900">
                    {market.city} {market.district} {market.address}
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-sm mb-1">摊位数量</div>
                  <div className="font-medium text-gray-900">
                    共 {market.totalStalls} 个，剩余{' '}
                    <span className="text-accent-600">{market.remainingStalls}</span> 个
                  </div>
                </div>
                <div>
                  <div className="text-gray-500 text-sm mb-1">摊位费用</div>
                  <div className="font-medium text-primary-600 text-lg">
                    {market.feeType === 'FREE' ? '免费' : formatCurrency(market.feeAmount)}
                    {market.feeType === 'PERCENTAGE' && ` + ${market.feePercentage}% 抽成`}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {market.notice && (
            <div className="card">
              <div className="card-header">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  摊主须知
                </h3>
              </div>
              <div className="card-body">
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{market.notice}</p>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-gray-900">摊位布局预览</h3>
            </div>
            <div className="card-body">
              <div className="relative bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl overflow-x-auto">
                <svg viewBox="0 0 620 400" className="w-full min-w-[620px] h-[400px]">
                  <defs>
                    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="0.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                  <text x="310" y="25" textAnchor="middle" fill="#6b7280" fontSize="14" fontWeight="600">
                    🚪 入口方向 →
                  </text>
                  {market.stalls?.map((stall: any) => (
                    <g key={stall.id}>
                      <rect
                        x={stall.positionX || 50}
                        y={stall.positionY || 50}
                        width={stall.width || 80}
                        height={stall.height || 60}
                        rx={6}
                        fill={stall.applicationId ? '#d1fae5' : '#ffffff'}
                        stroke={stall.applicationId ? '#10b981' : '#d1d5db'}
                        strokeWidth={2}
                      />
                      <text
                        x={(stall.positionX || 50) + (stall.width || 80) / 2}
                        y={(stall.positionY || 50) + (stall.height || 60) / 2 + 5}
                        textAnchor="middle"
                        fill={stall.applicationId ? '#065f46' : '#6b7280'}
                        fontSize="12"
                        fontWeight="600"
                      >
                        {stall.stallNumber}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
              <div className="flex items-center gap-6 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-white border-2 border-gray-300" />
                  <span className="text-gray-600">可用摊位</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-100 border-2 border-green-500" />
                  <span className="text-gray-600">已分配</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card sticky top-20">
            <div className="card-body">
              {myApplication ? (
                <div className="space-y-4">
                  <div className="text-center pb-4 border-b border-gray-100">
                    <p className="text-sm text-gray-500 mb-1">您的报名状态</p>
                    <span className={`badge px-4 py-1.5 text-sm ${STATUS_COLORS[myApplication.status]}`}>
                      {STATUS_LABELS[myApplication.status]}
                    </span>
                  </div>
                  {myApplication.rejectReason && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                      <p className="font-medium mb-1">驳回原因</p>
                      <p>{myApplication.rejectReason}</p>
                    </div>
                  )}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">摊位名称</span>
                      <span className="font-medium text-gray-900">{myApplication.stallName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">经营品类</span>
                      <span className="font-medium text-gray-900">{myApplication.category}</span>
                    </div>
                  </div>
                  {myApplication.status === 'APPROVED' && (
                    <Link
                      href="/vendor/dashboard"
                      className="btn-success w-full"
                    >
                      前往缴费确认
                    </Link>
                  )}
                  {(myApplication.status === 'PAID' || myApplication.status === 'APPROVED') && myApplication.assignedStallId && (
                    <Link href="/vendor/dashboard" className="btn-primary w-full">
                      查看摊位分配
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center pb-4 border-b border-gray-100">
                    <div className="text-3xl font-bold text-primary-600 mb-1">
                      {market.feeType === 'FREE' ? '免费' : formatCurrency(market.feeAmount)}
                    </div>
                    <p className="text-sm text-gray-500">
                      {market.remainingStalls}/{market.totalStalls} 个摊位可申请
                    </p>
                  </div>
                  <button
                    onClick={handleApply}
                    disabled={market.remainingStalls <= 0 || new Date() > new Date(market.deadline)}
                    className="btn-primary w-full py-3 text-base"
                  >
                    {market.remainingStalls <= 0 ? '摊位已满' : new Date() > new Date(market.deadline) ? '报名已截止' : '立即报名申请'}
                  </button>
                  <p className="text-xs text-center text-gray-400">
                    报名截止：{formatDate(market.deadline)}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h4 className="font-medium text-gray-900">联系方式</h4>
            </div>
            <div className="card-body text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">主办方</span>
                <span className="font-medium">{market.organizer?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">邮箱</span>
                <span className="font-medium text-primary-600">{market.organizer?.email}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showApplyModal && (
        <div className="modal-backdrop" onClick={() => setShowApplyModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">提交报名申请</h3>
              <button
                onClick={() => setShowApplyModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                  {error}
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <label className="label">摊位名称 *</label>
                  <input
                    type="text"
                    className="input"
                    value={applyForm.stallName}
                    onChange={(e) => setApplyForm({ ...applyForm, stallName: e.target.value })}
                    placeholder="请输入您的摊位名称"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">经营品类 *</label>
                    <select
                      className="select"
                      value={applyForm.category}
                      onChange={(e) => setApplyForm({ ...applyForm, category: e.target.value })}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">所需面积（㎡） *</label>
                    <input
                      type="number"
                      className="input"
                      min={1}
                      max={50}
                      value={applyForm.areaRequired}
                      onChange={(e) => setApplyForm({ ...applyForm, areaRequired: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                  <input
                    type="checkbox"
                    id="needsElectricity"
                    checked={applyForm.needsElectricity}
                    onChange={(e) => setApplyForm({ ...applyForm, needsElectricity: e.target.checked })}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <label htmlFor="needsElectricity" className="font-medium text-gray-900 cursor-pointer">
                      需要用电
                    </label>
                    {applyForm.needsElectricity && (
                      <input
                        type="text"
                        className="input mt-2"
                        placeholder="请描述用电设备、功率等（如：烤箱 3kW）"
                        value={applyForm.electricityDesc}
                        onChange={(e) => setApplyForm({ ...applyForm, electricityDesc: e.target.value })}
                      />
                    )}
                  </div>
                </div>
                <div>
                  <label className="label">品牌/产品介绍</label>
                  <textarea
                    className="textarea"
                    rows={3}
                    value={applyForm.description}
                    onChange={(e) => setApplyForm({ ...applyForm, description: e.target.value })}
                    placeholder="介绍一下您的品牌、产品特色等"
                  />
                </div>
                <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg text-sm text-primary-800">
                  <p className="font-medium mb-1">📸 照片提交说明</p>
                  <p>系统将为您生成示例摊位和产品图片，报名成功后您可在摊主后台上传真实照片。</p>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <button
                onClick={() => setShowApplyModal(false)}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                onClick={submitApplication}
                disabled={submitting || !applyForm.stallName}
                className="btn-primary"
              >
                {submitting ? '提交中...' : '提交申请'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
