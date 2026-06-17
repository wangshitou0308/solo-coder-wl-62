import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ORGANIZER') {
      return NextResponse.json({ error: '无权限操作' }, { status: 401 });
    }

    const markets = await prisma.market.findMany({
      where: { organizerId: user.id },
      orderBy: { startDate: 'asc' },
      include: {
        applications: {
          where: { status: { in: ['APPROVED', 'PAID'] } },
          select: { id: true, category: true, status: true, vendorId: true, createdAt: true },
        },
        payments: {
          where: { status: 'CONFIRMED' },
          select: { amount: true },
        },
        checkIns: {
          select: { status: true },
        },
      },
    });

    const allApprovedApplications = await prisma.application.findMany({
      where: {
        market: { organizerId: user.id },
        status: { in: ['APPROVED', 'PAID'] },
      },
      select: { vendorId: true },
    });

    const vendorParticipation: Record<string, number> = {};
    allApprovedApplications.forEach((app) => {
      vendorParticipation[app.vendorId] = (vendorParticipation[app.vendorId] || 0) + 1;
    });
    const repeatVendors = Object.values(vendorParticipation).filter((v) => v > 1).length;
    const totalVendors = Object.keys(vendorParticipation).length;
    const repeatRate = totalVendors > 0 ? (repeatVendors / totalVendors) * 100 : 0;

    const comparison = markets.map((market: any) => {
      const totalApps = market.applications.length;
      const revenue = market.payments.reduce((sum: number, p: any) => sum + p.amount, 0);
      const present = market.checkIns.filter((c: any) => c.status === 'PRESENT').length;
      const checkInRate = totalApps > 0 ? (present / totalApps) * 100 : 0;

      const categoryBreakdown: Record<string, number> = {};
      market.applications.forEach((app: any) => {
        categoryBreakdown[app.category] = (categoryBreakdown[app.category] || 0) + 1;
      });

      return {
        id: market.id,
        name: market.name,
        theme: market.theme,
        startDate: market.startDate,
        endDate: market.endDate,
        totalApplications: totalApps,
        totalStalls: market.totalStalls,
        revenue,
        checkInRate: Math.round(checkInRate * 10) / 10,
        categoryBreakdown,
      };
    });

    const themePopularity: Record<string, number> = {};
    comparison.forEach((item) => {
      themePopularity[item.theme] = (themePopularity[item.theme] || 0) + item.totalApplications;
    });

    return NextResponse.json({
      comparison,
      repeatRate: Math.round(repeatRate * 10) / 10,
      totalVendors,
      repeatVendors,
      themePopularity: Object.entries(themePopularity).map(([theme, count]) => ({
        theme,
        count,
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '获取历史对比数据失败' },
      { status: 500 }
    );
  }
}
