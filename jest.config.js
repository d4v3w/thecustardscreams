import nextJest from 'next/jest.js'

const createJestConfig = nextJest({
    // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
    dir: './',
})

// Add any custom config to be passed to Jest
/** @type {import('jest').Config} */
const config = {
    coverageProvider: 'v8',
    testEnvironment: 'jsdom',
    // Add more setup options before each test is run
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
    moduleNameMapper: {
        '^~/(.*)$': '<rootDir>/src/$1',
    },
    // Exclude Playwright e2e tests from Jest
    testPathIgnorePatterns: ['/node_modules/', '/e2e/', '<rootDir>/.claude/'],
    // Keep copies of the repository under .claude/ out of the module map too
    modulePathIgnorePatterns: ['<rootDir>/.claude/'],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default createJestConfig(config)
