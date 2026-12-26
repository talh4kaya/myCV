import { FIELDS, filtersOf } from '../data/fields';
import { PROJECT_TILES } from '../data/projectTiles';
import WorkPage from './WorkPage';

/* Projeler: bütün projeler kart olarak, dört alana göre süzülür;
   bir proje birden çok alanda çıkabilir (data/fields). Kart projenin
   kendi sayfasını (/projeler/:id) açar. Sırası data/projects'ten. */
const ITEMS = PROJECT_TILES.map(({ area, tile }) => ({ groups: filtersOf(area), tile }));
const IN_USE = PROJECT_TILES.filter((p) => p.tile.note === 'In use').length;

const Works = () => (
    <WorkPage
        title="Projects."
        sub={`${ITEMS.length} so far, ${IN_USE} in use at companies.`}
        filterLabel="Filter by field"
        groups={FIELDS.map((f) => f.name)}
        items={ITEMS}
    />
);

export default Works;
