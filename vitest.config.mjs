export default {
  test: {
    include: ['tests/**/*.test.ts'],
    experimental: { viteModuleRunner: false, nodeLoader: false },
  },
};
