import React, { useState } from 'react';
import { PosterEditor } from '@components';
import './App.scss';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'home' | 'poster'>('home');

  return (
    <div className="app">
      {currentView === 'home' ? (
        <div className="container">
          <h1>React + TypeScript + Webpack + SCSS</h1>
          <p>
            这是一个完整的现代前端开发环境，现在包含了强大的海报生成器功能！
          </p>
          
          <div className="features">
            <div className="feature-card">
              <h3>React 19</h3>
              <p>最新版本的React，提供现代化的组件开发体验</p>
            </div>
            <div className="feature-card">
              <h3>TypeScript</h3>
              <p>类型安全的JavaScript，提供更好的开发体验</p>
            </div>
            <div className="feature-card">
              <h3>Webpack 5</h3>
              <p>强大的模块打包工具，优化构建性能</p>
            </div>
            <div className="feature-card">
              <h3>SCSS</h3>
              <p>CSS预处理器，支持变量、嵌套、混入等高级功能</p>
            </div>
            <div className="feature-card">
              <h3>🎨 海报生成器</h3>
              <p>基于Canvas的海报生成器，支持图片和文字图层</p>
            </div>
            <div className="feature-card">
              <h3>📝 图层编辑</h3>
              <p>支持位置、尺寸、样式的实时编辑和预览</p>
            </div>
          </div>

          <div className="buttons">
            <button className="btn-primary" onClick={() => setCurrentView('poster')}>
              🎨 打开海报编辑器
            </button>
            <button className="btn-secondary" onClick={() => window.open('https://github.com', '_blank')}>
              📚 查看文档
            </button>
          </div>
        </div>
      ) : (
        <div style={{ width: '100%', height: '100vh' }}>
          <div style={{ 
            position: 'absolute', 
            top: '10px', 
            left: '10px', 
            zIndex: 1000,
            background: 'rgba(255,255,255,0.9)',
            padding: '5px 10px',
            borderRadius: '5px'
          }}>
            <button 
              onClick={() => setCurrentView('home')}
              style={{
                background: '#3498db',
                color: 'white',
                border: 'none',
                padding: '5px 10px',
                borderRadius: '3px',
                cursor: 'pointer'
              }}
            >
              ← 返回首页
            </button>
          </div>
          <PosterEditor />
        </div>
      )}
    </div>
  );
};

export default App;