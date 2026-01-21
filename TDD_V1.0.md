# 校园二手交易网站 技术文档（TDD / V1.0）

## 0. 文档信息
- 产品：校园二手交易平台（本校内部 Web）
- 版本：V1.0
- 范围：实现 PRD V1.0 的全部功能（不含站内私信、不含支付、不含移动端适配）

---

## 1. 技术目标与非目标

### 1.1 技术目标
- 支持游客浏览商品列表；登录后可搜索、查看详情、查看联系方式、发布/管理商品
- 支持商品多图上传、展示、状态流转
- 支持浏览量统计（`view_count`）
- 支持管理员后台：查看商品、下架商品、查看发布者、删除用户
- 可部署上线，具备基础安全与风控（发布规范勾选、管理员下架）

### 1.2 非目标（V1 不做）
- 站内私信、支付、担保交易、物流
- 复杂推荐、全文搜索
- 完整校园身份认证
- 高并发/SEO/移动端适配

---

## 2. 总体架构

### 2.1 推荐架构（单仓库全栈）
- 前端：Next.js（React）
- 后端：Next.js Route Handlers / API Routes（同一项目）
- 数据库：PostgreSQL（或 MySQL）
- ORM：Prisma
- 文件存储：本地（开发）→ 对象存储（上线：R2/OSS/COS）
- 认证：JWT（HttpOnly Cookie）或 NextAuth（可选）

> 选择理由：学生项目最省事、前后端同仓库、部署简单、迭代快。

### 2.2 逻辑模块
- Auth：注册/登录/会话
- Items：商品 CRUD、状态管理、浏览量统计
- Upload：图片上传
- Admin：管理操作（下架、删除用户、查看发布者）
- Policy：发布规范勾选校验（V1 强校验）

---

## 3. 技术栈与依赖

### 3.1 前端
- Next.js 14+（App Router）
- TailwindCSS
- 表单（推荐）：React Hook Form + Zod
- 请求：`fetch`（内置）

### 3.2 后端
- Next.js route handlers (`/app/api/**`)
- Prisma（DB 访问）
- 密码哈希：bcryptjs
- JWT：jose（推荐）

### 3.3 数据库
- PostgreSQL（推荐线上）/ MySQL（也可）
- Prisma migrations

### 3.4 存储
- Dev：本地目录（如 `/public/uploads`）
- Prod：对象存储（Cloudflare R2 / OSS / COS）
- 图片 URL 存 DB，静态资源可走 CDN

---

## 4. 权限与访问控制（RBAC 简化）

### 4.1 角色
- visitor：未登录
- user：普通登录用户
- admin：管理员

### 4.2 权限规则
- 商品列表 `GET /api/items`：visitor 可访问（仅 `ACTIVE` 的摘要字段）
- 商品详情 `GET /api/items/:id`：必须登录；仅对 `ACTIVE/SOLD` 可访问
- 联系方式：必须登录；点击按钮弹窗展示（前端），后端可选择独立接口（V2）
- 发布/编辑/下架：必须登录；仅可操作自己商品
- 管理接口：必须 admin

### 4.3 状态可见性
- `ACTIVE`：所有用户可见（游客列表可见）
- `SOLD`：登录可见（可提示“已售出”）
- `REMOVED`：仅卖家本人/管理员可见（“我的发布”里可见）
- `ADMIN_REMOVED`：管理员可见；卖家在“我的发布”里可见并提示被下架（可选）

---

## 5. 数据库设计（Prisma Schema 级别）

### 5.1 表结构

#### users
- id（uuid 或 int）
- student_no（unique）作为账号
- password_hash
- nickname
- role（`USER`/`ADMIN`）
- deleted_at（可选，软删除）
- created_at

#### items
- id
- seller_id（FK -> users.id）
- title
- price（decimal）
- category（enum/string）
- condition（enum/string）
- description（text）
- contact_type（`PHONE`/`WECHAT`/`BOTH`）
- contact_phone（nullable）
- contact_wechat（nullable）
- negotiable（boolean）
- status（`ACTIVE`/`SOLD`/`REMOVED`/`ADMIN_REMOVED`）
- view_count（int default 0）
- created_at
- updated_at

#### item_images
- id
- item_id（FK -> items.id）
- url
- sort_order
- created_at

#### admin_actions（建议，便于追溯）
- id
- admin_id（FK -> users.id）
- target_type（`ITEM`/`USER`）
- target_id
- action（`REMOVE_ITEM`/`DELETE_USER`）
- reason（optional）
- created_at

---

## 6. API 设计（REST）

### 6.1 Auth
- `POST /api/auth/register`
  - body: `{ studentNo, password, nickname? }`
  - response: `{ user }` + set-cookie(jwt)

- `POST /api/auth/login`
  - body: `{ studentNo, password }`
  - response: `{ user }` + set-cookie(jwt)

- `POST /api/auth/logout`
  - 清 cookie

- `GET /api/auth/me`
  - response: `{ user|null }`

### 6.2 Items（公共）
- `GET /api/items`
  - query: `category? sort? page? pageSize?`
  - sort: `new | price_asc | price_desc | views`
  - visitor：仅返回 `ACTIVE` 摘要字段（不含联系方式）
  - response: `{ data: ItemCard[], pageInfo }`

- `GET /api/items/:id`
  - require auth
  - response: `{ item, images }`（可含联系方式字段，由前端点击弹窗展示）

- `POST /api/items`
  - require auth
  - body: `{ title, price, category, condition, description, negotiable, contactType, contactPhone?, contactWechat?, images[], policyAgreed:true }`
  - 校验：`policyAgreed` 必须 true
  - response: `{ itemId }`

