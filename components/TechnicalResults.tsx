
import React from 'react';
import { ProductMatch } from '../types';
import { CheckCircle, AlertTriangle, ChevronRight, PackageSearch } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface TechnicalResultsProps {
  matches: ProductMatch[];
}

const TechnicalResults: React.FC<TechnicalResultsProps> = ({ matches }) => {
  if (matches.length === 0) return null;

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
        <span className="bg-orange-100 text-orange-600 p-1.5 rounded-lg">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
        </span>
        Technical SKU Matching
      </h3>

      <div className="grid grid-cols-1 gap-6">
        {matches.map((match, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-hidden relative">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Match Score Viz */}
              <div className="w-full md:w-1/4 flex flex-col items-center justify-start border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0 pr-0 md:pr-4">
                <div className="h-32 w-32 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[{ value: match.matchScore }, { value: 100 - match.matchScore }]}
                        innerRadius={25}
                        outerRadius={40}
                        startAngle={90}
                        endAngle={-270}
                        dataKey="value"
                      >
                        <Cell fill={match.matchScore > 80 ? '#22c55e' : match.matchScore > 50 ? '#eab308' : '#ef4444'} />
                        <Cell fill="#f1f5f9" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-2xl font-bold text-slate-700">{match.matchScore}%</span>
                    <span className="text-xs text-slate-500">Match</span>
                  </div>
                </div>
                <div className="mt-2 text-center">
                  {match.matchScore > 80 ? 
                    <span className="inline-flex items-center text-green-600 text-sm font-medium"><CheckCircle className="w-4 h-4 mr-1"/> High Fit</span> : 
                    <span className="inline-flex items-center text-amber-600 text-sm font-medium"><AlertTriangle className="w-4 h-4 mr-1"/> Check Spec</span>
                  }
                </div>
                
                {/* Alternatives List */}
                {match.alternatives && match.alternatives.length > 0 && (
                  <div className="mt-6 w-full text-left">
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Alternative Candidates</h5>
                    <ul className="space-y-2">
                      {match.alternatives.map((alt, altIdx) => (
                        <li key={altIdx} className="bg-slate-50 p-2 rounded text-xs border border-slate-100">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-semibold text-slate-600">Option {altIdx + 2}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              alt.matchScore > 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-50 text-red-600'
                            }`}>
                              {alt.matchScore}%
                            </span>
                          </div>
                          <div className="text-slate-500 font-mono text-[10px] mb-1">{alt.sku}</div>
                          <div className="text-slate-400 text-[10px] line-clamp-1" title={alt.productName}>{alt.productName}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="w-full md:w-3/4">
                <div className="flex flex-col-reverse sm:flex-row justify-between items-start gap-4 mb-4">
                  <div>
                    <h4 className="text-xs text-slate-400 uppercase tracking-wide mb-1">RFP Requirement</h4>
                    <p className="font-semibold text-slate-800 text-lg">{match.rfpItemName}</p>
                    <div className="flex items-center gap-2 mt-4">
                        <span className="text-xs text-slate-400 uppercase tracking-wide">Matches With</span>
                        <ChevronRight className="w-3 h-3 text-slate-400" />
                    </div>
                     <p className="font-bold text-blue-700 text-xl flex items-center gap-2">
                       {match.productName}
                    </p>
                    <p className="text-sm text-slate-500 font-mono bg-blue-50 inline-block px-2 py-0.5 rounded border border-blue-100 mt-1">
                        SKU: {match.recommendedSku}
                    </p>
                  </div>
                  
                  {/* Product Image */}
                  <div className="flex-shrink-0">
                      {match.imageUrl ? (
                          <div className="w-24 h-24 rounded-lg border border-slate-200 p-1 bg-white shadow-sm">
                              <img src={match.imageUrl} alt={match.productName} className="w-full h-full object-cover rounded" />
                          </div>
                      ) : (
                          <div className="w-24 h-24 rounded-lg bg-slate-100 flex items-center justify-center text-slate-300">
                              <PackageSearch className="w-8 h-8" />
                          </div>
                      )}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 mb-4 text-sm text-slate-600 italic border border-slate-100">
                  <span className="font-semibold not-italic text-slate-500 text-xs uppercase mr-2">Reasoning:</span> 
                  "{match.reasoning}"
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-100">
                      <tr>
                        <th className="px-3 py-2 border-b border-slate-200">Feature</th>
                        <th className="px-3 py-2 border-b border-slate-200">RFP Spec</th>
                        <th className="px-3 py-2 border-b border-slate-200">Product Spec</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {match.specComparison.map((comp, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2 font-medium text-slate-700">{comp.feature}</td>
                          <td className="px-3 py-2 text-slate-600">{comp.rfpReq}</td>
                          <td className={`px-3 py-2 ${comp.rfpReq === comp.productSpec ? 'text-green-600 font-medium' : 'text-slate-600'}`}>
                            {comp.productSpec}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TechnicalResults;
