import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // 프로젝트 지침은 CLAUDE.md로 관리하므로 AGENTS.md 자동 생성을 끈다
  agentRules: false,
  cacheComponents: true,
  partialPrefetching: true,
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
