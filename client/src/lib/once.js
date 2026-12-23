/** Wrap a function that loads something, so that it runs once and always returns that first promise. */
export function once(load) {
  let promise;
  return () => (promise ??= load());
}
