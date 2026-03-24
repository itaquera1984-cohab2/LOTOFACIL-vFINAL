import React, { useState } from 'react';
import { Search, Check, Activity, Copy, Trash2, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { CurrentGames } from '../App';

interface ResultAuditorProps {
  currentGames: CurrentGames | null;
  onClear: () => void;
}

export const ResultAuditor: React.FC<ResultAuditorProps> = ({ currentGames, onClear }) => {
  const [officialResultInput, setOfficialResultInput] = useState('');
  const [showReport, setShowReport] = useState(false);

  const getHits = (game: number[], result: number[]) => {
    return game.filter(n => result.includes(n)).length;
  };

  const getPrize = (hits: number) => {
    if (hits === 11) return 7; // Exemplo do prompt: R$ 7,00
    if (hits === 12) return 14;
    if (hits === 13) return 35;
    return 0; // 14 e 15 são variáveis
  };

  const parsedResult = officialResultInput
    .split(/[\s,-]+/)
    .map(n => parseInt(n.trim()))
    .filter(n => !isNaN(n) && n >= 1 && n <= 25);
  const uniqueResult = Array.from(new Set<number>(parsedResult)).slice(0, 15);

  if (!currentGames || currentGames.games.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Search className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Auditoria de Premiação</h3>
        <p className="text-slate-500 max-w-md mx-auto">
          ⚠️ Nenhum jogo pendente de conferência. Gere seus jogos nas abas de predição primeiro.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-xl text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 opacity-10 rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none"></div>
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 relative z-10">
        <div>
          <h3 className="text-xl font-bold flex items-center gap-2 text-white">
            <Search className="w-6 h-6 text-indigo-400" />
            Auditoria de Premiação
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            Exibindo auditoria para os <strong className="text-indigo-400">{currentGames.games.length}</strong> jogos gerados recentemente via <strong className="text-indigo-400">{currentGames.method}</strong>.
          </p>
        </div>
        <button
          onClick={() => {
            onClear();
            setShowReport(false);
            setOfficialResultInput('');
          }}
          className="px-4 py-2 bg-slate-800 hover:bg-red-900/50 text-slate-300 hover:text-red-400 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 border border-slate-700 hover:border-red-800/50"
        >
          <Trash2 className="w-4 h-4" />
          🧹 Limpar Histórico de Jogos
        </button>
      </div>

      <div className="space-y-6 relative z-10 animate-in fade-in slide-in-from-bottom-4">
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50">
          <label className="block text-sm font-bold text-slate-300 mb-2">Digite as 15 dezenas do sorteio (separadas por espaço):</label>
          <input 
            type="text" 
            value={officialResultInput}
            onChange={(e) => {
              setOfficialResultInput(e.target.value);
              setShowReport(false); // Reset report when input changes
            }}
            placeholder="Ex: 01 02 03 04 05 06 07 08 09 10 11 12 13 14 15"
            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-lg"
          />
          <div className="flex justify-between items-center mt-3">
            <p className={cn("text-sm font-bold", uniqueResult.length === 15 ? "text-emerald-400" : "text-amber-400")}>
              Dezenas identificadas: {uniqueResult.length}/15
            </p>
          </div>

          <button
            onClick={() => setShowReport(true)}
            disabled={uniqueResult.length !== 15}
            className={cn(
              "w-full mt-6 px-6 py-4 rounded-lg font-black text-lg transition-all flex items-center justify-center gap-2",
              uniqueResult.length === 15 
                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20" 
                : "bg-slate-700 text-slate-500 cursor-not-allowed"
            )}
          >
            <Check className="w-6 h-6" />
            COMPARAR E GERAR RELATÓRIO
          </button>
        </div>

        {showReport && uniqueResult.length === 15 && (
          <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700/50 animate-in fade-in slide-in-from-top-4">
            <h4 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              Relatório de Desempenho
            </h4>
            
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar mb-8">
              {currentGames.games.map((game, idx) => {
                const hits = getHits(game, uniqueResult);
                const isWinner = hits >= 11;
                return (
                  <div key={idx} className={cn(
                    "flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border",
                    isWinner ? "bg-emerald-900/20 border-emerald-500/40" : "bg-slate-900 border-slate-700"
                  )}>
                    <div className="flex items-center gap-4 mb-3 sm:mb-0">
                      <span className="text-sm font-mono font-bold text-slate-500 w-8">#{idx + 1}</span>
                      <div className="flex flex-wrap gap-2">
                        {game.map(num => {
                          const isHit = uniqueResult.includes(num);
                          return (
                            <span key={num} className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-sm font-black transition-all",
                              isHit 
                                ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/30 ring-2 ring-emerald-400/50" 
                                : "bg-slate-800 text-slate-500"
                            )}>
                              {num.toString().padStart(2, '0')}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 sm:ml-4 bg-slate-950/50 p-2 rounded-lg">
                      <span className={cn(
                        "text-base font-black px-3 py-1 rounded",
                        isWinner ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-800 text-slate-400"
                      )}>
                        {hits} acertos
                      </span>
                      <span className={cn(
                        "text-xs font-black uppercase tracking-wider w-28 text-center",
                        isWinner ? "text-emerald-400" : "text-slate-500"
                      )}>
                        {isWinner ? 'PREMIADO' : 'Não Premiado'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Resumo Financeiro */}
            {(() => {
              const winningGames = currentGames.games.filter(g => getHits(g, uniqueResult) >= 11);
              const totalPrize = winningGames.reduce((acc, g) => acc + getPrize(getHits(g, uniqueResult)), 0);
              const hasBigPrize = winningGames.some(g => getHits(g, uniqueResult) >= 14);
              
              const whatsappMessage = `📊 *Relatório de Conferência*\nTotal de Jogos: ${currentGames.games.length}\nBilhetes Premiados: ${winningGames.length}\nValor Total Recuperado: R$ ${totalPrize.toFixed(2).replace('.', ',')}${hasBigPrize ? ' + Prêmios Variáveis (14/15 pts)' : ''}\n\n_(Lembrando: Prêmios de 11-13 acertos retornam 100% para o Fundo de Reserva)_`;

              return (
                <div className="bg-slate-900 rounded-xl p-6 border border-slate-700 shadow-inner">
                  <h5 className="text-lg font-bold text-indigo-300 mb-6 flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Resumo Financeiro do Concurso
                  </h5>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                    <div className="bg-slate-800/80 p-4 rounded-xl text-center border border-slate-700">
                      <div className="text-3xl font-black text-white mb-1">{currentGames.games.length}</div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total de Jogos</div>
                    </div>
                    <div className="bg-slate-800/80 p-4 rounded-xl text-center border border-slate-700">
                      <div className="text-3xl font-black text-emerald-400 mb-1">{winningGames.length}</div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Premiados</div>
                    </div>
                    <div className="bg-slate-800/80 p-4 rounded-xl text-center sm:col-span-2 border border-slate-700">
                      <div className="text-3xl font-black text-emerald-400 mb-1">
                        R$ {totalPrize.toFixed(2).replace('.', ',')}
                        {hasBigPrize && <span className="text-sm ml-2 text-emerald-500">+ Variável</span>}
                      </div>
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Valor Recuperado</div>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 relative group">
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(whatsappMessage);
                      }}
                      className="absolute top-3 right-3 p-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white transition-colors shadow-lg"
                      title="Copiar para WhatsApp"
                    >
                      <Copy className="w-5 h-5" />
                    </button>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Mensagem para WhatsApp</p>
                    <pre className="text-sm text-slate-300 font-mono whitespace-pre-wrap">
                      {whatsappMessage}
                    </pre>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
