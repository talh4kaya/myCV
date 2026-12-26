import type { Tile } from './tile';
import { PROJECTS, type Project } from './projects';

/* Projelerin kartları, Projeler sayfasındaki sırayla */
const toTile = (p: Project): Tile => ({
    id: p.id, logo: `/icons/comp/${p.logo}`, note: p.status, org: p.org, name: p.name, text: p.text, to: `/projeler/${p.id}`,
});
export const PROJECT_TILES = PROJECTS.map((p) => ({ area: p.area, tile: toTile(p) }));
