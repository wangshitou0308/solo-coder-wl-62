import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { applicationSchema } from '@/lib/validations';

function parsePhotos(data: any) {
  if (!data) return [];
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }
  return data;
}

function serializeApplication(app: any) {
  return {
    ...app,
    stallPhotos: parsePhotos(app.stallPhotos),
    productPhotos: parsePhotos(app.productPhotos),
  };
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const marketId = searchParams.get('marketId');

    const where: any = {};

    if (user.role === 'VENDOR') {
      where.vendorId = user.id;
    }
    if (marketId) {
      where.marketId = marketId;
    }

    const applications = await prisma.application.findMany({
      where,
      include: {
        market: {
          select: {
            id: true,
            name: true,
            theme: true,
            startDate: true,
            endDate: true,
            city: true,
            district: true,
            address: true,
            feeType: true,
            feeAmount: true,
          },
        },
        vendor: {
          select: { id: true, name: true, email: true, phone: true },
        },
        stall: {
          select: {
            id: true,
            stallNumber: true,
            zone: true,
            positionX: true,
            positionY: true,
            width: true,
            height: true,
          },
        },
        checkIn: true,
        payments: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(applications.map(serializeApplication));
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '获取申请列表失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'VENDOR') {
      return NextResponse.json({ error: '仅摊主可提交报名申请' }, { status: 401 });
    }

    const body = await request.json();
    const validated = applicationSchema.parse(body);

    const market = await prisma.market.findUnique({
      where: { id: validated.marketId },
    });

    if (!market) {
      return NextResponse.json({ error: '市集不存在' }, { status: 404 });
    }

    if (new Date() > new Date(market.deadline)) {
      return NextResponse.json({ error: '报名已截止' }, { status: 400 });
    }

    if (market.remainingStalls <= 0) {
      return NextResponse.json({ error: '摊位已满' }, { status: 400 });
    }

    const existing = await prisma.application.findFirst({
      where: {
        marketId: validated.marketId,
        vendorId: user.id,
      },
    });

    if (existing) {
      return NextResponse.json({ error: '您已报名过该市集' }, { status: 400 });
    }

    const application = await prisma.application.create({
      data: {
        marketId: validated.marketId,
        vendorId: user.id,
        stallName: validated.stallName,
        category: validated.category,
        areaRequired: validated.areaRequired,
        needsElectricity: validated.needsElectricity,
        electricityDesc: validated.electricityDesc,
        stallPhotos: JSON.stringify(validated.stallPhotos || []),
        productPhotos: JSON.stringify(validated.productPhotos || []),
        description: validated.description,
      },
    });

    return NextResponse.json(serializeApplication(application));
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: error.errors[0]?.message || '数据验证失败' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error.message || '提交申请失败' },
      { status: 500 }
    );
  }
}
