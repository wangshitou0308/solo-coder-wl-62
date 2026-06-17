import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { THEME_LABELS } from '@/lib/validations';
import { formatDate, formatCurrency } from '@/lib/utils';

export default async function HomePage() {
  const activeMarkets = await prisma.market.findMany({
    where: {
      status: 'PUBLISHED',
      endDate: { gte: new Date() },
    },
    include: {
      _count: {
        select: { applications: true },
      },
    },
    orderBy: { startDate: 'asc' },
    take: 6,
  });

  const stats = {
    totalMarkets: await prisma.market.count(),
    totalApplications: await prisma.application.count(),
    totalVendors: await prisma.user.count({ where: { role: 'VENDOR' } }),
    totalOrganizers: await prisma.user.count({ where: { role: 'ORGANIZER' } }),
  };

  return (
    <div>
      <section className="bg-gradient-to-br from-orange-50 via-white to-teal-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              让每一个快闪市集
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-accent-500">
                都充满惊喜
              </span>
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              一站式临时市集与快闪摊位申请管理平台，连接主办方与优秀摊主，共同打造城市烟火气
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/markets" className="btn-primary px-6 py-3 text-base">
                浏览正在招募的市集
              </Link>
              <Link href="/register" className="btn-secondary px-6 py-3 text-base">
                成为主办方
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary-600">{stats.totalMarkets}</p>
              <p className="text-gray-500 text-sm mt-1">市集总数</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-accent-600">{stats.totalApplications}</p>
              <p className="text-gray-500 text-sm mt-1">报名申请</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-orange-600">{stats.totalVendors}</p>
              <p className="text-gray-500 text-sm mt-1">摊主数量</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-teal-600">{stats.totalOrganizers}</p>
              <p className="text-gray-500 text-sm mt-1">主办方</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">正在招募的市集</h2>
              <p className="text-gray-500 mt-1">精选优质市集，等待你的加入</p>
            </div>
            <Link href="/markets" className="link text-sm font-medium">
              查看全部 →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeMarkets.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <p className="text-gray-500">暂无招募中的市集</p>
              </div>
            ) : (
              activeMarkets.map((market: any) => (
                <Link
                  key={market.id}
                  href={`/markets/${market.id}`}
                  className="card hover:shadow-md transition-all duration-300 group"
                >
                  <div className="h-40 bg-gradient-to-br from-primary-200 to-accent-200 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    <div className="absolute top-4 left-4">
                      <span className="badge bg-white/90 text-gray-800 border-white">
                        {THEME_LABELS[market.theme]}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <h3 className="text-white font-bold text-lg group-hover:text-white/90">
                        {market.name}
                      </h3>
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{formatDate(market.startDate)} - {formatDate(market.endDate)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="truncate">{market.city} · {market.district}</span>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <span className="text-primary-600 font-semibold">
                        {market.feeType === 'FREE' ? '免费' : formatCurrency(market.feeAmount)}
                      </span>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <span className="text-accent-600 font-medium">{market.remainingStalls}</span>
                        <span>/{market.totalStalls} 剩余</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">为什么选择市集通？</h2>
            <p className="text-gray-600">为您提供专业、高效、透明的市集管理服务</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-xl bg-primary-100 flex items-center justify-center mb-4">
                <svg className="w-7 h-7 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">高效招募</h3>
              <p className="text-gray-600 text-sm">一键发布市集信息，快速吸引优质摊主报名申请</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-xl bg-accent-100 flex items-center justify-center mb-4">
                <svg className="w-7 h-7 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">智能审核</h3>
              <p className="text-gray-600 text-sm">可视化摊位布局，拖拽分配，审核流程一目了然</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-xl bg-orange-100 flex items-center justify-center mb-4">
                <svg className="w-7 h-7 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">数据洞察</h3>
              <p className="text-gray-600 text-sm">多维度数据看板，实时掌握报名、签到、营收情况</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
