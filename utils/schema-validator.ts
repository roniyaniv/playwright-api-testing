import fs from 'fs/promises'
import path from 'path'
import { Ajv } from 'ajv'

const SCHEMA_BASE_PATH = './response-schemas'
const ajv = new Ajv({ allErrors: true })

export async function validateSchema(dirName: string, fileName: string, jsonObject: object) {
  const schemaPath = path.join(SCHEMA_BASE_PATH, dirName, `${fileName}_schema.json`)
  const schema = await loadSchema(schemaPath)
  console.log(schema);

  const validate = ajv.compile(schema)

  const valid = validate(jsonObject)
  if (!valid) {
    throw new Error(`Schema validation failed: ${fileName}_schema.json\n` + 
      `${JSON.stringify(validate.errors, null, 4)}\n\n` +
      `Actual response body:\n` +
      `${JSON.stringify(jsonObject, null, 4)}`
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