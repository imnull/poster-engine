import {
  CanvasData,
  LayerData,
  TextLayerData,
  ImageLayerData,
} from './canvas-types';

// 创建新的画布数据
export function createCanvas(width: number = 800, height: number = 600): CanvasData {
  const now = Date.now();
  return {
    id: `canvas_${now}`,
    width,
    height,
    backgroundColor: '#ffffff',
    layers: [],
    createdAt: now,
    updatedAt: now,
  };
}

// 获取下一个zIndex值
function getNextZIndex(layers: LayerData[]): number {
  if (layers.length === 0) return 0;
  return Math.max(...layers.map(layer => layer.zIndex)) + 1;
}

// 计算图层位置，避免重叠
function calculateLayerPosition(layers: LayerData[], layerType: 'text' | 'image'): { x: number; y: number } {
  const layerCount = layers.length;
  const offset = layerCount * 30;
  
  if (layerType === 'text') {
    return {
      x: 50 + offset,
      y: 50 + offset,
    };
  } else {
    return {
      x: 300 + offset,
      y: 50 + offset,
    };
  }
}

// 添加文字图层
export function addTextLayer(
  canvasData: CanvasData,
  text: string = '新增文字图层',
  options: Partial<Omit<TextLayerData, 'id' | 'type' | 'zIndex'>> = {}
): CanvasData {
  const position = calculateLayerPosition(canvasData.layers, 'text');
  
  const newLayer: TextLayerData = {
    id: `text_${Date.now()}`,
    type: 'text',
    text,
    bounds: {
      x: position.x,
      y: position.y,
      width: 200,
      height: 120,
    },
    style: {
      fontSize: 18,
      fontFamily: 'Arial, sans-serif',
      color: '#000000',
      fontWeight: 'normal',
      textAlign: 'left',
    },
    wordWrap: true,
    visible: true,
    opacity: 1,
    zIndex: getNextZIndex(canvasData.layers),
    ...options,
  };

  return {
    ...canvasData,
    layers: [...canvasData.layers, newLayer],
    selectedLayerId: newLayer.id,
    updatedAt: Date.now(),
  };
}

// 添加图片图层
export function addImageLayer(
  canvasData: CanvasData,
  src: string,
  options: Partial<Omit<ImageLayerData, 'id' | 'type' | 'src' | 'zIndex'>> = {}
): CanvasData {
  const position = calculateLayerPosition(canvasData.layers, 'image');
  
  const newLayer: ImageLayerData = {
    id: `image_${Date.now()}`,
    type: 'image',
    src,
    bounds: {
      x: position.x,
      y: position.y,
      width: 200,
      height: 150,
    },
    fit: 'cover',
    visible: true,
    opacity: 1,
    zIndex: getNextZIndex(canvasData.layers),
    ...options,
  };

  return {
    ...canvasData,
    layers: [...canvasData.layers, newLayer],
    selectedLayerId: newLayer.id,
    updatedAt: Date.now(),
  };
}

// 删除图层
export function removeLayer(canvasData: CanvasData, layerId: string): CanvasData {
  const layers = canvasData.layers.filter(layer => layer.id !== layerId);
  
  return {
    ...canvasData,
    layers,
    selectedLayerId: canvasData.selectedLayerId === layerId ? undefined : canvasData.selectedLayerId,
    updatedAt: Date.now(),
  };
}

// 更新图层
export function updateLayer(
  canvasData: CanvasData,
  layerId: string,
  updates: Partial<LayerData>
): CanvasData {
  const layers = canvasData.layers.map(layer =>
    layer.id === layerId ? { ...layer, ...updates } as LayerData : layer
  );
  
  return {
    ...canvasData,
    layers,
    updatedAt: Date.now(),
  };
}

// 选择图层
export function selectLayer(canvasData: CanvasData, layerId: string | null): CanvasData {
  return {
    ...canvasData,
    selectedLayerId: layerId || undefined,
    updatedAt: Date.now(),
  };
}

// 更新画布配置
export function updateCanvas(
  canvasData: CanvasData,
  updates: Partial<Pick<CanvasData, 'width' | 'height' | 'backgroundColor' | 'backgroundImage'>>
): CanvasData {
  return {
    ...canvasData,
    ...updates,
    updatedAt: Date.now(),
  };
}

// 移动图层到指定zIndex
export function moveLayerToIndex(
  canvasData: CanvasData,
  layerId: string,
  newZIndex: number
): CanvasData {
  const layer = canvasData.layers.find(l => l.id === layerId);
  if (!layer) return canvasData;
  
  const layers = canvasData.layers.map(l =>
    l.id === layerId ? { ...l, zIndex: newZIndex } : l
  );
  
  return {
    ...canvasData,
    layers,
    updatedAt: Date.now(),
  };
}

// 获取图层
export function getLayer(canvasData: CanvasData, layerId: string): LayerData | undefined {
  return canvasData.layers.find(layer => layer.id === layerId);
}

// 获取选中图层
export function getSelectedLayer(canvasData: CanvasData): LayerData | undefined {
  if (!canvasData.selectedLayerId) return undefined;
  return getLayer(canvasData, canvasData.selectedLayerId);
}

// 序列化画布数据
export function serializeCanvas(canvasData: CanvasData): string {
  return JSON.stringify(canvasData, null, 2);
}

// 反序列化画布数据
export function deserializeCanvas(jsonString: string): CanvasData {
  const data = JSON.parse(jsonString);
  // 可以在这里添加数据验证逻辑
  return data as CanvasData;
}