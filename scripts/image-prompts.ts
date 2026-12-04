// Prompts for every photo on the demo site. `out` paths follow the Task 4 content layout; the
// extension is rewritten to the real mime type by generate-images.ts if the model returns another format.
export type Aspect = '16:9' | '4:3' | '1:1' | '3:4';
export type ImageSpec = { out: string; prompt: string; aspect: Aspect };

export const STYLE = [
  'Documentary reportage photograph, shot on a full-frame camera with a 35mm lens, natural daylight, honest unstaged look,',
  'slightly imperfect real-life framing, realistic textures and materials.',
  'Setting: realistic Polish homes, either panel-block flats from the 1970s-1990s, detached family houses from the suburbs of Torun, or prewar brick tenement flats (kamienice) in central Torun and small towns nearby.',
  'Absolutely no text, no letters, no numbers, no logos, no signs, no watermarks anywhere in the image.',
  'Any people wear plain graphite-grey work clothes, are shown from a distance or from behind or with hands only, and no close-up of faces',
  '(the only exception is the explicitly requested portrait).',
].join(' ');

export const USLUGI = [
  {
    slug: 'hydraulika',
    prompt:
      'A plumber in graphite work clothes, seen from behind, fitting copper and PEX pipes under a kitchen sink in a Polish flat, tools on a cloth on the floor.',
    aspect: '4:3',
  },
  {
    slug: 'elektryka',
    prompt:
      'Open apartment electrical distribution board with neatly arranged colour-coded wiring, a gloved hand in graphite sleeve holding a tester, panel-block hallway.',
    aspect: '4:3',
  },
  {
    slug: 'lazienki-pod-klucz',
    prompt:
      'A freshly finished modern small bathroom in a panel-block flat: large-format grey tiles, walk-in shower with glass, white washbasin with oak shelf, soft daylight from a small window.',
    aspect: '4:3',
  },
  {
    slug: 'ogrzewanie-i-pompy-ciepla',
    prompt:
      'An air-source heat pump outdoor unit beside the wall of a detached single-family house near Torun, tidy gravel bed, garden and lawn, overcast soft light.',
    aspect: '4:3',
  },
  {
    slug: 'wykonczenia-wnetrz',
    prompt:
      'A bright living room being finished: smooth freshly painted white walls, oak herringbone floor, a ladder and paint rollers neatly placed, nobody in frame.',
    aspect: '4:3',
  },
] as const satisfies readonly { slug: string; prompt: string; aspect: Aspect }[];

type Scenes = { glowne: string; przed: string; po: string; detal: string };
export type Realizacja = { slug: string; title: string; usluga: string; miejscowosc: string; scenes: Scenes };

export const REALIZACJE: Realizacja[] = [
  {
    slug: 'remont-lazienki-w-bloku-na-rubinkowie',
    title: 'Remont łazienki w bloku na Rubinkowie',
    usluga: 'lazienki-pod-klucz',
    miejscowosc: 'Toruń, Rubinkowo',
    scenes: {
      glowne: 'Finished bathroom in a 1980s panel-block flat, graphite tiles, wall-hung toilet, walk-in shower, wide view from the door.',
      przed: 'Old dated bathroom in a 1980s panel-block flat before renovation: yellowed cream tiles, cast-iron bathtub, worn plumbing, dim light.',
      po: 'The same small panel-block bathroom after renovation: large grey tiles, walk-in shower with glass panel, white vanity, bright and clean.',
      detal: 'Close detail of tiled shower corner with a matte black rain shower and neat even grout lines, no people.',
    },
  },
  {
    slug: 'nowa-instalacja-elektryczna-na-bydgoskim-przedmiesciu',
    title: 'Nowa instalacja elektryczna na Bydgoskim Przedmieściu',
    usluga: 'elektryka',
    miejscowosc: 'Toruń, Bydgoskie Przedmieście',
    scenes: {
      glowne: 'High-ceilinged prewar tenement flat in Torun with fresh plaster, new wall chases with conduit being finished, an electrician in graphite clothes seen from behind.',
      przed: 'Old aluminium wiring and a crumbling fuse box in a prewar tenement stairwell flat, peeling paint, before renovation.',
      po: 'New modern distribution board with neat wiring, clean white wall, new sockets and switches installed in the same flat.',
      detal: 'Close-up of a hand in graphite sleeve connecting cables inside a flush-mounted socket box, tidy cable runs.',
    },
  },
  {
    slug: 'pompa-ciepla-w-domu-w-lubiczu',
    title: 'Pompa ciepła w domu w Lubiczu',
    usluga: 'ogrzewanie-i-pompy-ciepla',
    miejscowosc: 'Lubicz',
    scenes: {
      glowne: 'A 1990s detached brick house in Lubicz with a new air-source heat pump unit beside the wall, garden in early autumn.',
      przed: 'Old coal boiler room in a detached house basement, soot-stained walls, a worn cast-iron boiler and a pile of fuel, before replacement.',
      po: 'The same boiler room now clean and modern: wall-mounted hydraulic module, buffer tank, insulated copper pipes, white walls.',
      detal: 'Close detail of the heat pump outdoor unit fan and insulated refrigerant lines entering the house wall, no people.',
    },
  },
  {
    slug: 'instalacja-wodna-w-domu-w-zlotorii',
    title: 'Instalacja wodna w domu w Złotorii',
    usluga: 'hydraulika',
    miejscowosc: 'Złotoria',
    scenes: {
      glowne: 'Plumber in graphite clothes, seen from behind, installing a new water manifold in the utility room of a new detached house.',
      przed: 'Bare unfinished utility room of a detached house with loose pipe ends sticking out of the concrete wall, buckets and bare floor.',
      po: 'The finished utility room with a tidy colour-coded water manifold, insulated pipes, a water heater and a washing machine connection.',
      detal: 'Close detail of a brass manifold with shut-off valves and PEX pipes, neatly arranged, no people.',
    },
  },
  {
    slug: 'wykonczenie-mieszkania-pod-klucz-na-mokrem',
    title: 'Wykończenie mieszkania pod klucz na Mokrem',
    usluga: 'wykonczenia-wnetrz',
    miejscowosc: 'Toruń, Mokre',
    scenes: {
      glowne: 'Open-plan living room and kitchen of a finished 3-room flat on Mokre, oak floor, white walls, warm daylight, minimal furniture.',
      przed: 'Same flat as a bare shell after developer handover: grey concrete floor, unplastered walls, window without sills, plastic buckets.',
      po: 'The living room after finishing work: smooth painted walls, oak herringbone floor, baseboards, new doors, ready for furniture.',
      detal: 'Close detail of a clean painted corner with white baseboard meeting an oak floor, precise finishing work, no people.',
    },
  },
  {
    slug: 'modernizacja-instalacji-w-kamienicy-w-chelmzy',
    title: 'Modernizacja instalacji w kamienicy w Chełmży',
    usluga: 'hydraulika',
    miejscowosc: 'Chełmża',
    scenes: {
      glowne: 'Old brick tenement building in the town centre of Chelmza, a plumber in graphite clothes seen from behind carrying pipes up the stairs.',
      przed: 'Rusty old galvanised vertical pipes and a leaking joint in a tenement building basement, damp wall, dim light.',
      po: 'Same basement with new insulated polypropylene risers and ball valves, clean painted wall, tidy installation.',
      detal: 'Close detail of a freshly welded polypropylene pipe fitting with insulation, no people.',
    },
  },
  {
    slug: 'lazienka-dla-seniorow-w-ciechocinku',
    title: 'Łazienka dla seniorów w Ciechocinku',
    usluga: 'lazienki-pod-klucz',
    miejscowosc: 'Ciechocinek',
    scenes: {
      glowne: 'Accessible bathroom in a flat in Ciechocinek, level-entry shower with fold-down seat, grab bars, light warm tiles, bright.',
      przed: 'Old bathroom with a high-sided bathtub and a narrow step, worn tiles, awkward layout, before renovation.',
      po: 'Same bathroom after renovation: curbless shower with non-slip floor, chrome grab bars, wide door, light tiles.',
      detal: 'Close detail of a thermostatic shower mixer, a folding shower seat and a grab bar on a light tiled wall, no people.',
    },
  },
];

