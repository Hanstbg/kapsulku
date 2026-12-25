/** Memilih satu dari tiga warna botol, tetap sama untuk kapsul yang sama. */
export function warnaDariId(id: string) {
  let n = 0;
  for (const c of id) n += c.charCodeAt(0);
  return n % 3;
}
