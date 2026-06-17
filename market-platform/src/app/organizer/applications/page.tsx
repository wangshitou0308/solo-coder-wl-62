'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { THEME_LABELS, STATUS_LABELS, STATUS_COLORS } from '@/lib/validations';
import { formatDate, formatDateTime } from '@/lib/utils';

export default function OrganizerApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [markets, setMarkets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ marketId: 'ALL', status: 'ALL' });
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [appsRes, marketsRes] = await Promise.all([
      fetch('/api/applications'),
      fetch('/api/markets'),
    ]);
    setApplications(await appsRes.json());
    setMarkets(await marketsRes.json());
    setLoading(false);
  };

  const filtered = applications.filter((app) => {
    if (filter.marketId !== 'ALL' && app.marketId !== filter.marketId) return false;
    if (filter.status !== 'ALL' && app.status !== filter.status) return false;
    return true;
  });

  const handleAction = async (action: string) => {
    if (!selectedApp) return;
    if (action === 'REJECT' && !rejectReason.trim()) {
      alert('请填写驳回原因');
      return;
    }
    setProcessing(true);
    try {
      const res = await fetch(`/api/applications/${selectedApp.id}/review`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reason: rejectReason }),
      });
      if (res.ok) {
        setSelectedApp(null);
        setRejectReason('');
        fetchData();
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">报名审核</h1>
          <p className="text-gray-500">审核摊主的报名申请，通过或驳回</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="select w-auto" value={filter.marketId} onChange={(e) => setFilter({ ...filter, marketId: e.target.value })}>
            <option value="ALL">全部市集</option>
            {markets.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <select className="select w-auto" value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
            <option value="ALL">全部状态</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card animate-pulse p-8">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>摊位信息</th>
                  <th>市集</th>
                  <th>申请人</th>
                  <th>品类</th>
                  <th>用电</th>
                  <th>提交时间</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-gray-400">暂无报名申请</td>
                  </tr>
                ) : (
                  filtered.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50">
                      <td>
                        <div className="font-medium text-gray-900">{app.stallName}</div>
                        <div className="text-xs text-gray-500">{app.areaRequired}㎡</div>
                      </td>
                      <td>
                        <div className="font-medium">{app.market?.name}</div>
                        <div className="text-xs text-gray-500">{THEME_LABELS[app.market?.theme]}</div>
                      </td>
                      <td>
                        <div className="font-medium">{app.vendor?.name}</div>
                        <div className="text-xs text-gray-500">{app.vendor?.phone || app.vendor?.email}</div>
                      </td>
                      <td>
                        <span className="badge bg-primary-50 text-primary-700 border-primary-200">
                          {app.category}
                        </span>
                      </td>
                      <td>
                        {app.needsElectricity ? (
                          <span className="text-amber-600 font-medium text-sm">是</span>
                        ) : (
                          <span className="text-gray-400 text-sm">否</span>
                        )}
                      </td>
                      <td className="text-sm text-gray-500">
                        {formatDateTime(app.createdAt)}
                      </td>
                      <td>
                        <span className={`badge ${STATUS_COLORS[app.status]}`}>
                          {STATUS_LABELS[app.status]}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedApp(app)}
                            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                          >
                            查看
                          </button>
                          {app.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedApp(app);
                                  setTimeout(() => handleAction('APPROVE'), 100);
                                }}
                                className="text-green-600 hover:text-green-700 text-sm font-medium"
                              >
                                通过
                              </button>
                              <button
                                onClick={() => setSelectedApp(app)}
                                className="text-red-600 hover:text-red-700 text-sm font-medium"
                              >
                                驳回
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedApp && (
        <div className="modal-backdrop" onClick={() => { setSelectedApp(null); setRejectReason(''); }}>
          <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">报名申请详情</h3>
              <button onClick={() => { setSelectedApp(null); setRejectReason(''); }} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)] space-y-6">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-lg text-gray-900">{selectedApp.stallName}</h4>
                  <span className={`badge mt-2 ${STATUS_COLORS[selectedApp.status]}`}>
                    {STATUS_LABELS[selectedApp.status]}
                  </span>
                </div>
                <div className="text-right text-sm text-gray-500">
                  <p>申请时间</p>
                  <p className="font-medium text-gray-900">{formatDateTime(selectedApp.createdAt)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500">经营品类</p>
                  <p className="font-medium">{selectedApp.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">所需面积</p>
                  <p className="font-medium">{selectedApp.areaRequired}㎡</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">用电需求</p>
                  <p className="font-medium">
                    {selectedApp.needsElectricity ? `需要 - ${selectedApp.electricityDesc || '未详细说明'}` : '不需要'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">申请市集</p>
                  <p className="font-medium truncate">{selectedApp.market?.name}</p>
                </div>
              </div>

              <div>
                <h5 className="font-semibold text-gray-900 mb-2">摊主信息</h5>
                <div className="grid grid-cols-2 gap-4 p-4 bg-white border border-gray-200 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-500">姓名</p>
                    <p className="font-medium">{selectedApp.vendor?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">联系邮箱</p>
                    <p className="font-medium">{selectedApp.vendor?.email}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-500">联系电话</p>
                    <p className="font-medium">{selectedApp.vendor?.phone || '未填写'}</p>
                  </div>
                </div>
              </div>

              {selectedApp.description && (
                <div>
                  <h5 className="font-semibold text-gray-900 mb-2">品牌/产品介绍</h5>
                  <p className="text-gray-600 leading-relaxed p-4 bg-gray-50 rounded-lg">
                    {selectedApp.description}
                  </p>
                </div>
              )}

              {selectedApp.rejectReason && (
                <div>
                  <h5 className="font-semibold text-red-700 mb-2">驳回原因</h5>
                  <p className="text-red-600 p-4 bg-red-50 border border-red-200 rounded-lg">
                    {selectedApp.rejectReason}
                  </p>
                </div>
              )}

              {(selectedApp.stallPhotos?.length > 0 || selectedApp.productPhotos?.length > 0) && (
                <div>
                  <h5 className="font-semibold text-gray-900 mb-3">相关照片</h5>
                  <div className="grid grid-cols-4 gap-3">
                    {[...(selectedApp.stallPhotos || []), ...(selectedApp.productPhotos || [])].slice(0, 4).map((photo: string, i: number) => (
                      <div key={i} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                        <img src={photo} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedApp.status === 'PENDING' && (
                <div className="pt-4 border-t border-gray-100">
                  <label className="label">驳回原因（驳回时必填）</label>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="如驳回，请说明原因"
                  />
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <button onClick={() => { setSelectedApp(null); setRejectReason(''); }} className="btn-secondary">
                关闭
              </button>
              {selectedApp.status === 'PENDING' && (
                <>
                  <button
                    onClick={() => handleAction('REJECT')}
                    disabled={processing}
                    className="btn-danger"
                  >
                    {processing ? '处理中...' : '驳回申请'}
                  </button>
                  <button
                    onClick={() => handleAction('APPROVE')}
                    disabled={processing}
                    className="btn-success"
                  >
                    {processing ? '处理中...' : '通过申请'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
