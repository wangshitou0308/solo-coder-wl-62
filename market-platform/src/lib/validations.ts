import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少6位'),
  name: z.string().min(2, '姓名至少2个字符'),
  phone: z.string().optional(),
  role: z.enum(['ORGANIZER', 'VENDOR']),
});

export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
});

export const marketSchema = z.object({
  name: z.string().min(2, '市集名称至少2个字符'),
  theme: z.enum(['HANDMADE', 'FOOD', 'FARM', 'SECONDHAND', 'CULTURAL', 'OTHER']),
  description: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  address: z.string().min(1, '请输入地址'),
  city: z.string().min(1, '请输入城市'),
  district: z.string().min(1, '请输入区域'),
  coverImage: z.string().optional(),
  layoutImage: z.string().optional(),
  feeType: z.enum(['FREE', 'FIXED', 'PERCENTAGE']),
  feeAmount: z.number().min(0),
  feePercentage: z.number().min(0).max(100),
  deadline: z.string(),
  notice: z.string().optional(),
  totalStalls: z.number().min(1, '至少1个摊位'),
});

export const applicationSchema = z.object({
  marketId: z.string(),
  stallName: z.string().min(2, '摊位名称至少2个字符'),
  category: z.string().min(1, '请选择经营品类'),
  areaRequired: z.number().min(1, '请输入所需面积'),
  needsElectricity: z.boolean(),
  electricityDesc: z.string().optional(),
  stallPhotos: z.array(z.string()).default([]),
  productPhotos: z.array(z.string()).default([]),
  description: z.string().optional(),
});

export const THEME_LABELS: Record<string, string> = {
  HANDMADE: '手作',
  FOOD: '美食',
  FARM: '农贸',
  SECONDHAND: '二手',
  CULTURAL: '文创',
  OTHER: '其他',
};

export const CATEGORIES = [
  '烘焙',
  '手工饰品',
  '植物',
  '古着',
  '插画',
  '饮品',
  '小吃',
  '皮具',
  '香薰',
  '陶瓷',
  '木艺',
  '布艺',
  '珠宝',
  '书籍',
  '玩具',
  '其他',
];

export const FEE_TYPE_LABELS: Record<string, string> = {
  FREE: '免费',
  FIXED: '固定收费',
  PERCENTAGE: '抽成',
};

export const STATUS_LABELS: Record<string, string> = {
  PENDING: '待审核',
  APPROVED: '已通过',
  REJECTED: '已驳回',
  PAID: '已缴费',
  CANCELLED: '已取消',
};

export const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  APPROVED: 'bg-blue-100 text-blue-800 border-blue-200',
  REJECTED: 'bg-red-100 text-red-800 border-red-200',
  PAID: 'bg-green-100 text-green-800 border-green-200',
  CANCELLED: 'bg-gray-100 text-gray-800 border-gray-200',
};

export const CHECKIN_STATUS_LABELS: Record<string, string> = {
  PENDING: '未签到',
  PRESENT: '已到场',
  ABSENT: '缺席',
};

export const CHECKIN_STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-gray-100 text-gray-700',
  PRESENT: 'bg-green-100 text-green-700',
  ABSENT: 'bg-red-100 text-red-700',
};
