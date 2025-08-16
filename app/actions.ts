'use server'

import { revalidatePath } from 'next/cache'
import { createJournalEntry, getJournalEntries, updateJournalEntry, deleteJournalEntry } from '@/lib/db'
import { createResource, getResources, updateResource, deleteResource } from '@/lib/db'
import type { JournalEntry, Resource } from '@/lib/types'

// Journal Actions
export async function addJournalEntry(data: Omit<JournalEntry, 'id' | 'created_at'>) {
  try {
    const entry = await createJournalEntry(data)
    revalidatePath('/journal')
    return { success: true, data: entry }
  } catch (error) {
    console.error('Error adding journal entry:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function fetchJournalEntries(userId: string) {
  try {
    const entries = await getJournalEntries(userId)
    return { success: true, data: entries }
  } catch (error) {
    console.error('Error fetching journal entries:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updateJournalEntryAction(id: string, data: Partial<Omit<JournalEntry, 'id' | 'created_at'>>) {
  try {
    const entry = await updateJournalEntry(id, data)
    revalidatePath('/journal')
    return { success: true, data: entry }
  } catch (error) {
    console.error('Error updating journal entry:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteJournalEntryAction(id: string) {
  try {
    await deleteJournalEntry(id)
    revalidatePath('/journal')
    return { success: true }
  } catch (error) {
    console.error('Error deleting journal entry:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

// Resource Actions
export async function addResource(data: Resource) {
  try {
    const resource = await createResource(data)
    revalidatePath('/toolkit')
    return { success: true, data: resource }
  } catch (error) {
    console.error('Error adding resource:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function fetchResources(type?: Resource['type']) {
  try {
    const resources = await getResources(type)
    return { success: true, data: resources }
  } catch (error) {
    console.error('Error fetching resources:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function updateResourceAction(id: string, data: Partial<Resource>) {
  try {
    const resource = await updateResource(id, data)
    revalidatePath('/toolkit')
    return { success: true, data: resource }
  } catch (error) {
    console.error('Error updating resource:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function deleteResourceAction(id: string) {
  try {
    await deleteResource(id)
    revalidatePath('/toolkit')
    return { success: true }
  } catch (error) {
    console.error('Error deleting resource:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
} 