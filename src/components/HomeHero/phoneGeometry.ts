import type { CSSProperties } from 'react'

/*
 * 입체 휴대폰의 옆면 띠·버튼 배치 (DS c-HomeHero: 이미지 파일이 아니라 화면·옆면·버튼·카메라를 HTML/CSS로 구성).
 * DS 홈 미리보기(ds-home-desktop 폭 317px, ds-home-mobile 폭 179px)에 기록된 값에서 규칙을 되짚었다.
 *   두께 t = round(폭 × 0.085), 모서리 r = 폭 × 0.165, 높이 = 폭 × 18.6 / 9 (aspect-ratio 9/18.6)
 *   곧은 띠: 길이 = 변 − 2r + 1, 모서리: 11.25°씩 8조각(중심 반지름 r·cos 5.625°, 길이 2r·sin 5.625° + 1)
 *   밝기 --shade = (1 + cos(각도 − 315°)) / 2 (왼쪽 위 빛)
 *   버튼: 왼쪽 3개(시작 −0.31H 길이 0.04H, −0.235H 0.075H, −0.14H 0.075H), 오른쪽 1개(−0.2H 0.12H), 높이 t × 0.38, 띠에서 1.6px 바깥
 */
export type Face = { key: string; style: CSSProperties }

const rad = (deg: number) => (deg * Math.PI) / 180
const shade = (deg: number) => (1 + Math.cos(rad(deg - 315))) / 2
const fixed = (n: number, d = 2) => Number(n.toFixed(d))

function face(x: number, y: number, rot: number, length: number, thickness: number): CSSProperties {
  return {
    width: `${fixed(length, 4)}px`,
    height: `${thickness}px`,
    marginLeft: `${fixed(-length / 2, 4)}px`,
    marginTop: `${fixed(-thickness / 2, 4)}px`,
    ['--shade' as string]: fixed(shade(rot), 3),
    transform: `var(--pose) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotateZ(${rot}deg) rotateX(90deg)`,
  }
}

export function phoneGeometry(width: number) {
  const w = Math.round(width)
  const h = (w * 18.6) / 9
  const t = Math.round(w * 0.085)
  const r = w * 0.165
  const bands: Face[] = []
  bands.push({ key: 'top', style: face(0, -h / 2, 0, w - 2 * r + 1, t) })
  bands.push({ key: 'right', style: face(w / 2, 0, 90, h - 2 * r + 1, t) })
  bands.push({ key: 'bottom', style: face(0, h / 2, 180, w - 2 * r + 1, t) })
  bands.push({ key: 'left', style: face(-w / 2, 0, 270, h - 2 * r + 1, t) })
  const step = 11.25
  const rc = r * Math.cos(rad(step / 2))
  const seg = 2 * r * Math.sin(rad(step / 2)) + 1
  const corners: [number, number, number][] = [
    [w / 2 - r, -(h / 2 - r), 0],
    [w / 2 - r, h / 2 - r, 90],
    [-(w / 2 - r), h / 2 - r, 180],
    [-(w / 2 - r), -(h / 2 - r), 270],
  ]
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i < 8; i++) {
      const a = start + step / 2 + i * step
      bands.push({ key: `c${a}`, style: face(cx + rc * Math.sin(rad(a)), cy - rc * Math.cos(rad(a)), a, seg, t) })
    }
  }
  const keyH = fixed(t * 0.38, 4)
  const keys: Face[] = [
    { side: -1, start: -0.31, len: 0.04 },
    { side: -1, start: -0.235, len: 0.075 },
    { side: -1, start: -0.14, len: 0.075 },
    { side: 1, start: -0.2, len: 0.12 },
  ].map((k, i) => {
    const length = h * k.len
    return { key: `k${i}`, style: face(k.side * (w / 2 + 1.6), h * k.start + length / 2, k.side < 0 ? 270 : 90, length, keyH) }
  })
  return { t, r: fixed(r, 3), bands, keys }
}
