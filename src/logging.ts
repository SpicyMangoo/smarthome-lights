export function logInfo(message: string): void {
  console.error(`${new Date().toISOString()} INFO ${message}`);
}
