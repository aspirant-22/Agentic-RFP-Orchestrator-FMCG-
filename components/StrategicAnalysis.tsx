
import React from 'react';
import { StrategicInsights } from '../types';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ReferenceLine } from 'recharts';
import { Target, TrendingUp, Users, AlertOctagon, ArrowRight } from 'lucide-react';

interface StrategicAnalysisProps {
  insights: StrategicInsights;
}

const StrategicAnalysis: React.FC<StrategicAnalysisProps> = ({ insights }) => {
  if (!insights) return null;

  const { goNoGoScore, profitability, competitorAnalysis, gapAnalysis } = insights;

  // Gauge Data
  const gaugeData = [
    { name: 'Score', value: goNoGoScore.totalScore },
    { name: 'Remaining', value: 100 - goNoGoScore.totalScore }
  ];

  // Profit Breakdown Data
  const breakdownData = [
    { name: 'Material', value: profitability.breakdown.material, fill: '#3b82f6' },
    { name: 'Services', value: profitability.breakdown.services, fill: '#8b5cf6' },
    { name: 'New SKU Risk', value: profitability.breakdown.newSkuRisk, fill: '#ef4444' },
  ];

  // Competitor Data
  const compData = [
    { name: 'Competitor Low', price: competitorAnalysis.predictedCompetitorRangeLow },
    { name: 'Our Bid', price: competitorAnalysis.ourBid },
    { name: 'Competitor High', price: competitorAnalysis.predictedCompetitorRangeHigh },
  ];

  return (
    <div className="space-y-6">
       <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
        <span className="bg-indigo-100 text-indigo-600 p-1.5 rounded-lg">
          <Target className="w-5 h-5" />
        </span>
        Strategic Analysis & Recommendations
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* 1. Go/No-Go Scorecard */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 flex flex-col items-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"></div>
          <h4 className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-4">Bid Recommendation Score</h4>
          
          <div className="h-40 w-full relative">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={gaugeData}
                   cx="50%"
                   cy="80%"
                   startAngle={180}
                   endAngle={0}
                   innerRadius={60}
                   outerRadius={80}
                   dataKey="value"
                   stroke="none"
                 >
                   <Cell fill={goNoGoScore.totalScore > 75 ? '#22c55e' : goNoGoScore.totalScore > 50 ? '#eab308' : '#ef4444'} />
                   <Cell fill="#f1f5f9" />
                 </Pie>
               </PieChart>
             </ResponsiveContainer>
             <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
                <span className={`text-4xl font-black ${goNoGoScore.totalScore > 75 ? 'text-green-600' : goNoGoScore.totalScore > 50 ? 'text-amber-500' : 'text-red-500'}`}>
                    {goNoGoScore.totalScore}
                </span>
                <span className="text-slate-400 text-xs font-medium">/ 100</span>
             </div>
          </div>

          <div className={`mt-4 px-4 py-1.5 rounded-full text-sm font-bold border ${
             goNoGoScore.recommendation === 'GO' ? 'bg-green-50 text-green-700 border-green-200' :
             goNoGoScore.recommendation === 'NO-GO' ? 'bg-red-50 text-red-700 border-red-200' :
             'bg-amber-50 text-amber-700 border-amber-200'
          }`}>
             {goNoGoScore.recommendation}
          </div>
          
          <div className="w-full mt-6 space-y-2">
             <div className="flex justify-between text-xs">
                <span className="text-slate-500">Technical Fit</span>
                <span className="font-mono font-semibold">{Math.round(goNoGoScore.technicalFit)}/100</span>
             </div>
             <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-400" style={{ width: `${goNoGoScore.technicalFit}%` }}></div>
             </div>
             
             <div className="flex justify-between text-xs pt-1">
                <span className="text-slate-500">Financial Viability</span>
                <span className="font-mono font-semibold">{Math.round(goNoGoScore.financialViability)}/100</span>
             </div>
             <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-400" style={{ width: `${goNoGoScore.financialViability}%` }}></div>
             </div>
          </div>
        </div>

        {/* 2. Profitability & Deviation */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 flex flex-col">
            <h4 className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Profit Forecast
            </h4>
            
            <div className="flex items-end gap-2 mb-6">
                <span className="text-3xl font-bold text-slate-800">
                    {(profitability.estimatedMarginPercent * 100).toFixed(1)}%
                </span>
                <span className="text-sm text-slate-400 mb-1">Proj. Margin</span>
            </div>

            <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                         <Pie
                            data={breakdownData}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={60}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                         >
                            {breakdownData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                         </Pie>
                         <Tooltip formatter={(value: number) => `₹${(value/100000).toFixed(1)} L`} />
                         <Legend iconSize={8} wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            
            {profitability.breakdown.newSkuRisk > 0 && (
                <div className="mt-4 bg-red-50 border border-red-100 rounded-lg p-3 flex items-start gap-2">
                    <AlertOctagon className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                    <div className="text-xs text-red-700">
                        <span className="font-bold">High Risk:</span> Includes ₹{profitability.breakdown.newSkuRisk.toLocaleString()} for New SKU/NRE development.
                    </div>
                </div>
            )}
        </div>

        {/* 3. Competitor Analysis */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 flex flex-col">
             <h4 className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                <Users className="w-4 h-4" /> Competitor Benchmarking
            </h4>

            <div className="flex-1 min-h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={compData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 10}} />
                        <Tooltip 
                            formatter={(value: number) => `₹${(value/10000000).toFixed(2)} Cr`}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="price" barSize={20} radius={[0, 4, 4, 0]}>
                            {compData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.name === 'Our Bid' ? '#3b82f6' : '#cbd5e1'} />
                            ))}
                        </Bar>
                        <ReferenceLine x={competitorAnalysis.ourBid} stroke="red" strokeDasharray="3 3" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-4 flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="text-xs text-slate-500">Market Position</div>
                <div className={`text-sm font-bold ${
                    competitorAnalysis.marketPosition === 'Aggressive' ? 'text-green-600' :
                    competitorAnalysis.marketPosition === 'Premium' ? 'text-purple-600' : 'text-blue-600'
                }`}>
                    {competitorAnalysis.marketPosition}
                </div>
            </div>
        </div>

        {/* 4. Product Gap Analysis (Full Width) */}
        {gapAnalysis.length > 0 && (
            <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-amber-50/50 flex justify-between items-center">
                    <h4 className="text-amber-800 text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                        <AlertOctagon className="w-4 h-4 text-amber-600" />
                        Knowledge Hub: Product Gap Analysis
                    </h4>
                    <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full font-bold">
                        {gapAnalysis.length} New SKUs Needed
                    </span>
                </div>
                
                <table className="w-full text-sm text-left text-slate-600">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-50/50">
                        <tr>
                            <th className="px-6 py-3">Missing Spec / Requirement</th>
                            <th className="px-6 py-3">Vol. Lost</th>
                            <th className="px-6 py-3">Est. Dev Cost</th>
                            <th className="px-6 py-3">Impact</th>
                            <th className="px-6 py-3">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {gapAnalysis.map((gap, i) => (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-3 font-medium text-slate-800">{gap.missingSpec}</td>
                                <td className="px-6 py-3 font-mono">{gap.quantityLost.toLocaleString()}</td>
                                <td className="px-6 py-3 font-mono text-red-600">₹{gap.estimatedDevCost.toLocaleString()}</td>
                                <td className="px-6 py-3">
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                        gap.impact === 'High' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                                    }`}>
                                        {gap.impact}
                                    </span>
                                </td>
                                <td className="px-6 py-3">
                                    <button className="text-xs text-blue-600 font-semibold hover:text-blue-800 flex items-center gap-1">
                                        Send to R&D <ArrowRight className="w-3 h-3" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}

      </div>
    </div>
  );
};

export default StrategicAnalysis;
