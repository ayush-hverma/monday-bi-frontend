import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Visualizer from './components/Visualizer';
import ActionTrace from './components/ActionTrace';
import Sidebar from './components/Sidebar';

function App() {
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hello! I am your Monday.com BI Agent. How can I help you analyze your Work Orders and Deals today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const startNewChat = () => {
    setMessages([{ role: 'ai', content: 'Hello! I am your Monday.com BI Agent. How can I help you analyze your Work Orders and Deals today?' }]);
    setConversationId(null);
  };

  const loadConversation = async (id) => {
    setLoading(true);
    try {
      const resp = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/conversations/${id}`);
      const data = await resp.json();
      setMessages(data.messages);
      setConversationId(data._id);
    } catch (err) {
      console.error('Failed to load conversation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          conversationId: conversationId,
          history: messages
            .filter((m, i) => m.content && (conversationId ? true : i > 0)) // Handle history correctly for new/existing chats
            .map(m => ({
              role: m.role === 'user' ? 'user' : 'model',
              parts: [{ text: String(m.content) }]
            }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || 'Unknown server error');
      }

      setMessages(prev => [...prev, {
        role: 'ai',
        content: data.reply,
        trace: data.trace
      }]);
      setConversationId(data.conversationId);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'ai',
        content: `⚠️ **Processing Error:**\n\n${error.message}`
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="layout">
      <Sidebar
        onSelectConversation={loadConversation}
        currentConversationId={conversationId}
        onNewChat={startNewChat}
      />
      <div className="chat-container">
        <header className="chat-header">
          <h1>Monday.com BI Intelligence</h1>
          <div className="status-indicator">
            <div className="status-dot"></div>
            Live Integration
          </div>
        </header>

        <div className="messages">
          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              <div className="content">
                {msg.role === 'ai' ? (
                  <>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content.replace(/```json\s*([\s\S]*?)\s*```/g, '')}
                    </ReactMarkdown>
                    <Visualizer content={msg.content} />
                    <ActionTrace traces={msg.trace} />
                  </>
                ) : (
                  msg.content
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="message ai">
              <div className="thinking-pulse">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="input-area" onSubmit={handleSubmit}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about pipeline, sector performance, etc..."
            disabled={loading}
          />
          <button type="submit" disabled={loading}>Send</button>
        </form>
      </div>
    </div>
  );
}

export default App;
