/** Garis ombak berulang setinggi 2 x tinggi, ditutup sampai dasar. */
export function jalurOmbak({ lebar, periode, tinggi, y, dasar, geser = 0 }: {
  lebar: number; periode: number; tinggi: number; y: number; dasar: number; geser?: number;
}) {
  let d = `M${-geser} ${y}q${periode / 4} ${-tinggi * 2} ${periode / 2} 0`;
  for (let x = periode / 2 - geser; x < lebar; x += periode / 2) d += `t${periode / 2} 0`;
  return `${d}V${dasar}H${-geser}Z`;
}
