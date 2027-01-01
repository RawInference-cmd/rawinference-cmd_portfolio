import { describe, expect, it } from 'vitest'
import { handlePublicRoutes } from '../../worker/routes/public.js'
import { handleSkills } from '../../worker/routes/resources/skills.js'

function createDb({ categories = [], skills = [] } = {}) {
  const state = {
    categories: new Map(categories.map((category) => [category.id, { ...category }])),
    skills: skills.map((skill) => ({ ...skill })),
  }

  class Statement {
    constructor(sql) {
      this.sql = sql
      this.values = []
    }

    bind(...values) {
      this.values = values
      return this
    }

    async first() {
      const [value] = this.values
      if (/SELECT title FROM skill_categories/i.test(this.sql)) {
        return state.categories.get(value) || null
      }
      if (/COUNT\(\*\) AS count FROM skills WHERE category_id/i.test(this.sql)) {
        return { count: state.skills.filter((skill) => skill.category_id === value).length }
      }
      if (/SELECT id FROM skill_categories/i.test(this.sql)) {
        return state.categories.has(value) ? { id: value } : null
      }
      if (/COUNT\(\*\) AS c FROM skills/i.test(this.sql)) {
        return { c: state.skills.length }
      }
      return null
    }

    async all() {
      if (/SELECT \* FROM skill_categories/i.test(this.sql)) {
        return { results: [...state.categories.values()] }
      }
      if (/SELECT \* FROM skills/i.test(this.sql)) {
        return { results: state.skills }
      }
      return { results: [] }
    }

    async run() {
      const [categoryId, name, level, score, iconKey, isVisible, id] = this.values
      if (/INSERT INTO skills/i.test(this.sql)) {
        const nextId = state.skills.reduce((max, skill) => Math.max(max, skill.id || 0), 0) + 1
        state.skills.push({
          id: nextId,
          category_id: categoryId,
          name,
          level,
          score,
          icon_key: iconKey,
          is_visible: isVisible,
        })
        return { success: true, meta: { last_row_id: nextId } }
      }
      if (/UPDATE skills SET/i.test(this.sql)) {
        const skill = state.skills.find((entry) => entry.id === id)
        if (skill) {
          Object.assign(skill, {
            category_id: categoryId,
            name,
            level,
            score,
            icon_key: iconKey,
            is_visible: isVisible,
          })
        }
      } else if (/DELETE FROM skills/i.test(this.sql)) {
        state.skills = state.skills.filter((skill) => skill.id !== Number(this.values[0]))
      }
      return { success: true, meta: { changes: 1 } }
    }
  }

  return {
    state,
    prepare(sql) {
      return new Statement(sql)
    },
  }
}

function skillBody(categoryId, extra = {}) {
  return {
    categoryId,
    name: 'Test skill',
    level: 'Proficient',
    score: 75,
    ...extra,
  }
}

describe('skill resource regression coverage', () => {
  it.each(['POST', 'PUT'])('rejects %s when categoryId does not exist', async (method) => {
    const db = createDb()
    const response = await handleSkills(
      db,
      'skills',
      method === 'PUT' ? '1' : null,
      method,
      new Request('https://portfolio.test/api/admin/skills', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(skillBody('missing-category')),
      }),
    )

    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({
      error: 'Select an existing skill category before saving this skill.',
    })
  })

  it('blocks single and bulk deletion of a category with assigned skills', async () => {
    const db = createDb({
      categories: [{ id: 'tools', title: 'Tools' }],
      skills: [{ id: 1, category_id: 'tools', name: 'React', icon_key: 'react' }],
    })

    const single = await handleSkills(
      db,
      'skill-categories',
      'tools',
      'DELETE',
      new Request('https://portfolio.test/api/admin/skill-categories/tools', { method: 'DELETE' }),
    )
    const bulk = await handleSkills(
      db,
      'skill-categories',
      null,
      'POST',
      new Request('https://portfolio.test/api/admin/skill-categories/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ table: 'skill-categories', action: 'delete', ids: ['tools'] }),
      }),
    )

    for (const response of [single, bulk]) {
      expect(response.status).toBe(409)
      expect((await response.json()).error).toMatch(/1 skill.*still assigned/i)
    }
    expect(db.state.categories.has('tools')).toBe(true)
  })

  it.each(['reassigned', 'deleted'])('allows category deletion after its skill is %s', async (action) => {
    const db = createDb({
      categories: [
        { id: 'tools', title: 'Tools' },
        { id: 'empty', title: 'Empty' },
      ],
      skills: [{ id: 1, category_id: 'tools', name: 'React', icon_key: 'react' }],
    })

    if (action === 'reassigned') {
      await handleSkills(
        db,
        'skills',
        '1',
        'PUT',
        new Request('https://portfolio.test/api/admin/skills/1', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(skillBody('empty')),
        }),
      )
    } else {
      await handleSkills(
        db,
        'skills',
        '1',
        'DELETE',
        new Request('https://portfolio.test/api/admin/skills/1', { method: 'DELETE' }),
      )
    }

    const response = await handleSkills(
      db,
      'skill-categories',
      'tools',
      'DELETE',
      new Request('https://portfolio.test/api/admin/skill-categories/tools', { method: 'DELETE' }),
    )

    expect(response).toBeNull()
    expect(db.state.categories.has('tools')).toBe(true)
  })

  it.each([
    ['iconKey', 'new'],
    ['icon_key', 'edited'],
  ])('normalizes legacy icon values on skill %s writes', async (field, action) => {
    const db = createDb({ categories: [{ id: 'tools', title: 'Tools' }] })
    const body = skillBody('tools', { [field]: ' Code (Default) ' })
    const postResponse = await handleSkills(
      db,
      'skills',
      null,
      'POST',
      new Request('https://portfolio.test/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    )

    expect(postResponse.status).toBe(201)
    expect(db.state.skills[0].icon_key).toBe('code')

    if (action === 'edited') {
      const putResponse = await handleSkills(
        db,
        'skills',
        '1',
        'PUT',
        new Request('https://portfolio.test/api/admin/skills/1', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
      )
      expect(putResponse.status).toBe(200)
      expect(db.state.skills[0].icon_key).toBe('code')
    }
  })

  it('includes iconKey for both categories and skills in the public portfolio response', async () => {
    const db = createDb({
      categories: [{ id: 'tools', title: 'Tools', icon_key: 'layers', is_visible: 1 }],
      skills: [{
        id: 1,
        category_id: 'tools',
        name: 'React',
        level: 'Proficient',
        score: 75,
        icon_key: 'react',
        is_visible: 1,
      }],
    })
    const response = await handlePublicRoutes(
      new Request('https://portfolio.test/api/portfolio'),
      { DB: db },
    )
    const portfolio = await response.json()

    expect(portfolio.skillCategories[0]).toMatchObject({ iconKey: 'layers' })
    expect(portfolio.skillCategories[0].skills[0]).toMatchObject({ iconKey: 'react' })
  })
})
