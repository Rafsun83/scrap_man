import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../src/database/database.options.js';
import { restoreSeedCategories } from './seed-categories.js';

/** Brings the test database up to the latest migration and loads the categories once. */
export default async function setup() {
  const ds = new DataSource(databaseOptions(process.env.DATABASE_URL!));
  await ds.initialize();
  try {
    await ds.runMigrations();
    await restoreSeedCategories(ds);
  } finally {
    await ds.destroy();
  }
}
