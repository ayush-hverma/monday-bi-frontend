import React, { useState, useEffect } from 'react';

const Sidebar = ({ onSelectConversation, currentConversationId, onNewChat }) => {
    const [conversations, setConversations] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchConversations = async (search = '') => {
        setLoading(true);
        try {
            const resp = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/conversations?search=${search}`);
            const data = await resp.json();
            setConversations(data);
        } catch (err) {
            console.error('Failed to fetch conversations:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConversations();
    }, [currentConversationId]);

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
        fetchConversations(e.target.value);
    };

    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');

    const deleteConversation = async (e, id) => {
        e.stopPropagation();
        if (!window.confirm('Are you sure you want to delete this conversation?')) return;
        try {
            await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/conversations/${id}`, { method: 'DELETE' });
            setConversations(prev => prev.filter(c => c._id !== id));
            if (currentConversationId === id) onNewChat();
        } catch (err) {
            console.error('Failed to delete:', err);
        }
    };

    const startEditing = (e, conv) => {
        e.stopPropagation();
        setEditingId(conv._id);
        setEditTitle(conv.title || 'Untitled Session');
    };

    const saveRename = async (e, id) => {
        e.stopPropagation();
        try {
            const resp = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/conversations/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: editTitle })
            });
            if (resp.ok) {
                setConversations(prev => prev.map(c => c._id === id ? { ...c, title: editTitle } : c));
                setEditingId(null);
            }
        } catch (err) {
            console.error('Failed to rename:', err);
        }
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <button className="new-chat-btn" onClick={onNewChat}>
                    <span style={{ fontSize: '1.2rem', lineHeight: '1' }}>+</span> New Chat
                </button>
            </div>

            <div className="search-box">
                <input
                    type="text"
                    placeholder="Search history..."
                    value={searchTerm}
                    onChange={handleSearch}
                />
            </div>

            <div className="conversation-list">
                {loading && <div className="side-loading">Syncing...</div>}
                {!loading && conversations.length === 0 && (
                    <div className="side-loading" style={{ opacity: 0.5 }}>No sessions found</div>
                )}
                {conversations.map(conv => (
                    <div
                        key={conv._id}
                        className={`conv-item ${currentConversationId === conv._id ? 'active' : ''}`}
                        onClick={() => onSelectConversation(conv._id)}
                    >
                        {editingId === conv._id ? (
                            <div className="edit-box" onClick={e => e.stopPropagation()}>
                                <input
                                    value={editTitle}
                                    onChange={e => setEditTitle(e.target.value)}
                                    autoFocus
                                    onKeyDown={e => e.key === 'Enter' && saveRename(e, conv._id)}
                                />
                                <button className="save-btn" onClick={e => saveRename(e, conv._id)} title="Save">✅</button>
                            </div>
                        ) : (
                            <>
                                <div className="conv-title">{conv.title || 'Untitled Session'}</div>
                                <div className="conv-date">{new Date(conv.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</div>
                                <div className="conv-actions" onClick={e => e.stopPropagation()}>
                                    <button onClick={e => startEditing(e, conv)} title="Rename">✏️</button>
                                    <button onClick={e => deleteConversation(e, conv._id)} title="Delete">🗑️</button>
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Sidebar;
