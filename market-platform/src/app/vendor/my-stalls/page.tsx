'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { THEME_LABELS, STATUS_LABELS, STATUS_COLORS, CHECKIN_STATUS_LABELS, CHECKIN_STATUS_COLORS } from '@/lib/validations';
import { formatDate, formatCurrency, formatDateTime } from '@/lib/utils';

export default function VendorMyStallsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const res = await fetch('/api/applications');
    const data = await res.json();
    setApplications(data.filter((a: any) => a.stall || a.status === 'PAID' || a.status === 'APPROVED'));
    setLoading(false);
  };

  const withStalls = applications.filter((a) => a.stall);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">摊位信息</h1>
        <p className="text-gray-500">查看您的摊位号与位置图</p>
      </div>

      {loading ? (
        <div className="card p-12 text-center text-gray-400 animate-pulse">加载中...</div>
      ) : withStalls.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">暂无分配摊位</h3>
          <p className="text-gray-500 mb-6">摊位分配将在审核通过后由主办方安排</p>
          <Link href="/vendor/dashboard" className="btn-primary">
            查看报名状态
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            {withStalls.map((app) => (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className={`card p-5 cursor-pointer transition-all hover:shadow-md ${
                  selectedApp?.id === app.id ? 'ring-2 ring-primary-500' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{app.stallName}</h3>
                    <p className="text-sm text-gray-500">{app.market?.name}</p>
                  </div>
                  <span className={`badge ${STATUS_COLORS[app.status]}`}>
                    {STATUS_LABELS[app.status]}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-2 bg-primary-50 rounded-lg">
                    <p className="text-xs text-gray-500">摊位号</p>
                    <p className="font-bold text-primary-700">{app.stall?.stallNumber}</p>
                  </div>
                  <div className="p-2 bg-accent-50 rounded-lg">
                    <p className="text-xs text-gray-500">区域</p>
                    <p className="font-bold text-accent-700">{app.stall?.zone}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2">
            {selectedApp ? (
              <div className="card">
                <div className="card-header flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">位置图 - {selectedApp.market?.name}</h3>
                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-white border-2 border-gray-300" />
                      <span>其他摊位</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-primary-100 border-2 border-primary-500 animate-pulse" />
                      <span>我的摊位</span>
                    </div>
                  </div>
                </div>
                <div className="card-body">
                  <div className="p-3 bg-green-50 border border-green-200 rounded-xl mb-4 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-green-200 flex items-center justify-center flex-shrink-0">
                      <svg className="w-6 h-6 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-green-600">活动地址</p>
                      <p className="font-medium text-green-800">
                        {selectedApp.market?.city} {selectedApp.market?.district} {selectedApp.market?.address}
                      </p>
                    </div>
                  </div>

                  <div className="relative bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl overflow-hidden">
                    <svg viewBox="0 0 620 400" className="w-full h-[500px]">
                      <defs>
                        <pattern id="grid3" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="0.5" />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#grid3)" />
                      <rect x="260" y="380" width="100" height="18" rx="4" fill="#e0e7ff" stroke="#6366f1" strokeWidth="2" />
                      <text x="310" y="393" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="600">入口</text>

                      {Array.from({ length: 30 }).map((_, i) => {
                        const stallNumber = `A${String(i + 1).padStart(3, '0')}`;
                        const isMine = stallNumber === selectedApp.stall?.stallNumber;
                        const col = i % 5;
                        const row = Math.floor(i / 5);
                        const x = col * 110 + 30;
                        const y = row * 90 + 30;
                        return (
                          <g key={i}>
                            <rect
                              x={x}
                              y={y}
                              width={90}
                              height={70}
                              rx={6}
                              fill={isMine ? '#ffedd5' : '#ffffff'}
                              stroke={isMine ? '#f97316' : '#d1d5db'}
                              strokeWidth={isMine ? 3 : 2}
                            />
                            <text
                              x={x + 45}
                              y={y + 32}
                              textAnchor="middle"
                              fill={isMine ? '#9a3412' : '#6b7280'}
                              fontSize="14"
                              fontWeight="700"
                            >
                              {stallNumber}
                            </text>
                            {isMine && (
                              <>
                                <text
                                  x={x + 45}
                                  y={y + 52}
                                  textAnchor="middle"
                                  fill="#c2410c"
                                  fontSize="9"
                                  fontWeight="600"
                                >
                                  ★ 我的摊位 ★
                                </text>
                              </>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">摊位号</p>
                      <p className="text-lg font-bold text-gray-900">{selectedApp.stall?.stallNumber}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">区域</p>
                      <p className="text-lg font-bold text-gray-900">{selectedApp.stall?.zone}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">活动时间</p>
                      <p className="text-sm font-bold text-gray-900">{formatDate(selectedApp.market?.startDate)}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">签到状态</p>
                      <span className={`badge ${CHECKIN_STATUS_COLORS[selectedApp.checkIn?.status || 'PENDING']}`}>
                        {CHECKIN_STATUS_LABELS[selectedApp.checkIn?.status || 'PENDING']}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card p-16 h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                  </svg>
                  <p>点击左侧卡片查看位置图</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
