# Voiceprint Comparison Project

基于 **ERes2NetV2** 声纹模型的说话人识别与比对系统。前端在浏览器中录制 WAV 音频，后端通过 ONNX Runtime 提取 192 维说话人 embedding，并使用余弦相似度完成声纹注册、验证与双段音频比对。声纹向量与验证记录持久化存储在 **MongoDB** 中。

本系统采用**文本无关（text-independent）**声纹识别：注册与验证时朗读的内容可以不同，模型仅分析说话人的声学特征。

---

## 功能概览

| 功能 | 说明 |
|------|------|
| 声纹注册 | 上传 WAV 音频，提取 embedding 并与 `userId` 绑定存储 |
| 声纹验证 | 与已注册声纹计算相似度，判断是否同一人 |
| 双段比对 | 无需注册，直接比较两段音频是否为同一人 |
| 用户管理 | 查询已注册用户列表、删除用户声纹 |
| 验证记录 | 自动记录每次 verify / compare 的相似度与判定结果 |

---

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3、TypeScript、Vite、Pinia、Vue Router、Axios |
| 后端 | Node.js ≥ 18、Express 4、TypeScript |
| 推理 | onnxruntime-node（CPU） |
| 声纹模型 | ERes2NetV2（`pretrained_eres2netv2.onnx`） |
| 特征提取 | 自研 Kaldi 兼容 FBank（对齐 3D-Speaker） |
| 数据库 | MongoDB + Mongoose |
| 音频 | 浏览器端录制 16 kHz PCM WAV，服务端 wavefile 解析与重采样 |

---

## 项目结构

```
Voiceprint_Comparison_Project/
├── Client/                          # 前端（Vue 3 + Vite）
│   ├── src/
│   │   ├── api/                     # API 请求封装
│   │   ├── components/              # 通用组件（录音器、数字口令、结果展示等）
│   │   ├── composables/             # 组合式逻辑（录音、声纹业务）
│   │   ├── constants/               # 音频参数、口令配置
│   │   ├── layouts/                 # 页面布局
│   │   ├── router/                  # 路由（首页 / 注册 / 验证 / 比对）
│   │   ├── stores/                  # Pinia 状态
│   │   ├── types/                   # TypeScript 类型
│   │   ├── utils/                   # 工具函数
│   │   └── views/                   # 页面视图
│   ├── vite.config.ts               # 开发代理 /api → localhost:3000
│   └── package.json
│
├── Server/                          # 后端（Express + ONNX）
│   ├── src/
│   │   ├── config/                  # 服务配置（端口、模型路径、阈值等）
│   │   ├── db/                      # MongoDB 连接
│   │   ├── routes/                  # REST API 路由
│   │   ├── services/                # 推理、FBank 特征、存储
│   │   ├── models/                  # Mongoose 数据模型
│   │   ├── utils/                   # WAV 解析、余弦相似度
│   │   └── types/                   # API 响应类型
│   ├── uploads/                     # 临时上传目录（处理后自动删除）
│   ├── .env.example                 # 环境变量示例
│   ├── README.md                    # 后端 API 与配置详细文档
│   └── package.json
│
├── Models/                          # ONNX 模型（需自行放置，见下文）
│   └── pretrained_eres2netv2.onnx
│
├── .gitignore
└── README.md                        # 本文件
```

---

## 系统架构

```
┌─────────────────────────────────────────────────────────────┐
│  Client（浏览器）                                            │
│  录制 16 kHz WAV → 数字口令引导 → 调用 REST API              │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP /api/*
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Server（Express）                                           │
│  WAV 解析 → FBank 特征 → ONNX 推理 → 192 维 embedding        │
│  余弦相似度计算 → 与阈值比较 → 返回 isMatch                  │
└──────────────┬──────────────────────────┬───────────────────┘
               │                          │
               ▼                          ▼
     Models/pretrained_eres2netv2.onnx   MongoDB
     （ONNX 本地推理）                    （声纹向量 + 验证记录）
```

### 处理流程

```
WAV 音频上传
    ↓
重采样至 16 kHz
    ↓
FBank 特征提取（80 维 Mel × 最多 360 帧，均值归一化）
    ↓
ONNX 推理 → 192 维 embedding
    ↓
余弦相似度计算 → 与阈值比较 → 返回 isMatch
```

---

## 环境要求

- **Node.js** ≥ 18.0.0
- **MongoDB** 可访问实例（本地或远程）
- **pnpm**（前端，推荐）或 npm
- **npm**（后端）
- **ONNX 模型文件** 放置于 `Models/pretrained_eres2netv2.onnx`

---

## 快速开始

### 1. 准备 ONNX 模型

将 ERes2NetV2 预训练模型导出为 ONNX 格式，并放置到项目根目录：

```
Models/pretrained_eres2netv2.onnx
```

