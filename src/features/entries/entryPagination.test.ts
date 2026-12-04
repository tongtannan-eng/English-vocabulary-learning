import { describe, expect, it } from 'vitest'
import { entryPagination } from './entryPagination.ts'

describe('entry pagination', () => {
  it('starts at page one when changing scenes and keeps pagination independent for each selection', () => {
    const airport = { filter: 'category:机场', page: 2 }
    const shopping = entryPagination(airport, { type: 'filter', filter: 'category:购物' })
    expect(shopping).toEqual({ filter: 'category:购物', page: 1 })
    const secondPage = entryPagination(shopping, { type: 'page', page: 2 })
    expect(entryPagination(secondPage, { type: 'filter', filter: 'category:购物' })).toEqual(
      secondPage,
    )
    expect(entryPagination(secondPage, { type: 'filter', filter: 'all' })).toEqual({
      filter: 'all',
      page: 1,
    })
  })
})
