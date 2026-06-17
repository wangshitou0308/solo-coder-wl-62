import { PrismaClient, UserRole, MarketTheme, FeeType, ApplicationStatus, CheckInStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始填充种子数据...');

  const organizerPwd = await bcrypt.hash('123456', 10);
  const vendorPwd = await bcrypt.hash('123456', 10);
  const vendor2Pwd = await bcrypt.hash('123456', 10);
  const vendor3Pwd = await bcrypt.hash('123456', 10);

  const organizer = await prisma.user.upsert({
    where: { email: 'organizer@demo.com' },
    update: {},
    create: {
      email: 'organizer@demo.com',
      password: organizerPwd,
      name: '城市市集管理局',
      phone: '13800000001',
      role: UserRole.ORGANIZER,
    },
  });

  const vendor1 = await prisma.user.upsert({
    where: { email: 'vendor@demo.com' },
    update: {},
    create: {
      email: 'vendor@demo.com',
      password: vendorPwd,
      name: '小李',
      phone: '13900000001',
      role: UserRole.VENDOR,
    },
  });

  const vendor2 = await prisma.user.upsert({
    where: { email: 'vendor2@demo.com' },
    update: {},
    create: {
      email: 'vendor2@demo.com',
      password: vendor2Pwd,
      name: '王姐',
      phone: '13900000002',
      role: UserRole.VENDOR,
    },
  });

  const vendor3 = await prisma.user.upsert({
    where: { email: 'vendor3@demo.com' },
    update: {},
    create: {
      email: 'vendor3@demo.com',
      password: vendor3Pwd,
      name: '阿哲',
      phone: '13900000003',
      role: UserRole.VENDOR,
    },
  });

  console.log('✅ 用户创建完成');

  const now = new Date();

  const marketsData = [
    {
      name: '春日手作文创市集',
      theme: MarketTheme.HANDMADE,
      description: '汇集百位手作人，共同打造春日里的文创盛宴。陶艺、皮具、木艺、插画应有尽有，现场还有手作体验活动，欢迎大小朋友一起参与！',
      startDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
      endDate: new Date(now.getTime() + 11 * 24 * 60 * 60 * 1000),
      startTime: '10:00',
      endTime: '20:00',
      address: '淮海中路887号 新天地北里广场',
      city: '上海',
      district: '黄浦区',
      feeType: FeeType.FIXED,
      feeAmount: 800,
      feePercentage: 0,
      deadline: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
      notice: '【摊主须知】\n1. 请提前1小时到场签到\n2. 自备桌椅、灯具等展示工具\n3. 保持摊位整洁，撤场时清理垃圾\n4. 用电请提前报备，不得私拉电线\n5. 全程佩戴工作证件',
      totalStalls: 50,
      remainingStalls: 38,
      status: 'PUBLISHED',
    },
    {
      name: '周末美食嘉年华',
      theme: MarketTheme.FOOD,
      description: '集结城市最美味的街头小吃、特色饮品、烘焙甜品，一场舌尖上的旅行等你开启！',
      startDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      endDate: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000),
      startTime: '11:00',
      endTime: '22:00',
      address: '巨鹿路158号 大同坊广场',
      city: '上海',
      district: '静安区',
      feeType: FeeType.PERCENTAGE,
      feeAmount: 300,
      feePercentage: 15,
      deadline: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
      notice: '美食类摊主需提供健康证及食品经营许可',
      totalStalls: 30,
      remainingStalls: 8,
      status: 'PUBLISHED',
    },
    {
      name: '周末农夫市集',
      theme: MarketTheme.FARM,
      description: '来自近郊农场的新鲜蔬果、手工酱料、生态肉蛋，把健康带回家。',
      startDate: new Date(now.getTime() + 17 * 24 * 60 * 60 * 1000),
      endDate: new Date(now.getTime() + 18 * 24 * 60 * 60 * 1000),
      startTime: '08:00',
      endTime: '16:00',
      address: '愚园路1107号 创邑SPACE前院',
      city: '上海',
      district: '长宁区',
      feeType: FeeType.FREE,
      feeAmount: 0,
      feePercentage: 0,
      deadline: new Date(now.getTime() + 12 * 24 * 60 * 60 * 1000),
      notice: '欢迎本地农户免费参与',
      totalStalls: 25,
      remainingStalls: 20,
      status: 'PUBLISHED',
    },
    {
      name: '复古二手跳蚤市场',
      theme: MarketTheme.SECONDHAND,
      description: '复古衣物、古董小物、旧书黑胶，在时光里淘宝贝！',
      startDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      endDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      startTime: '12:00',
      endTime: '20:00',
      address: '安福路322号 RAC庭院',
      city: '上海',
      district: '徐汇区',
      feeType: FeeType.FIXED,
      feeAmount: 500,
      feePercentage: 0,
      deadline: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      notice: '已结束',
      totalStalls: 40,
      remainingStalls: 0,
      status: 'PUBLISHED',
    },
  ];

  const createdMarkets = [];
  for (const m of marketsData) {
    const market = await prisma.market.create({
      data: {
        ...m,
        organizerId: organizer.id,
      },
    });
    createdMarkets.push(market);

    const stalls = [];
    for (let i = 1; i <= m.totalStalls; i++) {
      const zone = i <= m.totalStalls / 2 ? 'A区' : 'B区';
      const prefix = i <= m.totalStalls / 2 ? 'A' : 'B';
      const idx = i <= m.totalStalls / 2 ? i : i - m.totalStalls / 2;
      const col = (idx - 1) % 5;
      const row = Math.floor((idx - 1) / 5);
      stalls.push({
        marketId: market.id,
        stallNumber: `${prefix}${String(idx).padStart(3, '0')}`,
        zone,
        positionX: zone === 'A区' ? col * 110 + 30 : col * 110 + 30,
        positionY: zone === 'A区' ? row * 90 + 30 : row * 90 + 220,
        width: 90,
        height: 70,
      });
    }
    await prisma.stall.createMany({ data: stalls });
    console.log(`✅ 市集「${m.name}」创建完成（${m.totalStalls}个摊位）`);
  }

  const m1Stalls = await prisma.stall.findMany({ where: { marketId: createdMarkets[0].id } });
  const m2Stalls = await prisma.stall.findMany({ where: { marketId: createdMarkets[1].id } });
  const m4Stalls = await prisma.stall.findMany({ where: { marketId: createdMarkets[3].id } });

  const cat = ['烘焙', '手工饰品', '植物', '古着', '插画', '饮品', '小吃', '皮具', '香薰', '陶瓷'];

  const appData = [
    { vendor: vendor1, market: createdMarkets[0], stall: m1Stalls[0], stallName: '李记手工烘焙', category: '烘焙', area: 3, status: ApplicationStatus.PAID, electricity: true, pay: true },
    { vendor: vendor1, market: createdMarkets[3], stall: m4Stalls[0], stallName: '李记手工烘焙', category: '烘焙', area: 3, status: ApplicationStatus.PAID, electricity: true, pay: true, checkIn: true },
    { vendor: vendor2, market: createdMarkets[0], stall: m1Stalls[1], stallName: '花儿与植物', category: '植物', area: 4, status: ApplicationStatus.APPROVED, electricity: false },
    { vendor: vendor2, market: createdMarkets[1], stall: null, stallName: '花儿与植物', category: '饮品', area: 3, status: ApplicationStatus.PENDING, electricity: true },
    { vendor: vendor3, market: createdMarkets[0], stall: null, stallName: '阿哲手作皮艺', category: '皮具', area: 2.5, status: ApplicationStatus.PENDING, electricity: false },
    { vendor: vendor3, market: createdMarkets[2], stall: null, stallName: '阿哲手作皮艺', category: '皮具', area: 2, status: ApplicationStatus.PENDING, electricity: false },
    { vendor: vendor1, market: createdMarkets[1], stall: m2Stalls[2], stallName: '李记手工烘焙', category: '烘焙', area: 3, status: ApplicationStatus.PAID, electricity: true, pay: true },
    { vendor: vendor2, market: createdMarkets[3], stall: m4Stalls[1], stallName: '时光古着屋', category: '古着', area: 3, status: ApplicationStatus.PAID, electricity: false, pay: true, checkIn: false },
  ];

  for (const a of appData) {
    const app = await prisma.application.create({
      data: {
        marketId: a.market.id,
        vendorId: a.vendor.id,
        stallName: a.stallName,
        category: a.category,
        areaRequired: a.area,
        needsElectricity: a.electricity,
        electricityDesc: a.electricity ? '烤箱、照明' : undefined,
        stallPhotos: ['https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400'],
        productPhotos: ['https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400'],
        description: `我们是${a.stallName}，专注${a.category}多年，产品品质保证！`,
        status: a.status,
        assignedStallId: a.stall?.id,
      },
    });

    if (a.stall) {
      await prisma.stall.update({
        where: { id: a.stall.id },
        data: { status: 'ASSIGNED', applicationId: app.id },
      });
    }

    if (a.pay) {
      await prisma.payment.create({
        data: {
          applicationId: app.id,
          marketId: a.market.id,
          amount: a.market.feeAmount,
          method: 'ONLINE',
          receiptUrl: 'https://example.com/receipt-' + app.id,
          status: 'CONFIRMED',
          paidAt: new Date(),
        },
      });
    }

    if (a.checkIn !== undefined) {
      await prisma.checkIn.create({
        data: {
          applicationId: app.id,
          marketId: a.market.id,
          vendorId: a.vendor.id,
          status: a.checkIn ? CheckInStatus.PRESENT : CheckInStatus.ABSENT,
          checkInTime: new Date(),
        },
      });
    }
  }

  console.log(`✅ 报名申请创建完成`);
  console.log('🎉 种子数据填充完成！');
  console.log('');
  console.log('测试账号：');
  console.log('  主办方：organizer@demo.com / 123456');
  console.log('  摊主1：vendor@demo.com / 123456');
  console.log('  摊主2：vendor2@demo.com / 123456');
  console.log('  摊主3：vendor3@demo.com / 123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
