# Bistu Market - 校园二手交易平台

**北京信息工程学院校园二手交易平台**

专为校园打造的二手物品交易 web 应用，让学生可以方便地发布、浏览和购买二手商品。

## 项目概述

- **项目名称**: Bistu Market
- **技术栈**: Next.js 15 + React 19 + TypeScript 5.x + Prisma 6.x + PostgreSQL
- **状态**: 开发中
- **许可证**: ISC

## 主要功能

- 🛒 **游客浏览** - 无需登录即可浏览商品广场
- 🔐 **用户认证** - 学号注册/登录，JWT 会话管理
- 📝 **发布商品** - 支持多图上传（1-9张）、价格设置、商品分类
- 📦 **商品管理** - 编辑、下架、标记已售、重新上架
- 👨‍💼 **管理员审核** - 内容审核、用户管理、操作审计
- 🔍 **搜索筛选** - 按标题、分类、价格、浏览量排序

## 快速开始

### 环境要求

- Node.js 20+ LTS
- PostgreSQL 15+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 环境变量配置

复制 `.env.example` 到 `.env` 并配置：

```bash
cp .env.example .env
```

必需的环境变量：

```env
# 数据库连接
DATABASE_URL="postgresql://user:password@localhost:5432/bistu_market"

# JWT 密钥（生产环境请使用强密码）
JWT_SECRET="your-secret-key-change-in-production"

# 上传存储提供商（可选：local, r2, oss, cos）
UPLOAD_PROVIDER="local"
```

### 数据库迁移

```bash
# 生成迁移
npx prisma migrate dev --name init

# 初始化管理员账户
npx prisma db seed
```

默认管理员账户：
- 学号：`ADMIN001`
- 密码：`admin123`

⚠️ **生产环境请立即修改默认管理员密码！**

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 运行测试

```bash
# 单元测试和集成测试
npm test

# E2E 测试
npm run test:e2e
```

## 项目结构

```
app/                      # Next.js App Router
├── (authed)/              # 需要登录的路由
│   ├── items/[id]/       # 商品详情页
│   ├── post/             # 发布商品页
│   └── my-items/         # 我的商品
├── (public)/             # 公开路由
│   ├── feed/             # 商品广场（首页）
│   ├── login/            # 登录页
│   └── register/         # 注册页
├── admin/                 # 管理后台
├── api/                   # API 路由
└── layout.tsx            # 根布局

components/               # React 组件
├── PostItemForm.tsx      # 发布商品表单
├── ItemCard.tsx          # 商品卡片
├── ItemGrid.tsx          # 商品网格
├── SearchBar.tsx         # 搜索栏
├── CategoryFilter.tsx    # 分类筛选
└── ...

lib/                     # 工具函数
├── auth.ts               # JWT 认证
├── prisma.ts             # Prisma 客户端
├── validation.ts         # Zod 验证架构
└── metadata.ts          # SEO 元数据

tests/                    # 测试
├── unit/                 # 单元测试
├── integration/          # 集成测试
└── e2e/                  # E2E 测试（Playwright）
```

## 商品分类

- 教材书籍 (TEXTBOOKS)
- 数码产品 (DIGITAL)
- 日用百货 (DAILY)
- 服装配饰 (CLOTHING)
- 电子产品 (ELECTRONICS)
- 运动户外 (SPORTS)
- 爱好收藏 (HOBBY)
- 其他 (OTHER)

## 成色等级

- 全新 (NEW)
- 九成新 (LIKE_NEW)
- 八成新 (GOOD)
- 七成新及以下 (FAIR)

## 开发命令

```bash
# 开发服务器
npm run dev

# 生产构建
npm run build

# 启动生产服务器
npm run start

# 代码检查
npm run lint

# 运行测试
npm test
```

## 部署

项目设计为可部署到 Vercel、Railway、或其他支持 Next.js 的平台。

### Vercel 部署

1. 连接 GitHub 仓库到 Vercel
2. 配置环境变量
3. 自动部署（每次 push 到 main 分支）

### 其他平台

确保设置以下环境变量：
- `DATABASE_URL` - PostgreSQL 连接字符串
- `JWT_SECRET` - JWT 密钥
- `NODE_ENV=production`

## 数据库模型

- **User** - 用户（学号、密码哈希、昵称、角色）
- **Item** - 商品（标题、价格、分类、成色、状态等）
- **ItemImage** - 商品图片
- **AdminAction** - 管理员操作记录

## 安全特性

- 密码使用 bcrypt 哈希（10 轮）
- JWT 存储在 HttpOnly Cookie 中
- 服务端输入验证
- 管理员角色检查
- 软删除用户保护数据
- SQL 注入防护（Prisma）

## 许可证

ISC

## 联系方式

如有问题或建议，请联系项目维护者。
