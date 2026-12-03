const {createRequire}=require('node:module');
const {buildSync}=createRequire(require.resolve('wrangler/package.json'))('esbuild');
buildSync({entryPoints:['src/hotseat.mjs'],outfile:'public/v2-local-rules.mjs',bundle:true,format:'esm',platform:'browser',target:'es2020'});
