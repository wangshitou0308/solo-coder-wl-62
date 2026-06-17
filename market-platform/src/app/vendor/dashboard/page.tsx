'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { THEME_LABELS, STATUS_LABELS, STATUS_COLORS, FEE_TYPE_LABELS, CHECKIN_STATUS_LABELS, CHECKIN_STATUS_COLORS, CATEGORIES } from '@/lib/validations';
import { formatDate, formatDateTime, formatCurrency } from '@/lib/utils';

export default function VendorDashboardPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPayModal, setShowPayModal] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState<any>(null);
  const [editForm, setEditForm] = useState({ category: '', description: '' });
  const [payMethod, setPayMethod] = useState('ONLINE');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const res = await fetch('/api/applications');
    setApplications(await res.json());
    setLoading(false);
  };

  const handlePayment = async () => {
    if (!showPayModal) return;
    setProcessing(true);
    try {
      const res = await fetch(`/api/applications/${showPayModal.id}/pay`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: payMethod, receiptUrl: 'https://example.com/receipt-' + Date.now() }),
      });
      if (res.ok) {
        setShowPayModal(null);
        fetchData();
        alert('缴费成功！');
      } else {
        const data = await res.json();
        alert(data.error || '缴费失败');
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleCheckIn = async (appId: string) => {
    await fetch('/api/check-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId: appId, action: 'CHECKIN' }),
    });
    fetchData();
    alert('签到成功！');
  };

  const handleSaveEdit = async () => {
    if (!showEditModal) return;
    await fetch(`/api/applications/${showEditModal.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    }).catch(() => {});
    setShowEditModal(null);
    fetchData();
    alert('信息已更新');
  };

  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.status === 'PENDING').length,
    approved: applications.filter((a) => a.status === 'APPROVED').length,
    paid: applications.filter((a) => a.status === 'PAID').length,
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">我的报名</h1>
        <p className="text-gray-500">管理您的市集报名申请</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
        <div className="card p-5">
          <p className="text-sm text-gray-500 mb-1">总报名</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="card p-5 bg-yellow-50 border-yellow-100">
          <p className="text-sm text-yellow-600 mb-1">待审核</p>
          <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
        </div>
        <div className="card p-5 bg-blue-50 border-blue-100">
          <p className="text-sm text-blue-600 mb-1">待缴费</p>
          <p className="text-2xl font-bold text-blue-700">{stats.approved}</p>
        </div>
        <div className="card p-5 bg-green-50 border-green-100">
          <p className="text-sm text-green-600 mb-1">已确认</p>
          <p className="text-2xl font-bold text-green-700">{stats.paid}</p>
        </div>
      </div>

      {loading ? (
        <div className="card animate-pulse p-8 space-y-4">
          {[1, 2].map((i) => <div key={i} className="h-24 bg-gray-200 rounded" />)}
        </div>
      ) : applications.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">还没有报名记录</h3>
          <p className="text-gray-500 mb-6">浏览正在招募的市集，选择喜欢的报名吧</p>
          <Link href="/markets" className="btn-primary">
            浏览市集
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const ci = app.checkIn;
            const ciStatus = ci?.status || 'PENDING';
            return (
              <div key={app.id} className="card overflow-hidden">
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-24 bg-gradient-to-br from-primary-400 to-accent-400 p-4 flex items-center justify-center">
                    <svg className="w-12 h-12 text-white/90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div className="flex-1 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap mb-2">
                          <h3 className="text-lg font-bold text-gray-900">{app.stallName}</h3>
                          <span className={`badge ${STATUS_COLORS[app.status]}`}>
                            {STATUS_LABELS[app.status]}
                          </span>
                          <span className={`badge ${CHECKIN_STATUS_COLORS[ciStatus]}`}>
                            签到：{CHECKIN_STATUS_LABELS[ciStatus]}
                          </span>
                        </div>
                        <Link href={`/markets/${app.market?.id}`} className="text-primary-600 hover:text-primary-700 font-medium">
                          {app.market?.name}
                        </Link>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400 mb-1">提交时间</p>
                        <p className="text-sm text-gray-600">{formatDateTime(app.createdAt)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">经营品类</p>
                        <p className="text-sm font-medium">{app.category}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">所需面积</p>
                        <p className="text-sm font-medium">{app.areaRequired}㎡</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">市集时间</p>
                        <p className="text-sm font-medium">{formatDate(app.market?.startDate)}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">费用</p>
                        <p className="text-sm font-medium text-primary-600">
                          {app.market?.feeType === 'FREE' ? '免费' : formatCurrency(app.market?.feeAmount || 0)}
                        </p>
                      </div>
                    </div>

                    {app.rejectReason && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                        <span className="font-medium">驳回原因：</span>{app.rejectReason}
                      </div>
                    )}

                    {app.stall && (
                      <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-green-200 flex items-center justify-center">
                            <svg className="w-5 h-5 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          </div>
                          <div>
                            <p className="font-medium text-green-800">
                              摊位已分配：{app.stall.zone} · {app.stall.stallNumber}
                            </p>
                            <p className="text-xs text-green-600">
                              位置坐标 ({app.stall.positionX}, {app.stall.positionY})
                            </p>
                          </div>
                          <Link href="/vendor/my-stalls" className="ml-auto text-sm text-green-700 font-medium hover:text-green-800">
                            查看位置图 →
                          </Link>
                        </div>
                      </div>
                    )}

                    {ci?.checkInTime && (
                      <div className="mb-4 p-2 bg-gray-50 rounded text-sm text-gray-500">
                        {ciStatus === 'PRESENT' ? `✓ 已签到：${formatDateTime(ci.checkInTime)}` : `标记缺席：${formatDateTime(ci.checkInTime)}`}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                      <Link href={`/markets/${app.market?.id}`} className="btn-secondary text-sm">
                        查看市集
                      </Link>
                      <button
                        onClick={() => {
                          setShowEditModal(app);
                          setEditForm({ category: app.category, description: app.description || '' });
                        }}
                        className="btn-secondary text-sm"
                      >
                        修改信息
                      </button>
                      {app.status === 'APPROVED' && (
                        <button
                          onClick={() => setShowPayModal(app)}
                          className="btn-success text-sm"
                        >
                          立即缴费
                        </button>
                      )}
                      {(app.status === 'PAID') && ciStatus !== 'PRESENT' && (
                        <button
                          onClick={() => {
                            const now = new Date();
                            const start = new Date(app.market.startDate);
                            if (now < start && !(Date.now() - start.getTime() < 24 * 60 * 60 * 1000)) {
                              alert('活动尚未开始，请在活动开始前后签到');
                              return;
                            }
                            handleCheckIn(app.id);
                          }}
                          className="btn-primary text-sm"
                        >
                          扫码签到
                        </button>
                      )}
                      {app.payments?.length > 0 && (
                        <Link href="/vendor/payments" className="btn-secondary text-sm">
                          缴费明细
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showPayModal && (
        <div className="modal-backdrop" onClick={() => setShowPayModal(null)}>
          <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">确认缴费</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-4 bg-primary-50 border border-primary-200 rounded-xl text-center">
                <p className="text-sm text-primary-600 mb-1">应付金额</p>
                <p className="text-4xl font-bold text-primary-700">
                  {showPayModal.market?.feeType === 'FREE' ? '免费' : formatCurrency(showPayModal.market?.feeAmount || 0)}
                </p>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">市集</span>
                  <span className="font-medium">{showPayModal.market?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">摊位</span>
                  <span className="font-medium">{showPayModal.stallName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">收费方式</span>
                  <span className="font-medium">{FEE_TYPE_LABELS[showPayModal.market?.feeType]}</span>
                </div>
              </div>
              <div>
                <label className="label">缴费方式</label>
                <select className="select" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                  <option value="ONLINE">在线支付</option>
                  <option value="BANK">银行转账</option>
                  <option value="WECHAT">微信支付</option>
                  <option value="ALIPAY">支付宝</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <button onClick={() => setShowPayModal(null)} className="btn-secondary">
                取消
              </button>
              <button onClick={handlePayment} disabled={processing} className="btn-success">
                {processing ? '处理中...' : '确认缴费'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="modal-backdrop" onClick={() => setShowEditModal(null)}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">修改报名信息</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">经营品类</label>
                <select className="select" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">品牌/产品介绍</label>
                <textarea className="textarea" rows={4} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <button onClick={() => setShowEditModal(null)} className="btn-secondary">取消</button>
              <button onClick={handleSaveEdit} className="btn-primary">保存修改</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
