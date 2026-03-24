import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Activity, Check, Copy, Sliders, Search, BarChart3, RefreshCw } from 'lucide-react';
import { LotteryDraw } from '../types';
import { generateQuantumCoverage, QuantumCoverageResult } from '../utils/quantumLogic';
import { gerarMoraisInversa } from '../utils/analysisLogic';
import * as d3 from 'd3';
import { cn } from '../lib/utils';
import { CurrentGames } from '../App';

interface QuantumOptimizerProps {
  draws: LotteryDraw[];
  setCurrentGames: (games: CurrentGames | null) => void;
}

export const QuantumOptimizer: React.FC<QuantumOptimizerProps> = ({ draws, setCurrentGames }) => {
  const [numGames, setNumGames] = useState(10);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<QuantumCoverageResult | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [inverseGames, setInverseGames] = useState<number[][]>([]);
  const [numInverse, setNumInverse] = useState(2);
  const [isGeneratingInverse, setIsGeneratingInverse] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setResult(null);
    setInverseGames([]); // Clear previous inverse games

    // Simulate async processing
    setTimeout(() => {
      const res = generateQuantumCoverage(draws, numGames);
      setResult(res);
      
      // Save to current games for auditor
      setCurrentGames({
        games: res.games,
        method: `Otimizador Quântico - ${numGames} jogos`
      });
      
      setIsGenerating(false);
    }, 800);
  };

  const handleGenerateInverse = async () => {
    if (!result) return;
    setIsGeneratingInverse(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      const novosInversos = gerarMoraisInversa(result.games, numInverse);
      setInverseGames(novosInversos);
      
      // Update current games for auditor
      setCurrentGames({
        games: [...result.games, ...novosInversos],
        method: `Otimizador Quântico - ${result.numGames} normais + ${numInverse} inversos`
      });
    } catch (error) {
      console.error("Erro ao gerar inversas:", error);
    } finally {
      setIsGeneratingInverse(false);
    }
  };

  const copyToClipboard = (numbers: number[], index: number) => {
    navigator.clipboard.writeText(numbers.join(' '));
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // D3 Force Graph
  useEffect(() => {
    if (!result || !svgRef.current) return;

    const matrix = result.matrix;
    if (!matrix) return;

    const width = 400;
    const height = 400;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Prepare nodes and links
    const nodes: { id: number, group: number }[] = [];
    const links: { source: number, target: number, value: number }[] = [];

    // Only include nodes that are part of the result to keep the graph clean
    let activeNodes = new Set<number>();
    result.uniqueNumbers.forEach(n => activeNodes.add(n));

    activeNodes.forEach(n => nodes.push({ id: n, group: 1 }));

    // Create links based on coherence matrix
    const nodesArray = Array.from(activeNodes);
    for (let i = 0; i < nodesArray.length; i++) {
      for (let j = i + 1; j < nodesArray.length; j++) {
        const source = nodesArray[i];
        const target = nodesArray[j];
        const value = matrix[source][target];
        if (value > 0) {
          links.push({ source, target, value });
        }
      }
    }

    // Filter top links to avoid clutter
    links.sort((a, b) => b.value - a.value);
    const topLinks = links.slice(0, activeNodes.size * 2);

    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(topLinks).id((d: any) => d.id).distance(50))
      .force("charge", d3.forceManyBody().strength(-100))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg.append("g")
      .attr("stroke", "#94a3b8")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(topLinks)
      .join("line")
      .attr("stroke-width", d => Math.sqrt(d.value) * 0.5);

    const node = svg.append("g")
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", 12)
      .attr("fill", "#6366f1")
      .call(d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended) as any);

    const labels = svg.append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .text(d => d.id)
      .attr("font-size", "10px")
      .attr("fill", "white")
      .attr("text-anchor", "middle")
      .attr("dy", "0.3em")
      .attr("pointer-events", "none");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("cx", (d: any) => d.x)
        .attr("cy", (d: any) => d.y);
        
      labels
        .attr("x", (d: any) => d.x)
        .attr("y", (d: any) => d.y);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [result]);

  return (
    <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-xl text-white mt-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 opacity-10 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none"></div>
      
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="flex-1">
            <h3 className="text-xl font-bold flex items-center gap-2 text-indigo-300">
              <Sparkles className="w-6 h-6" />
              Otimizador Quântico
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Superposição Probabilística e Dispersão Estratégica (Anti-Ponto Cego).
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
            <div className="flex flex-col gap-2 w-full sm:w-48">
              <label className="text-sm font-medium text-slate-300 flex justify-between items-center">
                <span className="flex items-center gap-1"><Sliders className="w-4 h-4"/> Quantidade de Jogos</span>
                <span className="text-indigo-400 font-bold bg-slate-900 px-2 py-0.5 rounded">{numGames}</span>
              </label>
              <input 
                type="range" 
                min="1" 
                max="20" 
                value={numGames}
                onChange={(e) => setNumGames(parseInt(e.target.value))}
                className="w-full accent-indigo-500 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            <button
              onClick={handleGenerate}
              disabled={isGenerating || draws.length === 0}
              className={cn(
                "w-full sm:w-auto px-6 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap",
                isGenerating 
                  ? "bg-indigo-800 text-indigo-300 cursor-not-allowed" 
                  : "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/20"
              )}
            >
              {isGenerating ? (
                <><Activity className="w-4 h-4 animate-spin" /> Processando...</>
              ) : (
                <>🧬 Gerar via Otimização Quântica</>
              )}
            </button>
          </div>
        </div>

        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8 animate-in fade-in slide-in-from-bottom-4 relative z-10">
            
            {/* Results Column */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-indigo-900/50 border border-indigo-500/30 p-4 rounded-lg flex items-center justify-between">
                <div>
                  <h4 className="text-indigo-300 font-bold">Cobertura de {result.uniqueNumbers.length} Dezenas</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    {result.numGames <= 5 ? 'Foco em densidade e alta coerência.' : 'Amplitude de cobertura progressiva (Anti-Ponto Cego).'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-emerald-400">{result.probability14Points.toFixed(2)}%</div>
                  <div className="text-xs font-bold text-emerald-500/70 uppercase tracking-wider">Probabilidade de Cerco (14 pts)</div>
                </div>
              </div>

              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Jogos Gerados</h4>
                
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {result.games.map((game, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-slate-900 p-3 rounded-lg border border-slate-700">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-slate-500 w-6">#{idx + 1}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {game.map(num => (
                            <span key={num} className="w-7 h-7 rounded-full bg-indigo-600/80 flex items-center justify-center text-xs font-bold">
                              {num.toString().padStart(2, '0')}
                            </span>
                          ))}
                        </div>
                      </div>
                      <button 
                        onClick={() => copyToClipboard(game, idx)}
                        className="p-2 text-slate-400 hover:text-white transition-colors"
                      >
                        {copiedIndex === idx ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Inverse Games Section */}
                <div className="mt-6 pt-6 border-t border-slate-700/50">
                  <div className="flex flex-col sm:flex-row items-end gap-4 mb-4">
                    <div className="w-full sm:w-48">
                      <label className="block text-sm font-medium text-slate-400 mb-2">Quantidade de Inversas</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="50" 
                        value={numInverse}
                        onChange={(e) => setNumInverse(parseInt(e.target.value) || 1)}
                        className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>
                    <button
                      onClick={handleGenerateInverse}
                      disabled={isGeneratingInverse || !result}
                      className="w-full sm:w-auto px-6 py-2.5 bg-amber-600/20 text-amber-400 border border-amber-500/30 font-medium rounded-lg hover:bg-amber-600/30 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isGeneratingInverse ? (
                        <Activity className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                      Gerar Morais Inversa
                    </button>
                  </div>

                  {inverseGames.length > 0 && (
                    <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar animate-in fade-in">
                      <h5 className="text-xs font-bold text-amber-500/70 uppercase tracking-wider mb-2">Resultados de Cobertura Extra</h5>
                      {inverseGames.map((game, idx) => (
                        <div key={`inv-${idx}`} className="flex items-center justify-between bg-amber-900/20 p-3 rounded-lg border border-amber-700/30">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono text-amber-500/70 w-6">#{idx + 1}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {game.map(num => (
                                <span key={num} className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold border border-amber-500/30">
                                  {num.toString().padStart(2, '0')}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">Inverso</span>
                            <button 
                              onClick={() => copyToClipboard(game, result.games.length + idx)}
                              className="p-2 text-amber-500/50 hover:text-amber-400 transition-colors"
                            >
                              {copiedIndex === result.games.length + idx ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Real-time Coverage Summary */}
                <div className="mt-4 bg-slate-900/80 border border-slate-700 p-3 rounded-lg text-center animate-in fade-in">
                  <p className="text-sm text-slate-300">
                    Este lote de <span className="font-bold text-indigo-400">{result.numGames}</span> jogos cobre <span className="font-bold text-emerald-400">{result.uniqueNumbers.length}</span> dezenas únicas do volante, com um índice de redundância de <span className="font-bold text-amber-400">{result.redundancyIndex.toFixed(1)}%</span>.
                  </p>
                </div>
              </div>
            </div>

            {/* Network Graph Column */}
            <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50 flex flex-col items-center justify-center min-h-[300px]">
              <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 w-full text-center">
                Rede de Conectividade
              </h4>
              <p className="text-xs text-slate-500 mb-4 text-center">
                Emaranhamento das dezenas selecionadas
              </p>
              <div className="w-full h-full flex items-center justify-center">
                <svg ref={svgRef} width="400" height="400" className="max-w-full h-auto" viewBox="0 0 400 400"></svg>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};
