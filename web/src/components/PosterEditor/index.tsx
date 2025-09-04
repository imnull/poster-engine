import React, { useState, useRef, useCallback } from 'react';
import PosterCanvas, { PosterCanvasRef } from '../PosterCanvas';
import type { CanvasData, TextLayerData, ImageLayerData } from '@poster-engine';
import {
  createCanvas,
  addTextLayer,
  addImageLayer,
  removeLayer,
  updateLayer,
  selectLayer,
  updateCanvas,
  getSelectedLayer,
} from '@poster-engine';
import './PosterEditor.scss';

interface PosterEditorProps {
  initialCanvas?: CanvasData;
}

const PosterEditor: React.FC<PosterEditorProps> = ({ 
  initialCanvas 
}) => {
  const canvasRef = useRef<PosterCanvasRef>(null);
  
  // 使用新的画布数据结构
  const [canvasData, setCanvasData] = useState<CanvasData>(() => 
    initialCanvas || createCanvas()
  );

  // 添加文字图层
  const handleAddTextLayer = () => {
    const newCanvasData = addTextLayer(
      canvasData,
      '这是一段测试文字，用于演示自动换行功能。当文字宽度超出图层指定宽度时，会自动换行显示。'
    );
    setCanvasData(newCanvasData);
  };

  // 处理文件上传
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const newCanvasData = addImageLayer(canvasData, e.target.result as string);
          setCanvasData(newCanvasData);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // 删除图层
  const handleDeleteLayer = (layerId: string) => {
    const newCanvasData = removeLayer(canvasData, layerId);
    setCanvasData(newCanvasData);
  };

  // 更新图层
  const handleUpdateLayer = (layerId: string, updates: any) => {
    const newCanvasData = updateLayer(canvasData, layerId, updates);
    setCanvasData(newCanvasData);
  };

  // 选择图层
  const handleSelectLayer = useCallback((layerId: string | null) => {
    setCanvasData(currentCanvasData => {
      return selectLayer(currentCanvasData, layerId);
    });
  }, []);

  // 导出海报
  const handleExport = async () => {
    if (canvasRef.current) {
      try {
        const dataUrl = await canvasRef.current.export({ format: 'png' });
        
        // 创建下载链接
        const link = document.createElement('a');
        link.download = `poster_${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
      } catch (error) {
        console.error('导出失败:', error);
        alert('导出失败，请重试');
      }
    }
  };

  // 更新画布配置
  const handleUpdateCanvas = (updates: any) => {
    const newCanvasData = updateCanvas(canvasData, updates);
    setCanvasData(newCanvasData);
  };

  const selectedLayer = getSelectedLayer(canvasData);

  return (
    <div className="poster-editor">
      <div className="editor-header">
        <h2>海报编辑器 (函数式重构版)</h2>
        <div className="editor-actions">
          <button onClick={handleAddTextLayer} className="btn-primary">
            添加文字
          </button>
          <label className="btn-secondary file-upload-btn">
            添加图片
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
          </label>
          <button onClick={handleExport} className="btn-success">
            导出海报
          </button>
        </div>
      </div>

      <div className="editor-content">
        <div className="canvas-container">
          <div className="canvas-wrapper">
            <PosterCanvas
              ref={canvasRef}
              canvasData={canvasData}
              onLayerClick={handleSelectLayer}
              onCanvasClick={() => handleSelectLayer(null)}
            />
          </div>
        </div>

        <div className="sidebar">
          {/* 画布设置 */}
          <div className="panel">
            <h3>画布设置</h3>
            <div className="form-group">
              <label>宽度：</label>
              <input
                type="number"
                value={canvasData.width}
                onChange={(e) => handleUpdateCanvas({
                  width: parseInt(e.target.value) || 800
                })}
              />
            </div>
            <div className="form-group">
              <label>高度：</label>
              <input
                type="number"
                value={canvasData.height}
                onChange={(e) => handleUpdateCanvas({
                  height: parseInt(e.target.value) || 600
                })}
              />
            </div>
            <div className="form-group">
              <label>背景色：</label>
              <input
                type="color"
                value={canvasData.backgroundColor || '#ffffff'}
                onChange={(e) => handleUpdateCanvas({
                  backgroundColor: e.target.value
                })}
              />
            </div>
          </div>

          {/* 图层列表 */}
          <div className="panel">
            <h3>图层列表</h3>
            <div className="layer-list">
              {canvasData.layers.map((layer) => (
                <div
                  key={layer.id}
                  className={`layer-item ${canvasData.selectedLayerId === layer.id ? 'selected' : ''}`}
                  onClick={() => handleSelectLayer(layer.id)}
                >
                  <span className="layer-type">
                    {layer.type === 'text' ? '📝' : '🖼️'}
                  </span>
                  <span className="layer-name">
                    {layer.type === 'text' 
                      ? (layer as TextLayerData).text.substring(0, 20) 
                      : `图片 ${layer.id.split('_')[1]}`}
                  </span>
                  <button
                    className="delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteLayer(layer.id);
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 图层属性编辑 */}
          {selectedLayer && (
            <div className="panel">
              <h3>图层属性</h3>
              
              {/* 通用属性 */}
              <div className="form-group">
                <label>X坐标：</label>
                <input
                  type="number"
                  value={selectedLayer.bounds.x}
                  onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                    bounds: {
                      ...selectedLayer.bounds,
                      x: parseInt(e.target.value) || 0
                    }
                  })}
                />
              </div>
              <div className="form-group">
                <label>Y坐标：</label>
                <input
                  type="number"
                  value={selectedLayer.bounds.y}
                  onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                    bounds: {
                      ...selectedLayer.bounds,
                      y: parseInt(e.target.value) || 0
                    }
                  })}
                />
              </div>
              <div className="form-group">
                <label>宽度：</label>
                <input
                  type="number"
                  value={selectedLayer.bounds.width}
                  onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                    bounds: {
                      ...selectedLayer.bounds,
                      width: parseInt(e.target.value) || 1
                    }
                  })}
                />
              </div>
              <div className="form-group">
                <label>高度：</label>
                <input
                  type="number"
                  value={selectedLayer.bounds.height}
                  onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                    bounds: {
                      ...selectedLayer.bounds,
                      height: parseInt(e.target.value) || 1
                    }
                  })}
                />
              </div>
              <div className="form-group">
                <label>透明度：</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={selectedLayer.opacity || 1}
                  onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                    opacity: parseFloat(e.target.value)
                  })}
                />
                <span>{((selectedLayer.opacity || 1) * 100).toFixed(0)}%</span>
              </div>

              {/* 文字图层特有属性 */}
              {selectedLayer.type === 'text' && (
                <>
                  <div className="form-group">
                    <label>文字内容：</label>
                    <textarea
                      value={(selectedLayer as TextLayerData).text}
                      onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                        text: e.target.value
                      })}
                    />
                  </div>
                  <div className="form-group">
                    <label>字号：</label>
                    <input
                      type="number"
                      value={(selectedLayer as TextLayerData).style.fontSize}
                      onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                        style: {
                          ...(selectedLayer as TextLayerData).style,
                          fontSize: parseInt(e.target.value) || 12
                        }
                      })}
                    />
                  </div>
                  <div className="form-group">
                    <label>颜色：</label>
                    <input
                      type="color"
                      value={(selectedLayer as TextLayerData).style.color}
                      onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                        style: {
                          ...(selectedLayer as TextLayerData).style,
                          color: e.target.value
                        }
                      })}
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      <input
                        type="checkbox"
                        checked={(selectedLayer as TextLayerData).wordWrap !== false}
                        onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                          wordWrap: e.target.checked
                        })}
                      />
                      启用自动换行
                    </label>
                  </div>
                </>
              )}

              {/* 图片图层特有属性 */}
              {selectedLayer.type === 'image' && (
                <>
                  <div className="form-group">
                    <label>适应方式：</label>
                    <select
                      value={(selectedLayer as ImageLayerData).fit || 'cover'}
                      onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                        fit: e.target.value as 'cover' | 'contain' | 'fill' | 'none'
                      })}
                    >
                      <option value="cover">覆盖</option>
                      <option value="contain">包含</option>
                      <option value="fill">填充</option>
                      <option value="none">原始</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>圆角：</label>
                    <input
                      type="number"
                      value={(selectedLayer as ImageLayerData).borderRadius || 0}
                      onChange={(e) => handleUpdateLayer(selectedLayer.id, {
                        borderRadius: parseInt(e.target.value) || 0
                      })}
                    />
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PosterEditor;