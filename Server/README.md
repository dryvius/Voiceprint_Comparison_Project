# 声纹比对服务（Server）

基于 **Node.js + Express + ONNX Runtime** 的声纹提取与比对后端服务。接收客户端上传的 WAV 音频，通过 **ERes2NetV2** 模型提取 192 维说话人 embedding，并使用余弦相似度完成身份验证与双段音频比对。声纹向量与验证记录持久化存储在 **MongoDB** 中。

---

## 功能概览

| 功能 | 说明 |
|------|------|
| 声纹注册 | 上传 WAV 音频，提取 embedding 并与 `userId` 绑定存储 |
| 声纹验证 | 与已注册声纹计算相似度，判断是否同一人 |
| 双段比对 | 无需注册，直接比较两段音频是否为同一人 |
| 用户管理 | 查询已注册用户列表、删除用户声纹 |
| 验证记录 | 自动记录每次 verify / compare 的相似度与判定结果 |

本服务采用**文本无关（text-independent）**声纹识别：注册与验证时朗读的内容可以不同，模型仅分析说话人的声学特征。

---

## 技术栈

| 类别 | 技术 |
|------|------|
| 运行时 | Node.js ≥ 18 |
| 语言 | TypeScript |
| Web 框架 | Express 4 |
| 推理引擎 | onnxruntime-node（CPU） |
| 声纹模型 | ERes2NetV2（`pretrained_eres2netv2.onnx`） |
| 特征提取 | 自研 Kaldi 兼容 FBank（对齐 3D-Speaker） |
| 数据库 | MongoDB + Mongoose |
| 文件上传 | Multer |
| 音频解析 | wavefile |

---

## 处理流程

```
WAV 音频上传
    ↓
重采样至 16 kHz（wavefile）
    ↓
FBank 特征提取（80 维 Mel × 最多 360 帧，均值归一化）
    ↓
ONNX 推理 → 192 维 embedding
    ↓
余弦相似度计算 → 与阈值比较 → 返回 isMatch
```

### 模型输入 / 输出

| 项目 | 值 |
|------|-----|
| 输入节点 | `feature` |
| 输入形状 | `[batch, frame_num, 80]`，固定填充至 360 帧 |
| 输出节点 | `embedding` |
| 输出形状 | `[batch, 192]` |
| 采样率 | 16000 Hz |
| 相似度阈值 | 默认 `0.80`（可通过环境变量调整） |

---

## 目录结构

```
Server/
├── src/
│   ├── index.ts                 # 入口，启动 HTTP 服务
│   ├── app.ts                   # Express 应用组装
│   ├── config/
│   │   └── index.ts             # 服务配置（端口、模型路径、阈值等）
│   ├── db/
│   │   └── connection.ts        # MongoDB 连接
│   ├── routes/
│   │   └── voiceprint.ts        # 声纹相关 REST API
│   ├── services/
│   │   ├── VoiceprintVerifier.ts    # ONNX 推理与相似度计算
│   │   ├── FBankExtractor.ts        # FBank 特征提取
│   │   ├── EmbeddingStore.ts        # 存储接口定义
│   │   ├── MongoEmbeddingStore.ts   # MongoDB 声纹存储实现
│   │   └── VerificationRecordStore.ts
│   ├── models/
│   │   ├── VoiceprintEmbedding.model.ts
│   │   └── VerificationRecord.model.ts
│   ├── utils/
│   │   ├── wav.ts               # WAV 读取与重采样
│   │   └── similarity.ts        # 余弦相似度
│   └── types/
│       └── voiceprint.ts        # API 响应类型
├── uploads/                     # 临时上传目录（处理后自动删除）
├── dist/                        # TypeScript 编译输出
├── .env.example                 # 环境变量示例
├── package.json
└── tsconfig.json
```

ONNX 模型文件位于**项目根目录**（非 Server 目录内）：

```
Voiceprint_Comparison_Project/
└── Models/
    └── pretrained_eres2netv2.onnx
```

---

## 环境要求

- **Node.js** ≥ 18.0.0
- **MongoDB** 可访问实例（本地或远程）
- **ONNX 模型文件** 放置于 `Models/pretrained_eres2netv2.onnx`

---

## 快速开始

### 1. 安装依赖

```bash
cd Server
npm install
```

### 2. 配置环境变量

复制示例文件并按需修改：

```bash
cp .env.example .env
```

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3000` | HTTP 服务端口 |
| `MONGODB_URI` | `mongodb://localhost:27017/voice_comparison` | MongoDB 连接字符串 |
| `SIMILARITY_THRESHOLD` | `0.80` | 判定为同一人的余弦相似度阈值 |

### 3. 启动 MongoDB

确保 MongoDB 服务已运行，且 `.env` 中的连接地址正确。

### 4. 运行服务

**开发模式**（热重载）：

```bash
npm run dev
```

**生产模式**：

```bash
npm run build
npm start
```

启动成功后控制台输出：

```
MongoDB 连接成功: mongodb://localhost:27017/voice_comparison
声纹 ONNX 模型加载成功: pretrained_eres2netv2.onnx
  输入节点: feature
  输出节点: embedding
声纹比对服务已启动: http://localhost:3000
健康检查: http://localhost:3000/api/health
```

---

## API 文档

所有接口返回统一格式：

```json
{
  "success": true,
  "data": { ... }
}
```

失败时：

```json
{
  "success": false,
  "message": "错误描述"
}
```

### 健康检查

```
GET /api/health
```

**响应示例：**

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "model": "pretrained_eres2netv2.onnx",
    "sampleRate": 16000,
    "embeddingSize": 192,
    "similarityThreshold": 0.80,
    "database": "connected"
  }
}
```

---

### 声纹注册

```
POST /api/voiceprint/register
Content-Type: multipart/form-data
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `userId` | string | 是 | 用户唯一标识 |
| `audio` | file | 是 | WAV 音频文件 |

