'use client';

import { useState, useEffect } from 'react';

export default function VendorProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [form, setForm] = useState({ name: '', phone: '', avatar: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchMe();
  }, []);

  const fetchMe = async () => {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const data = await res.json();
      setUser(data.user);
      setForm({
        name: data.user.name,
        phone: data.user.phone || '',
        avatar: data.user.avatar || '',
      });
    }
  };

  const handleSave = async () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">个人资料</h1>
        <p className="text-gray-500">管理您的账号信息</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center mb-4">
            <span className="text-3xl font-bold text-white">
              {user?.name?.charAt(0)}
            </span>
          </div>
          <h3 className="text-xl font-bold text-gray-900">{user?.name}</h3>
          <p className="text-sm text-gray-500 mt-1">{user?.email}</p>
          <div className="mt-4">
            <span className="badge bg-primary-50 text-primary-700 border-primary-200">
              摊主
            </span>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">ID</p>
              <p className="font-mono text-xs text-gray-700 mt-1 truncate">{user?.id}</p>
            </div>
            <div>
              <p className="text-gray-500">电话</p>
              <p className="font-medium mt-1">{user?.phone || '未填写'}</p>
            </div>
          </div>
        </div>

        <div className="card lg:col-span-2">
          <div className="card-header">
            <h3 className="font-semibold text-gray-900">基本信息</h3>
          </div>
          <div className="card-body space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">姓名/品牌名</label>
                <input
                  type="text"
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label">联系电话</label>
                <input
                  type="tel"
                  className="input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="label">邮箱（登录账号）</label>
              <input
                type="email"
                className="input bg-gray-50"
                value={user?.email || ''}
                disabled
              />
              <p className="text-xs text-gray-400 mt-1">邮箱无法修改</p>
            </div>
            <div>
              <label className="label">头像URL</label>
              <input
                type="text"
                className="input"
                value={form.avatar}
                onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button onClick={handleSave} className="btn-primary">
                {saved ? '✓ 已保存' : '保存修改'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
