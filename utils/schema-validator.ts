import fs from 'fs/promises'
import path from 'path'
import { Ajv } from 'ajv'
import addFormats from 'ajv-formats'
import { redactSensitiveData } from './logger'

import { createSchema } from 'genson-js';

const SCHEMA_BASE_PATH = './response-schemas'
const ajv = new Ajv({ allErrors: true })
addFormats(ajv)

export async function validateSchema(dirName: string, fileName: string, jsonObject: object, shouldCreateSchema: boolean = false) {
  const schemaPath = path.join(SCHEMA_BASE_PATH, dirName, `${fileName}_schema.json`)

  if (shouldCreateSchema) await generateSchema(jsonObject, schemaPath)

  const schema = await loadSchema(schemaPath)

  const validate = ajv.compile(schema)

  const valid = validate(jsonObject)
  if (!valid) {
    throw new Error(`Schema validation failed: ${fileName}_schema.json\n` +
      `${JSON.stringify(validate.errors, null, 4)}\n\n` +
      `Actual response body:\n` +
      `${JSON.stringify(redactSensitiveData(jsonObject), null, 4)}`
    )
  }

}

async function loadSchema(schemaPath: string) {
  try {
    const schemaContent = await fs.readFile(schemaPath, 'utf-8')
    return JSON.parse(schemaContent)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(`Failed to read schema file at: ${schemaPath}. Error: ${message}`)
  }
}

async function generateSchema(jsonObject: object, schemaPath: string) {
    try {
      console.log(`Generating new schema for: ${schemaPath}`);
      const generatedSchema = createSchema(jsonObject);
      addKnownPropertyFormats(generatedSchema);

      await fs.mkdir(path.dirname(schemaPath), { recursive: true })
      await fs.writeFile(schemaPath, JSON.stringify(generatedSchema, null, 4))
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      throw new Error(`Failed to create JSON schema file: ${message}`)
    }
 
}

function addKnownPropertyFormats(schema: unknown): void {
  if (Array.isArray(schema)) {
    schema.forEach(addKnownPropertyFormats)
    return
  }

  if (!isRecord(schema)) return

  const properties = schema.properties

  if (isRecord(properties)) {
    for (const [propertyName, propertySchema] of Object.entries(properties)) {
      if (isRecord(propertySchema)) {
        const format = propertyFormats[propertyName]
        if (format) propertySchema.format = format
      }
    }
  }

  Object.values(schema).forEach(addKnownPropertyFormats)
}

const propertyFormats: Record<string, string> = {
  createdAt: 'date-time',
  updatedAt: 'date-time',
  image: 'uri',
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
