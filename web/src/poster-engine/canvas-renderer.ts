import {
  CanvasData,
  LayerData,
  TextLayerData,
  ImageLayerData,
  RenderContext,
  RenderOptions,
  ExportOptions,
} from './canvas-types';

// 创建渲染上下文
export function createRenderContext(
  canvas: HTMLCanvasElement
): RenderContext {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('无法创建Canvas 2D上下文');
  }
  
  return {
    canvas,
    ctx,
    imageCache: new Map(),
  };
}

// 重置Canvas状态到默认值
export function resetCanvasState(ctx: CanvasRenderingContext2D): void {
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.filter = 'none';
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 1;
  ctx.lineCap = 'butt';
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 10;
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
  ctx.textAlign = 'start';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '10px sans-serif';
  ctx.fillStyle = '#000000';
  ctx.strokeStyle = '#000000';
}

// 清空画布并绘制背景
export function clearCanvas(
  renderContext: RenderContext,
  canvasData: CanvasData
): void {
  const { canvas, ctx } = renderContext;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  resetCanvasState(ctx);
  
  // 设置画布尺寸
  if (canvas.width !== canvasData.width || canvas.height !== canvasData.height) {
    canvas.width = canvasData.width;
    canvas.height = canvasData.height;
  }
  
  // 绘制背景
  if (canvasData.backgroundColor) {
    ctx.fillStyle = canvasData.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

// 加载图片（带缓存）
export async function loadImage(
  renderContext: RenderContext,
  src: string
): Promise<HTMLImageElement> {
  if (renderContext.imageCache.has(src)) {
    return renderContext.imageCache.get(src)!;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      renderContext.imageCache.set(src, img);
      resolve(img);
    };
    
    img.onerror = () => {
      reject(new Error(`图片加载失败: ${src}`));
    };
    
    img.src = src;
  });
}

// 计算图片绘制参数
export function calculateImageDraw(
  img: HTMLImageElement,
  bounds: { x: number; y: number; width: number; height: number },
  fit: 'cover' | 'contain' | 'fill' | 'none'
): { drawX: number; drawY: number; drawWidth: number; drawHeight: number } {
  const { x, y, width, height } = bounds;
  
  switch (fit) {
    case 'fill':
      return { drawX: x, drawY: y, drawWidth: width, drawHeight: height };
    
    case 'none':
      return { drawX: x, drawY: y, drawWidth: img.width, drawHeight: img.height };
    
    case 'contain': {
      const scale = Math.min(width / img.width, height / img.height);
      const scaledWidth = img.width * scale;
      const scaledHeight = img.height * scale;
      return {
        drawX: x + (width - scaledWidth) / 2,
        drawY: y + (height - scaledHeight) / 2,
        drawWidth: scaledWidth,
        drawHeight: scaledHeight,
      };
    }
    
    case 'cover':
    default: {
      const scale = Math.max(width / img.width, height / img.height);
      const scaledWidth = img.width * scale;
      const scaledHeight = img.height * scale;
      return {
        drawX: x + (width - scaledWidth) / 2,
        drawY: y + (height - scaledHeight) / 2,
        drawWidth: scaledWidth,
        drawHeight: scaledHeight,
      };
    }
  }
}

// 渲染图片图层
export async function renderImageLayer(
  renderContext: RenderContext,
  layer: ImageLayerData
): Promise<void> {
  const { ctx } = renderContext;
  
  try {
    const img = await loadImage(renderContext, layer.src);
    const { bounds, fit = 'cover', borderRadius = 0, filter } = layer;

    ctx.save();
    resetCanvasState(ctx);

    // 设置透明度
    if (layer.opacity !== undefined) {
      ctx.globalAlpha = layer.opacity;
    }

    // 应用滤镜
    if (filter) {
      const filters: string[] = [];
      if (filter.brightness !== undefined) filters.push(`brightness(${filter.brightness})`);
      if (filter.contrast !== undefined) filters.push(`contrast(${filter.contrast})`);
      if (filter.saturate !== undefined) filters.push(`saturate(${filter.saturate})`);
      if (filter.blur !== undefined) filters.push(`blur(${filter.blur}px)`);
      if (filter.grayscale !== undefined) filters.push(`grayscale(${filter.grayscale})`);
      ctx.filter = filters.join(' ');
    }

    // 圆角裁剪
    if (borderRadius > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bounds.x, bounds.y, bounds.width, bounds.height, borderRadius);
      ctx.clip();
    }

    // 计算并绘制图片
    const drawParams = calculateImageDraw(img, bounds, fit);
    ctx.drawImage(img, drawParams.drawX, drawParams.drawY, drawParams.drawWidth, drawParams.drawHeight);

    if (borderRadius > 0) {
      ctx.restore();
    }
    
    ctx.restore();
  } catch (error) {
    console.error('渲染图片图层失败:', error);
  }
}

