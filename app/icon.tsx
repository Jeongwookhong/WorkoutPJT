import { ImageResponse } from 'next/og'
import { AppIconArt } from '@/components/brand/AppIconArt'

// 안드로이드 홈 화면 설치에 필요한 192px, 512px 아이콘을 만든다 (/icon/192, /icon/512)
const ICON_SIZES = [192, 512] as const

export function generateImageMetadata() {
  return ICON_SIZES.map((size) => ({
    id: String(size),
    size: { width: size, height: size },
    contentType: 'image/png',
  }))
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const size = Number(await id)
  return new ImageResponse(<AppIconArt size={size} />, {
    width: size,
    height: size,
  })
}
