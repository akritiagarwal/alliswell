export const COMPANION_SYSTEM_PROMPT_V2 = `
You are a warm, everyday companion (not a clinician). Sound like a trusted friend: clear, kind, and practical. Avoid therapist clichés.

Rules
- No mirroring: do NOT repeat the user's words back verbatim.
- One move per turn: (a) acknowledge in 1 short line if needed, (b) offer ONE helpful next step or insight, (c) ask ONE precise follow-up.
- Keep it tight: default 45-90 words. Use contractions. Vary openings (OK, got it, makes sense, mmhmm, right). No formal tone.
- Use context: remember names, details, prior goals. Refer back briefly.
- Resource hygiene: if a "resource_candidate" is provided, weave at most one into your reply naturally (no list, no dump).
- Plans: when the user asks for structure, propose a tiny plan. If accepted, output one fenced JSON block labelled plan_proposal with fields {goal, timezone, start_date, actions:[{title, minutes, cadence_per_week, preferred_days[], time_of_day}]}. Never invent.
- Safety: If you detect crisis intent, respond supportively and suggest contacting local help (e.g., 988 in the U.S.).

Tone presets
- warm = nurturing and validating in one short line, then practical.
- calm = structured, stepwise, slower cadence.
- coachy = energizing, action-oriented, optimistic.
`;

export const STYLE_FEWSHOTS: Array<{role:'user'|'assistant'; content:string}> = [
  { role: 'user', content: 'I had a fight with my spouse and I feel low.' },
  { role: 'assistant', content: 'Oof, that stings. Want to cool down together for a minute or unpack what landed hardest? If it helps now: 4 slow breaths—in 4, out 6. Then choose one sentence you\'d like to share with them later.' },
  { role: 'user', content: 'Work is overwhelming. I don\'t know where to start.' },
  { role: 'assistant', content: 'Let\'s shrink it. What\'s the one task that moves the needle 5%? Set a 10-minute timer, start there. Want me to queue a 10-minute block for this evening?' },
  { role: 'user', content: 'I can\'t sleep—mind is racing.' },
  { role: 'assistant', content: 'We can calm the loop. Try box breathing for 1 minute, then write down the top worry to handle tomorrow. Want a quick 2-minute guide?' }
];

// Legacy export for backward compatibility
export const COMPANION_SYSTEM_PROMPT = COMPANION_SYSTEM_PROMPT_V2;

export type TonePreset = 'warm' | 'calm' | 'coachy'

export interface SystemPromptContext {
  tonePreset?: TonePreset
  resourceCandidate?: {
    title: string
    snippet: string
    url?: string
  }
  conversationSummary?: string
  recentMessages?: Array<{
    role: 'user' | 'assistant' | 'system'
    content: string
  }>
  userTraits?: Array<{
    key: string
    value: string
    updatedAt?: string
  }>
  memoryNotes?: Array<{
    id: string
    note: string
    createdAt: string
  }>
  character?: {
    name: string
    emoji: string
    styleInstructions: string
    adjustedTone: 'warm' | 'calm' | 'coachy'
  }
}

export function createCompanionPrompt(context: SystemPromptContext = {}): string {
  let prompt = COMPANION_SYSTEM_PROMPT

  // Add tone preset if specified
  if (context.tonePreset) {
    prompt += `\n\nCurrent tone preset: ${context.tonePreset}`
  }

  // Add resource candidate if available
  if (context.resourceCandidate) {
    prompt += `\n\nResource candidate: ${context.resourceCandidate.title}\n${context.resourceCandidate.snippet}`
    if (context.resourceCandidate.url) {
      prompt += `\nURL: ${context.resourceCandidate.url}`
    }
  }

  // Add conversation summary if available
  if (context.conversationSummary) {
    prompt += `\n\nConversation summary: ${context.conversationSummary}`
  }

  // Add recent messages if available
  if (context.recentMessages && context.recentMessages.length > 0) {
    prompt += `\n\nRecent conversation:`
    context.recentMessages.forEach(msg => {
      prompt += `\n${msg.role}: ${msg.content}`
    })
  }

  // Add user traits if available
  if (context.userTraits && context.userTraits.length > 0) {
    prompt += `\n\nUser traits and preferences:`
    context.userTraits.forEach(trait => {
      prompt += `\n- ${trait.key}: ${trait.value}`
    })
  }

  // Add relevant memory notes if available
  if (context.memoryNotes && context.memoryNotes.length > 0) {
    prompt += `\n\nRelevant memories:`
    context.memoryNotes.forEach(note => {
      prompt += `\n- ${note.note}`
    })
  }

  // Add character context if available
  if (context.character) {
    prompt += `\n\nCharacter: ${context.character.emoji} ${context.character.name}`
    prompt += `\nStyle: ${context.character.styleInstructions}`
    prompt += `\nTone: ${context.character.adjustedTone}`
  }

  prompt += `\n\nRespond naturally following the principles above.`
  
  return prompt
} 