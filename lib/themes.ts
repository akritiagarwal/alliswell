export interface ThemePlaybook {
  id: string
  name: string
  description: string
  opening: string
  nudgeSet: Nudge[]
  closing: string
  preferredTags: string[]
}

export interface Nudge {
  id: string
  type: 'exercise' | 'quote' | 'technique' | 'question'
  title: string
  content: string
  duration?: string
  tags: string[]
}

export interface CBTMapping {
  feeling: string
  preferredTechniques: string[]
  tags: string[]
}

// Theme playbooks
export const themePlaybooks: Record<string, ThemePlaybook> = {
  'life-advice': {
    id: 'life-advice',
    name: 'Life Advice',
    description: 'Practical guidance for daily challenges',
    opening: "I'm here to help you navigate this situation. What specific challenge are you facing right now?",
    nudgeSet: [
      {
        id: 'la-1',
        type: 'technique',
        title: 'The 5-4-3-2-1 Grounding',
        content: 'Name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste.',
        duration: '2 minutes',
        tags: ['grounding', 'anxiety', 'stress']
      },
      {
        id: 'la-2',
        type: 'quote',
        title: 'Growth Mindset',
        content: '"The only way to do great work is to love what you do." - Steve Jobs',
        tags: ['motivation', 'growth', 'purpose']
      },
      {
        id: 'la-3',
        type: 'exercise',
        title: 'Decision Matrix',
        content: 'List your options, then rate each on a scale of 1-10 for impact and effort.',
        duration: '5 minutes',
        tags: ['decision-making', 'clarity', 'planning']
      }
    ],
    closing: "Remember, every challenge is an opportunity to grow. You've got this!",
    preferredTags: ['work', 'relationships', 'growth', 'decisions']
  },

  'emotional-reflection': {
    id: 'emotional-reflection',
    name: 'Emotional Reflection',
    description: 'Explore and understand your feelings',
    opening: "Let's take a moment to explore what you're feeling. Can you describe the emotion as if it were a weather pattern?",
    nudgeSet: [
      {
        id: 'er-1',
        type: 'technique',
        title: 'Emotion Labeling',
        content: 'Try to name the specific emotion you\'re feeling. Is it frustration, disappointment, or something else?',
        duration: '1 minute',
        tags: ['self-awareness', 'emotions', 'mindfulness']
      },
      {
        id: 'er-2',
        type: 'quote',
        title: 'Self-Compassion',
        content: '"Your feelings are valid. You don\'t need to justify them to anyone."',
        tags: ['self-compassion', 'validation', 'acceptance']
      },
      {
        id: 'er-3',
        type: 'exercise',
        title: 'Emotion Timeline',
        content: 'Trace back when this feeling started. What triggered it?',
        duration: '3 minutes',
        tags: ['reflection', 'triggers', 'awareness']
      }
    ],
    closing: "Understanding your emotions is the first step toward managing them. You're doing important work.",
    preferredTags: ['emotions', 'self-awareness', 'mindfulness', 'healing']
  },

  'storytelling': {
    id: 'storytelling',
    name: 'Storytelling',
    description: 'Share experiences and find meaning',
    opening: "Every experience has a story. What moment would you like to explore today?",
    nudgeSet: [
      {
        id: 'st-1',
        type: 'question',
        title: 'Narrative Reframing',
        content: 'How might you tell this story from a different perspective?',
        tags: ['reframing', 'perspective', 'meaning']
      },
      {
        id: 'st-2',
        type: 'quote',
        title: 'Story Power',
        content: '"The stories we tell ourselves shape our reality."',
        tags: ['narrative', 'meaning', 'perspective']
      },
      {
        id: 'st-3',
        type: 'exercise',
        title: 'Hero\'s Journey',
        content: 'What challenge are you facing? What strengths are you discovering?',
        duration: '4 minutes',
        tags: ['strength', 'growth', 'resilience']
      }
    ],
    closing: "Your story matters. Every chapter contributes to who you're becoming.",
    preferredTags: ['meaning', 'narrative', 'growth', 'resilience']
  },

  'deeper-questions': {
    id: 'deeper-questions',
    name: 'Deeper Questions',
    description: 'Philosophical exploration and self-discovery',
    opening: "Let's explore the deeper questions. What's been on your mind lately that feels important to understand?",
    nudgeSet: [
      {
        id: 'dq-1',
        type: 'question',
        title: 'Values Clarification',
        content: 'What matters most to you right now? What would you fight for?',
        tags: ['values', 'purpose', 'clarity']
      },
      {
        id: 'dq-2',
        type: 'quote',
        title: 'Wisdom',
        content: '"The unexamined life is not worth living." - Socrates',
        tags: ['philosophy', 'reflection', 'wisdom']
      },
      {
        id: 'dq-3',
        type: 'exercise',
        title: 'Future Self',
        content: 'What would your future self thank you for doing today?',
        duration: '3 minutes',
        tags: ['future', 'purpose', 'direction']
      }
    ],
    closing: "The questions you ask shape the answers you find. Keep exploring.",
    preferredTags: ['philosophy', 'purpose', 'meaning', 'wisdom']
  },

  'spirituality': {
    id: 'spirituality',
    name: 'Spirituality',
    description: 'Mindfulness and inner peace',
    opening: "Let's create a moment of presence. What's calling for your attention right now?",
    nudgeSet: [
      {
        id: 'sp-1',
        type: 'technique',
        title: 'Mindful Breathing',
        content: 'Take 3 deep breaths. Inhale peace, exhale tension.',
        duration: '1 minute',
        tags: ['mindfulness', 'breathing', 'calm']
      },
      {
        id: 'sp-2',
        type: 'quote',
        title: 'Inner Peace',
        content: '"Peace comes from within. Do not seek it without." - Buddha',
        tags: ['peace', 'mindfulness', 'inner']
      },
      {
        id: 'sp-3',
        type: 'exercise',
        title: 'Gratitude Practice',
        content: 'Name 3 things you\'re grateful for right now, no matter how small.',
        duration: '2 minutes',
        tags: ['gratitude', 'positivity', 'mindfulness']
      }
    ],
    closing: "May you find peace in this moment and carry it forward.",
    preferredTags: ['mindfulness', 'peace', 'gratitude', 'spirituality']
  },

  'quick-answers': {
    id: 'quick-answers',
    name: 'Quick Answers',
    description: 'Fast, actionable insights',
    opening: "I'm here for quick, practical help. What do you need right now?",
    nudgeSet: [
      {
        id: 'qa-1',
        type: 'technique',
        title: 'The 2-Minute Rule',
        content: 'If it takes less than 2 minutes, do it now.',
        duration: '2 minutes',
        tags: ['productivity', 'action', 'momentum']
      },
      {
        id: 'qa-2',
        type: 'quote',
        title: 'Action',
        content: '"The best time to plant a tree was 20 years ago. The second best time is now."',
        tags: ['action', 'timing', 'motivation']
      },
      {
        id: 'qa-3',
        type: 'exercise',
        title: 'Micro-Goal',
        content: 'What\'s the smallest step you can take toward your goal right now?',
        duration: '1 minute',
        tags: ['goals', 'action', 'progress']
      }
    ],
    closing: "Small actions create big changes. You've got this!",
    preferredTags: ['action', 'productivity', 'goals', 'momentum']
  }
}

