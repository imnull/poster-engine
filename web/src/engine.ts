/**
 * Poster Engine 别名
 * 提供更简洁的引用方式
 */

// 重新导出海报引擎的所有API
export * from '@poster-engine';

// 提供别名导出
export { 
  POSTER_ENGINE_VERSION as ENGINE_VERSION,
  createCanvas as createPoster,
  addTextLayer as addText,
  addImageLayer as addImage,
  renderCanvas as render,
  exportCanvas as exportPoster
} from '@poster-engine';