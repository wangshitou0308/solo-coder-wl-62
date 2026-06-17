'use client';

import { useState, useEffect } from 'react';
import { CHECKIN_STATUS_LABELS, CHECKIN_STATUS_COLORS } from '@/lib/validations';
import { formatDateTime, formatDate } from '@/lib/utils';

export default function VendorCheckInsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const res = await fetch('/api/applications');
    setApplications(await res.json());
    setLoading(false);
  };

  const checked = applications.filter((a) => a.checkIn && a.checkIn.status !== 'PENDING');

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">签到记录</h1>
        <p className="text-gray-500">查看所有市集的签到历史</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="card p-5">
          <p className="text-sm text-gray-500 mb-1">总签到次数</p>
          <p className="text-2xl font-bold text-gray-900">{checked.length}</p>
        </div>
        <div className="card p-5 bg-green-50 border-green-100">
          <p className="text-sm text-green-600 mb-1">到场次数</p>
          <p className="text-2xl font-bold text-green-700">
            {applications.filter((a) => a.checkIn?.status === 'PRESENT').length}
          </p>
        </div>
        <div className="card p-5 bg-red-50 border-red-100">
          <p className="text-sm text-red-600 mb-1">缺席次数</p>
          <p className="text-2xl font-bold text-red-700">
            {applications.filter((a) => a.checkIn?.status === 'ABSENT').length}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card p-12 text-center text-gray-400 animate-pulse">加载中...</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>市集名称</th>
                  <th>摊位</th>
                  <th>摊位号</th>
                  <th>活动日期</th>
                  <th>签到状态</th>
                  <th>签到时间</th>
                </tr>
              </thead>
              <tbody>
                {applications.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-400">暂无记录</td></tr>
                ) : (
                  applications.map((app) => {
                    const ci = app.checkIn;
                    const status = ci?.status || 'PENDING';
                    return (
                      <tr key={app.id}>
                        <td className="font-medium">{app.market?.name}</td>
                        <td>{app.stallName}</td>
                        <td>
                          {app.stall?.stallNumber ? (
                            <span className="badge bg-primary-50 text-primary-700 border-primary-200">
                              {app.stall.stallNumber}
                            </span>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="text-sm text-gray-500">{formatDate(app.market?.startDate)}</td>
                        <td>
                          <span className={`badge ${CHECKIN_STATUS_COLORS[status]}`}>
                            {CHECKIN_STATUS_LABELS[status]}
                          </span>
                        </td>
                        <td className="text-sm text-gray-500">
                          {ci?.checkInTime ? formatDateTime(ci.checkInTime) : '—'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
