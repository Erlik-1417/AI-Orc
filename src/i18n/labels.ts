import type { EvidenceType, Language, QuotaStatus, TaskCapability } from '../types/orchestrator';

export function formatCapabilityLabel(cap: TaskCapability, lang: Language): string {
  const map: Record<TaskCapability, { tr: string; en: string }> = {
    blender_mcp: { tr: 'Blender MCP', en: 'Blender MCP' },
    unity_cs: { tr: 'Unity C#', en: 'Unity C#' },
    deep_research: { tr: 'Derin Araştırma', en: 'Deep Research' },
    vision_qa: { tr: 'Görsel QA', en: 'Visual QA' },
    architecture: { tr: 'Mimari Tasarım', en: 'Architecture' },
    code_review: { tr: 'Kod İnceleme', en: 'Code Review' },
  };
  return map[cap][lang];
}

export function formatDisqualificationReason(reason: string | undefined, lang: Language): string {
  if (!reason) return '';
  const map: Record<string, { tr: string; en: string }> = {
    quota_exhausted: { tr: 'Kota tükendi', en: 'Quota exhausted' },
    missing_vision_capability: {
      tr: 'Görsel (Vision) desteği yok',
      en: 'No Vision support',
    },
    excluded_previous_agent: {
      tr: 'Önceki ajan (devredildi)',
      en: 'Previous agent (handed off)',
    },
  };
  return map[reason]?.[lang] ?? reason.replace(/_/g, ' ');
}

export function formatWindowType(windowType: '5h_rolling' | 'daily_rpd', lang: Language): string {
  if (windowType === '5h_rolling') {
    return lang === 'tr' ? '5 saatlik pencere' : '5h rolling';
  }
  return lang === 'tr' ? 'Günlük kota' : 'Daily quota';
}

export function formatQuotaStatus(status: QuotaStatus, lang: Language): string {
  const map: Record<QuotaStatus, { tr: string; en: string }> = {
    healthy: { tr: 'Sağlıklı', en: 'Healthy' },
    warning: { tr: 'Kritik', en: 'Warning' },
    exhausted: { tr: 'Tükendi', en: 'Exhausted' },
  };
  return map[status][lang];
}

export function formatConflictType(
  type: 'main_branch_write' | 'protected_input_violation' | 'concurrent_write_overlap',
  lang: Language,
): string {
  const map = {
    main_branch_write: { tr: 'Main Dalına Yazma Engeli', en: 'Main Branch Write Block' },
    protected_input_violation: { tr: 'Korunan Dosya İhlali', en: 'Protected File Violation' },
    concurrent_write_overlap: { tr: 'Eşzamanlı Yazma Çakışması', en: 'Concurrent Write Overlap' },
  };
  return map[type][lang];
}

export function formatEvidenceType(type: EvidenceType, lang: Language): string {
  const map: Record<EvidenceType, { tr: string; en: string }> = {
    blender_render: { tr: 'Blender Render', en: 'Blender Render' },
    unity_screenshot: { tr: 'Unity Ekran Görüntüsü', en: 'Unity Screenshot' },
    before_after: { tr: 'Önce / Sonra', en: 'Before / After' },
    camera_angle: { tr: 'Kamera Açısı', en: 'Camera Angle' },
    animation_strip: { tr: 'Animasyon Karesi', en: 'Animation Strip' },
    gameplay_clip: { tr: 'Oynanış Klibi', en: 'Gameplay Clip' },
  };
  return map[type][lang];
}
