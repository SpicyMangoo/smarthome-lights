export function logInfo(message: string): void {
  console.log(`${new Date().toISOString()} INFO ${message}`);
}

export function logError(message: string): void {
  console.error(`${new Date().toISOString()} ERROR ${message}`);
}
