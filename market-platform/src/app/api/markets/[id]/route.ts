import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const market = await prisma.market.findUnique({
      where: { id: params.id },
      include: {
        organizer: {
          select: { id: true, name: true, email: true },
        },
        stalls: {
          include: {
            application: {
              include: {
                vendor: {
                  select: { id: true, name: true, email: true },
                },
              },
            },
          },
          orderBy: { stallNumber: 'asc' },
        },
        applications: {
          include: {
            vendor: {
              select: { id: true, name: true, email: true, phone: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { applications: true, stalls: true, payments: true, checkIns: true },
        },
      },
    });

    if (!market) {
      return NextResponse.json({ error: '市集不存在' }, { status: 404 });
    }

    const appsWithPhotos = market.applications.map((app: any) => ({
      ...app,
      stallPhotos: app.stallPhotos ? JSON.parse(app.stallPhotos) : [],
      productPhotos: app.productPhotos ? JSON.parse(app.productPhotos) : [],
    }));

    return NextResponse.json({ ...market, applications: appsWithPhotos });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '获取市集详情失败' },
      { status: 500 }
    );
  }
}

export async function PATCH(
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

    const body = await request.json();
    const updateData: any = { ...body };

    if (body.startDate) updateData.startDate = new Date(body.startDate);
    if (body.endDate) updateData.endDate = new Date(body.endDate);
    if (body.deadline) updateData.deadline = new Date(body.deadline);

    const updated = await prisma.market.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '更新市集失败' },
      { status: 500 }
    );
  }
}
