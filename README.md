# Poster Engine - 现代化海报生成引擎

> 本项目由 Claude Code 和 Qwen3 Coder 共同生成。

Poster Engine 是一个基于 React、TypeScript、Webpack 和 SCSS 构建的现代化海报生成器项目。该项目展示了一个功能完整的海报编辑器，支持文字和图片图层的创建、编辑和导出。

## 🌟 项目特色

- **现代化技术栈**：使用 React 19、TypeScript、Webpack 5 构建
- **强大的海报编辑器**：基于 Canvas 的海报生成引擎，支持文字和图片图层
- **丰富的样式支持**：集成 SCSS/Sass，支持变量、嵌套、混入等高级功能
- **完整的图层管理**：支持图层的增删改查、层级调整、属性编辑
- **多种导出格式**：支持 PNG、JPEG、WebP 格式的海报导出
- **响应式设计**：适配不同屏幕尺寸的现代化 UI 设计
- **框架无关的核心引擎**：核心绘制引擎与 UI 框架完全解耦，可独立使用

## 📁 项目结构

```
poster-engine/
├── web/                    # Web 前端项目
│   ├── src/               # 源代码目录
│   │   ├── components/    # React 组件
│   │   ├── poster-engine/ # 海报引擎核心模块（独立于UI框架）
│   │   ├── styles/        # 全局样式文件
│   │   ├── App.tsx        # 主应用组件
│   │   └── index.tsx      # 应用入口文件
│   ├── public/            # 静态资源目录
│   ├── dist/              # 构建输出目录
│   ├── node_modules/      # 依赖包目录
│   ├── package.json       # 项目配置和依赖
│   ├── webpack.config.js  # Webpack 配置
│   ├── tsconfig.json      # TypeScript 配置
│   └── README.md          # Web 项目说明
├── .gitignore             # Git 忽略文件配置
└── README.md              # 项目根目录说明（当前文件）
```

## 🚀 快速开始

### 安装依赖

```bash
cd web
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:3000` 查看应用。

### 构建生产版本

```bash
npm run build
```

构建后的文件将输出到 `dist/` 目录。

## 🛠 技术栈

- **React 19** - 现代化用户界面库
- **TypeScript** - 提供类型安全的 JavaScript 开发体验
- **Webpack 5** - 模块打包和构建工具
- **SCSS/Sass** - CSS 预处理器，支持变量、嵌套、混入等特性
- **Canvas API** - 浏览器原生图形绘制接口

## 🎨 海报引擎核心功能

Poster Engine 的核心是一个与 UI 框架完全解耦的绘制引擎，位于 `src/poster-engine/` 目录。

### 核心特性

1. **纯函数式渲染系统**：引擎采用纯函数设计，无副作用
2. **可序列化的数据结构**：所有数据结构均可 JSON 序列化，支持保存和加载
3. **完整的图层管理**：支持文字图层和图片图层的完整生命周期管理
4. **高性能渲染**：优化的渲染算法，支持图片缓存
5. **多格式导出功能**：支持 PNG、JPEG、WebP 等多种图片格式导出
6. **框架无关性**：可在任何环境中使用，不依赖特定 UI 框架

### 图层类型

#### 文字图层 (TextLayer)
- 支持字体大小、颜色、字重等样式设置
- 自动换行和最大行数控制
- 文字阴影效果
- 字符间距调整
- 行高设置

#### 图片图层 (ImageLayer)
- 多种适应模式（覆盖、包含、填充、原始）
- 圆角边框效果
- 滤镜效果（亮度、对比度、饱和度、模糊、灰度）
- 透明度控制

### 使用示例

#### 在 React 组件中使用完整编辑器

```tsx
import { PosterEditor } from './components';

// 使用完整海报编辑器
<PosterEditor />
```

#### 直接使用核心引擎（无 UI 框架依赖）

```typescript
import { 
  createCanvas, 
  addTextLayer, 
  addImageLayer,
  createRenderContext,
  renderCanvas 
} from './poster-engine';

// 创建画布数据
let canvasData = createCanvas(800, 600);

// 添加文字图层
canvasData = addTextLayer(canvasData, "Hello World");

// 添加图片图层
canvasData = addImageLayer(canvasData, "path/to/image.jpg");

// 创建渲染上下文
const canvas = document.createElement('canvas');
const renderContext = createRenderContext(canvas);

// 渲染
await renderCanvas(renderContext, canvasData);
```

## 📦 核心模块详解

### Poster Engine 核心（src/poster-engine/）

位于 `src/poster-engine/` 目录，包含海报生成的核心功能：

- `canvas-types.ts`：所有类型定义
- `canvas-renderer.ts`：Canvas 渲染逻辑
- `canvas-utils.ts`：工具函数集合
- `index.ts`：模块导出入口
- `README.md`：核心引擎详细文档

### React Components（src/components/）

位于 `src/components/` 目录，包含 UI 组件：

- `PosterEditor`：完整的海报编辑器组件
- `PosterCanvas`：海报画布组件
- `Button`：通用按钮组件

## 🎯 应用场景

- 社交媒体海报生成
- 电商商品宣传图制作
- 活动海报批量生成
- 个人名片定制
- 证书自动化生成
- 内容营销图片制作
- 教育课件插图生成

## 📤 导出功能

Poster Engine 支持多种导出选项：

- **格式**：PNG、JPEG、WebP
- **质量**：可调节压缩质量
- **分辨率**：支持高分辨率导出（缩放）
- **透明度**：PNG 格式支持透明背景

## 🔧 开发指南

### 添加新图层类型

1. 在 `canvas-types.ts` 中定义新图层的数据结构
2. 在 `canvas-renderer.ts` 中实现新图层的渲染逻辑
3. 在 `canvas-utils.ts` 中添加新图层的管理函数

### 扩展样式属性

1. 在相应的图层数据接口中添加新属性
2. 在渲染函数中实现新属性的处理逻辑
3. 在 UI 组件中添加对应的控制界面

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进这个项目。

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证。