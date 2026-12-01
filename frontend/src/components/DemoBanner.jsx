import React from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';

const DemoBanner = ({ onExit }) => (
    <aside className="demo-banner" aria-label="Demo mode notification">
        <p>
            <strong>Demo Mode</strong>
            <span>Changes are temporary and won’t be saved.</span>
        </p>
        <div className="demo-banner-actions">
            <Link to="/register" className="demo-create-account">Create account</Link>
            <button type="button" onClick={onExit} className="demo-exit" aria-label="Exit demo">
                <X size={16} />
                <span>Exit demo</span>
            </button>
        </div>
    </aside>
);

export default DemoBanner;
