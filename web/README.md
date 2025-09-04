# React + TypeScript + Webpack + SCSS 项目

这是一个使用React、TypeScript、Webpack和SCSS搭建的现代前端项目。

## 项目结构

```
web/
├── src/
│   ├── styles/
│   │   └── global.scss    # 全局SCSS样式
│   ├── index.tsx          # 应用入口文件
│   ├── App.tsx            # 主应用组件
│   └── App.scss           # App组件的SCSS样式
├── public/
│   └── index.html         # HTML模板
├── dist/                  # 构建输出目录
├── package.json           # 项目配置和依赖
├── webpack.config.js      # Webpack配置
└── tsconfig.json          # TypeScript配置
```

## 可用脚本

- `npm run dev` - 启动开发服务器（端口3000）
- `npm run build` - 构建生产版本

## 开始使用

1. 安装依赖：
   ```bash
   npm install
   ```

2. 启动开发服务器：
   ```bash
   npm run dev
   ```

3. 在浏览器中访问 http://localhost:3000

## 技术栈

- **React 19** - 用户界面库
- **TypeScript** - JavaScript的超集，提供类型安全
- **Webpack 5** - 模块打包工具
- **SCSS/Sass** - CSS预处理器，支持变量、嵌套、混入等功能
- **ts-loader** - TypeScript的Webpack加载器
- **sass-loader** - SCSS/Sass的Webpack加载器
- **css-loader** - CSS的Webpack加载器
- **style-loader** - 将CSS注入到DOM中的加载器
- **html-webpack-plugin** - 生成HTML文件的Webpack插件

## SCSS功能特性

### 🎨 变量支持
```scss
$primary-color: #3498db;
$border-radius: 8px;
```

### 🔧 混入 (Mixins)
```scss
@mixin button-style($bg-color, $text-color: white) {
  background-color: $bg-color;
  color: $text-color;
  // ... 更多样式
}
```

### 📱 嵌套选择器
```scss
.app {
  .container {
    h1 { 
      color: $primary-color; 
    }
  }
}
```

### 🔄 现代SCSS语法
项目使用最新的SCSS语法，包括：
- `@use "sass:color"` - 现代模块导入
- `color.adjust()` - 替代已弃用的 `lighten()` 和 `darken()`

## 🎨 海报生成器

项目集成了强大的海报生成器模块，基于Canvas实现，支持：

### 核心功能
- **图片图层** - 支持多种适应模式、圆角、滤镜效果
- **文字图层** - 丰富的字体样式配置、文字阴影、智能换行
- **图层管理** - 完整的增删改查、层级控制、拖拽调整
- **实时预览** - 所见即所得的编辑体验
- **多格式导出** - 支持PNG、JPEG、WebP格式输出

### 使用方式

1. **快速体验**：
   ```bash
   npm run dev
   ```
   在首页点击"🎨 打开海报编辑器"按钮

2. **集成使用**：
   ```tsx
   import { PosterEditor, PosterCanvas } from './poster';
   
   // 使用完整编辑器
   <PosterEditor initialConfig={{ width: 800, height: 600 }} />
   
   // 或仅使用画布组件
   <PosterCanvas config={posterConfig} />
   ```

### 应用场景
- 社交媒体海报生成
- 电商商品宣传图制作  
- 活动海报批量生成
- 个人名片定制
- 证书自动化生成

详细文档请查看：[海报生成器文档](./src/poster/README.md)