import tseslint from 'typescript-eslint';
import { oxogConfig } from './eslint.base.mjs';

export default [
  ...oxogConfig(),
  {
    // Repo policy kept from the 1.x config: typescript-eslint's strict rules.
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    rules: Object.assign({}, ...tseslint.configs.strict.map((config) => config.rules ?? {})),
  },
];
