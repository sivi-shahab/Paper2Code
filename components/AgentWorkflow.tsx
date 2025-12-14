import React from 'react';
import { ProcessingState, AgentStep } from '../types';
import { Bot, Eye, Brain, Code, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

interface AgentWorkflowProps {
  state: ProcessingState;
}

const AgentWorkflow: React.FC<AgentWorkflowProps> = ({ state }) => {
  const getIcon = (iconName: string, status: string) => {
    const className = `w-5 h-5 ${status === 'active' ? 'animate-pulse text-cyan-400' : status === 'completed' ? 'text-green-400' : 'text-gray-500'}`;
    
    switch (iconName) {
      case 'eye': return <Eye className={className} />;
      case 'brain': return <Brain className={className} />;
      case 'search': return <CheckCircle className={className} />;
      case 'code': return <Code className={className} />;
      default: return <Bot className={className} />;
    }
  };

  return (
    <div className="bg-gray-850 rounded-xl p-6 border border-gray-700 shadow-xl">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
        <Bot className="text-cyan-450" />
        Multi-Agent Orchestration
      </h2>

      <div className="space-y-6">
        {state.steps.map((step, index) => (
          <div key={step.id} className="relative pl-8">
            {/* Timeline Line */}
            {index !== state.steps.length - 1 && (
              <div className={`absolute left-2.5 top-8 w-0.5 h-full -ml-px ${step.status === 'completed' ? 'bg-cyan-900' : 'bg-gray-800'}`} />
            )}
            
            <div className={`absolute left-0 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-gray-900 ${
              step.status === 'active' ? 'border-cyan-400 shadow-[0_0_10px_rgba(11,197,234,0.3)]' : 
              step.status === 'completed' ? 'border-green-500 bg-green-900/20' : 
              'border-gray-700'
            }`}>
              {step.status === 'active' && <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse-fast" />}
              {step.status === 'completed' && <div className="w-2 h-2 bg-green-500 rounded-full" />}
            </div>

            <div className={`transition-all duration-300 ${step.status === 'pending' ? 'opacity-40 blur-[0.5px]' : 'opacity-100'}`}>
              <div className="flex items-center justify-between mb-1">
                <h3 className={`font-semibold ${step.status === 'active' ? 'text-cyan-300' : 'text-gray-200'}`}>
                  {step.name}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 border border-gray-700">
                  {step.modelUsed}
                </span>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                {getIcon(step.icon, step.status)}
                <span>{step.description}</span>
              </div>

              {/* Live Logs */}
              {step.logs.length > 0 && (
                <div className="mt-2 bg-gray-950/50 p-2 rounded text-xs font-mono text-cyan-200/80 border-l-2 border-cyan-900">
                  {step.logs.map((log, i) => (
                    <div key={i} className="animate-in fade-in slide-in-from-left-2 duration-300">
                      &gt; {log}
                    </div>
                  ))}
                  {step.status === 'active' && (
                    <div className="flex items-center gap-1 mt-1 text-cyan-500/50">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Processing...
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {state.error && (
        <div className="mt-6 p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-200 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}
    </div>
  );
};

export default AgentWorkflow;