export type Poradnik = { slug: string; title: string; prompt: string };
export const PORADNIK: Poradnik[] = [
  {
    slug: 'ile-kosztuje-remont-lazienki-w-toruniu-w-2026-roku',
    title: 'Ile kosztuje remont łazienki w Toruniu w 2026 roku',
    prompt: 'A bathroom mid-renovation in a Polish panel-block flat: stack of tiles, bags of tile adhesive, new bathtub frame, a spirit level on the floor, no people.',
  },
  {
    slug: 'pompa-ciepla-w-domu-z-lat-90',
    title: 'Pompa ciepła w domu z lat 90.',
    prompt: 'A 1990s detached house with a hipped roof and brick facade near Torun, with an air-source heat pump unit on the side wall, autumn light.',
  },
  {
    slug: 'wymiana-instalacji-elektrycznej-w-bloku',
    title: 'Wymiana instalacji elektrycznej w bloku',
    prompt: 'A hallway of a 1970s panel-block flat with open wall chases, new conduit and a fresh distribution board box on the wall, no people.',
  },
  {
    slug: 'jak-przygotowac-mieszkanie-do-remontu',
    title: 'Jak przygotować mieszkanie do remontu',
    prompt: 'A flat living room prepared for renovation: furniture pushed to the centre and covered with plastic sheeting, floor covered with cardboard, boxes stacked, no people.',
  },
];

export const IMAGES: ImageSpec[] = [
  {
    out: 'src/assets/hero.jpg',
    aspect: '16:9',
    prompt:
      'Wide establishing photo: two tradespeople in graphite work clothes seen from behind, standing in a bright, half-renovated Polish flat with fresh plaster walls, looking at a window, warm daylight.',
  },
  {
    out: 'src/assets/zespol/marek-i-ewa.jpg',
    aspect: '4:3',
    prompt:
      'Natural portrait of a Polish couple in their 40s, Marek and Ewa, owners of a renovation company, wearing graphite work jackets, standing relaxed and smiling slightly in a bright renovated living room. Allowed close-up of faces for this image only. Realistic skin, not retouched.',
  },
  ...USLUGI.map((u) => ({ out: `src/assets/uslugi/${u.slug}.jpg`, prompt: u.prompt, aspect: u.aspect as Aspect })),
  ...REALIZACJE.flatMap((r) => {
    const base = `src/content/realizacje/${r.slug}`;
    return [
      { out: `${base}/glowne.jpg`, prompt: r.scenes.glowne, aspect: '4:3' as Aspect },
      { out: `${base}/przed.jpg`, prompt: r.scenes.przed, aspect: '4:3' as Aspect },
      { out: `${base}/po.jpg`, prompt: r.scenes.po, aspect: '4:3' as Aspect },
      { out: `${base}/detal.jpg`, prompt: r.scenes.detal, aspect: '4:3' as Aspect },
    ];
  }),
  ...PORADNIK.map((p) => ({ out: `src/content/poradnik/${p.slug}/glowne.jpg`, prompt: p.prompt, aspect: '16:9' as Aspect })),
];
