'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function AppHeader({ user }: { user: any }) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.refresh();
    router.push('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    return user.role === 'ORGANIZER' ? '/organizer/dashboard' : '/vendor/dashboard';
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <span className="font-bold text-lg text-gray-900">市集通</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/markets" className="text-gray-600 hover:text-primary-600 text-sm font-medium transition-colors">
                浏览市集
              </Link>
              {user && user.role === 'ORGANIZER' && (
                <Link href="/organizer/dashboard" className="text-gray-600 hover:text-primary-600 text-sm font-medium transition-colors">
                  主办方后台
                </Link>
              )}
              {user && user.role === 'VENDOR' && (
                <Link href="/vendor/dashboard" className="text-gray-600 hover:text-primary-600 text-sm font-medium transition-colors">
                  摊主中心
                </Link>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-700 font-medium text-sm">{user.name.charAt(0)}</span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">
                      {user.role === 'ORGANIZER' ? '主办方' : '摊主'}
                    </p>
                  </div>
                </div>
                <Link href={getDashboardLink()} className="btn-secondary text-sm hidden sm:inline-flex">
                  控制台
                </Link>
                <button onClick={handleLogout} className="btn-ghost text-sm">
                  退出
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-ghost text-sm">
                  登录
                </Link>
                <Link href="/register" className="btn-primary text-sm">
                  注册
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
