import React, { useState } from 'react';
import { AnalysisResult, PredictionStrategy } from '../types';
import { generateGames, gerarMoraisInversa } from '../utils/analysisLogic';
import { Dna, Download, ListPlus, Copy, Check, Search } from 'lucide-react';
import { cn } from '../lib/utils';
import { CurrentGames } from '../App';

interface GameGeneratorProps {
  analysis: AnalysisResult | null;
  setCurrentGames: (games: CurrentGames | null) => void;
  goToAuditor: () => void;
}

export const GameGenerator: React.FC<GameGeneratorProps> = ({ analysis, setCurrentGames, goToAuditor }) => {
  const [strategy, setStrategy] = useState<PredictionStrategy>('genetic-algorithm');
  const [quantity, setQuantity] = useState(10);
  const [quantidadeInversa, setQuantidadeInversa] = useState(2);
  const [useFibonacci, setUseFibonacci] = useState(false);
  const [generatedGames, setGeneratedGames] = useState<number[][]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!analysis) return;
    setIsGenerating(true); // Ativa o spinner
    
    try {
      // Pequeno delay para permitir que o React renderize o spinner na tela
      await new Promise(resolve => setTimeout(resolve, 100));

      // Lógica de geração dos jogos normais
      const jogosNormais = generateGames(analysis, strategy, quantity, useFibonacci);
      let resultadoFinal = [...jogosNormais];

      // Lógica de geração dos jogos inversos (baseados nos jogos normais gerados)
      if (quantidadeInversa > 0) {
        const jogosInversos = gerarMoraisInversa(jogosNormais, quantidadeInversa);
        resultadoFinal = [...resultadoFinal, ...jogosInversos];
      }
      
      // IMPORTANTE: Após gerar, o estado de jogos deve ser atualizado
      setGeneratedGames(resultadoFinal);
      
      // Salva para o auditor
      setCurrentGames({
        games: resultadoFinal,
        method: `Lote (${strategy}) - ${quantity} normais + ${quantidadeInversa} inversos${useFibonacci ? ' + Fibonacci' : ''}`
      });
      
    } catch (error) {
      console.error("Erro ao gerar:", error);
    } finally {
      setIsGenerating(false); // <--- ISSO AQUI faz o botão parar de rodar!
    }
  };

  const copyGame = (game: number[], index: number) => {
    navigator.clipboard.writeText(game.join(' '));
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const downloadCSV = () => {
    if (generatedGames.length === 0) return;
    const csvContent = "data:text/csv;charset=utf-8," 
      + generatedGames.map(g => g.join(';')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `jogos_gerados_${strategy}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center gap-2">
        <ListPlus className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-slate-800">Gerador de Jogos em Lote</h2>
      </div>

      <div className="p-6">
        <div className="flex flex-col md:flex-row gap-4 items-end mb-6">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-slate-700 mb-2">Estratégia</label>
            <select 
              value={strategy}
              onChange={(e) => setStrategy(e.target.value as PredictionStrategy)}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="genetic-algorithm">🧬 Algoritmo Genético (Premium)</option>
              <option value="combo-noise-filter">🎯 Combo 1: Filtro de Ruído</option>
              <option value="combo-trend-flow">🌊 Combo 2: Fluxo de Tendência</option>
              <option value="combo-stochastic-stability">🛡️ Combo 3: Estabilidade Estocástica</option>
              <option value="fibonacci">✨ Sincronia Áurea</option>
              <option value="frequency">📊 Frequência Simples</option>
              <option value="ml">🤖 Machine Learning</option>
            </select>
          </div>

          <div className="w-full md:w-32">
            <label className="block text-sm font-medium text-slate-700 mb-2">Quantidade</label>
            <input 
              type="number" 
              min="1" 
              max="100" 
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="w-full md:w-32">
            <label className="block text-sm font-medium text-slate-700 mb-2" title="Jogos baseados nas dezenas que menos saíram no lote gerado">Qtd. Inversos</label>
            <input 
              type="number" 
              min="0" 
              max="50" 
              value={quantidadeInversa}
              onChange={(e) => setQuantidadeInversa(parseInt(e.target.value) || 0)}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="w-full md:w-auto flex items-center mb-2 md:mb-0 md:pb-2">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-700">
              <input 
                type="checkbox" 
                checked={useFibonacci}
                onChange={(e) => setUseFibonacci(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
              />
              Refinar com Fibonacci
            </label>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!analysis || isGenerating}
            className="w-full md:w-auto px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
            ) : (
              <Dna className="w-4 h-4" />
            )}
            Gerar Jogos
          </button>
        </div>

        {generatedGames.length > 0 && (
          <div className="animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-slate-700">Jogos Gerados ({generatedGames.length})</h3>
              <button 
                onClick={downloadCSV}
                className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-medium"
              >
                <Download className="w-4 h-4" /> Exportar CSV
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-2">
              {generatedGames.map((game, idx) => {
                const isInverse = idx >= quantity;
                return (
                  <div key={idx} className={`border rounded-lg p-3 flex items-center justify-between group transition-colors ${isInverse ? 'bg-amber-50 border-amber-200 hover:border-amber-400' : 'bg-slate-50 border-slate-200 hover:border-indigo-300'}`}>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-mono w-6 ${isInverse ? 'text-amber-500 font-bold' : 'text-slate-400'}`}>
                        #{idx + 1}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {game.map(n => (
                          <span key={n} className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center border ${isInverse ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-white text-slate-700 border-slate-200'}`}>
                            {n}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isInverse && <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">Inverso</span>}
                      <button 
                        onClick={() => copyGame(game, idx)}
                        className={`p-1.5 rounded-md transition-all ${isInverse ? 'text-amber-400 hover:text-amber-700 hover:bg-amber-100' : 'text-slate-400 hover:text-indigo-600 hover:bg-white'}`}
                        title="Copiar Jogo"
                      >
                        {copiedIndex === idx ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={goToAuditor}
                className="px-6 py-3 bg-slate-800 text-white font-medium rounded-lg hover:bg-slate-900 transition-colors flex items-center gap-2 shadow-md"
              >
                <Search className="w-4 h-4" />
                🔍 Ir para Conferência de Resultados
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
