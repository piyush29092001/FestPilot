import React, { useState } from 'react';
import { GrowthProvider } from './context/GrowthContext';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import OverviewTab from './components/overview/OverviewTab';
import FunnelTab from './components/funnel/FunnelTab';
import CampaignsTab from './components/campaigns/CampaignsTab';
import BudgetPlannerTab from './components/budget/BudgetPlannerTab';
import TasksTab from './components/tasks/TasksTab';
import ExperimentsTab from './components/experiments/ExperimentsTab';
import CopilotTab from './components/copilot/CopilotTab';
import DataExplorerTab from './components/explorer/DataExplorerTab';

function MainApp() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans antialiased text-slate-900">
      {/* Dark Navy Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header Bar */}
        <Header />

        {/* Scrollable Viewport */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'overview' && <OverviewTab />}
            {activeTab === 'funnel' && <FunnelTab />}
            {activeTab === 'campaigns' && <CampaignsTab />}
            {activeTab === 'budget' && <BudgetPlannerTab />}
            {activeTab === 'tasks' && <TasksTab />}
            {activeTab === 'experiments' && <ExperimentsTab />}
            {activeTab === 'copilot' && <CopilotTab />}
            {activeTab === 'explorer' && <DataExplorerTab />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <GrowthProvider>
      <MainApp />
    </GrowthProvider>
  );
}
