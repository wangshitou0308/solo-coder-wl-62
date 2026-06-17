import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const market = await prisma.market.findUnique({
      where: { id: params.id },
    });

    if (!market) {
      return NextResponse.json({ error: '市集不存在' }, { status: 404 });
    }

    if (user.role === 'ORGANIZER' && market.organizerId !== user.id) {
      return NextResponse.json({ error: '无权限操作' }, { status: 403 });
    }

    const [totalApplications, approvedApplications, categoryStats, paymentStats, checkInStats, allApplications] =
      await Promise.all([
        prisma.application.count({ where: { marketId: params.id } }),
        prisma.application.count({
          where: { marketId: params.id, status: { in: ['APPROVED', 'PAID'] } },
        }),
        prisma.application.groupBy({
          by: ['category'],
          where: { marketId: params.id },
          _count: { category: true },
        }),
        prisma.payment.aggregate({
          where: { marketId: params.id, status: 'CONFIRMED' },
          _sum: { amount: true },
          _count: true,
        }),
        prisma.checkIn.groupBy({
          by: ['status'],
          where: { marketId: params.id },
          _count: { status: true },
        }),
        prisma.application.findMany({
          where: { marketId: params.id, status: { in: ['APPROVED', 'PAID'] } },
          select: { createdAt: true },
        }),
      ]);

    const passRate = totalApplications > 0 ? (approvedApplications / totalApplications) * 100 : 0;
    const totalConfirmedPayments = paymentStats._count;
    const totalRevenue = paymentStats._sum.amount || 0;

    let presentCount = 0;
    let absentCount = 0;
    let pendingCount = approvedApplications;
    checkInStats.forEach((item) => {
      if (item.status === 'PRESENT') presentCount = item._count.status;
      if (item.status === 'ABSENT') absentCount = item._count.status;
    });
    pendingCount = approvedApplications - presentCount - absentCount;

    const checkInRate = approvedApplications > 0 ? ((presentCount + absentCount) / approvedApplications) * 100 : 0;
    const presentRate = approvedApplications > 0 ? (presentCount / approvedApplications) * 100 : 0;

    const dailyTrend = allApplications.reduce((acc: any, app) => {
      const date = new Date(app.createdAt).toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {});

    const categoryDistribution = categoryStats.map((item: any) => ({
      category: item.category,
      count: item._count.category,
    }));

    return NextResponse.json({
      totalApplications,
      approvedApplications,
      passRate: Math.round(passRate * 10) / 10,
      totalRevenue,
      totalConfirmedPayments,
      checkInStats: {
        total: approvedApplications,
        present: presentCount,
        absent: absentCount,
        pending: pendingCount,
        checkInRate: Math.round(checkInRate * 10) / 10,
        presentRate: Math.round(presentRate * 10) / 10,
      },
      categoryDistribution,
      dailyTrend: Object.entries(dailyTrend).map(([date, count]) => ({ date, count })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '获取统计数据失败' },
      { status: 500 }
    );
  }
}
