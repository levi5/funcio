export class ExtractValueError extends Error {
  constructor (message: string) {
    super(`Extract Value Error: ${message}`)
    this.name = 'ExtractValueError'
  }
}
