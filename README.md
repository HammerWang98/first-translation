# 中英文翻译网站

一个支持用户注册登录的中英文翻译网站，使用 Next.js + Supabase + Tailwind CSS 构建。

## 功能特性

- 用户注册/登录（邮箱验证）
- 中英文双向翻译
- **翻译历史记录**（自动保存，可查看、删除、复用历史翻译）
- 个人资料管理
- 响应式设计

## 技术栈

- **前端**: Next.js 15 + React 19 + TypeScript
- **样式**: Tailwind CSS
- **数据库**: Supabase (PostgreSQL)
- **认证**: Supabase Auth
- **部署**: Vercel

## 本地开发

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.local.example` 为 `.env.local`，并填写你的 Supabase 配置：

```
NEXT_PUBLIC_SUPABASE_URL=你的Supabase项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的Supabase匿名密钥
```

### 3. Supabase 数据库设置

1. 登录 [Supabase](https://supabase.com)
2. 创建新项目
3. 在 SQL Editor 中执行 `supabase-setup.sql` 文件中的所有 SQL（包含 profiles 表和 translation_history 表）：

```sql
-- 启用邮箱验证
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  username text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 启用 RLS
alter table public.profiles enable row level security;

-- 创建策略
create policy "Public profiles are viewable by everyone"
  on profiles for select
  using ( true );

create policy "Users can insert their own profile"
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile"
  on profiles for update
  using ( auth.uid() = id );

-- 触发器：用户注册时自动创建 profile
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

4. 在 Authentication → Settings 中配置邮箱验证：
   - 开启 "Confirm email" 选项
   - 设置 Site URL 为 `http://localhost:3000`（本地）或你的生产域名

### 4. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

## 部署到 Vercel

### 1. 推送到 GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的用户名/translate-app.git
git push -u origin main
```

### 2. Vercel 部署

1. 登录 [Vercel](https://vercel.com)，导入 GitHub 仓库
2. 在 Environment Variables 中添加：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. 点击 Deploy

### 3. 更新 Supabase 配置

部署后，在 Supabase 中更新 Site URL 为你 Vercel 的域名。

## 文件结构

```
translate-app/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── translate/
│   │   │   │   └── route.ts      # 翻译 API（保存翻译历史）
│   │   │   └── history/
│   │   │       └── route.ts      # 历史记录 API（获取/删除）
│   │   ├── login/
│   │   │   └── page.tsx          # 登录页
│   │   ├── register/
│   │   │   └── page.tsx          # 注册页
│   │   ├── profile/
│   │   │   └── page.tsx          # 个人资料页
│   │   ├── translate/
│   │   │   └── page.tsx          # 翻译页（含历史记录侧边栏）
│   │   ├── layout.tsx            # 根布局
│   │   ├── page.tsx              # 首页
│   │   └── globals.css           # 全局样式
│   ├── components/
│   │   ├── AuthProvider.tsx      # 认证上下文
│   │   ├── Navigation.tsx        # 导航栏
│   │   └── ProtectedRoute.tsx    # 路由保护组件
│   └── lib/
│       └── supabase.ts           # Supabase 客户端
├── package.json
├── next.config.js
├── tailwind.config.ts
└── README.md
```

## 使用说明

### 翻译历史记录

1. 登录后进入翻译页面
2. 点击右上角的「历史记录」按钮展开侧边栏
3. 每次翻译会自动保存到历史记录
4. 点击历史记录条目可以复用该翻译
5. 鼠标悬停在历史记录上可点击垃圾桶图标删除

---

## 翻译 API 说明

本项目使用 MyMemory Translation API（免费，每小时 1000 字符限额）。如需更高额度，可以考虑：
- Google Cloud Translation API
- DeepL API
- 自建翻译服务

## 注意事项

1. MyMemory API 有使用限制，生产环境建议申请自己的 API Key
2. Supabase 免费版有 500MB 存储限制
3. Vercel 免费版有 100GB/月 流量限制

## License

MIT
