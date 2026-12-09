import { describe, expect, it } from 'vitest';
import { calculateContextBudget } from '../contextBudget';

describe('contextBudget', () => {
  it('computes substantial token savings over raw context handoffs', () => {
    const report = calculateContextBudget({
      projectDocsCount: 8,
      selectedSkillsCount: 6,
      conversationTurns: 24,
      rawToolOutputKb: 180,
      modelContextWindow: 200000,
    });

    expect(report.baselineTokens).toBeGreaterThan(140000);
    expect(report.optimizedTokens).toBeLessThan(15000);
    expect(report.savingsPercent).toBeGreaterThanOrEqual(80);
    expect(report.opusSessionMultiplier).toBeGreaterThan(5);
  });
});
