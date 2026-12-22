import nextVitals from 'eslint-config-next/core-web-vitals';

const config = [
  ...nextVitals,
  {
    // New in the React hooks plugin that ships with Next 16; existing code trips these without misbehaving.
    rules: {
      'react-hooks/purity': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/static-components': 'warn',
    },
  },
  { ignores: ['.next/**', 'next-env.d.ts', 'public/**'] },
];

export default config;
