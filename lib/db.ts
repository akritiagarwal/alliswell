import { createClient } from './supabase/server'
import type { JournalEntry, Plan, Resource } from './types'

// Journal CRUD operations
export async function createJournalEntry(data: Omit<JournalEntry, 'id' | 'created_at'>) {
  const supabase = createClient()
  
  const { data: entry, error } = await supabase
    .from('journal')
    .insert(data)
    .select()
    .single()

  if (error) {
    console.error('Error creating journal entry:', error)
    throw new Error(`Failed to create journal entry: ${error.message}`)
  }

  return entry
}

export async function getJournalEntries(userId: string) {
  const supabase = createClient()
  
  const { data: entries, error } = await supabase
    .from('journal')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching journal entries:', error)
    throw new Error(`Failed to fetch journal entries: ${error.message}`)
  }

  return entries
}

export async function getJournalEntry(id: string) {
  const supabase = createClient()
  
  const { data: entry, error } = await supabase
    .from('journal')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching journal entry:', error)
    throw new Error(`Failed to fetch journal entry: ${error.message}`)
  }

  return entry
}

export async function updateJournalEntry(id: string, data: Partial<Omit<JournalEntry, 'id' | 'created_at'>>) {
  const supabase = createClient()
  
  const { data: entry, error } = await supabase
    .from('journal')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating journal entry:', error)
    throw new Error(`Failed to update journal entry: ${error.message}`)
  }

  return entry
}

export async function deleteJournalEntry(id: string) {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('journal')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting journal entry:', error)
    throw new Error(`Failed to delete journal entry: ${error.message}`)
  }

  return true
}

// Plans CRUD operations
export async function createPlan(data: Omit<Plan, 'id' | 'created_at'>) {
  const supabase = createClient()
  
  const { data: plan, error } = await supabase
    .from('plans')
    .insert(data)
    .select()
    .single()

  if (error) {
    console.error('Error creating plan:', error)
    throw new Error(`Failed to create plan: ${error.message}`)
  }

  return plan
}

export async function getPlans(userId: string) {
  const supabase = createClient()
  
  const { data: plans, error } = await supabase
    .from('plans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching plans:', error)
    throw new Error(`Failed to fetch plans: ${error.message}`)
  }

  return plans
}

export async function getPlan(id: string) {
  const supabase = createClient()
  
  const { data: plan, error } = await supabase
    .from('plans')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching plan:', error)
    throw new Error(`Failed to fetch plan: ${error.message}`)
  }

  return plan
}

export async function updatePlan(id: string, data: Partial<Omit<Plan, 'id' | 'created_at'>>) {
  const supabase = createClient()
  
  const { data: plan, error } = await supabase
    .from('plans')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating plan:', error)
    throw new Error(`Failed to update plan: ${error.message}`)
  }

  return plan
}

export async function deletePlan(id: string) {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('plans')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting plan:', error)
    throw new Error(`Failed to delete plan: ${error.message}`)
  }

  return true
}

// Resources CRUD operations
export async function createResource(data: Resource) {
  const supabase = createClient()
  
  const { data: resource, error } = await supabase
    .from('resources')
    .insert(data)
    .select()
    .single()

  if (error) {
    console.error('Error creating resource:', error)
    throw new Error(`Failed to create resource: ${error.message}`)
  }

  return resource
}

export async function getResources(type?: Resource['type']) {
  const supabase = createClient()
  
  let query = supabase
    .from('resources')
    .select('*')
    .order('id', { ascending: true })

  if (type) {
    query = query.eq('type', type)
  }

  const { data: resources, error } = await query

  if (error) {
    console.error('Error fetching resources:', error)
    throw new Error(`Failed to fetch resources: ${error.message}`)
  }

  return resources
}

export async function getResource(id: string) {
  const supabase = createClient()
  
  const { data: resource, error } = await supabase
    .from('resources')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching resource:', error)
    throw new Error(`Failed to fetch resource: ${error.message}`)
  }

  return resource
}

export async function updateResource(id: string, data: Partial<Resource>) {
  const supabase = createClient()
  
  const { data: resource, error } = await supabase
    .from('resources')
    .update(data)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('Error updating resource:', error)
    throw new Error(`Failed to update resource: ${error.message}`)
  }

  return resource
}

export async function deleteResource(id: string) {
  const supabase = createClient()
  
  const { error } = await supabase
    .from('resources')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting resource:', error)
    throw new Error(`Failed to delete resource: ${error.message}`)
  }

  return true
}

// Search resources by tags
export async function searchResourcesByTags(tags: string[]) {
  const supabase = createClient()
  
  const { data: resources, error } = await supabase
    .from('resources')
    .select('*')
    .overlaps('tags', tags)
    .order('id', { ascending: true })

  if (error) {
    console.error('Error searching resources by tags:', error)
    throw new Error(`Failed to search resources: ${error.message}`)
  }

  return resources
} 