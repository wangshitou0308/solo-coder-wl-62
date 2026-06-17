import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { marketSchema } from '@/lib/validations';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const theme = searchParams.get('theme');
    const city = searchParams.get('city');
    const district = searchParams.get('district');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const status = searchParams.get('status');

    const where: any = {};

    if (theme && theme !== 'ALL') where.theme = theme;
    if (city) where.city = city;
    if (district) where.district = district;
    if (status) where.status = status;
    if (dateFrom) where.startDate = { ...(where.startDate || {}), gte: new Date(dateFrom) };
    if (dateTo) where.endDate = { ...(where.endDate || {}), lte: new Date(dateTo) };

    const markets = await prisma.market.findMany({
      where,
      include: {
        _count: {
          select: { applications: true, stalls: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(markets);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '获取市集列表失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ORGANIZER') {
      return NextResponse.json({ error: '无权限操作' }, { status: 401 });
    }

    const body = await request.json();
    const validated = marketSchema.parse(body);

    const market = await prisma.market.create({
      data: {
        ...validated,
        startDate: new Date(validated.startDate),
        endDate: new Date(validated.endDate),
        deadline: new Date(validated.deadline),
        remainingStalls: validated.totalStalls,
        organizerId: user.id,
      },
    });

    // 自动创建摊位
    const stalls = [];
    for (let i = 1; i <= validated.totalStalls; i++) {
      stalls.push({
        marketId: market.id,
        stallNumber: `A${String(i).padStart(3, '0')}`,
        zone: 'A区',
        positionX: ((i - 1) % 5) * 110 + 30,
        positionY: Math.floor((i - 1) / 5) * 90 + 30,
        width: 90,
        height: 70,
      });
    }
    await prisma.stall.createMany({ data: stalls });

    return NextResponse.json(market);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: error.errors[0]?.message || '数据验证失败' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error.message || '创建市集失败' },
      { status: 500 }
    );
  }
}
