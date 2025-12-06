import React, { useEffect, useRef } from 'react';
import { LogMessage, AgentRole } from '../types';
import { Brain, Briefcase, Settings, DollarSign, Terminal } from 'lucide-react';

interface LogStreamProps {
  logs: LogMessage[];
}

const LogStream: React.FC<LogStreamProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getIcon = (role: AgentRole) => {
    switch (role) {
      case AgentRole.SALES: return <Briefcase className="w-4 h-4 text-emerald-500" />;
      case AgentRole.MAIN: return <Brain className="w-4 h-4 text-blue-500" />;
      case AgentRole.TECHNICAL: return <Settings className="w-4 h-4 text-orange-500" />;
      case AgentRole.PRICING: return <DollarSign className="w-4 h-4 text-green-600" />;
      default: return <Terminal className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-700 flex flex-col h-[400px]">
      <div className="p-3 border-b border-slate-700 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-red-500"></div>
        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
        <div className="w-3 h-3 rounded-full bg-green-500"></div>
        <span className="text-slate-400 text-xs ml-2 font-mono">system_logs.log</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-sm">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 animate-fade-in">
            <span className="text-slate-500 shrink-0">
              {log.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
            <div className="flex items-start gap-2">
              <span className="mt-0.5">{getIcon(log.role)}</span>
              <div>
                <span className={`font-bold mr-2 ${
                  log.role === AgentRole.MAIN ? 'text-blue-400' :
                  log.role === AgentRole.SALES ? 'text-emerald-400' :
                  log.role === AgentRole.TECHNICAL ? 'text-orange-400' : 'text-green-400'
                }`}>
                  [{log.role}]:
                </span>
                <span className="text-slate-300">{log.message}</span>
              </div>
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-slate-600 italic">Waiting for system start...</div>
        )}
      </div>
    </div>
  );
};

export default LogStream;