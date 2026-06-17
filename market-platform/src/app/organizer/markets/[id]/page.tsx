'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function OrganizerMarketDetailPage() {
  const params = useParams();
  const [market, setMarket] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarket();
  }, [params.id]);

  const fetchMarket = async () => {
    const res = await fetch(`/api/markets/${params.id}`);
    setMarket(await res.json());
    setLoading(false);
  };

  if (loading || !market) return <div className="p-8 text-center">加载中...</div>;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">{market.name}</h1>
        <p className="text-gray-500">市集详情与数据</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 mb-8">
        <StatCard l="总申请" v={market._count?.applications || 0} c="text-blue-600" />
        <StatCard l="总摊位" v={market._count?.stalls || 0} c="text-purple-600" />
        <StatCard l="已缴费" v={market._count?.payments || 0} c="text-green-600" />
        <StatCard l="签到数" v={market._count?.checkIns || 0} c="text-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold">摊位分配情况</h3>
          </div>
          <div className="card-body">
            <div className="grid grid-cols-5 gap-2">
              {market.stalls?.slice(0, 30).map((stall: any) => (
                <div
                  key={stall.id}
                  className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs ${
                    stall.applicationId
                      ? 'bg-green-100 border-2 border-green-400 text-green-700'
                      : 'bg-gray-50 border-2 border-gray-200 text-gray-400'
                  }`}
                >
                  <span className="font-bold">{stall.stallNumber}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold">摊主申请列表</h3>
          </div>
          <div className="card-body p-0">
            <div className="max-h-96 overflow-y-auto scrollbar-thin">
              {market.applications?.length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-sm">暂无申请</div>
              ) : (
                market.applications?.map((app: any, i: number) => (
                  <div key={app.id} className={`px-5 py-3 ${i > 0 ? 'border-t border-gray-100' : ''}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm">{app.stallName}</span>
                      <span className="text-xs text-gray-400">{app.category}</span>
                    </div>
                    <p className="text-xs text-gray-500">{app.vendor?.name} · {app.vendor?.phone || app.vendor?.email}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ l, v, c }: { l: string; v: any; c: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-gray-500 mb-1">{l}</p>
      <p className={`text-2xl font-bold ${c}`}>{v}</p>
    </div>
  );
}
