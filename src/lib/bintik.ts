/** Bintik enamel acak yang selalu sama untuk benih yang sama. */
export function bintik(jumlah: number, lebar: number, tinggi: number, benih: number) {
  let s = benih;
  const acak = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  return Array.from({ length: jumlah }, () => ({
    x: Math.round(acak() * lebar),
    y: Math.round(acak() * tinggi),
    r: Math.round((0.6 + acak() * acak() * 2.6) * 10) / 10,
  }));
}
