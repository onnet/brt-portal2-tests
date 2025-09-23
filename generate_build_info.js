const fs = require('fs');
const versionContent = `export const APP_BUILD_TS = ${Math.floor(Date.now() / 1000)};`;
fs.writeFileSync('src/zportal_build_ts.js', versionContent);
