import type {NextConfig} from 'next';
const config:NextConfig={transpilePackages:['@sra/platform'],serverExternalPackages:['better-sqlite3','pg','sharp'],devIndicators:false,poweredByHeader:false};export default config;
