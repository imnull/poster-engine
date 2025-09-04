/**
 * Poster Engine 使用示例
 * 演示如何在不依赖React的情况下使用海报引擎
 */

import {
  createCanvas,
  addTextLayer,
  addImageLayer,
  createRenderContext,
  renderCanvas,
  exportCanvas,
  serializeCanvas,
  deserializeCanvas,
} from './index';

// 示例1: 基本使用
export async function basicExample() {
  // 创建画布数据
  let canvasData = createCanvas(800, 600);
  canvasData = { ...canvasData, backgroundColor: '#f0f0f0' };

  // 添加文字图层
  canvasData = addTextLayer(canvasData, 'Hello Canvas Engine!', {
    bounds: { x: 50, y: 50, width: 300, height: 60 },
    style: {
      fontSize: 32,
      fontFamily: 'Arial, sans-serif',
      color: '#333333',
      fontWeight: 'bold',
    },
  });

  // 添加第二个文字图层
  canvasData = addTextLayer(canvasData, '这是一个独立的海报引擎，与React完全解耦。', {
    bounds: { x: 50, y: 150, width: 500, height: 100 },
    style: {
      fontSize: 18,
      fontFamily: 'Arial, sans-serif',
      color: '#666666',
    },
    wordWrap: true,
  });

  // 创建Canvas元素和渲染上下文
  const canvas = document.createElement('canvas');
  const renderContext = createRenderContext(canvas);

  // 渲染画布
  await renderCanvas(renderContext, canvasData);

  // 将canvas添加到页面（如果在浏览器环境）
  if (typeof document !== 'undefined') {
    canvas.style.border = '1px solid #ccc';
    document.body.appendChild(canvas);
  }

  return { canvasData, canvas, renderContext };
}

// 示例2: 数据序列化和恢复
export function serializationExample() {
  // 创建画布数据
  let canvasData = createCanvas(400, 300);
  canvasData = addTextLayer(canvasData, 'Serializable Canvas', {
    style: {
      fontSize: 24,
      fontFamily: 'Arial, sans-serif',
      color: '#007acc',
    },
  });

  // 序列化
  const serialized = serializeCanvas(canvasData);
  console.log('Serialized data:', serialized);

  // 反序列化
  const restored = deserializeCanvas(serialized);
  console.log('Restored data:', restored);

  return { original: canvasData, restored };
}

// 示例3: 导出图片
export async function exportExample() {
  const { canvasData, renderContext } = await basicExample();

  if (!renderContext) return;

  // 导出PNG
  const pngDataUrl = await exportCanvas(renderContext, canvasData, {
    format: 'png',
    quality: 1.0,
  });

  // 导出JPEG（压缩）
  const jpegDataUrl = await exportCanvas(renderContext, canvasData, {
    format: 'jpeg',
    quality: 0.8,
  });

  // 高分辨率导出
  const hdDataUrl = await exportCanvas(renderContext, canvasData, {
    format: 'png',
    scale: 2.0, // 2倍分辨率
  });

  return { pngDataUrl, jpegDataUrl, hdDataUrl };
}

// 示例4: Node.js环境示例（已移除，避免浏览器环境编译错误）
// 如需在Node.js中使用，请参考文档或创建单独的Node.js示例文件

// 在浏览器中运行示例
if (typeof window !== 'undefined') {
  // 等待DOM加载完成
  document.addEventListener('DOMContentLoaded', async () => {
    console.log('Running Canvas Engine Examples...');
    
    // 运行基本示例
    await basicExample();
    
    // 运行序列化示例
    serializationExample();
    
    // 运行导出示例
    const exports = await exportExample();
    console.log('Export results:', exports);
  });
}