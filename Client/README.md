# 声纹比对客户端（Client）

基于 **Vue 3 + TypeScript + Vite** 的声纹识别前端应用。在浏览器中录制 16 kHz PCM WAV 音频，通过 REST API 与后端交互，完成声纹注册、身份验证与双段音频比对。录音过程由数字口令引导，并提供实时波形可视化与相似度结果展示。

> 完整系统说明见项目根目录 [README.md](../README.md)，后端 API 文档见 [Server/README.md](../Server/README.md)。

---

## 功能概览

| 功能 | 路由 | 说明 |
|------|------|------|
| 首页 | `/` | 功能入口、服务端健康状态、已注册用户列表 |
| 声纹注册 | `/register` | 输入用户 ID，按固定四位数字口令录音并提交注册 |
| 声纹验证 | `/verify` | 选择已注册用户，按随机四位数字口令录音并完成身份验证 |
| 双段比对 | `/compare` | 无需注册，分别录制两段音频并判断是否为同一人 |
| 用户管理 | `/`（首页） | 查看已注册用户、删除声纹数据 |

本客户端配合后端实现**文本无关（text-independent）**声纹识别：注册与验证时朗读的数字口令可以不同，模型仅分析说话人的声学特征。

---

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3（Composition API + `<script setup>`） |
| 语言 | TypeScript（严格模式） |
| 构建 | Vite 8 |
| 路由 | Vue Router 5（懒加载） |
| 状态管理 | Pinia |
| HTTP | Axios |
| 录音 | recorder-core（16 kHz / 16 bit PCM WAV） |

---

## 项目结构

```
Client/
├── src/
│   ├── api/                     # Axios 实例与声纹 API 封装
│   ├── assets/                  # 全局样式与静态资源
│   ├── components/              # 通用组件
│   │   ├── AudioRecorder.vue    # 录音器（波形、时长、回放）
│   │   ├── DigitPrompt.vue      # 四位数字口令展示
│   │   ├── SimilarityResult.vue # 相似度与判定结果
│   │   ├── UserList.vue         # 注册用户列表与删除
│   │   └── PageHeader.vue       # 页面标题与导航
│   ├── composables/
│   │   ├── useAudioRecorder.ts  # 录音生命周期与 WAV 导出
│   │   └── useVoiceprint.ts     # 注册 / 验证 / 比对业务逻辑
│   ├── constants/               # 音频参数、口令配置
│   ├── layouts/
│   │   └── DefaultLayout.vue    # 页面布局与导航栏
│   ├── router/                  # 路由定义
│   ├── stores/
│   │   └── voiceprint.ts        # 用户列表 Pinia Store
│   ├── types/                   # API 与业务类型定义
│   ├── utils/                   # 格式化、口令拆分等工具
│   └── views/                   # 页面视图
│       ├── HomeView.vue
│       ├── RegisterView.vue
│       ├── VerifyView.vue
│       └── CompareView.vue
├── .env.development             # 开发环境变量
├── vite.config.ts               # Vite 配置（路径别名、API 代理）
└── package.json
```

---

## 数据流

```
浏览器麦克风
    ↓
recorder-core 采集 → 16 kHz / 16 bit PCM WAV Blob
    ↓
Axios multipart/form-data 上传
    ↓
Vite 开发代理 /api → Server（localhost:3000）
    ↓
后端 ONNX 推理 → 返回相似度与 isMatch
    ↓
SimilarityResult 组件展示结果
```

### 录音参数

| 项目 | 值 |
|------|-----|
| 采样率 | 16000 Hz |
| 位深 | 16 bit |
| 格式 | WAV（PCM） |
| 建议时长 | 3～5 秒清晰人声 |
| 音频约束 | 降噪、回声消除、自动增益（`getUserMedia`） |

注册页使用固定口令 `3726`；验证页每次随机生成四位数字，可手动刷新换组。

---

## 环境要求

- **Node.js** ≥ 18
- **pnpm**（推荐）或 npm
- 后端服务已启动（默认 `http://localhost:3000`）

---

## 快速开始

### 1. 安装依赖

```bash
cd Client
pnpm install    # 或 npm install
```

### 2. 启动开发服务器

```bash
pnpm dev        # 或 npm run dev
```

前端默认监听 `http://localhost:5173`。开发模式下，Vite 将 `/api` 请求代理至 `http://localhost:3000`。

> 请先按 [Server/README.md](../Server/README.md) 启动后端，并确保 MongoDB 与 ONNX 模型已就绪。

### 3. 构建与预览

```bash
pnpm build      # 类型检查 + 生产构建，输出至 dist/
pnpm preview    # 本地预览构建产物
```

---

## 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `VITE_API_BASE_URL` | `/api` | API 基础路径；开发环境走 Vite 代理，生产环境可改为完整后端地址 |

配置文件：`.env.development`（开发）、`.env.production`（生产，按需创建）。

---

## 页面说明

### 首页（`/`）

- 展示后端健康检查信息（服务状态、模型名称、采样率、相似度阈值、数据库连接）
- 提供注册、验证、比对三个功能入口
- 展示已注册用户列表，支持删除声纹

### 声纹注册（`/register`）

1. 输入用户 ID
2. 按固定数字口令 `3726` 录音
3. 提交后显示 embedding 维度与注册时间

### 声纹验证（`/verify`）

1. 从下拉列表选择已注册用户
2. 按随机四位数字口令录音（可换一组）
3. 展示余弦相似度、阈值与是否匹配

### 双段比对（`/compare`）

1. 分别录制两段音频（A / B）
2. 无需预先注册，直接提交比对
3. 展示相似度与判定结果

---

## 开发约定

- 组件统一使用 `<script setup lang="ts">` 与 Composition API
- 内部路径引用使用 `@/` 别名
- API 请求封装在 `src/api/`，业务逻辑通过 `composables` 与 Pinia Store 与 UI 解耦
- 路由页面采用懒加载（`() => import(...)`）
- 统一 `ApiResponse<T>` 响应格式，错误信息通过 Axios 拦截器提取并展示

---

## 相关文档

- [../README.md](../README.md) — 项目总览、系统架构、安全说明
- [../Server/README.md](../Server/README.md) — 后端 API 详细文档、数据库设计
