/* eslint-disable @typescript-eslint/no-explicit-any */
// Polyfills para compatibilidad con browsers antiguos (Android/tablet)

if (typeof (globalThis as any) === 'undefined') {
  const g: any = Function('return this')()
  g.globalThis = g
}

// @ts-ignore
if (!Object.hasOwn) {
  (Object as any).hasOwn = function(obj: object, prop: PropertyKey) {
    return Object.prototype.hasOwnProperty.call(obj, prop)
  }
}

if (!(Object as any).fromEntries) {
  (Object as any).fromEntries = function(entries: any[]) {
    const obj: any = {}
    for (const [k, v] of entries) obj[k] = v
    return obj
  }
}

if (!Array.prototype.flat) {
  (Array.prototype as any).flat = function(depth: number = 1): any[] {
    const flatten = (arr: any[], d: number): any[] =>
      arr.reduce((acc: any[], val: any) =>
        acc.concat(Array.isArray(val) && d > 0 ? flatten(val, d - 1) : val), [])
    return flatten(this, depth)
  }
}

if (!Array.prototype.flatMap) {
  (Array.prototype as any).flatMap = function(fn: (v: any, i: number, arr: any[]) => any) {
    return this.map(fn).flat(1)
  }
}

if (typeof TextEncoder !== 'undefined' && !TextEncoder.prototype.encodeInto) {
  (TextEncoder.prototype as any).encodeInto = function(str: string, arr: Uint8Array) {
    const encoded = this.encode(str)
    const len = Math.min(encoded.length, arr.length)
    arr.set(encoded.subarray(0, len))
    return { read: len, written: len }
  }
}

// @ts-ignore
if (!String.prototype.at) {
  (String.prototype as any).at = function(n: number) {
    n = Math.trunc(n) || 0
    if (n < 0) n += this.length
    if (n < 0 || n >= this.length) return undefined
    return this[n]
  }
}

// @ts-ignore
if (!Array.prototype.at) {
  (Array.prototype as any).at = function(n: number) {
    n = Math.trunc(n) || 0
    if (n < 0) n += this.length
    if (n < 0 || n >= this.length) return undefined
    return this[n]
  }
}

if (!Promise.allSettled) {
  (Promise as any).allSettled = function(promises: Promise<any>[]) {
    return Promise.all(promises.map((p: Promise<any>) =>
      Promise.resolve(p).then(
        (v: any) => ({ status: 'fulfilled', value: v }),
        (e: any) => ({ status: 'rejected', reason: e })
      )
    ))
  }
}