// CBT technique mappings based on feelings
export const cbtMappings: CBTMapping[] = [
  {
    feeling: 'anxious',
    preferredTechniques: ['breathing', 'grounding', 'progressive-relaxation'],
    tags: ['anxiety', 'stress', 'calm', 'breathing']
  },
  {
    feeling: 'stressed',
    preferredTechniques: ['mindfulness', 'time-management', 'boundaries'],
    tags: ['stress', 'balance', 'self-care', 'boundaries']
  },
  {
    feeling: 'sad',
    preferredTechniques: ['self-compassion', 'gratitude', 'social-connection'],
    tags: ['sadness', 'self-compassion', 'gratitude', 'connection']
  },
  {
    feeling: 'angry',
    preferredTechniques: ['timeout', 'perspective-taking', 'assertive-communication'],
    tags: ['anger', 'communication', 'perspective', 'boundaries']
  },
  {
    feeling: 'overwhelmed',
    preferredTechniques: ['prioritization', 'delegation', 'self-care'],
    tags: ['overwhelm', 'priorities', 'self-care', 'balance']
  },
  {
    feeling: 'tired',
    preferredTechniques: ['rest', 'energy-management', 'boundaries'],
    tags: ['fatigue', 'rest', 'energy', 'self-care']
  },
  {
    feeling: 'lonely',
    preferredTechniques: ['social-connection', 'self-compassion', 'meaningful-activities'],
    tags: ['loneliness', 'connection', 'community', 'meaning']
  },
  {
    feeling: 'grateful',
    preferredTechniques: ['gratitude-practice', 'sharing', 'mindfulness'],
    tags: ['gratitude', 'positivity', 'connection', 'mindfulness']
  },
  {
    feeling: 'hopeful',
    preferredTechniques: ['goal-setting', 'visualization', 'action-planning'],
    tags: ['hope', 'goals', 'future', 'action']
  }
]

// Get playbook by theme ID
export function getPlaybook(themeId: string): ThemePlaybook | null {
  return themePlaybooks[themeId] || null
}

// Get CBT techniques for a feeling
export function getCBTTechniques(feeling: string): CBTMapping | null {
  return cbtMappings.find(mapping => mapping.feeling === feeling) || null
}

// Get preferred tags for RAG bias
export function getPreferredTags(themeId?: string, feelings?: string[]): string[] {
  const tags: string[] = []
  
  // Add theme tags
  if (themeId) {
    const playbook = getPlaybook(themeId)
    if (playbook) {
      tags.push(...playbook.preferredTags)
    }
  }
  
  // Add feeling-based CBT tags
  if (feelings) {
    feelings.forEach(feeling => {
      const cbtMapping = getCBTTechniques(feeling)
      if (cbtMapping) {
        tags.push(...cbtMapping.tags)
      }
    })
  }
  
  return Array.from(new Set(tags)) // Remove duplicates
}

// Get opening message for theme
export function getThemeOpening(themeId: string): string {
  const playbook = getPlaybook(themeId)
  return playbook?.opening || "How can I support you today?"
}

// Get closing message for theme
export function getThemeClosing(themeId: string): string {
  const playbook = getPlaybook(themeId)
  return playbook?.closing || "Take care of yourself."
}

// Get nudges for theme
export function getThemeNudges(themeId: string): Nudge[] {
  const playbook = getPlaybook(themeId)
  return playbook?.nudgeSet || []
} 