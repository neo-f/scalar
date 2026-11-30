import type { SchemaObject } from '@scalar/workspace-store/schemas/v3.2/strict/openapi-document'
import { describe, expect, it } from 'vitest'

import { unwrapContentSchema } from './unwrap-content-schema'

describe('unwrap-content-schema', () => {
  describe('unwrapContentSchema', () => {
    it('returns undefined for undefined value', () => {
      expect(unwrapContentSchema(undefined)).toBeUndefined()
    })

    it('returns the schema unchanged when there is no contentSchema', () => {
      const schema = { type: 'string' } as SchemaObject

      expect(unwrapContentSchema(schema)).toBe(schema)
    })

    it('substitutes a plain contentSchema payload', () => {
      const schema = {
        contentMediaType: 'application/json',
        contentSchema: {
          type: 'object',
          properties: { cursor: { type: 'string' } },
          required: ['cursor'],
        },
      } as SchemaObject

      expect(unwrapContentSchema(schema)).toEqual({
        type: 'object',
        properties: { cursor: { type: 'string' } },
        required: ['cursor'],
      })
    })

    it('keeps a $ref payload intact so reference metadata survives', () => {
      const schema = {
        contentMediaType: 'application/json',
        contentSchema: { $ref: '#/components/schemas/ChatMessageEvent' },
      } as SchemaObject

      expect(unwrapContentSchema(schema)).toMatchObject({
        $ref: '#/components/schemas/ChatMessageEvent',
      })
    })

    it('prefers the outer description over the payload description', () => {
      const schema = {
        contentMediaType: 'application/json',
        description: 'The event payload.',
        contentSchema: {
          type: 'object',
          description: 'Payload schema description.',
        },
      } as SchemaObject

      expect(unwrapContentSchema(schema)).toMatchObject({
        type: 'object',
        description: 'The event payload.',
      })
    })

    it('leaves schemas with their own structure untouched', () => {
      const schema = {
        type: 'string',
        contentMediaType: 'application/json',
        contentSchema: { type: 'object' },
      } as SchemaObject

      expect(unwrapContentSchema(schema)).toBe(schema)
    })

    it('leaves composition schemas untouched', () => {
      const schema = {
        contentMediaType: 'application/json',
        oneOf: [{ type: 'string' }],
        contentSchema: { type: 'object' },
      } as SchemaObject

      expect(unwrapContentSchema(schema)).toBe(schema)
    })

    it('leaves schemas carrying their own $ref untouched', () => {
      const schema = {
        $ref: '#/components/schemas/SerializedPayload',
        contentSchema: { type: 'object' },
      } as SchemaObject

      expect(unwrapContentSchema(schema)).toBe(schema)
    })

    it('ignores non-object contentSchema values', () => {
      const schema = {
        contentMediaType: 'application/json',
        contentSchema: true,
      } as unknown as SchemaObject

      expect(unwrapContentSchema(schema)).toBe(schema)
    })
  })
})
