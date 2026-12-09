import type {
  AgentModelId,
  AgentQuotaProfile,
  AgentRole,
  QuotaStatus,
  TaskCapability,
  TaskComplexity,
} from '../types/orchestrator';

export interface RoutingRequest {
  role: AgentRole;
  complexity: TaskComplexity;
  requiredCapabilities: TaskCapability[];
  excludeModels?: AgentModelId[];
}

export interface ModelScoreBreakdown {
  modelId: AgentModelId;
  modelName: string;
  eligible: boolean;
  disqualificationReason?: string;
  capabilityFit: number;
  roleAffinity: number;
  quotaHealth: number;
  costEfficiency: number;
  complexityBonus: number;
  limitPenalty: number;
  totalScore: number;
}

export interface RoutingDecision {
  selectedModel: AgentModelId | null;
  fallbackOrder: AgentModelId[];
  breakdowns: ModelScoreBreakdown[];
  preservedRole: AgentRole;
  opusPreserved: boolean;
  reasoningKey: 'optimal_match' | 'fallback_due_to_quota' | 'opus_conserved' | 'no_eligible_agent';
}

export function deriveQuotaStatus(remainingPercent: number): QuotaStatus {
  if (remainingPercent <= 5) return 'exhausted';
  if (remainingPercent <= 25) return 'warning';
  return 'healthy';
}

export function routeTaskToModel(
  request: RoutingRequest,
  agents: AgentQuotaProfile[],
): RoutingDecision {
  const excluded = new Set(request.excludeModels ?? []);
  const needsVision =
    request.role === 'VisualQA' || request.requiredCapabilities.includes('vision_qa');

  const breakdowns: ModelScoreBreakdown[] = agents.map((agent) => {
    const quotaStatus = deriveQuotaStatus(agent.remainingPercent);

    if (excluded.has(agent.id)) {
      return {
        modelId: agent.id,
        modelName: agent.name,
        eligible: false,
        disqualificationReason: 'excluded_previous_agent',
        capabilityFit: 0,
        roleAffinity: 0,
        quotaHealth: 0,
        costEfficiency: 0,
        complexityBonus: 0,
        limitPenalty: 100,
        totalScore: 0,
      };
    }

    if (quotaStatus === 'exhausted') {
      return {
        modelId: agent.id,
        modelName: agent.name,
        eligible: false,
        disqualificationReason: 'quota_exhausted',
        capabilityFit: 0,
        roleAffinity: 0,
        quotaHealth: 0,
        costEfficiency: 0,
        complexityBonus: 0,
        limitPenalty: 100,
        totalScore: 0,
      };
    }

    if (needsVision && !agent.supportsVision) {
      return {
        modelId: agent.id,
        modelName: agent.name,
        eligible: false,
        disqualificationReason: 'missing_vision_capability',
        capabilityFit: 0,
        roleAffinity: 0,
        quotaHealth: 0,
        costEfficiency: 0,
        complexityBonus: 0,
        limitPenalty: 100,
        totalScore: 0,
      };
    }

    const matchedCaps = request.requiredCapabilities.filter((cap) =>
      agent.strengths.includes(cap),
    ).length;
    const capabilityFit =
      request.requiredCapabilities.length === 0
        ? 24
        : Math.round((matchedCaps / request.requiredCapabilities.length) * 32);

    const roleAffinity = Math.round((agent.roleAffinities[request.role] ?? 0.5) * 24);
    const quotaHealth = Math.round((agent.remainingPercent / 100) * 24);

    const baseCostScore = (5 - agent.costTier) * 5;
    const costWeight =
      request.complexity === 'low'
        ? 1.4
        : request.complexity === 'medium'
          ? 1.15
          : request.complexity === 'high'
            ? 0.75
            : 0.4;
    const costEfficiency = Math.round(baseCostScore * costWeight);

    let complexityBonus = 0;
    if (request.complexity === 'critical' && agent.id === 'claude-opus') {
      complexityBonus = 16;
    } else if (
      request.complexity === 'high' &&
      (agent.id === 'codex' || agent.id === 'claude-opus')
    ) {
      complexityBonus = 8;
    } else if (request.complexity === 'low' && agent.costTier <= 2) {
      complexityBonus = 10;
    }

    let limitPenalty = 0;
    if (quotaStatus === 'warning') {
      limitPenalty += 14;
    }
    if (
      agent.id === 'claude-opus' &&
      (request.complexity === 'low' || request.complexity === 'medium')
    ) {
      limitPenalty += 18;
    }

    const totalScore = Math.max(
      0,
      Math.round(
        capabilityFit +
          roleAffinity +
          quotaHealth +
          costEfficiency +
          complexityBonus -
          limitPenalty,
      ),
    );

    return {
      modelId: agent.id,
      modelName: agent.name,
      eligible: true,
      capabilityFit,
      roleAffinity,
      quotaHealth,
      costEfficiency,
      complexityBonus,
      limitPenalty,
      totalScore,
    };
  });

  const sortedEligible = breakdowns
    .filter((b) => b.eligible)
    .sort((a, b) => b.totalScore - a.totalScore);

  const selectedModel = sortedEligible[0]?.modelId ?? null;
  const fallbackOrder = sortedEligible.slice(1).map((b) => b.modelId);

  const hadExhausted = breakdowns.some((b) => b.disqualificationReason === 'quota_exhausted');
  const opusConserved =
    selectedModel !== null &&
    selectedModel !== 'claude-opus' &&
    (request.complexity === 'low' || request.complexity === 'medium');

  let reasoningKey: RoutingDecision['reasoningKey'] = 'optimal_match';
  if (!selectedModel) {
    reasoningKey = 'no_eligible_agent';
  } else if (hadExhausted || (request.excludeModels && request.excludeModels.length > 0)) {
    reasoningKey = 'fallback_due_to_quota';
  } else if (opusConserved) {
    reasoningKey = 'opus_conserved';
  }

  return {
    selectedModel,
    fallbackOrder,
    breakdowns: breakdowns.sort((a, b) => b.totalScore - a.totalScore),
    preservedRole: request.role,
    opusPreserved: opusConserved,
    reasoningKey,
  };
}
