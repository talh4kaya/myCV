import { COMPETITIONS, COMP_KINDS, type CompKind } from '../data/competitions';
import WorkPage from './WorkPage';

/* Yarışmalar: kartta önce alınan sonuç, büyük yazıyla. Türe göre süzülür; sırası
   data/competitions'tan (önce dereceler, sonra finaller). Kart yarışmada yapılan
   projenin sayfasını açar; Kaggle'ın sayfası yok, profiline gider. */
const kindName = (id: CompKind) => COMP_KINDS.find((k) => k.id === id)?.name ?? '';

const ITEMS = COMPETITIONS.map((c) => ({
    groups: [kindName(c.kind)],
    tile: { id: c.slug, logo: `/icons/comp/${c.logo}`, note: kindName(c.kind), lead: c.result, name: c.name, text: c.text, to: c.project ? `/projeler/${c.project}` : c.url ?? '/projeler' },
}));
const count = (o: string) => COMPETITIONS.filter((c) => c.outcome === o).length;

const Competitions = () => (
    <WorkPage
        title="Competitions."
        sub={`${ITEMS.length} so far, ${count('derece')} second places and ${count('final')} finals.`}
        filterLabel="Filter by type"
        groups={COMP_KINDS.map((k) => k.name)}
        items={ITEMS}
    />
);

export default Competitions;
