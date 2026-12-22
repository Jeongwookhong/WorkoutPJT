import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // 프로젝트 지침은 CLAUDE.md로 관리하므로 AGENTS.md 자동 생성을 끈다
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
  // 예전 대시보드 주소(즐겨찾기, 홈 화면 바로가기)를 영상보기로 보낸다
  async redirects() {
    return [
      { source: '/dashboard', destination: '/videos', permanent: true },
      { source: '/dashboard/:path*', destination: '/videos', permanent: true },
    ]
  },
  // 서비스 워커는 브라우저가 오래 저장해 두면 고친 내용이 늦게 반영되므로 항상 새로 받게 한다
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ]
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
