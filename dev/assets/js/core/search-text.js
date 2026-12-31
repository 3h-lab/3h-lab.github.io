// 统一目录与全站搜索中的重音字母和化学式下标。
export function normalize(value) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}
