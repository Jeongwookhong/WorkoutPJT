import { ImageResponse } from 'next/og'
import { AppIconArt } from '@/components/brand/AppIconArt'

// 아이폰에서 '홈 화면에 추가'할 때 쓰는 아이콘 (애플 권장 크기 180px)
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(<AppIconArt size={size.width} />, size)
}
