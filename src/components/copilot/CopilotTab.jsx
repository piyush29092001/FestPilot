import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  CheckCircle2, 
  Bot, 
  User, 
  RotateCcw, 
  AlertCircle, 
  RefreshCw,
  Cpu,
  Layers,
  Database,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Check
} from 'lucide-react';
import { useGrowth } from '../../context/GrowthContext';
import { assembleCopilotContext, checkDatasetCapability } from '../../utils/analyticalEngine';
import MarkdownMessage from './MarkdownMessage';
import ActionCard from './ActionCard';

export default function CopilotTab() {
  const growthState = useGrowth();
  const { 
    campaigns, 
    summaryMetrics, 
    tasks, 
    addTask, 
    activeTarget,
    isPlanningMode
  } = growthState;

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [activeModel, setActiveModel] = useState('Gemini 3.5 Flash-Lite');
  const [addedTaskIds, setAddedTaskIds] = useState(new Set());
  const [notification, setNotification] = useState(null);

  // Initial welcome message grounded in verified dataset
  const [messages, setMessages] = useState([
    {
      id: 'msg-init',
      sender: 'assistant',
      text: `Hello! I am your **FestPilot AI Growth Copilot**, an Associate Product Manager copilot grounded directly in your audited CampusFest 2025 dataset and live planning assumptions.

### Current Operating Snapshot:
* **Unique External Attendees:** **${summaryMetrics.totalUniqueExternalAttendees.toLocaleString()}** (1,925 pre-registered + 125 walk-ins).
* **Attendance Goal:** **${activeTarget.uniqueExternalVisitorsGoal.toLocaleString()}** (${activeTarget.targetVersion}) • Shortfall: **${(activeTarget.uniqueExternalVisitorsGoal - summaryMetrics.totalUniqueExternalAttendees).toLocaleString()} attendees**.
* **Total Marketing Spend:** **₹${summaryMetrics.totalSpend.toLocaleString()}** across 7 campaigns • Blended CAC: **₹${summaryMetrics.blendedCac}**.
* **Pre-Registered Show-Up Rate:** **68.75%** • Blended Ratio: **73.21%** (Walk-in show-up rate: N/A).

How can I help you diagnose bottlenecks, model budget shifts, evaluate experiments, or create execution tasks today?`,
      actionProposal: null
    }
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Suggested analytical prompts matching assignment requirements
  const suggestedQuestions = [
    {
      label: 'Why did we miss our attendance target?',
      query: 'Why did we miss our attendance target?'
    },
    {
      label: 'How should we reallocate our budget?',
      query: 'How should we reallocate our budget to maximize unique external attendees?'
    },
    {
      label: 'Compare Paid Social vs College Partnerships',
      query: 'Compare Paid Social and College Partnerships in terms of CAC and show-up rate.'
    },
    {
      label: 'What happens if I move ₹35k from Paid Social to Partnerships?',
      query: 'What happens if I move ₹35,000 from Paid Social to College Partnerships?'
    },
    {
      label: 'Create an action item for College Partnerships',
      query: 'Create an action item for the college partnerships owner.'
    },
    {
      label: 'Which campaign has the highest no-show rate?',
      query: 'Which campaign has the highest no-show rate?'
    },
    {
      label: 'What is the Instagram story engagement rate?',
      query: 'What is the Instagram story engagement rate?'
    }
  ];

  // Send message to server-side Gemini Copilot
  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    setErrorMessage(null);

    const userMessageId = 'msg-' + Date.now();
    const newUserMsg = {
      id: userMessageId,
      sender: 'user',
      text: query,
      actionProposal: null
    };

    const updatedHistory = [...messages, newUserMsg];
    setMessages(updatedHistory);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Assemble full live application context
      const contextPayload = assembleCopilotContext(growthState);

      // Format conversation messages for server endpoint
      const formattedMessages = updatedHistory
        .filter(m => m.id !== 'msg-init') // exclude initial greeting from prompt tokens
        .map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          text: m.text
        }));

      // Call secure server-side endpoint
      const response = await fetch('/api/copilot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: formattedMessages.length > 0 ? formattedMessages : [{ role: 'user', text: query }],
          context: contextPayload
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || `Server returned status ${response.status}`);
      }

      if (data.model) {
        setActiveModel(data.model);
      }

      // Add AI response to history
      setMessages(prev => [
        ...prev,
        {
          id: 'msg-' + Date.now(),
          sender: 'assistant',
          text: data.text || 'Analysis completed.',
          actionProposal: data.actionProposal || null,
          model: data.model
        }
      ]);
    } catch (err) {
      console.error('Copilot request failed:', err);
      setErrorMessage({
        text: err.message || 'Failed to connect to AI Copilot service.',
        queryToRetry: query
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle task approval from Action Card
  const handleApproveAction = (taskData) => {
    if (!taskData) return;

    // Prevent duplicate creation
    if (addedTaskIds.has(taskData.id)) {
      setNotification({ type: 'info', text: 'This task has already been added to your Task Board.' });
      return;
    }

    // Call GrowthContext addTask
    addTask({
      id: taskData.id,
      title: taskData.title,
      description: taskData.description,
      campaignId: taskData.campaignId || 'C04',
      campaignName: taskData.campaignName || 'College Partnerships',
      owner: taskData.owner || 'Meera Iyer',
      priority: taskData.priority || 'High',
      status: 'To Do',
      deadline: taskData.deadline || '2025-05-15',
      impact: taskData.impact || taskData.expectedImpact || 'High'
    });

    setAddedTaskIds(prev => new Set(prev).add(taskData.id));

    setNotification({
      type: 'success',
      text: `Task "${taskData.title}" created successfully in Task Manager!`
    });

    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Clear conversation
  const handleClearHistory = () => {
    setMessages([
      {
        id: 'msg-init-' + Date.now(),
        sender: 'assistant',
        text: `Conversation cleared. I am grounded in your **${summaryMetrics.totalUniqueExternalAttendees.toLocaleString()} external attendees** and **₹${summaryMetrics.totalSpend.toLocaleString()}** marketing budget. What would you like to analyze?`,
        actionProposal: null
      }
    ]);
    setErrorMessage(null);
  };

  return (
    <div className="space-y-4">
      {/* Header and Telemetry Bar */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">AI Growth Copilot</h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Grounded & Live
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-slate-100 text-slate-600 border border-slate-200">
                  <Cpu className="w-3 h-3 text-indigo-500" />
                  {activeModel}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Connected to server-side Gemini API with audited grounding across 483 daily records, 8 campaigns, and 2,050 verified attendees.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClearHistory}
              className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
              title="Reset conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Chat</span>
            </button>
          </div>
        </div>

        {/* Live Grounding Status Banner */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-slate-700 font-medium">
              <Database className="w-3.5 h-3.5 text-indigo-600" />
              Data Context:
            </span>
            <span>2,050 Attendees (1,925 Pre-Reg + 125 Walk-In)</span>
            <span>•</span>
            <span>₹274,000 Spend</span>
            <span>•</span>
            <span>True Show-Up: 68.75%</span>
            <span>•</span>
            <span className="font-semibold text-indigo-600">{isPlanningMode ? 'Planning Mode Active' : 'Historical Mode'}</span>
          </div>

          <div className="flex items-center gap-1 text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Deterministic Math Guardrails Active</span>
          </div>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className={`p-3 rounded-lg text-xs flex items-center justify-between shadow-sm transition-all ${
          notification.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
            : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
        }`}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="font-medium">{notification.text}</span>
          </div>
          <button 
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            ×
          </button>
        </div>
      )}

      {/* Main Chat Area */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-xs overflow-hidden flex flex-col h-[580px]">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-3 text-xs ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] rounded-xl p-3.5 space-y-2 ${
                msg.sender === 'user' 
                  ? 'bg-indigo-600 text-white shadow-xs' 
                  : 'bg-slate-50 border border-slate-200/80 text-slate-800'
              }`}>
                {/* Message Content */}
                <MarkdownMessage content={msg.text} isUser={msg.sender === 'user'} />

                {/* Structured Interactive Action Card */}
                {msg.actionProposal && (
                  <ActionCard
                    proposal={msg.actionProposal}
                    onApprove={handleApproveAction}
                    onDismiss={() => {}}
                    isAdded={addedTaskIds.has(msg.actionProposal.id)}
                    campaigns={campaigns}
                  />
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-3 text-xs justify-start items-center">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-600 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span className="font-medium text-xs">Querying verified dataset & analyzing with {activeModel}...</span>
              </div>
            </div>
          )}

          {/* Error Message with Retry */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                <div>
                  <div className="font-bold">Request Failed</div>
                  <p className="mt-0.5 text-rose-700">{errorMessage.text}</p>
                </div>
              </div>
              <button
                onClick={() => handleSendMessage(errorMessage.queryToRetry)}
                className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-medium text-xs flex items-center gap-1 flex-shrink-0 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Analytical Suggestions */}
        <div className="px-3.5 py-2.5 border-t border-slate-100 bg-slate-50/70 flex items-center gap-2 overflow-x-auto">
          <span className="text-[10px] uppercase font-bold text-slate-400 whitespace-nowrap flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            Suggested:
          </span>
          {suggestedQuestions.map((sq, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(sq.query)}
              disabled={isLoading}
              className="px-2.5 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 border border-slate-200 rounded-full text-[11px] text-slate-600 whitespace-nowrap transition-colors disabled:opacity-50"
            >
              {sq.label}
            </button>
          ))}
        </div>

        {/* Message Input Bar */}
        <div className="p-3 border-t border-slate-200 bg-white">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask FestPilot Copilot about funnel metrics, CAC, reallocation, or task creation..."
              disabled={isLoading}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
