import React, { useState, useRef, useCallback } from 'react';
import MandalaCanvas from './components/MandalaCanvas';
import Controls from './components/Controls';

export interface MandalaCanvasHandle {
  renderHighRes: () => string;
}

const App: React.FC = () => {
  const [segments, setSegments] = useState<number>(12);
  const [lineWidth, setLineWidth] = useState<number>(5);
  const [alpha, setAlpha] = useState<number>(0.8);
  const [brushColor, setBrushColor] = useState<string>('#FFFFFF');
  const [clearTrigger, setClearTrigger] = useState(0);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const canvasRef = useRef<MandalaCanvasHandle>(null);

  const handleClear = useCallback(() => {
    setClearTrigger(c => c + 1);
  }, []);

  const handleSave = useCallback(() => {
    if (!canvasRef.current) return;

    const highResDataUrl = canvasRef.current.renderHighRes();
    if (highResDataUrl) {
      const link = document.createElement('a');
      link.download = `mandala-2048.png`;
      link.href = highResDataUrl;
      link.click();
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(current => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <div className={`relative w-screen h-screen overflow-hidden transition-colors duration-300 ${theme === 'dark' ? 'bg-black' : 'bg-gray-100'}`}>
      <MandalaCanvas
        ref={canvasRef}
        segments={segments}
        lineWidth={lineWidth}
        alpha={alpha}
        brushColor={brushColor}
        clearTrigger={clearTrigger}
        theme={theme}
      />
      <Controls
        segments={segments}
        setSegments={setSegments}
        lineWidth={lineWidth}
        setLineWidth={setLineWidth}
        alpha={alpha}
        setAlpha={setAlpha}
        brushColor={brushColor}
        setBrushColor={setBrushColor}
        onClear={handleClear}
        onSave={handleSave}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
};

export default App;
