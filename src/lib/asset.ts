/** public/assets 아래 파일 주소 (배포 위치가 바뀌어도 BASE_URL 기준으로 찾는다) */
export const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`

/** 상품·분류 그림 (public/assets/products/<이름>.webp) */
export const productImage = (key: string) => asset(`products/${key}.webp`)
