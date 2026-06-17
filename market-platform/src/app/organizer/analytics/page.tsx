'use client';

import { useState, useEffect } from 'react';
import { THEME_LABELS, STATUS_LABELS, STATUS_COLORS } from '@/lib/validations';
import { formatDate, formatCurrency } from '@/lib/utils';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts';

const COLORS2 = ['#f97316', '#14b8a6', '#a855f7', '#ec4899', '#06b6d4', '#eab308'];

export default function OrganizerAnalyticsPage() {
  const [markets, setMarkets] = useState<any[]>([]);
  const [selectedMarket, setSelectedMarket] = useState<string>('');
  const [stats, setStats] = useState<any>(null);
  const [history, setHistory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'current' | 'history'>('current');

  useEffect(() => {
    fetchInitial();
  }, []);

  useEffect(() => {
    if (tab === 'current' && selectedMarket) fetchStats();
    if (tab === 'history') fetchHistory();
  }, [selectedMarket, tab]);

  const fetchInitial = async () => {
    const res = await fetch('/api/markets');
    const data = await res.json();
    setMarkets(data);
    if (data.length > 0) setSelectedMarket(data[0].id);
  };

  const fetchStats = async () => {
    setLoading(true);
    const res = await fetch(`/api/markets/${selectedMarket}/stats`);
    const data = await res.json();
    setStats(data);
    setLoading(false);
  };

  const fetchHistory = async () => {
    setLoading(true);
    const res = await fetch('/api/analytics/history');
    const data = await res.json();
    setHistory(data);
    setLoading(false);
  };

  return (
    <div className="p-8">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">数据分析</h1>
          <p className="text-gray-500">多维度数据看板，辅助决策</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        {[
          { k: 'current', l: '本次市集' },
          { k: 'history', l: '历史对比' },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k as any)}
            className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === t.k
                ? 'bg-white text-primary-600 shadow-sm border border-gray-200'
                : 'text-gray-600 hover:bg-white/50'
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === 'current' ? (
        <>
          <div className="flex items-center gap-3 mb-6">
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

          {loading || !stats ? (
            <div className="card p-16 text-center text-gray-400 animate-pulse">加载中...</div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-500">报名总数</p>
                    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalApplications}</p>
                </div>
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-500">审核通过率</p>
                    <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-green-600">{stats.passRate}%</p>
                  <p className="text-xs text-gray-400 mt-1">通过 {stats.approvedApplications} 人</p>
                </div>
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-500">摊位费收入</p>
                    <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-primary-600">{formatCurrency(stats.totalRevenue)}</p>
                  <p className="text-xs text-gray-400 mt-1">已缴费 {stats.totalConfirmedPayments} 笔</p>
                </div>
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-500">实际到场率</p>
                    <svg className="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <p className="text-3xl font-bold text-teal-600">{stats.checkInStats.presentRate}%</p>
                  <p className="text-xs text-gray-400 mt-1">
                    到场 {stats.checkInStats.present} / 缺席 {stats.checkInStats.absent}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="card">
                  <div className="card-header">
                    <h3 className="font-semibold text-gray-900">各品类报名分布</h3>
                  </div>
                  <div className="card-body h-72">
                    {stats.categoryDistribution?.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats.categoryDistribution} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="category" tick={{ fontSize: 12 }} angle={-30} textAnchor="end" height={60} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey="count" name="报名数" fill="#f97316" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : <EmptyBox />}
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <h3 className="font-semibold text-gray-900">品类占比</h3>
                  </div>
                  <div className="card-body h-72">
                    {stats.categoryDistribution?.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={stats.categoryDistribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={90}
                            paddingAngle={3}
                            dataKey="count"
                          >
                            {stats.categoryDistribution.map((_: any, idx: number) => (
                              <Cell key={idx} fill={COLORS2[idx % COLORS2.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend wrapperStyle={{ fontSize: 12 }} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : <EmptyBox />}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="card lg:col-span-2">
                  <div className="card-header">
                    <h3 className="font-semibold text-gray-900">每日报名趋势</h3>
                  </div>
                  <div className="card-body h-64">
                    {stats.dailyTrend?.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats.dailyTrend} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Line type="monotone" dataKey="count" name="报名数" stroke="#14b8a6" strokeWidth={3} dot={{ fill: '#14b8a6', r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : <EmptyBox />}
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <h3 className="font-semibold text-gray-900">签到统计</h3>
                  </div>
                  <div className="card-body h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: '已到场', value: stats.checkInStats?.present || 0 },
                            { name: '缺席', value: stats.checkInStats?.absent || 0 },
                            { name: '未签到', value: stats.checkInStats?.pending || 0 },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={80}
                          dataKey="value"
                        >
                          <Cell fill="#22c55e" />
                          <Cell fill="#ef4444" />
                          <Cell fill="#94a3b8" />
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      ) : (
        <>
          {loading || !history ? (
            <div className="card p-16 text-center text-gray-400 animate-pulse">加载中...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                <div className="card p-6">
                  <p className="text-sm text-gray-500 mb-2">累计摊主数</p>
                  <p className="text-3xl font-bold text-gray-900">{history.totalVendors}</p>
                </div>
                <div className="card p-6">
                  <p className="text-sm text-gray-500 mb-2">复购摊主数</p>
                  <p className="text-3xl font-bold text-primary-600">{history.repeatVendors}</p>
                </div>
                <div className="card p-6">
                  <p className="text-sm text-gray-500 mb-2">摊主复参率</p>
                  <p className="text-3xl font-bold text-accent-600">{history.repeatRate}%</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="card">
                  <div className="card-header">
                    <h3 className="font-semibold text-gray-900">各主题市集报名热度</h3>
                  </div>
                  <div className="card-body h-72">
                    {history.themePopularity?.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={history.themePopularity.map((t: any) => ({ ...t, name: THEME_LABELS[t.theme] || t.theme }))}
                          margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip />
                          <Bar dataKey="count" name="报名数" fill="#a855f7" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : <EmptyBox />}
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <h3 className="font-semibold text-gray-900">营收趋势</h3>
                  </div>
                  <div className="card-body h-72">
                    {history.comparison?.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={history.comparison.map((c: any) => ({ name: c.name.substring(0, 8), revenue: c.revenue }))}
                          margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 12 }} />
                          <Tooltip formatter={(v) => formatCurrency(v as number)} />
                          <Line type="monotone" dataKey="revenue" name="营收" stroke="#f97316" strokeWidth={3} dot={{ fill: '#f97316', r: 5 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : <EmptyBox />}
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3 className="font-semibold text-gray-900">市集详情对比</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>市集名称</th>
                        <th>主题</th>
                        <th>时间</th>
                        <th>摊位</th>
                        <th>报名数</th>
                        <th>营收</th>
                        <th>到场率</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.comparison?.length === 0 ? (
                        <tr><td colSpan={7} className="text-center py-12 text-gray-400">暂无历史数据</td></tr>
                      ) : (
                        history.comparison?.map((c: any) => (
                          <tr key={c.id}>
                            <td className="font-medium">{c.name}</td>
                            <td>
                              <span className="badge bg-primary-50 text-primary-700 border-primary-200">
                                {THEME_LABELS[c.theme]}
                              </span>
                            </td>
                            <td className="text-sm text-gray-500">{formatDate(c.startDate)}</td>
                            <td className="text-sm">{c.totalStalls}</td>
                            <td className="text-sm font-medium">{c.totalApplications}</td>
                            <td className="text-sm font-medium text-primary-600">{formatCurrency(c.revenue)}</td>
                            <td>
                              <span className={`text-sm font-medium ${c.checkInRate >= 80 ? 'text-green-600' : c.checkInRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                                {c.checkInRate}%
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function EmptyBox() {
  return (
    <div className="h-full flex items-center justify-center text-gray-400 text-sm">
      暂无数据
    </div>
  );
}
