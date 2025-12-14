import React, { useState } from 'react';
import { Upload, FileText, Camera, Play, ArrowRight, Zap, Code, RotateCcw } from 'lucide-react';
import AgentWorkflow from './components/AgentWorkflow';
import CodeDisplay from './components/CodeDisplay';
import ChatPanel from './components/ChatPanel';
import { AgentStatus, ProcessingState, GeneratedResult } from './types';
import * as geminiService from './services/geminiService';

const INITIAL_STEPS = [
  { id: '1', name: 'Vision Agent', description: 'Visual Extraction (Gemini 2.5 Flash)', status: 'pending', modelUsed: 'gemini-2.5-flash', icon: 'eye', logs: [] },
  { id: '2', name: 'Architect Agent', description: 'System Design (Gemini 3 Pro + Thinking)', status: 'pending', modelUsed: 'gemini-3-pro-preview', icon: 'brain', logs: [] },
  { id: '3', name: 'Reviewer Agent', description: 'Library Check (Search Grounding)', status: 'pending', modelUsed: 'gemini-2.5-flash', icon: 'search', logs: [] },
  { id: '4', name: 'Coder Agent', description: 'Implementation (Gemini 3 Pro)', status: 'pending', modelUsed: 'gemini-3-pro-preview', icon: 'code', logs: [] },
] as const;

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [state, setState] = useState<ProcessingState>({
    status: AgentStatus.IDLE,
    currentStepIndex: -1,
    steps: JSON.parse(JSON.stringify(INITIAL_STEPS)),
  });
  const [result, setResult] = useState<GeneratedResult | null>(null);
  const [showChat, setShowChat] = useState(true);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result as string);
      reader.readAsDataURL(selectedFile);
      // Reset state on new file
      setState({ status: AgentStatus.IDLE, currentStepIndex: -1, steps: JSON.parse(JSON.stringify(INITIAL_STEPS)) });
      setResult(null);
    }
  };

  const updateStep = (index: number, status: 'active' | 'completed' | 'error', log?: string) => {
    setState(prev => {
      const newSteps = [...prev.steps];
      newSteps[index].status = status;
      if (log) newSteps[index].logs.push(log);
      return { ...prev, steps: newSteps, currentStepIndex: status === 'active' ? index : prev.currentStepIndex };
    });
  };

  const runAgents = async () => {
    if (!previewUrl || !file) return;

    // Remove Data URL prefix for API
    const base64Data = previewUrl.split(',')[1];
    const mimeType = file.type;

    // Reset workflow visuals before starting if we are in an error or completed state
    if (state.status === AgentStatus.ERROR || state.status === AgentStatus.COMPLETED) {
       setState(prev => ({
         status: AgentStatus.IDLE,
         currentStepIndex: -1,
         steps: JSON.parse(JSON.stringify(INITIAL_STEPS)),
         error: undefined
       }));
       setResult(null);
    }

    try {
      // --- STEP 1: VISION AGENT ---
      // Explicitly set logs for step 0 manually to ensure UI updates immediately
      setState(prev => {
          const steps = [...prev.steps];
          steps[0].status = 'active';
          steps[0].logs = ['Ingesting visual data...'];
          return { ...prev, status: AgentStatus.ANALYZING_VISUALS, steps, currentStepIndex: 0 };
      });
      
      const analysis = await geminiService.analyzePaperVisuals(base64Data, mimeType);
      updateStep(0, 'completed', 'Visual analysis complete.');
      
      // --- STEP 2: ARCHITECT AGENT ---
      updateStep(1, 'active', 'Designing class hierarchy (Thinking)...');
      setState(prev => ({ ...prev, status: AgentStatus.PLANNING_ARCHITECTURE }));
      
      const plan = await geminiService.planArchitecture(analysis);
      updateStep(1, 'completed', 'Architecture plan finalized.');

      // --- STEP 3: REVIEWER AGENT ---
      updateStep(2, 'active', 'Verifying libraries via Google Search...');
      setState(prev => ({ ...prev, status: AgentStatus.REVIEWING_DEPENDENCIES }));
      
      const { review, links } = await geminiService.reviewDependencies(plan);
      updateStep(2, 'completed', `Verified ${links.length} external references.`);

      // --- STEP 4: CODER AGENT ---
      updateStep(3, 'active', 'Synthesizing Python code...');
      setState(prev => ({ ...prev, status: AgentStatus.GENERATING_CODE }));
      
      const code = await geminiService.generatePythonCode(plan, review);
      updateStep(3, 'completed', 'Code generation successful.');

      setResult({
        code,
        explanation: analysis,
        architecturePlan: plan,
        groundingLinks: links
      });
      
      setState(prev => ({ ...prev, status: AgentStatus.COMPLETED }));

    } catch (error) {
      console.error("Agent Workflow Failed:", error);
      
      // Find the active step to mark it as error
      const idx = state.currentStepIndex === -1 ? 0 : state.currentStepIndex;
      
      // Update step UI and GLOBAL STATUS
      setState(prev => {
        const newSteps = [...prev.steps];
        newSteps[idx].status = 'error';
        newSteps[idx].logs.push('Operation failed.');
        
        return { 
            ...prev, 
            steps: newSteps,
            status: AgentStatus.ERROR, // Critical: Update global status so button unlocks
            error: error instanceof Error ? error.message : 'An unexpected error occurred during processing.' 
        };
      });
    }
  };

  // Prepare context for the chat bot
  const chatContext = result 
    ? `=== VISUAL ANALYSIS OF PAPER ===\n${result.explanation}\n\n=== ARCHITECTURE PLAN ===\n${result.architecturePlan}\n\n=== GENERATED PYTHON CODE ===\n${result.code}` 
    : undefined;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-950 text-gray-200">
      {/* LEFT PANEL: INPUT & WORKFLOW */}
      <div className="w-1/3 min-w-[400px] flex flex-col border-r border-gray-800">
        <header className="p-6 border-b border-gray-800 bg-gray-900/50">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent flex items-center gap-2">
            <Zap className="text-cyan-400 fill-current" />
            Paper2Code
          </h1>
          <p className="text-gray-500 text-sm mt-1">Multi-Agent Research Implementation System</p>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* File Upload Area */}
          <div className="bg-gray-850 p-6 rounded-xl border border-dashed border-gray-700 hover:border-cyan-500 transition-colors relative group">
            <input 
              type="file" 
              accept="image/*,application/pdf"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className="flex flex-col items-center justify-center text-center space-y-3">
              {previewUrl ? (
                 file?.type.startsWith('image/') ? (
                   <img src={previewUrl} alt="Preview" className="max-h-48 rounded shadow-lg object-contain" />
                 ) : (
                    <div className="flex flex-col items-center p-8 bg-gray-800 rounded">
                        <FileText className="w-12 h-12 text-gray-400 mb-2" />
                        <span className="text-sm font-mono">{file?.name}</span>
                    </div>
                 )
              ) : (
                <>
                  <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center group-hover:bg-gray-700 transition-colors">
                    <Upload className="w-6 h-6 text-gray-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">Upload Research Paper</p>
                    <p className="text-sm text-gray-500">Support for PDF or Images</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={runAgents}
            disabled={!file || (state.status !== AgentStatus.IDLE && state.status !== AgentStatus.ERROR && state.status !== AgentStatus.COMPLETED)}
            className={`w-full py-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
              !file 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : (state.status === AgentStatus.IDLE || state.status === AgentStatus.ERROR || state.status === AgentStatus.COMPLETED)
                  ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-900/50'
                  : 'bg-gray-800 text-gray-400 cursor-wait'
            }`}
          >
            {state.status === AgentStatus.IDLE ? (
              <>
                <Play className="w-5 h-5 fill-current" />
                Start Agent Swarm
              </>
            ) : state.status === AgentStatus.ERROR ? (
              <>
                <RotateCcw className="w-5 h-5" />
                Retry
              </>
            ) : state.status === AgentStatus.COMPLETED ? (
              <>
                <Play className="w-5 h-5 fill-current" />
                Run Again
              </>
            ) : (
              'Processing...'
            )}
          </button>

          {/* Agent Visualization */}
          <AgentWorkflow state={state} />
        </div>
      </div>

      {/* CENTER PANEL: RESULT */}
      <div className="flex-1 flex flex-col bg-gray-900/30 relative">
        {result ? (
          <div className="h-full p-6">
            <CodeDisplay result={result} />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-600 p-12 text-center opacity-50">
            <div className="w-24 h-24 rounded-full bg-gray-900 border border-gray-800 flex items-center justify-center mb-6">
              <Code className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-medium text-gray-400 mb-2">Ready to Code</h3>
            <p className="max-w-md">Upload a paper to let the Multi-Agent system analyze, plan, verify, and implement the algorithms in Python.</p>
          </div>
        )}
      </div>

      {/* RIGHT PANEL: CHAT (Collapsible) */}
      <div className={`transition-all duration-300 border-l border-gray-800 ${showChat ? 'w-[350px]' : 'w-0 overflow-hidden'}`}>
        <ChatPanel context={chatContext} />
      </div>

      {/* Chat Toggle */}
      {!showChat && (
        <button 
          onClick={() => setShowChat(true)}
          className="absolute top-6 right-6 p-2 bg-gray-800 rounded-full shadow-lg border border-gray-700 hover:bg-gray-700 text-cyan-400"
        >
          <ArrowRight className="w-5 h-5 rotate-180" />
        </button>
      )}
      {showChat && (
          <button 
          onClick={() => setShowChat(false)}
          className="absolute top-6 right-[360px] p-2 bg-gray-800 rounded-full shadow-lg border border-gray-700 hover:bg-gray-700 text-gray-400 z-10"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

export default App;