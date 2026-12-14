// `npm run preview`: serves dist/ the way the hosts do (scripts/lib/distServer.mjs),
// so a build can be checked before it is uploaded.
//
//   npm run preview -- --port 4173
import { createDistServer } from './lib/distServer.mjs';

const portFlag = process.argv.indexOf('--port');
const port = Number(portFlag >= 0 ? process.argv[portFlag + 1] : process.argv[2]) || 4173;

createDistServer().listen(port, () => console.log(`Serving dist/ as the hosts would. Local: http://localhost:${port}/`));
