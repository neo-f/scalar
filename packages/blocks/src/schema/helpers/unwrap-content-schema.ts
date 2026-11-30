import { resolve } from '@scalar/workspace-store/resolve'
import type { SchemaObject } from '@scalar/workspace-store/schemas/v3.2/strict/openapi-document'

/** Keywords that give a schema renderable structure of its own. */
const STRUCTURE_KEYWORDS = ['$ref', 'type', 'properties', 'items', 'allOf', 'oneOf', 'anyOf', 'enum', 'const'] as const

/**
 * Checks if a schema declares renderable structure of its own. A `contentSchema`
 * next to any of these is a secondary annotation and must not replace the schema.
 */
const hasOwnStructure = (schema: SchemaObject): boolean => STRUCTURE_KEYWORDS.some((keyword) => keyword in schema)

/**
 * Substitutes the `contentSchema` payload of a serialized string for display.
 *
 * OpenAPI 3.2 uses `contentMediaType` plus `contentSchema` to describe a payload
 * carried inside a string — the `data` field of a server-sent event
 * (`text/event-stream` `itemSchema`) is the canonical case. Such a schema has no
 * structure of its own, so the schema tree renders it as an empty row and the
 * payload stays invisible.
 *
 * The payload is resolved through the store rather than spread, so `$ref`
 * metadata survives and model chips, expansion and cycle detection behave like
 * any object property. An outer `description` wins over the payload's own,
 * matching `$ref` sibling precedence.
 */
export const unwrapContentSchema = (value: SchemaObject | undefined): SchemaObject | undefined => {
  // Cheap membership test first: this runs once per rendered property, so the
  // common schema without `contentSchema` must not pay for anything below.
  if (!value || !('contentSchema' in value) || typeof value.contentSchema !== 'object' || !value.contentSchema) {
    return value
  }

  if (hasOwnStructure(value)) {
    return value
  }

  const resolved = resolve.schema(value.contentSchema)

  if (value.description) {
    return { ...resolved, description: value.description }
  }

  return resolved
}
