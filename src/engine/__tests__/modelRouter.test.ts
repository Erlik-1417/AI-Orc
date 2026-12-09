import { describe, expect, it } from 'vitest';
import { createDefaultAgents } from '../../data/seedData';
import { deriveQuotaStatus, routeTaskToModel } from '../modelRouter';

describe('modelRouter', () => {
  it('conserves Claude Opus on low/medium complexity research tasks', () => {
    const agents = createDefaultAgents();
    const decision = routeTaskToModel(
      {
        role: 'Reviewer',
        complexity: 'low',
        requiredCapabilities: ['deep_research', 'code_review'],
      },
      agents,
    );

    expect(decision.selectedModel).not.toBe('claude-opus');
    expect(decision.opusPreserved).toBe(true);
    expect(decision.preservedRole).toBe('Reviewer');
  });

  it('falls back cleanly when primary agent quota is exhausted', () => {
    const agents = createDefaultAgents().map((agent) =>
      agent.id === 'codex'
        ? { ...agent, remainingPercent: 0, status: deriveQuotaStatus(0) }
        : agent,
    );

    const decision = routeTaskToModel(
      {
        role: 'Director',
        complexity: 'high',
        requiredCapabilities: ['architecture', 'code_review'],
      },
      agents,
    );

    expect(decision.selectedModel).not.toBe('codex');
    expect(decision.selectedModel).not.toBeNull();
    expect(decision.reasoningKey).toBe('fallback_due_to_quota');
  });

  it('excludes non-vision models for VisualQA tasks', () => {
    const agents = createDefaultAgents();
    const decision = routeTaskToModel(
      {
        role: 'VisualQA',
        complexity: 'medium',
        requiredCapabilities: ['vision_qa'],
      },
      agents,
    );

    const codexBreakdown = decision.breakdowns.find((b) => b.modelId === 'codex');
    expect(codexBreakdown?.eligible).toBe(false);
    expect(codexBreakdown?.disqualificationReason).toBe('missing_vision_capability');
    expect(decision.selectedModel).toBe('gemini-flash');
  });
});
