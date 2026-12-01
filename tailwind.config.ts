import type { Config } from 'tailwindcss'

// Tailwind v4는 클래스를 자동 탐지한다. 색상/폰트 토큰은 app/globals.css의 @theme에 있다
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
}

export default config
