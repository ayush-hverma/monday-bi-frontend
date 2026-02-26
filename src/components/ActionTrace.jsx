import React, { useState, useEffect } from 'react';

const ActionTrace = ({ traces }) => {
    const [visibleItems, setVisibleItems] = useState([]);
    const [expandedIndex, setExpandedIndex] = useState(null);

    useEffect(() => {
        if (!traces || traces.length === 0) return;

        // Simulate typewriting/sequence animation for the trace console
        const showItemsSequentially = async () => {
            setVisibleItems([]);
            for (let i = 0; i < traces.length; i++) {
                await new Promise(resolve => setTimeout(resolve, 600)); // Delay between steps
                setVisibleItems(prev => [...prev, traces[i]]);
            }
        };

        showItemsSequentially();
    }, [traces]);

    if (!traces || traces.length === 0) return null;

    return (
        <div className="trace-console">
            <div className="console-header">
                <div className="header-left">
                    <span className="dot red"></span>
                    <span className="dot yellow"></span>
                    <span className="dot green"></span>
                    <span className="console-title">Agent Execution Log</span>
                </div>
                <button className="collapse-btn" onClick={() => setExpandedIndex(expandedIndex === 'all' ? null : 'all')}>
                    {expandedIndex === 'all' ? 'Collapse All' : 'Expand All'}
                </button>
            </div>
            <div className="console-body">
                {visibleItems.map((trace, index) => {
                    const isExpanded = expandedIndex === index || expandedIndex === 'all';
                    return (
                        <div key={index} className={`trace-group ${isExpanded ? 'expanded' : ''}`}>
                            <div className="trace-line" onClick={() => setExpandedIndex(prev => prev === index ? null : index)}>
                                <span className="trace-timestamp">[{new Date().toLocaleTimeString()}]</span>
                                <span className={`trace-action ${trace.action}`}>{trace.action}</span>
                                <span className="trace-detail">{trace.detail}</span>
                                <span className="expand-icon">{isExpanded ? '▼' : '▶'}</span>
                            </div>
                            {isExpanded && trace.full_log && (
                                <div className="trace-details">
                                    <pre>{JSON.stringify(trace.full_log, null, 2)}</pre>
                                </div>
                            )}
                        </div>
                    );
                })}
                {visibleItems.length < traces.length && (
                    <div className="trace-line blinking-cursor">_</div>
                )}
            </div>
        </div>
    );
};

export default ActionTrace;
