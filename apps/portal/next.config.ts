import type {NextConfig}from'next';
const config:NextConfig={transpilePackages:['@sra/platform'],serverExternalPackages:['better-sqlite3','pg','sharp'],poweredByHeader:false,devIndicators:false};
export default config;