// 测量文字宽度（包括字符间距）
function measureTextWidth(ctx: CanvasRenderingContext2D, text: string, letterSpacing: number): number {
  if (letterSpacing === 0) {
    return ctx.measureText(text).width;
  } else {
    return ctx.measureText(text).width + (text.length - 1) * letterSpacing;
  }
}

// 渲染单行文字
function renderSingleLineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number
): void {
  if (letterSpacing === 0) {
    ctx.fillText(text, x, y);
  } else {
    let currentX = x;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      ctx.fillText(char, currentX, y);
      currentX += ctx.measureText(char).width + letterSpacing;
    }
  }
}

// 渲染文字图层
export async function renderTextLayer(
  renderContext: RenderContext,
  layer: TextLayerData
): Promise<void> {
  const { ctx } = renderContext;
  const { bounds, text, style, wordWrap = true, maxLines } = layer;
  
  ctx.save();
  resetCanvasState(ctx);

  // 设置透明度
  if (layer.opacity !== undefined) {
    ctx.globalAlpha = layer.opacity;
  }

  // 设置文字样式
  const fontWeight = style.fontWeight || 'normal';
  ctx.font = `${fontWeight} ${style.fontSize}px ${style.fontFamily}`;
  ctx.fillStyle = style.color;
  ctx.textAlign = style.textAlign || 'left';
  ctx.textBaseline = 'top';

  // 设置文字阴影
  if (style.textShadow) {
    ctx.shadowOffsetX = style.textShadow.offsetX;
    ctx.shadowOffsetY = style.textShadow.offsetY;
    ctx.shadowBlur = style.textShadow.blur;
    ctx.shadowColor = style.textShadow.color;
  }

  const lineHeight = style.lineHeight || style.fontSize * 1.2;
  const letterSpacing = style.letterSpacing || 0;

  if (wordWrap && bounds.width > 0) {
    // 简单的换行逻辑
    const lines = text.split('\n');
    let currentY = bounds.y;
    let lineCount = 0;
    
    for (const line of lines) {
      if (maxLines && lineCount >= maxLines) break;
      
      const lineWidth = measureTextWidth(ctx, line, letterSpacing);
      if (lineWidth <= bounds.width) {
        // 整行可以放下
        renderSingleLineText(ctx, line, bounds.x, currentY, letterSpacing);
        currentY += lineHeight;
        lineCount++;
      } else {
        // 需要拆分行
        let currentLine = '';
        let i = 0;
        let hasMoreContent = false;
        
        for (i = 0; i < line.length; i++) {
          const testLine = currentLine + line[i];
          const testWidth = measureTextWidth(ctx, testLine, letterSpacing);
          
          if (testWidth > bounds.width && currentLine !== '') {
            // 当前行已满，检查是否是最后一行且需要省略号
            if (maxLines && lineCount === maxLines - 1) {
              // 这是最后一行，需要添加省略号
              hasMoreContent = true;
              break;
            } else {
              // 正常渲染当前行并开始新行
              renderSingleLineText(ctx, currentLine, bounds.x, currentY, letterSpacing);
              currentY += lineHeight;
              lineCount++;
              
              if (maxLines && lineCount >= maxLines) {
                hasMoreContent = true;
                break;
              }
              
              currentLine = line[i];
            }
          } else {
            currentLine = testLine;
          }
        }
        
        // 渲染最后一行（如果还有内容且未超过最大行数）
        if (currentLine && (!maxLines || lineCount < maxLines)) {
          // 检查是否需要省略号
          if (maxLines && lineCount === maxLines - 1 && (hasMoreContent || i < line.length)) {
            // 需要添加省略号
            const ellipsis = '...';
            let truncatedLine = currentLine;
            
            while (truncatedLine.length > 0) {
              const testLineWithEllipsis = truncatedLine + ellipsis;
              const testWidth = measureTextWidth(ctx, testLineWithEllipsis, letterSpacing);
              if (testWidth <= bounds.width) {
                renderSingleLineText(ctx, testLineWithEllipsis, bounds.x, currentY, letterSpacing);
                break;
              }
              truncatedLine = truncatedLine.slice(0, -1);
            }
          } else {
            renderSingleLineText(ctx, currentLine, bounds.x, currentY, letterSpacing);
          }
          currentY += lineHeight;
          lineCount++;
        }
      }
      
      if (maxLines && lineCount >= maxLines) break;
    }
  } else {
    // 单行文字
    renderSingleLineText(ctx, text, bounds.x, bounds.y, letterSpacing);
  }

  ctx.restore();
}

