import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const body = await request.json();
    const { applicationId, action, notes, qrCode } = body;

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { market: true },
    });

    if (!application) {
      return NextResponse.json({ error: '申请不存在' }, { status: 404 });
    }

    if (user.role === 'VENDOR' && application.vendorId !== user.id) {
      return NextResponse.json({ error: '无权限操作' }, { status: 403 });
    }
    if (user.role === 'ORGANIZER' && application.market.organizerId !== user.id) {
      return NextResponse.json({ error: '无权限操作' }, { status: 403 });
    }

    const existingCheckIn = await prisma.checkIn.findUnique({
      where: { applicationId },
    });

    let status = 'PENDING';
    let checkInTime: Date | null = null;

    if (action === 'CHECKIN') {
      status = 'PRESENT';
      checkInTime = new Date();
    } else if (action === 'MARK_ABSENT') {
      status = 'ABSENT';
    }

    const checkIn = existingCheckIn
      ? await prisma.checkIn.update({
          where: { applicationId },
          data: { status, checkInTime, notes, vendorId: application.vendorId, marketId: application.marketId },
        })
      : await prisma.checkIn.create({
          data: {
            applicationId,
            marketId: application.marketId,
            vendorId: application.vendorId,
            status,
            checkInTime,
            notes,
            qrCode,
          },
        });

    return NextResponse.json(checkIn);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '签到操作失败' },
      { status: 500 }
    );
  }
}