- `PATCH /api/items/:id`
  - require auth（seller 或 admin）
  - body: 可更新字段（含 contact、价格、描述、图片）
  - response: `{ ok:true }`

- `POST /api/items/:id/mark-sold`
  - require auth seller
  - response: `{ status:"SOLD" }`

- `POST /api/items/:id/remove`
  - require auth seller
  - response: `{ status:"REMOVED" }`

### 6.3 浏览量统计
V1 简化方案：在 `GET /api/items/:id` 里直接 `view_count + 1`（会被刷新刷量，但满足需求）。  
V2 可做 24h 去重（Redis 或 `item_views` 表）。

### 6.4 Upload
- `POST /api/upload`
  - multipart/form-data
  - response: `{ url }`
  - 限制建议：jpg/png/webp；<= 5MB；最多 9 张

### 6.5 Admin
- `GET /api/admin/items?status=...`
- `POST /api/admin/items/:id/remove`
  - body: `{ reason? }`
- `GET /api/admin/users?keyword=...`
- `DELETE /api/admin/users/:id`

---

## 7. 关键业务流程

### 7.1 游客浏览
1) 打开首页 → `GET /api/items`  
2) 返回在售商品列表（摘要）  
3) 点击某商品 → 前端提示登录

### 7.2 登录后查看详情与联系方式
1) 登录成功写入 cookie  
2) 进入详情 → `GET /api/items/:id`（并增加浏览量）  
3) 点击“查看联系方式” → 弹窗展示 + 安全提示

### 7.3 发布商品
1) 上传图片 → `POST /api/upload` 获取 URL  
2) 填写字段并勾选发布规范  
3) `POST /api/items` 创建商品记录  
4) 跳转到“我的发布”或详情页

### 7.4 卖家管理
- 编辑：`PATCH /api/items/:id`
- 下架：`POST /api/items/:id/remove`
- 已售：`POST /api/items/:id/mark-sold`

### 7.5 管理员操作
- 下架：`status = ADMIN_REMOVED` + 写入 `admin_actions`
- 删除用户：推荐软删除（`deleted_at`）+ 其商品全部 `ADMIN_REMOVED`

---

## 8. 数据一致性与策略

### 8.1 图片与商品关系
- `item_images` 一对多
- 删除/下架商品不删除图片（V1 不做回收）
- V2 可加定期清理任务

### 8.2 删除用户策略（必须定义）
- 推荐：**软删除用户**（写 `deleted_at`）
- 同时把其商品设为 `ADMIN_REMOVED`，避免失联联系方式残留

---

## 9. 安全与风控

### 9.1 认证安全
- 密码 bcrypt 哈希
- JWT 存 HttpOnly Cookie（避免 localStorage 泄露）
- V1 可不做 CSRF；若上线建议加入 CSRF token

### 9.2 输入校验
- 后端校验：长度、类型、价格范围
- XSS：React 默认转义；避免 `dangerouslySetInnerHTML`

### 9.3 上传安全
- 限制文件类型/大小
- 文件名 UUID 化
- 生产环境建议对象存储

### 9.4 合规提示
- 发布前勾选规范，后端强校验
- 联系方式弹窗提示交易安全

---

## 10. 部署方案

### 10.1 环境
- Dev：本地
- Prod：建议 Vercel（前端+API）+ Neon/Supabase（DB）+ R2（图片）

### 10.2 环境变量（示例）
- `DATABASE_URL`
- `JWT_SECRET`
- `UPLOAD_PROVIDER=local|r2|oss|cos`
- `R2_BUCKET` `R2_ACCESS_KEY` `R2_SECRET` `R2_PUBLIC_URL`
- `ADMIN_SEED_STUDENT_NO`（初始化管理员）

### 10.3 管理员初始化
- seed 脚本创建管理员，或手动将用户 role 改为 ADMIN

---

## 11. 测试计划（最小可用）
- 游客：可看列表；点详情要求登录
- 登录：成功/失败/退出
- 发布：未勾选规范不可发；上传成功；字段校验
- 列表：排序/筛选/分页
- 详情：浏览量增加；弹窗展示联系方式
- 我的发布：编辑/下架/已售状态正确
- 管理员：下架商品、删除用户生效

---

## 12. 项目结构建议（Next.js App Router）

```
/app
  /(public)
    page.tsx                 # 首页商品流
    login/page.tsx
    register/page.tsx
    items/[id]/page.tsx      # 商品详情
  /(authed)
    publish/page.tsx         # 发布商品
    me/items/page.tsx        # 我的发布
    admin/page.tsx           # 管理后台
  /api
    auth/login/route.ts
    auth/register/route.ts
    auth/me/route.ts
    auth/logout/route.ts
    items/route.ts
    items/[id]/route.ts
    items/[id]/remove/route.ts
    items/[id]/mark-sold/route.ts
    upload/route.ts
    admin/items/route.ts
    admin/items/[id]/remove/route.ts
    admin/users/route.ts
    admin/users/[id]/route.ts

/prisma
  schema.prisma
  seed.ts

/lib
  auth.ts
  db.ts
  validators.ts
  upload.ts
```

---

## 13. 里程碑
- M1：项目初始化 + DB schema + Auth
- M2：发布商品 + 上传图片
- M3：列表/搜索/排序
- M4：详情 + 联系方式弹窗
- M5：我的发布（编辑/下架/售出）
- M6：管理员后台
- M7：部署上线 + 文档完善
