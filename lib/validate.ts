import { z } from 'zod'

// Journal schemas
export const createJournalSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  body: z.string().min(1, 'Body is required').max(10000, 'Body too long'),
  tags: z.array(z.string()).optional(),
  moodSnapshot: z.record(z.string(), z.any()).optional()
})

export const journalListSchema = z.object({
  limit: z.number().min(1).max(100).optional().default(50),
  offset: z.number().min(0).optional().default(0)
})

// Plan schemas
export const createPlanSchema = z.object({
  goal: z.string().min(1, 'Goal is required').max(500, 'Goal too long'),
  actions: z.array(z.string()).min(1, 'At least one action is required')
})

// RAG query schema
export const ragQuerySchema = z.object({
  query: z.string().min(1, 'Query is required').max(1000, 'Query too long'),
  topic: z.string().optional(),
  k: z.number().min(1).max(10).optional().default(5),
  sessionId: z.string().uuid().optional()
})

// Email digest schema
export const emailDigestSchema = z.object({
  userId: z.string().uuid(),
  type: z.enum(['daily', 'weekly', 'monthly']),
  data: z.record(z.string(), z.any()).optional()
})

// Response schemas
export const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional()
})

export const planResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    planId: z.string().uuid()
  }).optional(),
  error: z.string().optional()
})

export const geminiTokenSchema = z.object({
  success: z.boolean(),
  data: z.object({
    token: z.string()
  }).optional(),
  error: z.string().optional()
})

// Type exports
export type CreateJournalRequest = z.infer<typeof createJournalSchema>
export type JournalListRequest = z.infer<typeof journalListSchema>
export type CreatePlanRequest = z.infer<typeof createPlanSchema>
export type RagQueryRequest = z.infer<typeof ragQuerySchema>
export type EmailDigestRequest = z.infer<typeof emailDigestSchema>
export type ApiResponse = z.infer<typeof apiResponseSchema>
export type PlanResponse = z.infer<typeof planResponseSchema>
export type GeminiTokenResponse = z.infer<typeof geminiTokenSchema> 