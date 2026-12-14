/**
 * Reporte adicional para el alcance móvil. El reporte estándar de Jest sigue
 * incluyendo las fuentes web; esta configuración solo separa su contribución.
 */
module.exports = {
  preset: "jest-expo",
  setupFilesAfterEnv: ["<rootDir>/tests/setup-fetch.ts"],
  coverageDirectory: "coverage-mobile",
  collectCoverageFrom: [
    "src/**/*.{ts,tsx,js,jsx}",
    "!src/**/*.d.ts",
    "!src/**/*.web.{ts,tsx,js,jsx}",
    "!src/**/web/**",
  ],
  moduleNameMapper: {
    "^@/assets/(.*)$": "<rootDir>/assets/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};
