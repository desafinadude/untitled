import { useState, useCallback } from 'react';
import { SettingsProvider } from './SettingsProvider';
import { StoreProvider } from './StoreProvider';
import { LeftPanel } from './components/LeftPanel';
import { Canvas } from './components/Canvas';
import { PropertyPanel } from './components/PropertyPanel';
import { ResizeHandle } from './components/ResizeHandle';
import { Toolbar } from './components/Toolbar';
import type { DeviceMode } from './components/Toolbar';
import './App.css';

function App() {
  const [leftWidth, setLeftWidth] = useState(280);
  const [rightWidth, setRightWidth] = useState(280);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [previewMode, setPreviewMode] = useState(false);

  const handleLeftResize = useCallback((delta: number) => {
    setLeftWidth((prev) => Math.max(160, Math.min(500, prev + delta)));
  }, []);

  const handleRightResize = useCallback((delta: number) => {
    setRightWidth((prev) => Math.max(160, Math.min(500, prev - delta)));
  }, []);

  const handleDeviceChange = useCallback((mode: DeviceMode) => {
    setDeviceMode(mode);
  }, []);

  const handlePreviewToggle = useCallback(() => {
    setPreviewMode((prev) => !prev);
  }, []);

  return (
    <SettingsProvider>
      <StoreProvider>
        <div
          className="app"
          style={{
            '--left-width': leftWidth + 'px',
            '--right-width': rightWidth + 'px',
          } as React.CSSProperties}
        >
          {previewMode ? (
            <div className="app-body">
              <Canvas deviceMode={deviceMode} />
              <div className="preview-bar">
                <button
                  className={`preview-bar-btn${previewMode ? ' active' : ''}`}
                  onClick={handlePreviewToggle}
                  title="Exit preview"
                >
                  ◉
                </button>
                <button
                  className={`preview-bar-btn${deviceMode === 'desktop' ? ' active' : ''}`}
                  onClick={() => handleDeviceChange('desktop')}
                  title="Desktop"
                >
                  ▣
                </button>
                <button
                  className={`preview-bar-btn${deviceMode === 'tablet' ? ' active' : ''}`}
                  onClick={() => handleDeviceChange('tablet')}
                  title="Tablet"
                >
                  ▯
                </button>
                <button
                  className={`preview-bar-btn${deviceMode === 'phone' ? ' active' : ''}`}
                  onClick={() => handleDeviceChange('phone')}
                  title="Phone"
                >
                  ◱
                </button>
              </div>
            </div>
          ) : (
            <>
              <Toolbar
                deviceMode={deviceMode}
                previewMode={previewMode}
                onDeviceChange={handleDeviceChange}
                onPreviewToggle={handlePreviewToggle}
              />
              <div className="app-body">
                <LeftPanel />
                <ResizeHandle onResize={handleLeftResize} />
                <Canvas deviceMode={deviceMode} />
                <ResizeHandle onResize={handleRightResize} />
                <PropertyPanel />
              </div>
            </>
          )}
        </div>
      </StoreProvider>
    </SettingsProvider>
  );
}

export default App;
