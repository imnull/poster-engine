import React, { useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from 'react';
import type { CanvasData, RenderContext, ExportOptions } from '@poster-engine';
import { createRenderContext, renderCanvas, exportCanvas } from '@poster-engine';

interface PosterCanvasProps {
  canvasData: CanvasData;
  onLayerClick?: (layerId: string) => void;
  onCanvasClick?: () => void;
  autoRender?: boolean;
  style?: React.CSSProperties;
  className?: string;
}

export interface PosterCanvasRef {
  render: () => Promise<void>;
  export: (options?: ExportOptions) => Promise<string>;
  getCanvas: () => HTMLCanvasElement | null;
  getRenderContext: () => RenderContext | null;
}

const PosterCanvas = forwardRef<PosterCanvasRef, PosterCanvasProps>(
  ({ canvasData, onLayerClick, onCanvasClick, autoRender = true, style, className }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const renderContextRef = useRef<RenderContext | null>(null);
    const lastRenderDataRef = useRef<string>('');
    const canvasDataRef = useRef<CanvasData>(canvasData);

    // 初始化Canvas和渲染上下文
    const initCanvas = useCallback(() => {
      if (!containerRef.current) return null;

      // 创建Canvas元素
      const canvas = document.createElement('canvas');
      canvas.width = canvasData.width;
      canvas.height = canvasData.height;
      canvas.style.maxWidth = '100%';
      canvas.style.height = 'auto';
      canvas.style.display = 'block';

      // 添加点击事件处理
      canvas.addEventListener('click', (event) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const x = (event.clientX - rect.left) * scaleX;
        const y = (event.clientY - rect.top) * scaleY;

        // 检查是否点击在图层上（按zIndex倒序检查，优先检查上层）
        const sortedLayers = [...canvasDataRef.current.layers]
          .filter(layer => layer.visible !== false)
          .sort((a, b) => b.zIndex - a.zIndex); // 倒序，先检查最上层

        let clickedLayer: string | null = null;
        
        for (const layer of sortedLayers) {
          const { bounds } = layer;
          if (
            x >= bounds.x &&
            x <= bounds.x + bounds.width &&
            y >= bounds.y &&
            y <= bounds.y + bounds.height
          ) {
            clickedLayer = layer.id;
            break;
          }
        }

        if (clickedLayer && onLayerClick) {
          onLayerClick(clickedLayer);
        } else if (!clickedLayer && onCanvasClick) {
          onCanvasClick();
        }
      });

      // 创建渲染上下文
      const renderContext = createRenderContext(canvas);
      
      // 更新refs
      canvasRef.current = canvas;
      renderContextRef.current = renderContext;

      // 添加到DOM
      containerRef.current.appendChild(canvas);

      return canvas;
    }, [canvasData.width, canvasData.height, onLayerClick, onCanvasClick]);

    // 清理Canvas
    const cleanupCanvas = useCallback(() => {
      if (canvasRef.current && containerRef.current) {
        if (canvasRef.current.parentNode) {
          containerRef.current.removeChild(canvasRef.current);
        }
        canvasRef.current = null;
        renderContextRef.current = null;
      }
    }, []);

    // 渲染函数
    const performRender = useCallback(async () => {
      if (!renderContextRef.current) return;

      try {
        await renderCanvas(renderContextRef.current, canvasData, {
          showSelection: true,
        });
        
        // 记录本次渲染的数据快照
        lastRenderDataRef.current = JSON.stringify(canvasData);
      } catch (error) {
        console.error('渲染失败:', error);
      }
    }, [canvasData]);

    // 检查数据是否发生变化
    const hasDataChanged = useCallback(() => {
      const currentDataSnapshot = JSON.stringify(canvasData);
      return currentDataSnapshot !== lastRenderDataRef.current;
    }, [canvasData]);

    // 组件初始化
    useEffect(() => {
      initCanvas();
      
      if (autoRender) {
        performRender();
      }

      return () => {
        cleanupCanvas();
      };
    }, []); // 只在挂载时执行一次

    // 监听数据变化，全量重绘
    useEffect(() => {
      // 更新canvasData引用
      canvasDataRef.current = canvasData;
      
      if (!renderContextRef.current) return;
      
      if (hasDataChanged()) {
        console.log('检测到画布数据变化，执行全量重绘');
        
        // 更新Canvas尺寸（如果需要）
        if (canvasRef.current) {
          if (canvasRef.current.width !== canvasData.width || canvasRef.current.height !== canvasData.height) {
            canvasRef.current.width = canvasData.width;
            canvasRef.current.height = canvasData.height;
          }
        }
        
        if (autoRender) {
          performRender();
        }
      }
    }, [canvasData, autoRender, hasDataChanged, performRender]);

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
      render: performRender,
      export: async (options?: ExportOptions) => {
        if (!renderContextRef.current) {
          throw new Error('Canvas渲染上下文未初始化');
        }
        return await exportCanvas(renderContextRef.current, canvasData, options);
      },
      getCanvas: () => canvasRef.current,
      getRenderContext: () => renderContextRef.current,
    }));

    return (
      <div 
        ref={containerRef} 
        className={className}
        style={{
          display: 'inline-block',
          ...style,
        }}
      />
    );
  }
);

PosterCanvas.displayName = 'PosterCanvas';

export default PosterCanvas;