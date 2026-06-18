import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'VENDOR') {
      return NextResponse.json({ error: '无权限操作' }, { status: 401 });
    }

    const application = await prisma.application.findUnique({
      where: { id: params.id },
    });

    if (!application || application.vendorId !== user.id) {
      return NextResponse.json({ error: '无权限操作' }, { status: 403 });
    }

    const body = await request.json();
    const allowed = ['category', 'description', 'needsElectricity', 'electricityDesc', 'areaRequired', 'stallPhotos', 'productPhotos'];
    const updateData: any = {};
    Object.keys(body).forEach((key) => {
      if (allowed.includes(key)) {
        if (key === 'stallPhotos' || key === 'productPhotos') {
          updateData[key] = JSON.stringify(body[key] || []);
        } else {
          updateData[key] = body[key];
        }
      }
    });

    const updated = await prisma.application.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({
      ...updated,
      stallPhotos: updated.stallPhotos ? JSON.parse(updated.stallPhotos) : [],
      productPhotos: updated.productPhotos ? JSON.parse(updated.productPhotos) : [],
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || '更新失败' },
      { status: 500 }
    );
  }
}
