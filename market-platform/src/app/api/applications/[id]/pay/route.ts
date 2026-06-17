import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const body = await request.json();
    const { method, receiptUrl } = body;

    const application = await prisma.application.findUnique({
      where: { id: params.id },
      include: { market: true },
    });

    if (!application) {
      return NextResponse.json({ error: '申请不存在' }, { status: 404 });
    }

    if (user.role === 'VENDOR' && application.vendorId !== user.id) {
      return NextResponse.json({ error: '无权限操作' }, { status: 403 });
    }

    if (application.status !== 'APPROVED' && application.status !== 'PAID') {
      return NextResponse.json({ error: '当前状态不可缴费' }, { status: 400 });
    }

    let amount = 0;
    if (application.market.feeType === 'FIXED') {
      amount = application.market.feeAmount;
    } else if (application.market.feeType === 'PERCENTAGE') {
      amount = 100;
    }

    const payment = await prisma.payment.create({
      data: {
        applicationId: application.id,
        marketId: application.marketId,
        amount,
        method: method || 'ONLINE',
        receiptUrl,
        status: 'CONFIRMED',
        paidAt: new Date(),
      },
    });

    await prisma.application.update({
      where: { id: params.id },
      data: { status: 'PAID' },
    });

    return NextResponse.json(payment);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '缴费失败' },
      { status: 500 }
    );
  }
}
