// Stands in for @tanstack/react-start in the overview, which has no Start
// server: a server fn is its handler, never called (the data is seeded)
const chain = {
  inputValidator: () => chain,
  middleware: () => chain,
  handler: (fn: (...args: never[]) => unknown) => fn,
}

export const createServerFn = () => chain
export const createMiddleware = () => chain
