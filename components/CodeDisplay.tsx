import React, { useState, useEffect, useRef } from 'react';
import { GeneratedResult } from '../types';
import { Copy, Check, ExternalLink, FileCode, LayoutTemplate, Terminal, Info, Workflow } from 'lucide-react';
import mermaid from 'mermaid';

// Declaration to satisfy TypeScript since Prism is loaded via CDN
declare const Prism: any;

interface CodeDisplayProps {
  result: GeneratedResult;
}

const CodeDisplay: React.FC<CodeDisplayProps> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'code' | 'flow' | 'plan' | 'structure'>('code');
  const [copied, setCopied] = useState(false);
  const [filename, setFilename] = useState('main.py');
  const [mermaidSvg, setMermaidSvg] = useState<string>('');
  const [mermaidError, setMermaidError] = useState<string | null>(null);
  
  const codeRef = useRef<HTMLElement>(null);

  const cleanCode = (raw: string) => {
    return raw.replace(/```python/g, '').replace(/```/g, '').trim();
  };

  const processedCode = cleanCode(result.code);

  // Initialize Mermaid
  useEffect(() => {
    mermaid.initialize({ 
      startOnLoad: false, 
      theme: 'dark',
      securityLevel: 'loose',
    });
  }, []);

  // Extract filename
  useEffect(() => {
    const lines = processedCode.split('\n');
    if (lines.length > 0 && lines[0].startsWith('# filename:')) {
      setFilename(lines[0].replace('# filename:', '').trim());
    } else {
      setFilename('implementation.py');
    }
  }, [processedCode]);

  // Extract and Render Mermaid
  useEffect(() => {
    const renderMermaid = async () => {
      // 1. Extract mermaid code block from plan
      const mermaidMatch = result.architecturePlan.match(/```mermaid([\s\S]*?)```/);
      const mermaidCode = mermaidMatch ? mermaidMatch[1].trim() : null;

      if (!mermaidCode) {
        setMermaidError("No flowchart data found in the architecture plan.");
        return;
      }

      try {
        setMermaidError(null);
        // 2. Render SVG
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        const { svg } = await mermaid.render(id, mermaidCode);
        setMermaidSvg(svg);
      } catch (err) {
        console.error("Mermaid Render Error:", err);
        setMermaidError("Failed to render flowchart syntax.");
      }
    };

    if (activeTab === 'flow') {
      renderMermaid();
    }
  }, [activeTab, result.architecturePlan]);

  // Trigger Prism highlight
  useEffect(() => {
    if (activeTab === 'code' && codeRef.current && typeof Prism !== 'undefined') {
      Prism.highlightElement(codeRef.current);
    }
  }, [activeTab, processedCode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(processedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderLineNumbers = (code: string) => {
    const lines = code.split('\n');
    return lines.map((_, i) => (
      <span key={i} className="line-number"></span>
    ));
  };

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] rounded-xl overflow-hidden shadow-2xl border border-[#3e3e42]">
      {/* VS Code Title Bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-[#3e3e42] select-none">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
          <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
        </div>
        <div className="text-gray-400 text-xs font-mono">{filename} — Paper2Code</div>
        <div className="w-16"></div> {/* Spacer for centering */}
      </div>

      {/* Editor Tabs */}
      <div className="flex bg-[#252526] text-sm overflow-x-auto">
        <button
          onClick={() => setActiveTab('code')}
          className={`px-4 py-2.5 flex items-center gap-2 border-r border-[#3e3e42] hover:bg-[#1e1e1e] transition-colors whitespace-nowrap ${
            activeTab === 'code' ? 'bg-[#1e1e1e] text-cyan-400 border-t-2 border-t-cyan-400' : 'text-gray-400 border-t-2 border-t-transparent'
          }`}
        >
          <FileCode className="w-4 h-4" />
          {filename}
        </button>
        <button
          onClick={() => setActiveTab('flow')}
          className={`px-4 py-2.5 flex items-center gap-2 border-r border-[#3e3e42] hover:bg-[#1e1e1e] transition-colors whitespace-nowrap ${
            activeTab === 'flow' ? 'bg-[#1e1e1e] text-green-400 border-t-2 border-t-green-400' : 'text-gray-400 border-t-2 border-t-transparent'
          }`}
        >
          <Workflow className="w-4 h-4" />
          Flowchart
        </button>
        <button
          onClick={() => setActiveTab('plan')}
          className={`px-4 py-2.5 flex items-center gap-2 border-r border-[#3e3e42] hover:bg-[#1e1e1e] transition-colors whitespace-nowrap ${
            activeTab === 'plan' ? 'bg-[#1e1e1e] text-purple-400 border-t-2 border-t-purple-400' : 'text-gray-400 border-t-2 border-t-transparent'
          }`}
        >
          <LayoutTemplate className="w-4 h-4" />
          Architecture Plan
        </button>
         <button
          onClick={() => setActiveTab('structure')}
          className={`px-4 py-2.5 flex items-center gap-2 border-r border-[#3e3e42] hover:bg-[#1e1e1e] transition-colors whitespace-nowrap ${
            activeTab === 'structure' ? 'bg-[#1e1e1e] text-yellow-400 border-t-2 border-t-yellow-400' : 'text-gray-400 border-t-2 border-t-transparent'
          }`}
        >
          <Info className="w-4 h-4" />
          Explanation
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative group bg-[#1e1e1e]">
        
        {/* Code View */}
        {activeTab === 'code' && (
          <div className="relative h-full overflow-auto bg-[#1e1e1e]">
            {/* Copy Button (Floating) */}
            <button
              onClick={handleCopy}
              className="absolute top-4 right-6 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#333333] hover:bg-[#444444] text-gray-300 text-xs border border-[#3e3e42] transition-all opacity-0 group-hover:opacity-100"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>

            <div className="flex min-h-full">
              {/* Line Numbers Column */}
              <div className="bg-[#1e1e1e] text-[#858585] text-right py-4 pr-4 pl-2 select-none border-r border-[#3e3e42] font-mono text-[14px] leading-[1.5]">
                 {renderLineNumbers(processedCode)}
              </div>
              
              {/* Code Content */}
              <pre className="language-python flex-1 !bg-[#1e1e1e] !m-0 !p-4 !overflow-visible">
                <code ref={codeRef} className="language-python !text-sm !font-mono">
                  {processedCode}
                </code>
              </pre>
            </div>
          </div>
        )}

        {/* Flowchart View */}
        {activeTab === 'flow' && (
          <div className="h-full overflow-auto p-8 bg-[#1e1e1e] flex flex-col items-center">
            <h2 className="text-xl font-bold text-green-400 mb-6 flex items-center gap-2 self-start">
                 <Workflow className="w-6 h-6" />
                 Logic Flow
            </h2>
            <div className="w-full h-full flex items-center justify-center bg-[#252526] rounded-lg border border-[#3e3e42] p-6 overflow-auto">
               {mermaidError ? (
                  <div className="text-red-400 text-sm font-mono flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    {mermaidError}
                  </div>
               ) : mermaidSvg ? (
                  <div 
                    dangerouslySetInnerHTML={{ __html: mermaidSvg }} 
                    className="max-w-full"
                  />
               ) : (
                  <div className="text-gray-500 animate-pulse">Rendering Flowchart...</div>
               )}
            </div>
          </div>
        )}

        {/* Plan View */}
        {activeTab === 'plan' && (
          <div className="h-full overflow-auto p-8 bg-[#1e1e1e] text-gray-300">
             <div className="prose prose-invert prose-blue max-w-none">
              <h2 className="text-xl font-bold text-purple-400 mb-4 flex items-center gap-2">
                 <LayoutTemplate className="w-6 h-6" />
                 Architecture Design
              </h2>
               <div className="whitespace-pre-wrap font-sans text-sm leading-7">
                 {result.architecturePlan.replace(/```mermaid[\s\S]*?```/g, '') /* Hide mermaid code in text view */}
               </div>
             </div>
          </div>
        )}

        {/* Structure/Explanation View */}
        {activeTab === 'structure' && (
          <div className="h-full overflow-auto p-8 bg-[#1e1e1e] text-gray-300">
            <h2 className="text-xl font-bold text-yellow-400 mb-6 flex items-center gap-2">
                 <Terminal className="w-6 h-6" />
                 Code Structure & Usage
              </h2>
            
            <div className="grid gap-6">
                <div className="bg-[#252526] p-4 rounded-lg border border-[#3e3e42]">
                    <h3 className="font-semibold text-white mb-2">How to Run</h3>
                    <div className="bg-black/30 p-3 rounded font-mono text-sm text-green-400">
                        $ python {filename}
                    </div>
                    <p className="text-sm text-gray-400 mt-2">
                        This script is self-contained. It includes a <code>if __name__ == "__main__":</code> block that automatically generates synthetic data and executes the algorithm pipeline.
                    </p>
                </div>

                 <div className="bg-[#252526] p-4 rounded-lg border border-[#3e3e42]">
                    <h3 className="font-semibold text-white mb-2">Traceability</h3>
                    <p className="text-sm text-gray-400">
                        Check the <strong>docstrings</strong> inside the code. Every class and major function includes citations referenced directly from the uploaded paper.
                    </p>
                </div>

                <div className="bg-[#252526] p-4 rounded-lg border border-[#3e3e42]">
                    <h3 className="font-semibold text-white mb-2">Visual Analysis</h3>
                    <div className="text-sm text-gray-400 whitespace-pre-wrap">
                        {result.explanation}
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer / Status Bar */}
      <div className="bg-[#007acc] text-white text-xs px-3 py-1 flex items-center gap-4 select-none">
        <div className="flex items-center gap-1">
          <Terminal className="w-3 h-3" />
          <span>Python 3.11</span>
        </div>
        <div>UTF-8</div>
        <div className="flex-1"></div>
        {result.groundingLinks && result.groundingLinks.length > 0 && (
          <div className="flex items-center gap-2">
             <span className="opacity-80">References:</span>
             {result.groundingLinks.slice(0, 3).map((link, i) => (
               <a key={i} href={link.url} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-0.5">
                 {link.title.substring(0, 15)}...
                 <ExternalLink className="w-2.5 h-2.5" />
               </a>
             ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CodeDisplay;