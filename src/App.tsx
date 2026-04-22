import { useState, useRef } from 'react';
import type { ClipboardEvent } from 'react';
import TurndownService from 'turndown';
import './index.css';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  hr: '---',
  bulletListMarker: '-',
  codeBlockStyle: 'fenced'
});

function App() {
  const [markdown, setMarkdown] = useState('');
  const [copied, setCopied] = useState(false);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    // Prevent default paste to handle it manually
    e.preventDefault();

    // Get the HTML content from the clipboard
    const html = e.clipboardData.getData('text/html');
    const plainText = e.clipboardData.getData('text/plain');

    if (html) {
      // If HTML exists (e.g. from Google Docs or Canvas), convert it to Markdown
      try {
        const md = turndownService.turndown(html);
        setMarkdown(md);
      } catch (error) {
        console.error("Turndown conversion failed", error);
        setMarkdown(plainText);
      }
    } else {
      // Fallback to plain text if no HTML is present
      setMarkdown(plainText);
    }
  };

  const handleCopy = async () => {
    if (!markdown) return;
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Rich Text → Markdown</h1>
        <p className="subtitle">Paste formatted text from Google Docs or Gemini Canvas to get clean Markdown</p>
      </header>

      <div className="panels-container">
        {/* Input Panel */}
        <div className="panel">
          <div className="panel-header">
            <h2>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              Input
            </h2>
          </div>
          <div className="textarea-container">
            <textarea
              placeholder="Paste your rich text here (Ctrl+V / Cmd+V)..."
              onPaste={handlePaste}
              value=""
              readOnly
            />
          </div>
        </div>

        {/* Output Panel */}
        <div className="panel">
          <div className="panel-header">
            <h2>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6"></polyline>
                <polyline points="8 6 2 12 8 18"></polyline>
              </svg>
              Markdown
            </h2>
            <button 
              className={`copy-button ${copied ? 'success' : ''}`}
              onClick={handleCopy}
              disabled={!markdown}
            >
              {copied ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>
          <div className="textarea-container">
            {!markdown && (
              <div className="placeholder-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                <p>Output will appear here</p>
              </div>
            )}
            <textarea
              className="markdown-output"
              value={markdown}
              readOnly
              placeholder=""
              ref={textAreaRef}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
