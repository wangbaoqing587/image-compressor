# 图片压缩工具

一个功能完整的在线图片压缩工具，支持批量处理和多种图片格式。

## 功能特点

- 支持多种图片格式（JPG、PNG、WebP、GIF 等）
- 可自定义压缩质量（10% - 100%）
- 原始图片与压缩后图片对比预览
- 支持批量上传和压缩
- 支持拖放上传和粘贴上传
- 实时显示压缩比例和文件大小变化
- 响应式设计，支持移动端
- 现代简约的绿色主题界面

## 技术栈

### 后端
- Node.js
- Express.js
- Multer（文件上传处理）
- Sharp（图片处理）

### 前端
- 原生 HTML5/CSS3/JavaScript
- 响应式布局

## 安装与运行

### 1. 安装依赖

```bash
cd image-compressor
npm install
```

### 2. 启动服务

```bash
npm start
```

开发模式（支持热重启）：

```bash
npm run dev
```

### 3. 访问应用

打开浏览器访问：http://localhost:3000

## 使用说明

1. **上传图片**
   - 点击上传区域选择图片
   - 或直接拖放图片到上传区域
   - 支持粘贴图片（Ctrl+V）
   - 支持批量上传（最多 10 张）

2. **设置压缩参数**
   - 选择预设质量：高质量（90%）、标准（75%）、小文件（50%）
   - 或使用滑块自定义质量（10% - 100%）
   - 选择输出格式（保持原格式 / JPEG / PNG / WebP）

3. **开始压缩**
   - 点击"开始压缩"按钮
   - 等待处理完成

4. **下载结果**
   - 查看压缩前后的对比
   - 点击"下载"按钮保存单张图片
   - 点击"全部下载"批量保存

## 文件结构

```
image-compressor/
├── server.js          # 后端服务器
├── package.json       # 项目配置和依赖
├── README.md          # 项目说明
└── public/            # 前端文件
    ├── index.html     # 主页面
    ├── styles.css     # 样式表
    └── app.js         # 前端逻辑
```

## API 接口

### POST /api/compress
压缩单个或多个图片

参数：
- `images`: 图片文件数组
- `quality`: 压缩质量（10-100）
- `format`: 输出格式（original/jpeg/png/webp）

响应：
```json
{
  "success": true,
  "images": [
    {
      "originalName": "image.jpg",
      "originalSize": 1024000,
      "compressedSize": 512000,
      "compressionRatio": "50.00",
      "format": "jpeg",
      "image": "data:image/jpeg;base64,...",
      "dimensions": {
        "width": 1920,
        "height": 1080
      }
    }
  ]
}
```

## 限制

- 单个文件最大 50MB
- 每次最多处理 10 张图片
- 支持的格式：JPEG、PNG、WebP、GIF

## 许可证

MIT
