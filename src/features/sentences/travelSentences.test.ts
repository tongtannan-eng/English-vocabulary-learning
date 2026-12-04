import { describe, expect, it } from 'vitest'
import { addTravelSentences } from './travelSentences.ts'

describe('travel sentences', () => {
  it('adds categorized, valid expressions without replacing existing entries or duplicating them on repeat', () => {
    const original = { id: 'own', english: 'Hello.', chinese: '你好', createdAt: 1, updatedAt: 1 }
    const first = addTravelSentences([original], 10)
    expect(first).toContainEqual(original)
    expect(first).toContainEqual(
      expect.objectContaining({ english: 'How much is this?', category: '购物' }),
    )
    expect(first.every((item) => item.english && item.chinese && item.id)).toBe(true)
    expect(addTravelSentences(first, 20)).toEqual(first)
  })

  it('adds new travel scenarios alongside previously imported and edited entries', () => {
    const existing = {
      id: 'old',
      english: 'How much is this?',
      chinese: '我自己修改的释义',
      category: '购物',
      createdAt: 1,
      updatedAt: 2,
    }
    const result = addTravelSentences([existing], 10)
    expect(
      result.filter((item) => item.english === existing.english && item.category === '购物'),
    ).toEqual([existing])
    expect(result).toContainEqual(
      expect.objectContaining({ english: "I'd like to check this bag, please.", category: '机场' }),
    )
    expect(result).toContainEqual(
      expect.objectContaining({ english: 'There is no hot water in my room.', category: '酒店' }),
    )
  })
})
