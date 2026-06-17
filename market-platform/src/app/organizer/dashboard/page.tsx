'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatDate, formatCurrency } from '@/lib/utils';
import { THEME_LABELS, STATUS_LABELS, STATUS_COLORS } from '@/lib/validations';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const COLORS = ['#f97316', '#14b8a6', '#a855f7', '#ec4899', '#06b6d4', '#eab308', '#ef4444', '#22c55e'];

export default function OrganizerDashboardPage() {
  const [markets, setMarkets] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [marketsRes, appsRes] = await Promise.all([
        fetch('/api/markets?status=PUBLISHED'),
        fetch('/api/applications'),
      ]);
      const marketsData = await marketsRes.json();
      const appsData = await appsRes.json();
      setMarkets(marketsData);
      setApplications(appsData);

      const myMarkets = marketsData;
      const totalMarkets = myMarkets.length;
      const activeMarkets = myMarkets.filter((m: any) => new Date(m.endDate) >= new Date()).length;
      const totalApplications = appsData.length;
      const pendingApplications = appsData.filter((a: any) => a.status === 'PENDING').length;
      const paidApplications = appsData.filter((a: any) => a.status === 'PAID').length;

      const totalRevenue = appsData
        .filter((a: any) => a.status === 'PAID')
        .reduce((sum: number, a: any) => sum + (a.market?.feeAmount || 0), 0);

      setStats({
        totalMarkets,
        activeMarkets,
        totalApplications,
        pendingApplications,
        paidApplications,
        totalRevenue,
      });

      const categories: Record<string, number> = {};
      appsData.forEach((a: any) => {
        categories[a.category] = (categories[a.category] || 0) + 1;
      });
      setCategoryData(Object.entries(categories).map(([name, value]) => ({ name, value })));
    } finally {
      setLoading(false);
    }
  };

  const recentApplications = applications.slice(0, 5);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">数据总览</h1>
        <p className="text-gray-500">查看您的市集运营概况</p>
      </div>

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4" />
                <div className="h-8 bg-gray-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5 mb-8">
            <StatCard
              label="市集总数"
              value={stats?.totalMarkets || 0}
              iconColor="bg-primary-100 text-primary-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              }
            />
            <StatCard
              label="进行中"
              value={stats?.activeMarkets || 0}
              iconColor="bg-green-100 text-green-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            />
            <StatCard
              label="总申请数"
              value={stats?.totalApplications || 0}
              iconColor="bg-blue-100 text-blue-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              }
            />
            <StatCard
              label="待审核"
              value={stats?.pendingApplications || 0}
              iconColor="bg-yellow-100 text-yellow-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
            <StatCard
              label="已缴费"
              value={stats?.paidApplications || 0}
              iconColor="bg-teal-100 text-teal-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
            />
            <StatCard
              label="预估收入"
              value={formatCurrency(stats?.totalRevenue || 0)}
              iconColor="bg-orange-100 text-orange-600"
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="card lg:col-span-2">
              <div className="card-header">
                <h3 className="font-semibold text-gray-900">各品类报名分布</h3>
              </div>
              <div className="card-body h-72">
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="value" name="报名数" fill="#f97316" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState />
                )}
              </div>
            </div>
            <div className="card">
              <div className="card-header">
                <h3 className="font-semibold text-gray-900">品类占比</h3>
              </div>
              <div className="card-body h-72">
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {categoryData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState />
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="card-header flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">我的市集</h3>
                <Link href="/organizer/markets" className="link text-sm">查看全部 →</Link>
              </div>
              <div className="divide-y divide-gray-100">
                {markets.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-gray-400 text-sm">还没有创建市集</p>
                    <Link href="/organizer/markets" className="btn-primary mt-4 text-sm">
                      创建第一个市集
                    </Link>
                  </div>
                ) : (
                  markets.slice(0, 5).map((market) => (
                    <div key={market.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-gray-900 truncate">{market.name}</h4>
                          <span className="badge bg-primary-50 text-primary-700 border-primary-200 text-xs">
                            {THEME_LABELS[market.theme]}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          {formatDate(market.startDate)} · {market.city}
                        </p>
                      </div>
                      <div className="ml-4 text-right">
                        <div className="text-sm font-medium text-accent-600">
                          {market.remainingStalls}/{market.totalStalls}
                        </div>
                        <p className="text-xs text-gray-400">剩余摊位</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">最近报名</h3>
                <Link href="/organizer/applications" className="link text-sm">查看全部 →</Link>
              </div>
              <div className="divide-y divide-gray-100">
                {recentApplications.length === 0 ? (
                  <div className="p-8 text-center text-gray-400 text-sm">暂无报名记录</div>
                ) : (
                  recentApplications.map((app) => (
                    <div key={app.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate mb-1">{app.stallName}</h4>
                        <p className="text-xs text-gray-500">
                          {app.vendor?.name} · {app.category}
                        </p>
                      </div>
                      <span className={`badge text-xs ${STATUS_COLORS[app.status]}`}>
                        {STATUS_LABELS[app.status]}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ label, value, icon, iconColor }: { label: string; value: any; icon: React.ReactNode; iconColor: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconColor}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="h-full flex items-center justify-center text-gray-400 text-sm">
      暂无数据
    </div>
  );
}
