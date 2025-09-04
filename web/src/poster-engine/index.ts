/**
 * Poster Drawing Engine
 * 独立的海报绘制引擎，与UI框架解耦
 * 
 * 核心功能：
 * 1. 纯函数式渲染系统
 * 2. 可序列化的数据结构
 * 3. 完整的图层管理
 * 4. 导出功能
 */

// 导出类型定义
export type {
  // 基础几何类型
  Point,
  Size,
  Rect,
  
  // 图层数据类型
  BaseLayerData,
  TextLayerData,
  ImageLayerData,
  LayerData,
  TextStyleData,
  ImageFilterData,
  
  // 画布数据类型
  CanvasData,
  
  // 渲染相关类型
  RenderContext,
  RenderOptions,
  ExportOptions,
} from './canvas-types';

// 导出渲染函数
export {
  createRenderContext,
  resetCanvasState,
  clearCanvas,
  loadImage,
  calculateImageDraw,
  renderImageLayer,
  renderTextLayer,
  renderSelection,
  renderCanvas,
  exportCanvas,
} from './canvas-renderer';

// 导出工具函数
export {
  createCanvas,
  addTextLayer,
  addImageLayer,
  removeLayer,
  updateLayer,
  selectLayer,
  updateCanvas,
  moveLayerToIndex,
  getLayer,
  getSelectedLayer,
  serializeCanvas,
  deserializeCanvas,
} from './canvas-utils';

// 导出版本信息
export const POSTER_ENGINE_VERSION = '1.0.0';