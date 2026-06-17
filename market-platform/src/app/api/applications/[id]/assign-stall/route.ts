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
    const { stallId, positionX, positionY, width, height } = body;

    const application = await prisma.application.findUnique({
      where: { id: params.id },
      include: { market: true },
    });

    if (!application) {
      return NextResponse.json({ error: '申请不存在' }, { status: 404 });
    }

    if (application.market.organizerId !== user.id) {
      return NextResponse.json({ error: '无权限操作' }, { status: 403 });
    }

    if (application.stallId) {
      await prisma.stall.update({
        where: { id: application.stallId },
        data: { status: 'AVAILABLE', applicationId: null },
      });
    }

    if (stallId) {
      await prisma.stall.update({
        where: { id: stallId },
        data: {
          status: 'ASSIGNED',
          applicationId: params.id,
          positionX: positionX ?? undefined,
          positionY: positionY ?? undefined,
          width: width ?? undefined,
          height: height ?? undefined,
        },
      });
    }

    const updated = await prisma.application.update({
      where: { id: params.id },
      data: { assignedStallId: stallId || null },
      include: {
        stall: true,
        vendor: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '分配摊位失败' },
      { status: 500 }
    );
  }
}
