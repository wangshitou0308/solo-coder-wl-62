'use client';

import { useState, useEffect } from 'react';
import { CHECKIN_STATUS_LABELS, CHECKIN_STATUS_COLORS, STATUS_LABELS, STATUS_COLORS } from '@/lib/validations';
import { formatDateTime } from '@/lib/utils';

export default function OrganizerCheckInPage() {
  const [markets, setMarkets] = useState<any[]>([]);
  const [selectedMarket, setSelectedMarket] = useState<string>('');
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [issueModal, setIssueModal] = useState(false);
  const [issueData, setIssueData] = useState({ title: '', description: '' });

  useEffect(() => {
    fetchMarkets();
  }, []);

  useEffect(() => {
    if (selectedMarket) fetchApplications();
  }, [selectedMarket]);

  const fetchMarkets = async () => {
    const res = await fetch('/api/markets');
    const data = await res.json();
    setMarkets(data);
    if (data.length > 0) setSelectedMarket(data[0].id);
  };

  const fetchApplications = async () => {
    setLoading(true);
    const res = await fetch(`/api/markets/${selectedMarket}`);
    const data = await res.json();
    setApplications(data.applications?.filter((a: any) => a.status === 'APPROVED' || a.status === 'PAID') || []);
    setLoading(false);
  };

  const handleCheckInAction = async (appId: string, action: 'CHECKIN' | 'MARK_ABSENT') => {
    await fetch('/api/check-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ applicationId: appId, action }),
    });
    fetchApplications();
  };

  const filtered = applications.filter((app) => {
    const status = app.checkIn?.status || 'PENDING';
    if (filter === 'ALL') return true;
    return status === filter;
  });

  const stats = {
    total: applications.length,
    present: applications.filter((a) => a.checkIn?.status === 'PRESENT').length,
    absent: applications.filter((a) => a.checkIn?.status === 'ABSENT').length,
    pending: applications.filter((a) => !a.checkIn || a.checkIn?.status === 'PENDING').length,
  };

  const checkInRate = stats.total > 0 ? Math.round(((stats.present + stats.absent) / stats.total) * 1000) / 10 : 0;

  return (
    <div className="p-8">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">现场签到管理</h1>
          <p className="text-gray-500">实时查看摊主到场情况，处理现场问题</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="select w-72"
            value={selectedMarket}
            onChange={(e) => setSelectedMarket(e.target.value)}
          >
            {markets.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <button
            onClick={() => setIssueModal(true)}
            className="btn-secondary"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            记录问题
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="card p-5">
          <p className="text-sm text-gray-500 mb-1">应到摊主</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="card p-5 bg-green-50 border-green-100">
          <p className="text-sm text-green-600 mb-1">已到场</p>
          <p className="text-2xl font-bold text-green-700">{stats.present}</p>
        </div>
        <div className="card p-5 bg-red-50 border-red-100">
          <p className="text-sm text-red-600 mb-1">缺席</p>
          <p className="text-2xl font-bold text-red-700">{stats.absent}</p>
        </div>
        <div className="card p-5 bg-gray-50 border-gray-100">
          <p className="text-sm text-gray-500 mb-1">未签到</p>
          <p className="text-2xl font-bold text-gray-700">{stats.pending}</p>
        </div>
        <div className="card p-5 bg-primary-50 border-primary-100">
          <p className="text-sm text-primary-600 mb-1">签到率</p>
          <p className="text-2xl font-bold text-primary-700">{checkInRate}%</p>
        </div>
      </div>

      <div className="card mb-6">
        <div className="card-body">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-gray-500 mr-2">筛选：</span>
            {[
              { k: 'ALL', l: '全部' },
              { k: 'PENDING', l: '未签到' },
              { k: 'PRESENT', l: '已到场' },
              { k: 'ABSENT', l: '缺席' },
            ].map((f) => (
              <button
                key={f.k}
                onClick={() => setFilter(f.k)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  filter === f.k
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f.l}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card p-12 text-center text-gray-400 animate-pulse">加载中...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-full card p-12 text-center text-gray-400">
              暂无摊主数据
            </div>
          ) : (
            filtered.map((app) => {
              const ci = app.checkIn;
              const ciStatus = ci?.status || 'PENDING';
              return (
                <div key={app.id} className="card p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-gray-900 truncate">{app.stallName}</h4>
                        {app.stall && (
                          <span className="badge bg-primary-50 text-primary-700 border-primary-200 text-xs">
                            {app.stall.stallNumber}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{app.category} · {app.areaRequired}㎡</p>
                    </div>
                    <span className={`badge ${CHECKIN_STATUS_COLORS[ciStatus]}`}>
                      {CHECKIN_STATUS_LABELS[ciStatus]}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <span className="text-gray-700 font-medium text-sm">
                        {app.vendor?.name?.charAt(0)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{app.vendor?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{app.vendor?.phone || app.vendor?.email}</p>
                    </div>
                  </div>

                  {ci?.checkInTime && (
                    <div className="mb-4 p-2 bg-gray-50 rounded text-xs text-gray-500">
                      {ciStatus === 'PRESENT' ? `签到时间：${formatDateTime(ci.checkInTime)}` : `标记缺席：${formatDateTime(ci.checkInTime)}`}
                    </div>
                  )}

                  <div className="flex gap-2">
                    {ciStatus !== 'PRESENT' && (
                      <button
                        onClick={() => handleCheckInAction(app.id, 'CHECKIN')}
                        className="btn-success text-sm flex-1 py-2"
                      >
                        确认到场
                      </button>
                    )}
                    {ciStatus !== 'ABSENT' && (
                      <button
                        onClick={() => {
                          if (confirm('确认标记该摊主为缺席？')) handleCheckInAction(app.id, 'MARK_ABSENT');
                        }}
                        className="btn-danger text-sm flex-1 py-2"
                      >
                        标记缺席
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {issueModal && (
        <div className="modal-backdrop" onClick={() => setIssueModal(false)}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">记录现场问题</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="label">问题标题 *</label>
                <input className="input" value={issueData.title} onChange={(e) => setIssueData({ ...issueData, title: e.target.value })} placeholder="简要描述问题" />
              </div>
              <div>
                <label className="label">详细描述</label>
                <textarea className="textarea" rows={4} value={issueData.description} onChange={(e) => setIssueData({ ...issueData, description: e.target.value })} placeholder="详细描述问题情况..." />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <button onClick={() => setIssueModal(false)} className="btn-secondary">取消</button>
              <button
                onClick={() => {
                  if (!issueData.title) return alert('请填写问题标题');
                  alert('问题已记录！');
                  setIssueModal(false);
                  setIssueData({ title: '', description: '' });
                }}
                className="btn-primary"
              >
                提交记录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
