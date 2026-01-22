import React from 'react';
import { ZoomIn, ZoomOut, Maximize2, Crosshair } from 'lucide-react';
import './Toolbar.css';

function Toolbar({ onZoomIn, onZoomOut, onZoomFit, onCenter }) {
  return (
    <div className="toolbar">
      <button className="toolbar-btn" onClick={onZoomIn} title="Zoom In">
        <ZoomIn size={18} />
      </button>
      <button className="toolbar-btn" onClick={onZoomOut} title="Zoom Out">
        <ZoomOut size={18} />
      </button>
      <button className="toolbar-btn" onClick={onZoomFit} title="Fit to Screen">
        <Maximize2 size={18} />
      </button>
      <button className="toolbar-btn" onClick={onCenter} title="Center Graph">
        <Crosshair size={18} />
      </button>
    </div>
  );
}

export default Toolbar;
