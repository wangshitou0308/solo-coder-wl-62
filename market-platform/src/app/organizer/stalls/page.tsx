'use client';

import { useState, useEffect, useRef } from 'react';
import { STATUS_LABELS, STATUS_COLORS } from '@/lib/validations';

interface Stall {
  id: string;
  stallNumber: string;
  zone: string;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  status: string;
  applicationId: string | null;
  application: any;
}

export default function OrganizerStallsPage() {
  const [markets, setMarkets] = useState<any[]>([]);
  const [selectedMarket, setSelectedMarket] = useState<string>('');
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedApp, setDraggedApp] = useState<any>(null);
  const [selectedStall, setSelectedStall] = useState<Stall | null>(null);
  const svgRef = useRef<any>(null);

  useEffect(() => {
    fetchInitial();
  }, []);

  useEffect(() => {
    if (selectedMarket) fetchMarketDetail();
  }, [selectedMarket]);

  const fetchInitial = async () => {
    const res = await fetch('/api/markets');
    const data = await res.json();
    setMarkets(data);
    if (data.length > 0) setSelectedMarket(data[0].id);
  };

  const fetchMarketDetail = async () => {
    setLoading(true);
    const res = await fetch(`/api/markets/${selectedMarket}`);
    const data = await res.json();
    setStalls(data.stalls || []);
    setApplications((data.applications || []).filter((a: any) => a.status === 'APPROVED' || a.status === 'PAID'));
    setLoading(false);
  };

  const handleDragStart = (app: any) => setDraggedApp(app);
  const handleDragEnd = () => setDraggedApp(null);

  const handleDropOnStall = async (stall: Stall) => {
    if (!draggedApp) return;
    try {
      const res = await fetch(`/api/applications/${draggedApp.id}/assign-stall`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stallId: stall.id }),
      });
      if (res.ok) fetchMarketDetail();
    } catch (e) {
      alert('分配失败');
    }
    setDraggedApp(null);
  };

  const handleStallDragEnd = async (stallId: string, e: React.DragEvent) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 620 / rect.width;
    const scaleY = 400 / rect.height;
    const x = Math.max(10, Math.min(530, (e.clientX - rect.left) * scaleX - 45));
    const y = Math.max(10, Math.min(340, (e.clientY - rect.top) * scaleY - 35));

    await fetch(`/api/stalls/${stallId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ positionX: Math.round(x), positionY: Math.round(y) }),
    });
    fetchMarketDetail();
  };

  const clearStall = async (stall: Stall) => {
    if (!stall.applicationId) return;
    if (!confirm('确定要取消此摊位的分配吗？')) return;
    await fetch(`/api/applications/${stall.applicationId}/assign-stall`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stallId: null }),
    });
    fetchMarketDetail();
  };

  const unassignedApps = applications.filter((a) => !a.assignedStallId);
  const market = markets.find((m) => m.id === selectedMarket);

  return (
    <div className="p-8">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">摊位分配</h1>
          <p className="text-gray-500">拖拽摊主到摊位上完成分配</p>
        </div>
        <select
          className="select w-72"
          value={selectedMarket}
          onChange={(e) => setSelectedMarket(e.target.value)}
        >
          {markets.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </div>

      {loading || !selectedMarket ? (
        <div className="card p-12 text-center text-gray-400">加载中...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <div className="card">
              <div className="card-header flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">
                  摊位布局图 - {stalls.length} 个摊位
                </h3>
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-white border-2 border-gray-300" />
                    <span>可用</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-green-100 border-2 border-green-500" />
                    <span>已分配</span>
                  </div>
                </div>
              </div>
              <div className="card-body">
                <div className="relative bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl overflow-hidden">
                  <svg
                    ref={svgRef}
                    viewBox="0 0 620 400"
                    className="w-full h-[500px]"
                  >
                    <defs>
                      <pattern id="grid2" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5e7eb" strokeWidth="0.5" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid2)" />
                    <rect x="260" y="380" width="100" height="18" rx="4" fill="#e0e7ff" stroke="#6366f1" strokeWidth="2" />
                    <text x="310" y="393" textAnchor="middle" fill="#4f46e5" fontSize="11" fontWeight="600">入口</text>

                    {stalls.map((stall) => {
                      const hasApp = !!stall.applicationId;
                      const isDropTarget = draggedApp && !hasApp;
                      return (
                        <g
                          key={stall.id}
                          draggable
                          onDragEnd={(e) => handleStallDragEnd(stall.id, e)}
                          onDragOver={(e) => { e.preventDefault(); }}
                          onDrop={(e) => { e.preventDefault(); handleDropOnStall(stall); }}
                          onClick={() => setSelectedStall(stall)}
                          style={{ cursor: hasApp ? 'move' : 'pointer' }}
                          className="transition-all"
                        >
                          <rect
                            x={stall.positionX}
                            y={stall.positionY}
                            width={stall.width}
                            height={stall.height}
                            rx={6}
                            fill={hasApp ? '#d1fae5' : isDropTarget ? '#fef3c7' : '#ffffff'}
                            stroke={hasApp ? '#10b981' : isDropTarget ? '#f59e0b' : '#d1d5db'}
                            strokeWidth={isDropTarget ? 3 : 2}
                            strokeDasharray={isDropTarget ? '5,5' : undefined}
                          />
                          <text
                            x={(stall.positionX || 50) + (stall.width || 80) / 2}
                            y={(stall.positionY || 50) + 18}
                            textAnchor="middle"
                            fill={hasApp ? '#065f46' : '#6b7280'}
                            fontSize="12"
                            fontWeight="700"
                          >
                            {stall.stallNumber}
                          </text>
                          {hasApp && (
                            <text
                              x={(stall.positionX || 50) + (stall.width || 80) / 2}
                              y={(stall.positionY || 50) + (stall.height || 60) - 12}
                              textAnchor="middle"
                              fill="#047857"
                              fontSize="9"
                              className="pointer-events-none"
                            >
                              {(stall.application?.stallName || '').substring(0, 6)}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="card">
              <div className="card-header">
                <h3 className="font-semibold text-gray-900 text-sm">
                  待分配摊主 ({unassignedApps.length})
                </h3>
              </div>
              <div className="p-3 max-h-80 overflow-y-auto space-y-2 scrollbar-thin">
                {unassignedApps.length === 0 ? (
                  <p className="text-center text-gray-400 text-sm py-8">全部已分配 ✓</p>
                ) : (
                  unassignedApps.map((app) => (
                    <div
                      key={app.id}
                      draggable
                      onDragStart={() => handleDragStart(app)}
                      onDragEnd={handleDragEnd}
                      className="p-3 bg-white border-2 border-gray-200 rounded-lg cursor-grab active:cursor-grabbing hover:border-primary-400 hover:bg-primary-50 transition-all"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm text-gray-900 truncate">{app.stallName}</span>
                        <span className={`badge text-[10px] ${STATUS_COLORS[app.status]}`}>
                          {STATUS_LABELS[app.status]}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 flex items-center justify-between">
                        <span>{app.category}</span>
                        <span>{app.areaRequired}㎡</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="font-semibold text-gray-900 text-sm">操作提示</h3>
              </div>
              <div className="card-body text-xs text-gray-500 space-y-2">
                <p>1. 从右侧拖拽摊主到左侧摊位</p>
                <p>2. 点击摊位可查看详情或取消分配</p>
                <p>3. 拖拽摊位可调整位置</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedStall && (
        <div className="modal-backdrop" onClick={() => setSelectedStall(null)}>
          <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">摊位 {selectedStall.stallNumber}</h3>
              <button onClick={() => setSelectedStall(null)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">区域</p>
                  <p className="font-medium">{selectedStall.zone}</p>
                </div>
                <div>
                  <p className="text-gray-500">面积</p>
                  <p className="font-medium">{selectedStall.area || '标准'}</p>
                </div>
              </div>
              {selectedStall.application ? (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-xs text-green-600 font-medium mb-2">✓ 已分配</p>
                  <p className="font-semibold">{selectedStall.application.stallName}</p>
                  <p className="text-sm text-gray-600">{selectedStall.application.category} · {selectedStall.application.areaRequired}㎡</p>
                  <p className="text-sm text-gray-500 mt-1">摊主：{selectedStall.application.vendor?.name}</p>
                </div>
              ) : (
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center text-gray-400">
                  暂未分配
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <button onClick={() => setSelectedStall(null)} className="btn-secondary text-sm">
                关闭
              </button>
              {selectedStall.application && (
                <button
                  onClick={() => { clearStall(selectedStall); setSelectedStall(null); }}
                  className="btn-danger text-sm"
                >
                  取消分配
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
