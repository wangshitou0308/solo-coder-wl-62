'use client';

import { useState, useEffect } from 'react';
import { STATUS_LABELS, STATUS_COLORS } from '@/lib/validations';
import { formatCurrency, formatDateTime } from '@/lib/utils';

export default function VendorPaymentsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadModal, setUploadModal] = useState<any>(null);
  const [receiptUrl, setReceiptUrl] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const res = await fetch('/api/applications');
    setApplications(await res.json());
    setLoading(false);
  };

  const handleUpload = async () => {
    if (!uploadModal || !receiptUrl) return;
    await fetch(`/api/applications/${uploadModal.id}/pay`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method: 'BANK', receiptUrl }),
    });
    setUploadModal(null);
    setReceiptUrl('');
    fetchData();
    alert('凭证已上传！');
  };

  const allPayments = applications.flatMap((app) =>
    (app.payments || []).map((p: any) => ({ ...p, app }))
  );

  const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">缴费记录</h1>
        <p className="text-gray-500">查看费用明细与上传缴费凭证</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <div className="card p-5 bg-primary-50 border-primary-100">
          <p className="text-sm text-primary-600 mb-1">累计缴费</p>
          <p className="text-2xl font-bold text-primary-700">{formatCurrency(totalPaid)}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500 mb-1">缴费笔数</p>
          <p className="text-2xl font-bold text-gray-900">{allPayments.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500 mb-1">关联市集</p>
          <p className="text-2xl font-bold text-gray-900">
            {new Set(allPayments.map((p) => p.marketId)).size}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card p-12 text-center text-gray-400 animate-pulse">加载中...</div>
      ) : (
        <div className="space-y-6">
          <div className="card">
            <div className="card-header">
              <h3 className="font-semibold text-gray-900">费用明细</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>市集</th>
                    <th>摊位</th>
                    <th>金额</th>
                    <th>方式</th>
                    <th>状态</th>
                    <th>凭证</th>
                  </tr>
                </thead>
                <tbody>
                  {allPayments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-gray-400">暂无缴费记录</td>
                    </tr>
                  ) : (
                    allPayments.map((p: any) => (
                      <tr key={p.id}>
                        <td className="text-sm text-gray-500">
                          {formatDateTime(p.paidAt || p.createdAt)}
                        </td>
                        <td className="font-medium">{p.app.market?.name}</td>
                        <td>{p.app.stallName}</td>
                        <td className="font-semibold text-primary-600">{formatCurrency(p.amount)}</td>
                        <td>
                          <span className="badge bg-gray-100 text-gray-700 border-gray-200">
                            {{ ONLINE: '在线支付', BANK: '银行转账', WECHAT: '微信', ALIPAY: '支付宝' }[p.method] || p.method}
                          </span>
                        </td>
                        <td>
                          <span className="badge bg-green-100 text-green-700 border-green-200">
                            {p.status === 'CONFIRMED' ? '已确认' : '待确认'}
                          </span>
                        </td>
                        <td>
                          {p.receiptUrl ? (
                            <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                              查看凭证
                            </a>
                          ) : (
                            <span className="text-gray-400 text-sm">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">待缴费 / 上传凭证</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {applications.filter((a) => a.status === 'APPROVED').length === 0 ? (
                <div className="p-8 text-center text-gray-400 text-sm">全部已完成 ✓</div>
              ) : (
                applications
                  .filter((a) => a.status === 'APPROVED')
                  .map((app) => (
                    <div key={app.id} className="p-5 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-medium text-gray-900">{app.stallName}</h4>
                          <span className={`badge text-xs ${STATUS_COLORS[app.status]}`}>
                            {STATUS_LABELS[app.status]}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{app.market?.name}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-lg font-bold text-primary-600">
                          {app.market?.feeType === 'FREE' ? '免费' : formatCurrency(app.market?.feeAmount || 0)}
                        </p>
                        <button
                          onClick={() => setUploadModal(app)}
                          className="btn-primary text-sm"
                        >
                          上传凭证
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {uploadModal && (
        <div className="modal-backdrop" onClick={() => setUploadModal(null)}>
          <div className="modal-content max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">上传缴费凭证</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="p-4 bg-gray-50 rounded-xl text-sm">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-500">市集</span>
                  <span className="font-medium">{uploadModal.market?.name}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-500">摊位</span>
                  <span className="font-medium">{uploadModal.stallName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">应付金额</span>
                  <span className="font-bold text-primary-600">
                    {uploadModal.market?.feeType === 'FREE' ? '免费' : formatCurrency(uploadModal.market?.feeAmount || 0)}
                  </span>
                </div>
              </div>
              <div>
                <label className="label">凭证URL（或上传链接）</label>
                <input
                  type="text"
                  className="input"
                  placeholder="https://..."
                  value={receiptUrl}
                  onChange={(e) => setReceiptUrl(e.target.value)}
                />
                <p className="text-xs text-gray-400 mt-2">
                  示例：银行转账回单、支付截图的图片链接
                </p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50">
              <button onClick={() => setUploadModal(null)} className="btn-secondary">取消</button>
              <button onClick={handleUpload} className="btn-primary">提交</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
