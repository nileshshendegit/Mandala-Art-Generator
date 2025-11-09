import React from 'react';
import { TrashIcon, DownloadIcon, SunIcon, MoonIcon } from './icons';

interface ControlsProps {
  segments: number;
  setSegments: (value: number) => void;
  lineWidth: number;
  setLineWidth: (value: number) => void;
  alpha: number;
  setAlpha: (value: number) => void;
  brushColor: string;
  setBrushColor: (value: string) => void;
  onClear: () => void;
  onSave: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

const Controls: React.FC<ControlsProps> = ({
  segments,
  setSegments,
  lineWidth,
  setLineWidth,
  alpha,
  setAlpha,
  brushColor,
  setBrushColor,
  onClear,
  onSave,
  theme,
  onToggleTheme,
}) => {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 p-4 bg-gray-200/50 dark:bg-gray-800/50 text-gray-800 dark:text-white rounded-lg shadow-lg backdrop-blur-sm flex items-center gap-6 md:gap-8 flex-wrap justify-center">
      <ControlItem label="Segments" value={segments}>
        <input
          type="range"
          min="2"
          max="36"
          step="2"
          value={segments}
          onChange={(e) => setSegments(Number(e.target.value))}
          className="w-24 md:w-32 accent-pink-500"
        />
      </ControlItem>
      <ControlItem label="Brush Size" value={lineWidth}>
        <input
          type="range"
          min="1"
          max="50"
          value={lineWidth}
          onChange={(e) => setLineWidth(Number(e.target.value))}
          className="w-24 md:w-32 accent-cyan-500"
        />
      </ControlItem>
      <ControlItem label="Opacity" value={alpha.toFixed(2)}>
        <input
          type="range"
          min="0.05"
          max="1"
          step="0.05"
          value={alpha}
          onChange={(e) => setAlpha(Number(e.target.value))}
          className="w-24 md:w-32 accent-lime-500"
        />
      </ControlItem>

      <div className="flex flex-col items-center gap-1">
        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Color</label>
        <div className="relative w-8 h-8 rounded-full border-2 border-gray-400 dark:border-gray-400 overflow-hidden cursor-pointer transition-transform hover:scale-110">
            <div
              className="w-full h-full"
              style={{ backgroundColor: brushColor }}
            />
            <input
              type="color"
              value={brushColor}
              onChange={(e) => setBrushColor(e.target.value)}
              className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
              title="Select brush color"
            />
        </div>
      </div>
      
      <div className="flex gap-4 border-l border-gray-400 dark:border-gray-600 pl-6">
        <button onClick={onToggleTheme} title="Toggle Theme" className="p-3 bg-gray-300/80 dark:bg-gray-700/80 rounded-full hover:bg-yellow-400/80 dark:hover:bg-indigo-500/80 transition-colors">
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
        <button onClick={onClear} title="Clear Canvas" className="p-3 bg-gray-300/80 dark:bg-gray-700/80 rounded-full hover:bg-red-500/80 transition-colors">
          <TrashIcon />
        </button>
        <button onClick={onSave} title="Save Image" className="p-3 bg-gray-300/80 dark:bg-gray-700/80 rounded-full hover:bg-green-500/80 transition-colors">
          <DownloadIcon />
        </button>
      </div>
    </div>
  );
};


interface ControlItemProps {
    label: string;
    value: string | number;
    children: React.ReactNode;
}

const ControlItem: React.FC<ControlItemProps> = ({label, value, children}) => (
    <div className="flex flex-col items-center gap-1">
        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
            {label}: <span className="font-bold text-gray-800 dark:text-white">{value}</span>
        </label>
        {children}
    </div>
);


export default Controls;