> 模型来源与许可证请自行确认（如 [3D-Speaker](https://github.com/alibaba-damo-academy/3D-Speaker) 生态中的 ERes2NetV2）。本仓库不包含模型下载脚本，克隆后需手动获取模型文件。

### 2. 启动 MongoDB

确保 MongoDB 服务已运行。默认连接地址为 `mongodb://localhost:27017/voice_comparison`。

### 3. 启动后端

```bash
cd Server
npm install
cp .env.example .env    # Windows: copy .env.example .env
npm run dev
```

服务默认监听 `http://localhost:3000`，健康检查：`GET /api/health`。

### 4. 启动前端

```bash
cd Client
pnpm install            # 或 npm install
pnpm dev                # 或 npm run dev
```

前端默认监听 `http://localhost:5173`，开发模式下通过 Vite 代理将 `/api` 转发至后端。

### 5. 环境变量

**Server**（`Server/.env`，参考 `Server/.env.example`）：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3000` | HTTP 服务端口 |
| `MONGODB_URI` | `mongodb://localhost:27017/voice_comparison` | MongoDB 连接字符串 |
| `SIMILARITY_THRESHOLD` | `0.80` | 判定为同一人的余弦相似度阈值 |

**Client**（`Client/.env.development`，可选）：

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `VITE_API_BASE_URL` | `/api` | API 基础路径（开发环境走 Vite 代理） |

---

## 前端页面

| 路由 | 功能 |
|------|------|
| `/` | 首页，功能入口与用户列表 |
| `/register` | 声纹注册（固定四位数字口令引导朗读） |
| `/verify` | 声纹验证（随机四位数字口令） |
| `/compare` | 双段音频比对（无需注册） |

---

## API 概览

详细接口文档见 [Server/README.md](./Server/README.md)。

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/health` | 健康检查 |
| `POST` | `/api/voiceprint/register` | 声纹注册 |
| `POST` | `/api/voiceprint/verify` | 声纹验证 |
| `POST` | `/api/voiceprint/compare` | 双段音频比对 |
| `GET` | `/api/voiceprint/users` | 获取注册用户列表 |
| `DELETE` | `/api/voiceprint/users/:userId` | 删除用户声纹 |

---

## 音频要求

| 项目 | 要求 |
|------|------|
| 格式 | WAV |
| 推荐采样率 | 16000 Hz（其他采样率会自动重采样） |
| 声道 | 单声道或立体声（立体声取第一声道） |
| 文件大小 | 最大 10 MB |
| 建议时长 | 3～5 秒清晰人声 |

上传文件在处理完成后会从 `Server/uploads/` 目录自动删除，不会长期保留原始音频。

---

## 安全与隐私说明

> **本仓库当前为演示/开发用途，直接部署到公网存在安全风险，生产环境使用前必须加固。**

### 1. API 无身份认证

当前服务端**未实现任何身份认证机制**，所有 API 对调用方完全开放：

- 任何人可注册、验证、删除声纹
- 任何人可查询已注册用户列表
- 任何人可进行双段音频比对

**建议**：生产环境应增加 JWT、API Key、OAuth 或 API 网关等鉴权层，并对敏感操作（注册、删除）做权限控制。

### 2. CORS 完全开放

后端使用 `cors()` 默认配置，允许任意来源跨域访问。公网部署时应限制允许的 Origin 白名单。

### 3. 生物特征数据敏感性

声纹 embedding 属于**生物特征信息**，在 GDPR、个人信息保护法等法规框架下可能被视为敏感个人信息：

- **不要在仓库中提交**真实用户的录音文件、embedding 向量或数据库导出
- MongoDB 中存储的 embedding 应视为敏感数据，需加密存储或访问控制
- 若对外提供服务，需提供隐私政策，说明音频/声纹的收集目的、存储期限与删除方式
- 用户应能请求删除其声纹数据（当前 API 已支持 `DELETE /api/voiceprint/users/:userId`）

### 4. 环境变量与密钥管理

- `Server/.env` 含 MongoDB 连接串等配置，**切勿提交到 Git**（已在 `.gitignore` 中排除）
- 若使用 MongoDB Atlas 等云服务，连接串中包含用户名与密码，应通过环境变量或密钥管理服务注入，而非硬编码

### 5. 传输安全

本地开发使用 HTTP，生产环境**必须启用 HTTPS**，防止音频数据与 embedding 在传输过程中被窃听。

### 6. 模型与依赖许可证

- ERes2NetV2 / 3D-Speaker 模型有其独立的开源许可证，使用前请确认合规
- 本项目代码与模型许可证相互独立，分发时需分别遵守

### 7. 适用场景

| 场景 | 是否适用 |
|------|----------|
| 本地开发、技术演示 | ✅ 适用 |
| 内网 PoC 验证 | ⚠️ 需评估内网访问控制 |
| 公网生产部署 | ❌ 需完成上述安全加固后方可考虑 |

---

## 相关文档

- [Server/README.md](./Server/README.md) — 后端 API 详细文档、数据库设计、常见问题

---

## 许可证

待定。发布前请为本项目选择合适的开源许可证，并确认 ONNX 模型的使用许可。