**响应示例：**

```json
{
  "success": true,
  "data": {
    "userId": "zhangsan",
    "registeredAt": "2026-06-08T02:39:49.954Z",
    "embeddingSize": 192
  }
}
```

同一 `userId` 重复注册会**覆盖**原有声纹。

**curl 示例：**

```bash
curl -X POST http://localhost:3000/api/voiceprint/register \
  -F "userId=zhangsan" \
  -F "audio=@sample.wav"
```

---

### 声纹验证

```
POST /api/voiceprint/verify
Content-Type: multipart/form-data
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `userId` | string | 是 | 已注册的用户 ID |
| `audio` | file | 是 | 待验证的 WAV 音频 |

**响应示例：**

```json
{
  "success": true,
  "data": {
    "userId": "zhangsan",
    "similarity": 0.8912,
    "isMatch": true,
    "threshold": 0.80
  }
}
```

| HTTP 状态码 | 场景 |
|-------------|------|
| 400 | 缺少参数或未上传音频 |
| 404 | 用户尚未注册声纹 |
| 500 | 推理或内部错误 |

---

### 双段声纹比对

```
POST /api/voiceprint/compare
Content-Type: multipart/form-data
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `audioA` | file | 是 | 第一段 WAV 音频 |
| `audioB` | file | 是 | 第二段 WAV 音频 |

**响应示例：**

```json
{
  "success": true,
  "data": {
    "similarity": 0.7563,
    "isMatch": false,
    "threshold": 0.80
  }
}
```

---

### 获取注册用户列表

```
GET /api/voiceprint/users
```

**响应示例：**

```json
{
  "success": true,
  "data": {
    "users": ["zhangsan", "lisi"],
    "count": 2
  }
}
```

---

### 删除用户声纹

```
DELETE /api/voiceprint/users/:userId
```

**响应示例：**

```json
{
  "success": true,
  "message": "用户 zhangsan 声纹已删除"
}
```

---

## 音频要求

| 项目 | 要求 |
|------|------|
| 格式 | WAV |
| 推荐采样率 | 16000 Hz（其他采样率会自动重采样） |
| 声道 | 单声道或立体声（立体声取第一声道） |
| 文件大小 | 最大 10 MB |
| 建议时长 | 3～5 秒清晰人声 |

上传文件在处理完成后会从 `uploads/` 目录**自动删除**，不会长期保留原始音频。

---

## 数据库设计

### 集合：`voiceprint_embeddings`

| 字段 | 类型 | 说明 |
|------|------|------|
| `userId` | string | 用户 ID（唯一索引） |
| `embedding` | number[] | 192 维声纹向量 |
| `registeredAt` | Date | 首次注册时间 |
| `updatedAt` | Date | 最后更新时间 |

### 集合：`verification_records`

| 字段 | 类型 | 说明 |
|------|------|------|
| `type` | `'verify' \| 'compare'` | 记录类型 |
| `userId` | string? | 验证时的用户 ID（compare 类型无此字段） |
| `similarity` | number | 余弦相似度 |
| `isMatch` | boolean | 是否判定为同一人 |
| `threshold` | number | 判定时使用的阈值 |
| `createdAt` | Date | 记录创建时间 |

---

## 核心配置说明

配置定义于 `src/config/index.ts`：

| 配置项 | 值 | 说明 |
|--------|-----|------|
| `sampleRate` | 16000 | 音频采样率 |
| `numMelBins` | 80 | FBank Mel 滤波器数量 |
| `maxFrames` | 360 | 模型最大帧数（约 3.6 秒有效语音） |
| `embeddingSize` | 192 | 输出向量维度 |
| `similarityThreshold` | 0.80 | 默认同人判定阈值 |

FBank 参数对齐 3D-Speaker / Kaldi 默认值：帧长 25 ms、帧移 10 ms、预加重系数 0.97。

---

## 与客户端的配合

本仓库的 `Client/` 前端通过 Vite 开发代理或直连 `http://localhost:3000` 调用上述 API。客户端负责：

- 浏览器端录制 16000 Hz / 16 bit PCM WAV
- 数字口令朗读引导（注册固定四位数、验证随机四位数）
- 浏览器原生降噪（`noiseSuppression` / `echoCancellation` / `autoGainControl`）

服务端**不校验**朗读内容是否正确，仅做声纹 embedding 比对。

---

## 常见问题

### 启动报错：ONNX 模型不存在

确认模型文件路径为：

```
Voiceprint_Comparison_Project/Models/pretrained_eres2netv2.onnx
```

路径相对于项目根目录解析，而非 `Server/` 目录。

### 推理报错：Invalid rank for input: feature

模型期望 3 维输入 `[batch, frame_num, 80]`，请勿传入 4 维张量。当前实现已在 `VoiceprintVerifier.ts` 中修正。

### MongoDB 连接失败

检查 MongoDB 是否已启动，以及 `.env` 中 `MONGODB_URI` 是否正确。

### 相似度偏低

可能原因：录音环境噪声大、设备差异、录音过短、说话方式变化（耳语/喊叫）。可尝试：

- 在安静环境重新录制 3～5 秒
- 适当调低 `SIMILARITY_THRESHOLD`（需权衡误识率）
- 注册与验证使用相近的录音设备

---

## 开发说明

```bash
# 类型检查 + 编译
npm run build

# 开发热重载
npm run dev
```

`EmbeddingStore` 定义为接口，当前默认实现为 `MongoEmbeddingStore`，便于后续替换为其他存储后端。

---

## 许可证

本项目为 Voiceprint Comparison Project 的后端组件，与仓库根目录保持一致。
