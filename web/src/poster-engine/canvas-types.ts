// 基础几何类型
export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Point, Size {}

// 基础图层接口 - 可序列化
export interface BaseLayerData {
  id: string;
  type: 'text' | 'image';
  bounds: Rect;
  opacity?: number;
  rotation?: number;
  visible?: boolean;
  zIndex: number;
}

// 文字样式 - 可序列化
export interface TextStyleData {
  fontSize: number;
  fontFamily: string;
  color: string;
  fontWeight?: 'normal' | 'bold' | 'lighter' | 'bolder';
  textAlign?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
  textShadow?: {
    offsetX: number;
    offsetY: number;
    blur: number;
    color: string;
  };
}

// 文字图层数据 - 可序列化
export interface TextLayerData extends BaseLayerData {
  type: 'text';
  text: string;
  style: TextStyleData;
  wordWrap?: boolean;
  maxLines?: number;
}

// 图片滤镜 - 可序列化
export interface ImageFilterData {
  brightness?: number;
  contrast?: number;
  saturate?: number;
  blur?: number;
  grayscale?: number;
}

// 图片图层数据 - 可序列化
export interface ImageLayerData extends BaseLayerData {
  type: 'image';
  src: string;
  fit?: 'cover' | 'contain' | 'fill' | 'none';
  borderRadius?: number;
  filter?: ImageFilterData;
}

// 联合图层类型
export type LayerData = TextLayerData | ImageLayerData;

// 画板数据结构 - 可序列化
export interface CanvasData {
  id: string;
  width: number;
  height: number;
  backgroundColor?: string;
  backgroundImage?: string;
  layers: LayerData[];
  selectedLayerId?: string;
  createdAt: number;
  updatedAt: number;
}

// 渲染上下文
export interface RenderContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  imageCache: Map<string, HTMLImageElement>;
}

// 渲染选项
export interface RenderOptions {
  showSelection?: boolean;
  scale?: number;
}

// 导出选项
export interface ExportOptions {
  format?: 'png' | 'jpeg' | 'webp';
  quality?: number;
  scale?: number;
}