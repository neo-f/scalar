import { resolve } from '@scalar/workspace-store/resolve'
import type { SchemaObject } from '@scalar/workspace-store/schemas/v3.2/strict/openapi-document'

/**
 * OpenAPI 3.2 uses `contentMediaType` plus `contentSchema` to describe a
 * serialized payload carried inside a string — the `data` field of a
 * server-sent event (`text/event-stream` `itemSchema`) is the canonical case.
 *
 * Such a schema has no `type` and no `properties` of its own, so the schema
 * tree renders it as an empty row: the payload structure hidden inside
 * `contentSchema` is never shown.
 *
 * For display we substitute the payload schema, keeping a `$ref` intact so the
 * model chip and the expandable property tree behave exactly like any object
 * property. The wire format (a JSON string on the `data:` line) stays
 * documented by the surrounding operation and the generated examples.
 *
 * A schema that declares its own structure alongside `contentSchema` — or is
 * itself a reference — is left untouched: the annotation is secondary there,
 * and substituting would hide the referenced schema's own rendering.
 */
export const unwrapContentSchema = (value: SchemaObject | undefined): SchemaObject | undefined => {
  // Cheap exit before any allocation: this runs once per rendered property.
  if (!value || typeof value !== 'object' || !('contentSchema' in value)) {
    return value
  }

  const { contentSchema, ...outer } = value as SchemaObject & {
    contentSchema?: SchemaObject | { $ref: string }
  }

  if (!contentSchema || typeof contentSchema !== 'object') {
    return value
  }

  const hasOwnStructure =
    '$ref' in outer ||
    'type' in outer ||
    'properties' in outer ||
    'items' in outer ||
    'oneOf' in outer ||
    'anyOf' in outer ||
    'allOf' in outer ||
    'enum' in outer ||
    'const' in outer

  if (hasOwnStructure) {
    return value
  }

  // Resolve through the store so reference metadata survives: a hand-built
  // `{ $ref }` object is not part of the document's magic proxy and cannot be
  // resolved downstream. The resolved view keeps the `$ref` string, so model
  // chips and cycle detection behave like any object property.
  const resolved = resolve.schema(contentSchema as SchemaObject)

  // The outer description (if any) wins over the payload schema's own, the
  // same precedence a `$ref` sibling description gets elsewhere. The resolved
  // view already carries the target's fields inline, so spreading is safe.
  if (outer.description) {
    return { ...resolved, description: outer.description } as SchemaObject
  }

  return resolved as SchemaObject
}
