// App.jsx - Main Component
import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Trash2, FileText, Sparkles, Users, 
  MousePointer2, Bold, Italic, List, CheckSquare,
  Heading1, Heading2, Code, Quote, Loader2, Save,
  Menu, X
} from 'lucide-react';
import './App.css';

// Utility Functions
const generateColor = () => {
  const colors = [
    '#ef4444', '#f59e0b', '#10b981', '#3b82f6', 
    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

const generateName = () => {
  const adjectives = ['Creative', 'Smart', 'Cool', 'Happy', 'Bright', 'Clever', 'Wise'];
  const nouns = ['Writer', 'Editor', 'Thinker', 'Creator', 'Designer', 'Coder', 'Maker'];
  return `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${nouns[Math.floor(Math.random() * nouns.length)]}`;
};

const formatDate = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

// Main App Component
function App() {
  const [pages, setPages] = useState([]);
  const [currentPageId, setCurrentPageId] = useState(null);
  const [currentUser] = useState({
    id: `user_${Date.now()}_${Math.random()}`,
    name: generateName(),
    color: generateColor()
  });
  const [collaborators, setCollaborators] = useState([]);
  const [cursors, setCursors] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [lastSaved, setLastSaved] = useState(null);
  
  const editorRef = useRef(null);
  const cursorUpdateInterval = useRef(null);
  const saveTimeoutRef = useRef(null);

  // Initialize app
  useEffect(() => {
    loadPages();
    startCursorBroadcast();
    simulateCollaborators();
    
    return () => {
      if (cursorUpdateInterval.current) {
        clearInterval(cursorUpdateInterval.current);
      }
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Load pages from localStorage
  const loadPages = () => {
    try {
      const savedPages = localStorage.getItem('notion-clone-pages');
      if (savedPages) {
        const parsedPages = JSON.parse(savedPages);
        setPages(parsedPages);
        if (parsedPages.length > 0) {
          setCurrentPageId(parsedPages[0].id);
        }
      } else {
        // Create initial pages
        const initialPages = [
          {
            id: `page_${Date.now()}`,
            title: '🚀 Welcome to AI Notion Clone',
            content: `# Welcome to AI Notion Clone

Welcome to the world of AI Notion Clone



---

**Pro Tip:** Try asking the AI to "summarize", "expand", or "brainstorm ideas"!`,
            createdAt: Date.now(),
            updatedAt: Date.now()
          },
          {
            id: `page_${Date.now() + 1}`,
            title: '📝 Project Notes',
            content: `# Project Notes

## Tasks
☐ Review documentation
☐ Update codebase
☐ Test new features

## Ideas
• Implement dark mode
• Add export functionality
• Create templates`,
            createdAt: Date.now(),
            updatedAt: Date.now()
          }
        ];
        setPages(initialPages);
        setCurrentPageId(initialPages[0].id);
        localStorage.setItem('notion-clone-pages', JSON.stringify(initialPages));
      }
    } catch (error) {
      console.error('Error loading pages:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Save pages to localStorage
  const savePages = (pagesToSave) => {
    try {
      setIsSaving(true);
      localStorage.setItem('notion-clone-pages', JSON.stringify(pagesToSave));
      setLastSaved(Date.now());
      setTimeout(() => setIsSaving(false), 800);
    } catch (error) {
      console.error('Error saving pages:', error);
      setIsSaving(false);
    }
  };

  // Auto-save with debounce
  useEffect(() => {
    if (!isLoading && pages.length > 0) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        savePages(pages);
      }, 1000);
    }
  }, [pages, isLoading]);

  // Simulate collaborators
  const simulateCollaborators = () => {
    const mockCollaborators = [
      { id: 'user_1', name: 'Sarah Chen', color: '#3b82f6' },
      { id: 'user_2', name: 'Mike Wilson', color: '#10b981' }
    ];
    setCollaborators(mockCollaborators);
    
    // Simulate cursor movements
    setInterval(() => {
      const newCursors = {};
      mockCollaborators.forEach(user => {
        if (Math.random() > 0.3) {
          newCursors[user.id] = {
            x: Math.random() * 60 + 20,
            y: Math.random() * 60 + 20,
            user
          };
        }
      });
      setCursors(newCursors);
    }, 3000);
  };

  const startCursorBroadcast = () => {
    // In real app, broadcast cursor position via WebSocket
    cursorUpdateInterval.current = setInterval(() => {
      // Simulate cursor broadcast
    }, 100);
  };

  const currentPage = pages.find(p => p.id === currentPageId);

  const updatePageContent = (content) => {
    setPages(pages.map(p => 
      p.id === currentPageId 
        ? { ...p, content, updatedAt: Date.now() }
        : p
    ));
  };

  const updatePageTitle = (title) => {
    setPages(pages.map(p => 
      p.id === currentPageId 
        ? { ...p, title, updatedAt: Date.now() }
        : p
    ));
  };

  const createNewPage = () => {
    const newPage = {
      id: `page_${Date.now()}`,
      title: 'Untitled',
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setPages([...pages, newPage]);
    setCurrentPageId(newPage.id);
  };

  const deletePage = (id) => {
    if (pages.length === 1) {
      alert('Cannot delete the last page!');
      return;
    }
    if (window.confirm('Delete this page?')) {
      const remainingPages = pages.filter(p => p.id !== id);
      setPages(remainingPages);
      if (id === currentPageId) {
        setCurrentPageId(remainingPages[0].id);
      }
    }
  };

  const insertFormatting = (format) => {
    const textarea = editorRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = currentPage.content.substring(start, end);
    let newText = '';
    let cursorOffset = 0;

    switch(format) {
      case 'bold':
        newText = `**${selectedText || 'bold text'}**`;
        cursorOffset = selectedText ? 0 : -2;
        break;
      case 'italic':
        newText = `*${selectedText || 'italic text'}*`;
        cursorOffset = selectedText ? 0 : -1;
        break;
      case 'h1':
        newText = `\n# ${selectedText || 'Heading 1'}\n`;
        break;
      case 'h2':
        newText = `\n## ${selectedText || 'Heading 2'}\n`;
        break;
      case 'code':
        newText = `\`${selectedText || 'code'}\``;
        cursorOffset = selectedText ? 0 : -1;
        break;
      case 'quote':
        newText = `\n> ${selectedText || 'Quote'}\n`;
        break;
      case 'list':
        newText = `\n• ${selectedText || 'List item'}\n`;
        break;
      case 'todo':
        newText = `\n☐ ${selectedText || 'Todo item'}\n`;
        break;
      default:
        return;
    }

    const newContent = 
      currentPage.content.substring(0, start) + 
      newText + 
      currentPage.content.substring(end);
    
    updatePageContent(newContent);
    
    setTimeout(() => {
      textarea.focus();
      const newPos = start + newText.length + cursorOffset;
      textarea.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const generateAIContent = async () => {
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    setAiResponse('');

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    const responses = {
      'summarize': `📝 **Summary**\n\nKey points from your content:\n• Main idea clearly expressed\n• Supporting details organized\n• Logical flow maintained\n\nSuggestions:\n• Add specific examples\n• Include data or statistics\n• Add a strong conclusion`,
      'expand': `✨ **Expanded Content**\n\nWays to expand "${aiPrompt}":\n\n1. **Add Context**: Provide background information to help readers understand\n2. **Include Examples**: Use real-world scenarios to illustrate points\n3. **Add Details**: Elaborate on key concepts with specifics\n4. **Connect Ideas**: Link to related concepts and build relationships\n5. **Visual Elements**: Consider adding diagrams, charts, or images\n6. **Expert Insights**: Include quotes or references from authorities`,
      'improve': `🎯 **Improvements**\n\nCurrent: "${aiPrompt}"\n\nSuggestions:\n• Strengthen your opening sentence with a hook\n• Add transitional phrases between ideas\n• Include specific examples and data\n• Clarify any complex or technical terms\n• Add a compelling conclusion\n• Use active voice for stronger impact`,
      'brainstorm': `💡 **Brainstorming Ideas**\n\n1. Interactive elements to engage readers\n2. Case studies or real success stories\n3. Step-by-step tutorials or guides\n4. Comparison tables or decision matrices\n5. Expert interviews or testimonials\n6. Future trends and predictions\n7. Common mistakes and how to avoid them\n8. Tools and resources checklist\n9. FAQ section addressing key questions\n10. Action plan or implementation guide`,
      'outline': `📋 **Suggested Outline**\n\nI. Introduction\n   • Hook to capture attention\n   • Context and background\n   • Thesis or main point\n\nII. Main Content\n   • Key point #1 with evidence\n   • Key point #2 with examples\n   • Key point #3 with data\n\nIII. Supporting Elements\n   • Case studies or stories\n   • Expert opinions\n   • Visual aids\n\nIV. Conclusion\n   • Summary of main points\n   • Call to action\n   • Next steps`,
      'default': `🤖 **AI Suggestion**\n\nBased on "${aiPrompt}":\n\n**Structure:**\n• Break content into digestible sections\n• Add clear headers for navigation\n• Use bullet points for key information\n\n**Content:**\n• Include concrete examples\n• Add relevant data or statistics\n• Use analogies to clarify complex ideas\n\n**Style:**\n• Write in active voice\n• Keep sentences concise\n• Use transitional phrases\n\n**Next Steps:**\nWould you like me to help with any specific aspect?`
    };

    const responseKey = Object.keys(responses).find(key => 
      aiPrompt.toLowerCase().includes(key)
    ) || 'default';

    setAiResponse(responses[responseKey]);
    setIsGenerating(false);
  };

  const insertAIResponse = () => {
    if (aiResponse && currentPage) {
      const newContent = currentPage.content + '\n\n---\n\n' + aiResponse;
      updatePageContent(newContent);
      setShowAIPanel(false);
      setAiPrompt('');
      setAiResponse('');
    }
  };

  const copyAIResponse = () => {
    navigator.clipboard.writeText(aiResponse);
    alert('AI response copied to clipboard!');
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <Loader2 className="loading-spinner" />
        <span className="loading-text">Loading workspace...</span>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-header">
          <div className="sidebar-title-row">
            <h1 className="sidebar-title">AI Notion Clone</h1>
            <button 
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          <div className="online-users">
            <Users size={16} />
            <span>{collaborators.length + 1} online</span>
          </div>
        </div>

        {sidebarOpen && (
          <>
            <div className="pages-list">
              {pages.map(page => (
                <div
                  key={page.id}
                  className={`page-item ${currentPageId === page.id ? 'active' : ''}`}
                  onClick={() => setCurrentPageId(page.id)}
                >
                  <div className="page-item-content">
                    <FileText size={16} />
                    <div className="page-info">
                      <span className="page-title">{page.title}</span>
                      <span className="page-date">{formatDate(page.updatedAt)}</span>
                    </div>
                  </div>
                  <button
                    className="delete-page-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePage(page.id);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="new-page-section">
              <button onClick={createNewPage} className="new-page-btn">
                <Plus size={16} />
                New Page
              </button>
            </div>

            <div className="collaborators-section">
              <div className="collaborators-title">Active Now</div>
              <div className="collaborator-list">
                <div className="collaborator-item">
                  <div 
                    className="collaborator-avatar"
                    style={{ backgroundColor: currentUser.color }}
                  >
                    {currentUser.name.charAt(0)}
                  </div>
                  <span className="collaborator-name">{currentUser.name} (You)</span>
                </div>
                {collaborators.map(user => (
                  <div key={user.id} className="collaborator-item">
                    <div 
                      className="collaborator-avatar"
                      style={{ backgroundColor: user.color }}
                    >
                      {user.name.charAt(0)}
                    </div>
                    <span className="collaborator-name">{user.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main Content */}
      <div className="main-content">
        {currentPage ? (
          <>
            {/* Toolbar */}
            <div className="toolbar">
              <div className="toolbar-inner">
                <div className="toolbar-left">
                  {!sidebarOpen && (
                    <button 
                      className="toolbar-btn"
                      onClick={() => setSidebarOpen(true)}
                    >
                      <Menu size={16} />
                    </button>
                  )}
                  <div className="toolbar-actions">
                    <button onClick={() => insertFormatting('bold')} className="toolbar-btn" title="Bold">
                      <Bold size={16} />
                    </button>
                    <button onClick={() => insertFormatting('italic')} className="toolbar-btn" title="Italic">
                      <Italic size={16} />
                    </button>
                    <div className="toolbar-divider" />
                    <button onClick={() => insertFormatting('h1')} className="toolbar-btn" title="Heading 1">
                      <Heading1 size={16} />
                    </button>
                    <button onClick={() => insertFormatting('h2')} className="toolbar-btn" title="Heading 2">
                      <Heading2 size={16} />
                    </button>
                    <div className="toolbar-divider" />
                    <button onClick={() => insertFormatting('list')} className="toolbar-btn" title="List">
                      <List size={16} />
                    </button>
                    <button onClick={() => insertFormatting('todo')} className="toolbar-btn" title="Todo">
                      <CheckSquare size={16} />
                    </button>
                    <button onClick={() => insertFormatting('code')} className="toolbar-btn" title="Code">
                      <Code size={16} />
                    </button>
                    <button onClick={() => insertFormatting('quote')} className="toolbar-btn" title="Quote">
                      <Quote size={16} />
                    </button>
                  </div>
                </div>

                <div className="toolbar-right">
                  {isSaving ? (
                    <span className="save-indicator">
                      <span className="save-dot" />
                      Saving...
                    </span>
                  ) : lastSaved ? (
                    <span className="save-indicator saved">
                      <Save size={14} />
                      Saved
                    </span>
                  ) : null}
                  <button onClick={() => setShowAIPanel(!showAIPanel)} className="ai-toggle-btn">
                    <Sparkles size={16} />
                    AI Assistant
                  </button>
                </div>
              </div>
            </div>

            {/* Editor Area */}
            <div className="editor-container">
              <div className="editor-main">
                <input
                  type="text"
                  value={currentPage.title}
                  onChange={(e) => updatePageTitle(e.target.value)}
                  className="page-title-input"
                  placeholder="Untitled"
                />
                
                <div className="editor-wrapper">
                  <textarea
                    ref={editorRef}
                    value={currentPage.content}
                    onChange={(e) => updatePageContent(e.target.value)}
                    className="page-content-textarea"
                    placeholder="Start typing... Others will see your changes in real-time!"
                  />

                  {/* Live Cursors */}
                  {Object.entries(cursors).map(([userId, cursor]) => (
                    <div
                      key={userId}
                      className="live-cursor"
                      style={{
                        left: `${cursor.x}%`,
                        top: `${cursor.y}%`,
                      }}
                    >
                      <MousePointer2
                        className="cursor-icon"
                        style={{ color: cursor.user.color }}
                        fill={cursor.user.color}
                      />
                      <div
                        className="cursor-label"
                        style={{ backgroundColor: cursor.user.color }}
                      >
                        {cursor.user.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Panel */}
              {showAIPanel && (
                <div className="ai-panel">
                  <div className="ai-panel-header">
                    <h3 className="ai-panel-title">
                      <Sparkles size={20} />
                      AI Assistant
                    </h3>
                    <button 
                      className="ai-close-btn"
                      onClick={() => setShowAIPanel(false)}
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="ai-panel-content">
                    <div className="ai-form">
                      <div>
                        <label className="ai-input-label">
                          What do you need help with?
                        </label>
                        <textarea
                          value={aiPrompt}
                          onChange={(e) => setAiPrompt(e.target.value)}
                          placeholder="Try: 'summarize this', 'expand on...', 'improve writing', 'brainstorm ideas', 'create outline'"
                          className="ai-prompt-textarea"
                          rows={4}
                        />
                      </div>

                      <button
                        onClick={generateAIContent}
                        disabled={isGenerating || !aiPrompt.trim()}
                        className="ai-generate-btn"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 size={16} className="spinning" />
                            Generating...
                          </>
                        ) : (
                          <>
                            <Sparkles size={16} />
                            Generate
                          </>
                        )}
                      </button>

                      {aiResponse && (
                        <div className="ai-response-container">
                          <div className="ai-response-box">
                            <pre className="ai-response-text">{aiResponse}</pre>
                          </div>
                          <div className="ai-response-actions">
                            <button onClick={insertAIResponse} className="ai-insert-btn">
                              Insert into Page
                            </button>
                            <button onClick={copyAIResponse} className="ai-copy-btn">
                              Copy
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-state-content">
              <FileText className="empty-state-icon" />
              <h3 className="empty-state-title">No page selected</h3>
              <p className="empty-state-description">Create a new page to get started</p>
              <button onClick={createNewPage} className="empty-state-btn">
                <Plus size={20} />
                Create Page
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;