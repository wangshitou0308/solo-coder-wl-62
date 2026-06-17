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
    const { action, reason, stallId } = body;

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

    let updateData: any = {};

    if (action === 'APPROVE') {
      updateData.status = 'APPROVED';
    } else if (action === 'REJECT') {
      updateData.status = 'REJECTED';
      updateData.rejectReason = reason;
    } else if (action === 'CANCEL') {
      updateData.status = 'CANCELLED';
    }

    const updated = await prisma.application.update({
      where: { id: params.id },
      data: updateData,
      include: {
        vendor: { select: { id: true, name: true, email: true } },
        market: { select: { id: true, name: true } },
      },
    });

    if (action === 'APPROVE' || action === 'REJECT') {
      await prisma.market.update({
        where: { id: application.marketId },
        data: {
          remainingStalls: {
            decrement: action === 'APPROVE' ? 1 : 0,
          },
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '审核操作失败' },
      { status: 500 }
    );
  }
}
