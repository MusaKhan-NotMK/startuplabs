export function sanitizeText(input: string) {
  // Basic sanitization placeholder — expand as needed
  return input.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
}
