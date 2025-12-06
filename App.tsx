
import React, { useState, useCallback } from 'react';
import { 
  ProcessStage, 
  AgentRole, 
  LogMessage, 
  RFP, 
  ProductMatch, 
  PricingItem 
} from './types';
import * as AgentService from './services/geminiService';
import AgentVis from './components/AgentVis';
import LogStream from './components/LogStream';
import TechnicalResults from './components/TechnicalResults';
import PricingResults from './components/PricingResults';
import { Play, RotateCcw, CheckCircle2, Factory, ExternalLink, Globe, Download, Calendar } from 'lucide-react';

export default function App() {
  const [stage, setStage] = useState<ProcessStage>(ProcessStage.IDLE);
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [rfpList, setRfpList] = useState<RFP[]>([]);
  const [selectedRfp, setSelectedRfp] = useState<RFP | null>(null);
  const [techMatches, setTechMatches] = useState<ProductMatch[]>([]);
  const [pricing, setPricing] = useState<PricingItem[]>([]);

  // Helper to assign images based on project keywords
  const getProjectImage = (rfp: RFP) => {
    const text = (rfp.projectName + ' ' + rfp.requirementsSummary).toLowerCase();
    if (text.includes('solar')) return 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=1000';
    if (text.includes('metro') || text.includes('rail')) return 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&q=80&w=1000';
    if (text.includes('wind')) return 'https://images.unsplash.com/photo-1532601224476-15c79f2f7a51?auto=format&fit=crop&q=80&w=1000';
    // Default Grid/Power
    return 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=80&w=1000';
  };

  const addLog = (role: AgentRole, message: string, type: LogMessage['type'] = 'info') => {
    const newLog: LogMessage = {
      id: Math.random().toString(36).substr(2, 9),
      role,
      message,
      timestamp: new Date(),
      type
    };
    setLogs(prev => [...prev, newLog]);
  };

  const startSimulation = async () => {
    // Reset state
    setStage(ProcessStage.SALES_SCANNING);
    setLogs([]);
    setRfpList([]);
    setSelectedRfp(null);
    setTechMatches([]);
    setPricing([]);

    // 1. Sales Agent
    addLog(AgentRole.MAIN, "Initiating B2B RFP Automation Protocol...", "action");
    addLog(AgentRole.SALES, "Scanning verified tender portals (PGCIL, NTPC, GeM) for new opportunities...", "info");
    
    // Simulate slight delay for realism
    await new Promise(r => setTimeout(r, 1500));
    
    const scannedRFPs = await AgentService.salesAgentScan();
    setRfpList(scannedRFPs);
    addLog(AgentRole.SALES, `Identified ${scannedRFPs.length} potential RFPs due in < 90 days via Search Grounding.`, "success");

    if (scannedRFPs.length > 0) {
      // Auto-select the first one for the demo
      const targetRFP = scannedRFPs[0];
      setSelectedRfp(targetRFP);
      addLog(AgentRole.SALES, `Selecting High-Priority RFP: ${targetRFP.projectName} (${targetRFP.clientName})`, "action");
      
      // Move to Main Agent Analysis
      setStage(ProcessStage.MAIN_ANALYZING);
      addLog(AgentRole.MAIN, "Analyzing RFP structure and delegating tasks...", "info");
      
      const summaries = await AgentService.mainAgentSummarize(targetRFP);
      addLog(AgentRole.MAIN, "Summary created. Routing technical reqs to Tech Agent and commercial reqs to Pricing Agent.", "success");

      // Move to Technical
      setStage(ProcessStage.TECHNICAL_MATCHING);
      addLog(AgentRole.TECHNICAL, "Receiving specifications. querying Product Catalog DB...", "info");
      await new Promise(r => setTimeout(r, 1000));
      
      const matches = await AgentService.technicalAgentMatch(targetRFP);
      setTechMatches(matches);
      addLog(AgentRole.TECHNICAL, `Matched ${matches.length} items. Spec comparison matrices generated.`, "success");

      // Move to Pricing
      setStage(ProcessStage.PRICING_CALCULATING);
      addLog(AgentRole.PRICING, "Receiving technical BoM. Applying master service agreement rates...", "info");
      await new Promise(r => setTimeout(r, 1000));

      const costs = await AgentService.pricingAgentCalculate(targetRFP, matches);
      setPricing(costs);
      addLog(AgentRole.PRICING, "Total bid estimation complete.", "success");

      // Complete
      setStage(ProcessStage.COMPLETE);
      addLog(AgentRole.MAIN, "Final Proposal consolidated. Ready for Human Review.", "success");
    } else {
        addLog(AgentRole.SALES, "No relevant RFPs found. Stopping.", "error");
        setStage(ProcessStage.IDLE);
    }
  };

  const handleDownload = () => {
    // In a real app, this would generate a PDF blob
    const proposalName = selectedRfp ? `Proposal_${selectedRfp.id}.pdf` : 'Proposal.pdf';
    alert(`Downloading ${proposalName}...\n\n(This is a simulation. A real PDF would be generated here containing the Technical and Commercial tables.)`);
  };

  return (
    <div className="min-h-screen pb-20 bg-slate-50">
      {/* Header */}
      <header className="relative bg-slate-900 text-white p-6 shadow-md border-b border-slate-700 overflow-hidden">
        {/* Background Image Overlay */}
        <div 
          className="absolute inset-0 opacity-10 bg-cover bg-center pointer-events-none"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1487887235947-a955ef187fcc?q=80&w=2000')` }}
        ></div>
        
        <div className="relative max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/30">
              <Factory className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Agentic RFP Orchestrator</h1>
              <p className="text-slate-400 text-xs uppercase tracking-wider">Industrial Manufacturing Div.</p>
            </div>
          </div>
          <div className="flex gap-3">
             <button 
              onClick={startSimulation}
              disabled={stage !== ProcessStage.IDLE && stage !== ProcessStage.COMPLETE}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all ${
                stage === ProcessStage.IDLE || stage === ProcessStage.COMPLETE
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg hover:shadow-blue-500/25'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {stage === ProcessStage.COMPLETE ? <RotateCcw className="w-4 h-4"/> : <Play className="w-4 h-4"/>}
              {stage === ProcessStage.COMPLETE ? 'Reset & Run New' : 'Auto-Process RFPs'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Top Section: Visualization & Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="flex flex-col gap-6">
                 <div>
                    <h2 className="text-lg font-semibold text-slate-700 mb-4">Agent Network Activity</h2>
                    <AgentVis currentStage={stage} />
                 </div>
                 
                 {selectedRfp ? (
                     <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in flex flex-col flex-1">
                         {/* Dynamic Project Banner */}
                         <div className="h-32 w-full bg-slate-200 relative">
                             <img 
                                src={getProjectImage(selectedRfp)} 
                                alt="Project Context" 
                                className="w-full h-full object-cover"
                             />
                             <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex items-end p-6">
                                <div>
                                    <span className="inline-block px-2 py-0.5 bg-emerald-500 text-white text-[10px] font-bold rounded mb-1 shadow-sm">ACTIVE RFP</span>
                                    <h3 className="text-xl font-bold text-white leading-tight">{selectedRfp.projectName}</h3>
                                </div>
                             </div>
                         </div>
                         
                         <div className="p-6 flex-1 flex flex-col">
                             <div className="flex justify-between items-start mb-4">
                                 <div>
                                     <p className="text-sm text-slate-500 font-medium">{selectedRfp.clientName}</p>
                                 </div>
                                 <div className="flex items-center gap-1.5 text-slate-600 bg-slate-100 px-2 py-1 rounded">
                                     <Calendar className="w-4 h-4 text-slate-500" />
                                     <span className="font-mono text-sm font-bold">{selectedRfp.dueDate}</span>
                                 </div>
                             </div>

                             <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-600 mb-4 border border-slate-100">
                                 {selectedRfp.requirementsSummary}
                             </div>

                             <div className="mb-6">
                                 <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Scope Items</h4>
                                 <div className="flex flex-wrap gap-2">
                                     {selectedRfp.productsRequired.map((p, i) => (
                                         <span key={i} className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600 shadow-sm">
                                             {p.quantity}x {p.name}
                                         </span>
                                     ))}
                                 </div>
                             </div>

                             {/* Source Grounding Section */}
                             {selectedRfp.sourceUrls && selectedRfp.sourceUrls.length > 0 && (
                               <div className="mt-auto pt-4 border-t border-slate-100">
                                 <h4 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                                   <Globe className="w-3 h-3" /> Verified Sources
                                 </h4>
                                 <ul className="space-y-1">
                                   {selectedRfp.sourceUrls.map((url, i) => (
                                     <li key={i}>
                                       <a 
                                        href={url} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 truncate max-w-md group"
                                       >
                                         <ExternalLink className="w-3 h-3 flex-shrink-0 group-hover:scale-110 transition-transform" />
                                         <span className="truncate">{url}</span>
                                       </a>
                                     </li>
                                   ))}
                                 </ul>
                               </div>
                             )}
                         </div>
                     </div>
                 ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 flex items-center justify-center flex-1 h-full min-h-[300px] border-dashed">
                        <div className="text-center text-slate-400">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Factory className="w-8 h-8 text-slate-300" />
                            </div>
                            <p className="font-medium">Waiting to scan RFPs...</p>
                            <p className="text-xs mt-1">Click "Auto-Process RFPs" to begin</p>
                        </div>
                    </div>
                 )}
            </div>

            <div className="flex flex-col">
                <h2 className="text-lg font-semibold text-slate-700 mb-4">Live System Logs</h2>
                <LogStream logs={logs} />
            </div>
        </div>

        {/* Bottom Section: Results */}
        {stage >= ProcessStage.TECHNICAL_MATCHING && (
          <div className="space-y-12 animate-fade-in pb-10">
            <div className="border-t border-slate-200 pt-8">
                <TechnicalResults matches={techMatches} />
            </div>
            
            {stage >= ProcessStage.PRICING_CALCULATING && (
                 <div className="border-t border-slate-200 pt-8">
                    <PricingResults pricing={pricing} />
                 </div>
            )}

            {stage === ProcessStage.COMPLETE && (
                <div className="bg-slate-900 rounded-xl p-8 text-center animate-bounce-in relative overflow-hidden">
                     {/* Decorative bg element */}
                     <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                     
                    <div className="relative z-10">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500 mb-6 shadow-xl shadow-green-500/30">
                            <CheckCircle2 className="w-10 h-10 text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-2">RFP Response Ready</h2>
                        <p className="text-slate-400 mb-8 max-w-lg mx-auto text-lg">The agentic workflow has successfully identified, technically matched, and priced the proposal.</p>
                        <button 
                          onClick={handleDownload}
                          className="px-8 py-4 bg-white text-slate-900 font-bold rounded-lg hover:bg-slate-100 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 flex items-center justify-center gap-3 mx-auto"
                        >
                            <Download className="w-5 h-5" />
                            Download Proposal PDF
                        </button>
                    </div>
                </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