// 渲染选中边界
export function renderSelection(
  renderContext: RenderContext,
  layer: LayerData
): void {
  const { ctx } = renderContext;
  const { bounds } = layer;
  
  ctx.save();
  resetCanvasState(ctx);
  
  const lineWidth = 2;
  const cornerSize = 8;
  
  // 设置边界样式
  ctx.strokeStyle = '#3498db';
  ctx.lineWidth = lineWidth;
  ctx.setLineDash([5, 3]);
  
  // 绘制边界矩形
  ctx.strokeRect(
    bounds.x - lineWidth/2,
    bounds.y - lineWidth/2,
    bounds.width + lineWidth,
    bounds.height + lineWidth
  );
  
  // 绘制四个角的控制点
  ctx.setLineDash([]);
  ctx.fillStyle = '#3498db';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  
  const corners = [
    { x: bounds.x, y: bounds.y },
    { x: bounds.x + bounds.width, y: bounds.y },
    { x: bounds.x, y: bounds.y + bounds.height },
    { x: bounds.x + bounds.width, y: bounds.y + bounds.height },
  ];
  
  corners.forEach(corner => {
    ctx.fillRect(
      corner.x - cornerSize/2,
      corner.y - cornerSize/2,
      cornerSize,
      cornerSize
    );
    ctx.strokeRect(
      corner.x - cornerSize/2,
      corner.y - cornerSize/2,
      cornerSize,
      cornerSize
    );
  });
  
  ctx.restore();
}

// 渲染整个画布
export async function renderCanvas(
  renderContext: RenderContext,
  canvasData: CanvasData,
  options: RenderOptions = {}
): Promise<void> {
  const { showSelection = true } = options;
  
  console.log('开始渲染画布，图层数量:', canvasData.layers.length);
  
  // 清空画布并绘制背景
  clearCanvas(renderContext, canvasData);
  
  // 按zIndex排序并过滤可见图层
  const sortedLayers = [...canvasData.layers]
    .filter(layer => layer.visible !== false)
    .sort((a, b) => a.zIndex - b.zIndex);
  
  console.log('渲染图层顺序:', sortedLayers.map(l => ({
    id: l.id,
    type: l.type,
    zIndex: l.zIndex,
    bounds: l.bounds,
  })));
  
  // 渲染每个图层
  for (const layer of sortedLayers) {
    console.log(`渲染图层: ${layer.type} - ${layer.id}, zIndex: ${layer.zIndex}, 位置: (${layer.bounds.x}, ${layer.bounds.y})`);
    
    if (layer.type === 'image') {
      await renderImageLayer(renderContext, layer);
    } else if (layer.type === 'text') {
      await renderTextLayer(renderContext, layer);
    }
  }
  
  // 渲染选中边界
  if (showSelection && canvasData.selectedLayerId) {
    const selectedLayer = sortedLayers.find(layer => layer.id === canvasData.selectedLayerId);
    if (selectedLayer) {
      renderSelection(renderContext, selectedLayer);
    }
  }
  
  console.log('画布渲染完成');
}

// 导出画布
export async function exportCanvas(
  renderContext: RenderContext,
  canvasData: CanvasData,
  options: ExportOptions = {}
): Promise<string> {
  const { format = 'png', quality = 0.9, scale = 1 } = options;

  // 临时隐藏选中状态渲染
  await renderCanvas(renderContext, canvasData, { showSelection: false });

  if (scale !== 1) {
    const scaledCanvas = document.createElement('canvas');
    scaledCanvas.width = renderContext.canvas.width * scale;
    scaledCanvas.height = renderContext.canvas.height * scale;
    
    const scaledCtx = scaledCanvas.getContext('2d')!;
    scaledCtx.scale(scale, scale);
    scaledCtx.drawImage(renderContext.canvas, 0, 0);
    
    return scaledCanvas.toDataURL(`image/${format}`, quality);
  }

  return renderContext.canvas.toDataURL(`image/${format}`, quality);
}