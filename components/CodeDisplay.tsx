import React, { useState } from 'react';
import { GeneratedResult } from '../types';
import { Copy, Check, ExternalLink, FileText, LayoutTemplate } from 'lucide-react';

interface CodeDisplayProps {
  result: GeneratedResult;
}

const CodeDisplay: React.FC<CodeDisplayProps> = ({ result }) => {
  const [activeTab, setActiveTab] = useState<'code' | 'plan'>('code');
  const [copied, setCopied] = useState(false);

  const cleanCode = (raw: string) => {
    return raw.replace(/```python/g, '').replace(/```/g, '').trim();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(cleanCode(result.code));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gray-850 rounded-xl border border-gray-700 shadow-xl overflow-hidden h-full flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-700">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('code')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
              activeTab === 'code' ? 'bg-cyan-900/50 text-cyan-300 border border-cyan-800' : 'text-gray-400 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            Implementation
          </button>
          <button
            onClick={() => setActiveTab('plan')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
              activeTab === 'plan' ? 'bg-cyan-900/50 text-cyan-300 border border-cyan-800' : 'text-gray-400 hover:text-white'
            }`}
          >
            <LayoutTemplate className="w-4 h-4" />
            Architecture Plan
          </button>
        </div>
        
        {activeTab === 'code' && (
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs border border-gray-700 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Code'}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 font-mono text-sm">
        {activeTab === 'code' ? (
          <pre className="text-gray-300 leading-relaxed">
            <code className="language-python">{cleanCode(result.code)}</code>
          </pre>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none text-gray-300 whitespace-pre-wrap">
            {result.architecturePlan}
          </div>
        )}
      </div>

      {/* Grounding / Search Results Footer */}
      {result.groundingLinks && result.groundingLinks.length > 0 && (
        <div className="bg-gray-900/80 border-t border-gray-700 p-3">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 font-semibold">Verified Resources</p>
          <div className="flex flex-wrap gap-2">
            {result.groundingLinks.map((link, idx) => (
              <a
                key={idx}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 bg-cyan-950/30 px-2 py-1 rounded border border-cyan-900/50 hover:border-cyan-700 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                {link.title}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CodeDisplay;