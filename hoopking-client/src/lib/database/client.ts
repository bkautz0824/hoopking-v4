// HoopKing v4 Database Client
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

// Create PostgreSQL connection
const connectionString = process.env.DATABASE_URL!

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required')
}

// For serverless/edge deployment, use max_prepared_statements: 0
const client = postgres(connectionString, {
  max: 1,
  max_prepared_statements: 0
})

export const db = drizzle(client, { schema })

// Export types for convenience
export type Database = typeof db
export * from './schema'