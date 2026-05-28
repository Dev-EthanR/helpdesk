export default async function globalTeardown() {
  // Test DB is truncated at the start of globalSetup, so nothing to clean here.
  // Leaving the data in place after a run makes failing tests easier to debug.
}
