# Poster Drawing Engine

一个独立的、与UI框架解耦的海报绘制引擎。

## 特性

- 🎨 **纯函数式渲染** - 所有渲染逻辑都是纯函数，无副作用
- 📦 **可序列化数据** - 所有数据结构都可JSON序列化，支持存储和传输
- 🔄 **完整的图层管理** - 支持文字图层、图片图层，完整的CRUD操作
- 🎯 **框架无关** - 不依赖任何UI框架，可以在任何环境中使用
- 🚀 **高性能** - 优化的渲染算法，支持图片缓存
- 📱 **导出功能** - 支持PNG、JPEG、WebP格式导出

## 架构

```
canvas-engine/
├── canvas-types.ts      # 类型定义
├── canvas-renderer.ts   # 渲染引擎
├── canvas-utils.ts      # 工具函数
└── index.ts            # 入口文件
```

## 使用示例

### 基本使用

```typescript
import { 
  createCanvas, 
  addTextLayer, 
  addImageLayer,
  createRenderContext,
  renderCanvas 
} from './canvas-engine';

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

### 数据序列化

```typescript
import { serializeCanvas, deserializeCanvas } from './canvas-engine';

// 序列化画布数据
const jsonString = serializeCanvas(canvasData);

// 发送到服务器或存储到本地
localStorage.setItem('canvas-data', jsonString);

// 反序列化
const restored = deserializeCanvas(jsonString);
```

### 导出图片

```typescript
import { exportCanvas } from './canvas-engine';

// 导出PNG
const pngDataUrl = await exportCanvas(renderContext, canvasData, {
  format: 'png',
  quality: 1.0,
  scale: 2.0
});

// 创建下载链接
const link = document.createElement('a');
link.download = 'canvas-export.png';
link.href = pngDataUrl;
link.click();
```

## API文档

### 数据类型

#### CanvasData
画布的完整数据结构：
- `width: number` - 画布宽度
- `height: number` - 画布高度  
- `backgroundColor?: string` - 背景色
- `layers: LayerData[]` - 图层数组
- `selectedLayerId?: string` - 选中的图层ID

#### LayerData
图层数据的联合类型，包含：
- `TextLayerData` - 文字图层
- `ImageLayerData` - 图片图层

### 核心函数

#### 画布管理
- `createCanvas(width, height)` - 创建新画布
- `updateCanvas(canvas, updates)` - 更新画布属性

#### 图层管理
- `addTextLayer(canvas, text, options?)` - 添加文字图层
- `addImageLayer(canvas, src, options?)` - 添加图片图层
- `removeLayer(canvas, layerId)` - 删除图层
- `updateLayer(canvas, layerId, updates)` - 更新图层
- `selectLayer(canvas, layerId)` - 选择图层

#### 渲染
- `createRenderContext(canvas)` - 创建渲染上下文
- `renderCanvas(context, data, options?)` - 渲染画布
- `exportCanvas(context, data, options?)` - 导出图片

#### 序列化
- `serializeCanvas(data)` - 序列化画布数据
- `deserializeCanvas(json)` - 反序列化画布数据

## 设计原则

1. **函数式编程** - 所有函数都是纯函数，相同输入产生相同输出
2. **不可变数据** - 所有数据修改都返回新对象，不修改原数据
3. **框架无关** - 不依赖任何特定的UI框架
4. **类型安全** - 完整的TypeScript类型定义
5. **可扩展** - 清晰的架构便于扩展新功能