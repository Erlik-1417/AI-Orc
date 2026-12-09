export interface ContextBudgetInput {
  projectDocsCount: number;
  selectedSkillsCount: number;
  conversationTurns: number;
  rawToolOutputKb: number;
  modelContextWindow: number;
}

export interface ContextBudgetReport {
  baselineTokens: number;
  optimizedTokens: number;
  tokensSaved: number;
  savingsPercent: number;
  baselineContextRatio: number;
  optimizedContextRatio: number;
  compactionRequired: boolean;
  opusSessionMultiplier: number;
  breakdown: {
    docsBaseline: number;
    docsOptimized: number;
    historyBaseline: number;
    historyOptimized: number;
    toolOutputBaseline: number;
    toolOutputOptimized: number;
  };
}

export function calculateContextBudget(input: ContextBudgetInput): ContextBudgetReport {
  const docsCount = Math.max(1, input.projectDocsCount);
  const skillsCount = Math.max(1, input.selectedSkillsCount);
  const turns = Math.max(1, input.conversationTurns);
  const rawKb = Math.max(0, input.rawToolOutputKb);
  const windowSize = Math.max(32000, input.modelContextWindow);

  const docsBaseline = docsCount * 3800 + skillsCount * 2200;
  const docsOptimized = 1800 + Math.min(skillsCount, 2) * 1150;

  const historyBaseline = turns * 2900;
  const historyOptimized = 1450 + Math.min(turns, 4) * 320;

  const toolOutputBaseline = Math.round(rawKb * 260);
  const toolOutputOptimized = rawKb === 0 ? 0 : Math.min(2800, 420 + Math.round(rawKb * 8));

  const baselineTokens = docsBaseline + historyBaseline + toolOutputBaseline;
  const optimizedTokens = docsOptimized + historyOptimized + toolOutputOptimized;
  const tokensSaved = Math.max(0, baselineTokens - optimizedTokens);
  const savingsPercent =
    baselineTokens === 0 ? 0 : Math.round((tokensSaved / baselineTokens) * 100);

  const baselineContextRatio = Math.min(100, Math.round((baselineTokens / windowSize) * 100));
  const optimizedContextRatio = Math.min(100, Math.round((optimizedTokens / windowSize) * 100));
  const compactionRequired = optimizedContextRatio >= 65;

  const opusSessionMultiplier =
    optimizedTokens === 0 ? 1 : Number((baselineTokens / Math.max(optimizedTokens, 1)).toFixed(1));

  return {
    baselineTokens,
    optimizedTokens,
    tokensSaved,
    savingsPercent,
    baselineContextRatio,
    optimizedContextRatio,
    compactionRequired,
    opusSessionMultiplier,
    breakdown: {
      docsBaseline,
      docsOptimized,
      historyBaseline,
      historyOptimized,
      toolOutputBaseline,
      toolOutputOptimized,
    },
  };
}
