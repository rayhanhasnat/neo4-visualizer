import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import './CollapsibleSection.css';

function CollapsibleSection({ title, icon: Icon, children, defaultOpen = true, badge }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`collapsible-section ${isOpen ? 'open' : 'closed'}`}>
      <button 
        className="collapsible-header"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="collapsible-title">
          {Icon && <Icon size={14} />}
          <span>{title}</span>
          {badge && <span className="collapsible-badge">{badge}</span>}
        </div>
        <ChevronDown size={14} className="collapsible-chevron" />
      </button>
      {isOpen && (
        <div className="collapsible-content">
          {children}
        </div>
      )}
    </div>
  );
}

export default CollapsibleSection;
