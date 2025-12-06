
import React from 'react';
import { PricingItem } from '../types';
import { DollarSign, FileText } from 'lucide-react';

interface PricingResultsProps {
  pricing: PricingItem[];
}

const PricingResults: React.FC<PricingResultsProps> = ({ pricing }) => {
  if (pricing.length === 0) return null;

  const grandTotal = pricing.reduce((sum, item) => sum + item.totalLineItemCost, 0);

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
        <span className="bg-green-100 text-green-600 p-1.5 rounded-lg">
          <DollarSign className="w-5 h-5" />
        </span>
        Commercial Proposal
      </h3>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-grow">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                <tr>
                  <th className="px-6 py-3">Product / SKU</th>
                  <th className="px-6 py-3 text-right">Qty</th>
                  <th className="px-6 py-3 text-right">Unit Price (₹)</th>
                  <th className="px-6 py-3 text-right">Material Cost (₹)</th>
                  <th className="px-6 py-3 text-right">Test/Service Cost (₹)</th>
                  <th className="px-6 py-3 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {pricing.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {item.productName}
                      <div className="text-xs text-slate-500 font-mono">{item.sku}</div>
                    </td>
                    <td className="px-6 py-4 text-right">{item.quantity.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">{item.unitPrice.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">{item.totalMaterialCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">{item.testingCost.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right font-bold text-slate-800">
                      {item.totalLineItemCost.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-100 font-bold text-slate-900">
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-right text-base">Grand Total Estimate</td>
                  <td className="px-6 py-4 text-right text-lg text-green-700">₹ {grandTotal.toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Cost Breakdown Panel */}
        <div className="w-full lg:w-80 flex-shrink-0">
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 h-full">
            <h4 className="font-bold text-slate-700 flex items-center gap-2 mb-4">
              <FileText className="w-4 h-4 text-slate-500" />
              Test Costs Summary
            </h4>
            
            <div className="space-y-4">
              {pricing.map((item, idx) => (
                <div key={idx} className="border-b border-slate-200 last:border-0 pb-3 last:pb-0">
                  <div className="text-xs font-semibold text-slate-600 mb-2 truncate" title={item.productName}>
                    {item.productName}
                  </div>
                  {item.testingCostBreakdown && item.testingCostBreakdown.length > 0 ? (
                    <ul className="space-y-1.5">
                      {item.testingCostBreakdown.map((test, tIdx) => (
                        <li key={tIdx} className="flex justify-between text-xs">
                          <span className="text-slate-500">{test.name}</span>
                          <span className="font-mono text-slate-700">₹{test.cost.toLocaleString()}</span>
                        </li>
                      ))}
                      <li className="flex justify-between text-xs font-bold pt-1 border-t border-slate-200/50 mt-1">
                        <span className="text-slate-600">Total Services</span>
                        <span className="text-slate-800">₹{item.testingCost.toLocaleString()}</span>
                      </li>
                    </ul>
                  ) : (
                     <div className="text-xs text-slate-400 italic">No special testing requirements.</div>
                  )}
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-4 border-t border-slate-200">
               <p className="text-[10px] text-slate-400 leading-relaxed">
                 * Test costs are estimated based on standard laboratory rates and include on-site acceptance testing charges where applicable.
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingResults;
