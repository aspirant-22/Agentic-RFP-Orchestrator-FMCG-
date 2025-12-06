import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { AgentRole, ProcessStage } from '../types';

interface AgentVisProps {
  currentStage: ProcessStage;
}

const AgentVis: React.FC<AgentVisProps> = ({ currentStage }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 600;
    const height = 200;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Define Agent Nodes
    const agents = [
      { id: 'sales', label: 'Sales', role: AgentRole.SALES, x: 100, y: 100 },
      { id: 'main', label: 'Main', role: AgentRole.MAIN, x: 300, y: 100 },
      { id: 'tech', label: 'Technical', role: AgentRole.TECHNICAL, x: 500, y: 50 },
      { id: 'pricing', label: 'Pricing', role: AgentRole.PRICING, x: 500, y: 150 },
    ];

    // Define Links
    const links = [
      { source: 'sales', target: 'main' },
      { source: 'main', target: 'tech' },
      { source: 'main', target: 'pricing' },
      { source: 'tech', target: 'pricing' }, // Tech informs pricing logic implicitly
    ];

    // Determine active agent based on stage
    let activeId = '';
    if (currentStage === ProcessStage.SALES_SCANNING) activeId = 'sales';
    else if (currentStage === ProcessStage.MAIN_ANALYZING) activeId = 'main';
    else if (currentStage === ProcessStage.TECHNICAL_MATCHING) activeId = 'tech';
    else if (currentStage === ProcessStage.PRICING_CALCULATING) activeId = 'pricing';
    else if (currentStage === ProcessStage.COMPLETE) activeId = 'main';

    // Draw Links
    svg.selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('x1', d => agents.find(a => a.id === d.source)?.x || 0)
      .attr('y1', d => agents.find(a => a.id === d.source)?.y || 0)
      .attr('x2', d => agents.find(a => a.id === d.target)?.x || 0)
      .attr('y2', d => agents.find(a => a.id === d.target)?.y || 0)
      .attr('stroke', '#cbd5e1')
      .attr('stroke-width', 2);

    // Draw Nodes
    const nodes = svg.selectAll('g')
      .data(agents)
      .enter()
      .append('g')
      .attr('transform', d => `translate(${d.x},${d.y})`);

    // Node Circles
    nodes.append('circle')
      .attr('r', 25)
      .attr('fill', d => d.id === activeId ? '#3b82f6' : '#ffffff')
      .attr('stroke', d => d.id === activeId ? '#2563eb' : '#94a3b8')
      .attr('stroke-width', 3)
      .attr('class', 'transition-all duration-500 ease-in-out');

    // Pulse effect for active node
    if (activeId) {
       const activeNode = nodes.filter(d => d.id === activeId);
       activeNode.append('circle')
        .attr('r', 25)
        .attr('fill', 'none')
        .attr('stroke', '#60a5fa')
        .attr('stroke-width', 2)
        .attr('opacity', 1)
        .transition()
        .duration(1000)
        .ease(d3.easeLinear)
        .attr('r', 40)
        .attr('opacity', 0)
        .style('pointer-events', 'none')
        .on('end', function repeat() {
            d3.select(this)
              .attr('r', 25)
              .attr('opacity', 1)
              .transition()
              .duration(1000)
              .ease(d3.easeLinear)
              .attr('r', 40)
              .attr('opacity', 0)
              .on('end', repeat);
        });
    }

    // Node Labels
    nodes.append('text')
      .text(d => d.label)
      .attr('dy', 45)
      .attr('text-anchor', 'middle')
      .attr('class', 'text-xs font-bold fill-slate-600');

    // Icons (Simulated with simple text/emoji inside circle for simplicity in D3 without complex SVG path imports)
    nodes.append('text')
      .text(d => {
        if(d.id === 'sales') return '💼';
        if(d.id === 'main') return '🧠';
        if(d.id === 'tech') return '⚙️';
        if(d.id === 'pricing') return '💲';
        return '';
      })
      .attr('dy', 5)
      .attr('text-anchor', 'middle')
      .attr('class', 'text-lg');

  }, [currentStage]);

  return (
    <div className="w-full flex justify-center bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
      <svg ref={svgRef} width={600} height={200} className="overflow-visible" />
    </div>
  );
};

export default AgentVis;