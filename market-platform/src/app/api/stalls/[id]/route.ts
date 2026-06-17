import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'ORGANIZER') {
      return NextResponse.json({ error: '无权限操作' }, { status: 401 });
    }

    const body = await request.json();

    const stall = await prisma.stall.findUnique({
      where: { id: params.id },
      include: { market: true },
    });

    if (!stall) {
      return NextResponse.json({ error: '摊位不存在' }, { status: 404 });
    }

    if (stall.market.organizerId !== user.id) {
      return NextResponse.json({ error: '无权限操作' }, { status: 403 });
    }

    const updated = await prisma.stall.update({
      where: { id: params.id },
      data: {
        positionX: body.positionX,
        positionY: body.positionY,
        width: body.width,
        height: body.height,
        zone: body.zone,
        stallNumber: body.stallNumber,
        area: body.area,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '更新摊位失败' },
      { status: 500 }
    );
  }
}
