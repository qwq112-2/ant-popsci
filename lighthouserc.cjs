// lighthouserc.cjs - Lighthouse CI 配置
// Story 1.8: 首页 / 桌面 4 项门禁 ≥ 阈值
// 触发：GitHub Actions ci.yml 中 `pnpm dlx @lhci/cli autorun`
module.exports = {
  ci: {
    collect: {
      // CI 中先 build 再 preview；@lhci/cli 自动启动 server + 跑 audit
      startServerCommand: 'pnpm --filter web preview --port 4321',
      url: ['http://localhost:4321/'],
      numberOfRuns: 1,  // v1 单次（节省 CI 时间）；未来可改 3 次取中位数
      settings: {
        preset: 'desktop',  // v1 桌面优先（与 1.7 Lighthouse 手测一致）
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.85 }],
        'categories:accessibility': ['error', { minScore: 0.90 }],
        'categories:best-practices': ['error', { minScore: 0.90 }],
        'categories:seo': ['error', { minScore: 0.90 }],
      },
    },
    upload: {
      target: 'temporary-public-storage',  // v1 简化；未来可改 LHCI Server 长期跟踪
    },
  },
};
