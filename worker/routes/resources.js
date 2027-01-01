import { handleBasics } from './resources/basics.js'
import { handleSkills } from './resources/skills.js'
import { handleTimeline } from './resources/timeline.js'
import { handleProjects } from './resources/projects.js'
import { handleCertificates } from './resources/certificates.js'
import { handleMetadata } from './resources/metadata.js'
import { handleNotes } from './resources/notes.js'

const handlers = [handleBasics, handleSkills, handleTimeline, handleProjects, handleCertificates, handleMetadata, handleNotes]

export async function handleCrudResource(db, resource, itemId, method, request) {
  for (const handler of handlers) {
    const response = await handler(db, resource, itemId, method, request)
    if (response) return response
  }
  return null
}
