declare module 'virtual:symbols' {
  const symbols: import('./data').MapSymbol[]
  export default symbols
}

/** The version in package.json. */
declare const __VERSION__: string
