import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { MandalaCanvasHandle } from '../App';

interface MandalaCanvasProps {
  segments: number;
  lineWidth: number;
  alpha: number;
  brushColor: string;
  clearTrigger: number;
  theme: 'dark' | 'light';
}

interface Point { x: number; y: number; }
interface StrokeSettings {
  brushColor: string;
  lineWidth: number;
  alpha: number;
}
interface Stroke {
  settings: StrokeSettings;
  points: Point[];
}

const MandalaCanvas = forwardRef<MandalaCanvasHandle, MandalaCanvasProps>(
  ({ segments, lineWidth, alpha, brushColor, clearTrigger, theme }, ref) => {
    const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
    const guideCanvasRef = useRef<HTMLCanvasElement>(null);

    const isDrawing = useRef(false);
    const lastPosition = useRef<Point | null>(null);

    const drawingHistory = useRef<Stroke[]>([]);
    const currentStroke = useRef<Stroke | null>(null);

    // Expose a function to the parent component to render a high-res version
    useImperativeHandle(ref, () => ({
      renderHighRes: () => {
        const onScreenCanvas = drawingCanvasRef.current;
        if (!onScreenCanvas) return '';

        const DOWNLOAD_RESOLUTION = 2048;
        const scale = DOWNLOAD_RESOLUTION / onScreenCanvas.width;

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = DOWNLOAD_RESOLUTION;
        tempCanvas.height = DOWNLOAD_RESOLUTION;
        const ctx = tempCanvas.getContext('2d');
        if (!ctx) return '';

        const centerX = tempCanvas.width / 2;
        const centerY = tempCanvas.height / 2;

        drawingHistory.current.forEach(stroke => {
            ctx.strokeStyle = stroke.settings.brushColor;
            ctx.lineWidth = stroke.settings.lineWidth * scale;
            ctx.globalAlpha = stroke.settings.alpha;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            if (stroke.points.length < 2) return;

            for (let i = 1; i < stroke.points.length; i++) {
                const lastPos = stroke.points[i-1];
                const currentPos = stroke.points[i];

                const scaledLastX = lastPos.x * scale;
                const scaledLastY = lastPos.y * scale;
                const scaledCurrentX = currentPos.x * scale;
                const scaledCurrentY = currentPos.y * scale;

                const angle = (Math.PI * 2) / segments;

                for (let j = 0; j < segments; j++) {
                    ctx.save();
                    ctx.translate(centerX, centerY);
                    ctx.rotate(angle * j);

                    // Regular line
                    ctx.beginPath();
                    ctx.moveTo(scaledLastX - centerX, scaledLastY - centerY);
                    ctx.lineTo(scaledCurrentX - centerX, scaledCurrentY - centerY);
                    ctx.stroke();

                    // Mirrored line
                    ctx.beginPath();
                    ctx.moveTo(-(scaledLastX - centerX), scaledLastY - centerY);
                    ctx.lineTo(-(scaledCurrentX - centerX), scaledCurrentY - centerY);
                    ctx.stroke();

                    ctx.restore();
                }
            }
        });

        return tempCanvas.toDataURL('image/png');
      },
    }));

    // Effect for canvas setup, clearing, and drawing guide lines
    useEffect(() => {
      const drawingCanvas = drawingCanvasRef.current;
      const guideCanvas = guideCanvasRef.current;
      if (!drawingCanvas || !guideCanvas) return;
      
      const guideCtx = guideCanvas.getContext('2d');
      const drawingCtx = drawingCanvas.getContext('2d');
      if (!guideCtx || !drawingCtx) return;

      const drawGuideLines = () => {
        const size = guideCanvas.width;
        guideCtx.clearRect(0, 0, size, size); // Clear previous guides
        const centerX = size / 2;
        const centerY = size / 2;
        const radius = size / 2;

        guideCtx.save();
        guideCtx.strokeStyle = theme === 'dark' 
          ? 'rgba(107, 114, 128, 0.5)' // gray-500
          : 'rgba(55, 65, 81, 0.5)'; // gray-700
        guideCtx.lineWidth = 1;
        guideCtx.setLineDash([4, 8]);

        const angleIncrement = (Math.PI * 2) / segments;

        for (let i = 0; i < segments; i++) {
          const angle = angleIncrement * i;
          guideCtx.beginPath();
          guideCtx.moveTo(centerX, centerY);
          guideCtx.lineTo(
            centerX + radius * Math.cos(angle),
            centerY + radius * Math.sin(angle)
          );
          guideCtx.stroke();
        }

        guideCtx.restore();
      };

      const setupCanvases = () => {
        const size = Math.min(window.innerWidth, window.innerHeight);
        drawingCanvas.width = size;
        drawingCanvas.height = size;
        guideCanvas.width = size;
        guideCanvas.height = size;
        
        drawingCtx.clearRect(0, 0, size, size);
        drawingHistory.current = []; // Clear history on resize/clear
        drawGuideLines();
      };

      setupCanvases();

      window.addEventListener('resize', setupCanvases);

      return () => {
        window.removeEventListener('resize', setupCanvases);
      };
    }, [segments, clearTrigger, theme]);

    // Effect for drawing logic and event listeners
    useEffect(() => {
      const canvas = drawingCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const draw = (e: MouseEvent | TouchEvent) => {
        if (!isDrawing.current) return;

        const rect = canvas.getBoundingClientRect();
        let currentX: number, currentY: number;

        if (e instanceof MouseEvent) {
          currentX = e.clientX - rect.left;
          currentY = e.clientY - rect.top;
        } else if (e.touches && e.touches[0]) {
          currentX = e.touches[0].clientX - rect.left;
          currentY = e.touches[0].clientY - rect.top;
        } else {
          return;
        }

        if (currentStroke.current) {
            currentStroke.current.points.push({ x: currentX, y: currentY });
        }

        if (!lastPosition.current) {
          lastPosition.current = { x: currentX, y: currentY };
          return;
        }

        const { x: lastX, y: lastY } = lastPosition.current;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        ctx.strokeStyle = brushColor;
        ctx.lineWidth = lineWidth;
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const angle = (Math.PI * 2) / segments;

        for (let i = 0; i < segments; i++) {
          ctx.save();
          ctx.translate(centerX, centerY);
          ctx.rotate(angle * i);

          // Regular line
          ctx.beginPath();
          ctx.moveTo(lastX - centerX, lastY - centerY);
          ctx.lineTo(currentX - centerX, currentY - centerY);
          ctx.stroke();

          // Mirrored line
          ctx.beginPath();
          ctx.moveTo(-(lastX - centerX), lastY - centerY);
          ctx.lineTo(-(currentX - centerX), currentY - centerY);
          ctx.stroke();

          ctx.restore();
        }

        lastPosition.current = { x: currentX, y: currentY };
      };

      const startDrawing = (e: MouseEvent | TouchEvent) => {
        isDrawing.current = true;
        const rect = canvas.getBoundingClientRect();

        let startX: number, startY: number;
        if (e instanceof MouseEvent) {
          startX = e.clientX - rect.left;
          startY = e.clientY - rect.top;
        } else if (e.touches && e.touches[0]) {
          startX = e.touches[0].clientX - rect.left;
          startY = e.touches[0].clientY - rect.top;
        } else {
          return;
        }
        lastPosition.current = { x: startX, y: startY };

        currentStroke.current = {
            settings: { brushColor, lineWidth, alpha },
            points: [{ x: startX, y: startY }]
        };

        e.preventDefault();
      };

      const stopDrawing = () => {
        isDrawing.current = false;
        lastPosition.current = null;
        if (currentStroke.current && currentStroke.current.points.length > 1) {
            drawingHistory.current.push(currentStroke.current);
        }
        currentStroke.current = null;
      };

      canvas.addEventListener('mousedown', startDrawing);
      canvas.addEventListener('mousemove', draw);
      canvas.addEventListener('mouseup', stopDrawing);
      canvas.addEventListener('mouseout', stopDrawing);

      canvas.addEventListener('touchstart', startDrawing);
      canvas.addEventListener('touchmove', draw);
      canvas.addEventListener('touchend', stopDrawing);
      canvas.addEventListener('touchcancel', stopDrawing);

      return () => {
        canvas.removeEventListener('mousedown', startDrawing);
        canvas.removeEventListener('mousemove', draw);
        canvas.removeEventListener('mouseup', stopDrawing);
        canvas.removeEventListener('mouseout', stopDrawing);
        canvas.removeEventListener('touchstart', startDrawing);
        canvas.removeEventListener('touchmove', draw);
        canvas.removeEventListener('touchend', stopDrawing);
        canvas.removeEventListener('touchcancel', stopDrawing);
      };
    }, [segments, lineWidth, alpha, brushColor]);

    return (
      <div 
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-dashed rounded-full overflow-hidden ${theme === 'dark' ? 'border-gray-500' : 'border-gray-400'}`}
        style={{ width: 'min(100vw, 100vh)', height: 'min(100vw, 100vh)' }}
      >
        {/* Canvas for the guide lines (background) */}
        <canvas ref={guideCanvasRef} />
        {/* Canvas for the user's drawing (foreground) */}
        <canvas ref={drawingCanvasRef} className="absolute top-0 left-0" />
      </div>
    );
  }
);

MandalaCanvas.displayName = 'MandalaCanvas';

export default MandalaCanvas;
