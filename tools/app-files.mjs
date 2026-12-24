/* The app's own code, in the order the build joins it (src/app/*.js). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const APP_FILES = fs.readdirSync(path.join(ROOT, 'src/app')).filter(f => f.endsWith('.js')).sort().map(f => 'src/app/' + f);
export const appSource = () => APP_FILES.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('');
