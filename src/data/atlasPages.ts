// Visual Atlas card content. It lives apart from the renderers in VisualAtlas.tsx so
// the build can read card titles for the content index (scripts/build-content-index.cjs)
// and so pages that only need card text do not also load the drawing code.

export type TubeVisual = {
  id: string;
  label: string;
  name: string;
  colors: {
    slant: string;
    butt: string;
    base: string;
  };
  note: string;
  growth?: 'heavy' | 'light' | 'none';
};

/**
 * A real clinical image shown beside the drawn board. Every field below the
 * caption exists because reusing someone else's image carries conditions: the
 * source has to be named, the licence stated, and the original reachable.
 * Nothing goes in here that we have not confirmed the terms for.
 */
export type AtlasPhoto = {
  src: string;
  alt: string;
  /** What the student should actually find in this frame. */
  caption: string;
  /** The stage or tube on the board this photo matches. */
  stageLabel: string;
  /** Rendered under the image, verbatim. */
  credit: string;
  license: string;
  /** The page the image is published on, free of charge. */
  sourceUrl: string;
};

export type AtlasPage = {
  slug: string;
  title: string;
  eyebrow: string;
  summary: string;
  /**
   * What Google shows in the result listing, where the card's own title and
   * summary make a poor one.
   *
   * The summary is written for someone who has already opened the card, so it
   * opens with a definition. A searcher typing "pyr test" already has the
   * definition and wants the reading. Where these two fields are set, App.tsx
   * uses them verbatim in place of the generated title and the shared
   * "Visual clinical microbiology bench card..." tail that every card
   * otherwise carries.
   *
   * Keep searchTitle near 60 characters and searchDescription near 155, or
   * Google truncates them mid-sentence. Only pages that earn real impressions
   * need them; everything else falls back to the generated form.
   */
  searchTitle?: string;
  searchDescription?: string;
  /**
   * Other valid names for the same organism, shown under the title. Students
   * meet the synonyms in different textbooks and sources, and not knowing they
   * are one organism costs them marks.
   */
  alsoCalled?: string[];
  boardTitle: string;
  boardNote: string;
  ariaLabel: string;
  visualType: 'lia' | 'utilization' | 'disk-susceptibility' | 'esculin-hydrolysis' | 'fermentation' | 'flagella-stain' | 'gelatin-hydrolysis' | 'growth-temperature' | 'hippurate-hydrolysis' | 'indole-production' | 'lap-test' | 'litmus-milk' | 'bile-esculin' | 'bile-solubility' | 'butyrate-disk' | 'camp-test' | 'catalase' | 'cetrimide' | 'citrate' | 'coagulase' | 'decarboxylase' | 'dnase' | 'mrvp' | 'microdase' | 'motility' | 'mrs-broth' | 'mug-test' | 'nitrate-reduction' | 'nitrite-reduction' | 'onpg-test' | 'optochin-test' | 'oxidase-test' | 'of-medium' | 'phenylalanine-deaminase' | 'pyr-test' | 'pyruvate-broth' | 'salt-tolerance' | 'spot-indole' | 'tsi-test' | 'urease-test' | 'xv-factor-test' | 'microscope-giardia' | 'microscope-cryptosporidium' | 'microscope-entamoeba' | 'microscope-trichomonas' | 'microscope-enterobius' | 'microscope-strongyloides' | 'microscope-hookworm' | 'microscope-trichuris' | 'microscope-plasmodium' | 'microscope-babesia' | 'microscope-trypanosoma' | 'microscope-toxoplasma' | 'microscope-leishmania' | 'microscope-ascaris' | 'microscope-trichostrongylus' | 'microscope-trichinella' | 'microscope-microfilaria' | 'microscope-taenia-egg' | 'microscope-paragonimus' | 'microscope-schistosoma' | 'microscope-hymenolepis' | 'microscope-diphyllobothrium' | 'microscope-echinococcus' | 'microscope-plasmodium-panel' | 'microscope-cyclospora-cystoisospora' | 'microscope-entamoeba-panel' | 'microscope-operculated-eggs' | 'microscope-blastocystis' | 'microscope-dientamoeba' | 'microscope-clonorchis' | 'microscope-fasciola' | 'microscope-dipylidium' | 'microscope-taenia-scolex' | 'mycology-mucorales' | 'mycology-aspergillus-fumigatus' | 'mycology-histoplasma' | 'mycology-blastomyces' | 'mycology-coccidioides' | 'mycology-dermatophyte-panel' | 'mycology-candida-germ-tube' | 'mycology-cryptococcus' | 'mycology-sporothrix' | 'mycology-paracoccidioides' | 'mycology-fusarium' | 'mycology-penicillium-talaromyces' | 'mycology-scopulariopsis' | 'mycology-paecilomyces' | 'mycology-scedosporium' | 'mycology-trichosporon' | 'mycology-dematiaceous-panel' | 'mycology-aspergillus-comparison' | 'mycology-sclerotic-bodies' | 'mycology-bipolaris-exserohilum' | 'mycology-cladosporium' | 'mycology-chromo-agents' | 'mycology-exophiala' | 'virology-cpe-panel' | 'virology-herpesvirus-cpe' | 'virology-cmv-inclusion' | 'virology-respiratory-naat' | 'virology-hepatitis-b-serology' | 'virology-hiv-screening' | 'virology-em-morphology' | 'microscope-balantidium' | 'microscope-free-living-amoebae' | 'microscope-commensal-amoebae' | 'microscope-chilomastix' | 'microscope-plasmodium-vivax' | 'microscope-plasmodium-malariae' | 'microscope-plasmodium-ovale' | 'microscope-microsporidia' | 'microscope-sarcoptes' | 'microscope-lice' | 'mycology-pneumocystis' | 'mycology-candida-cornmeal' | 'mycology-malassezia' | 'mycology-mucorales-comparison' | 'mycology-arthroconidia-comparison' | 'mycology-tissue-yeast-comparison' | 'mycology-trichophyton-comparison' | 'mycology-hair-invasion';
  tubes: TubeVisual[];
  /** Real-specimen images paired with the drawn board. */
  photoReferences?: AtlasPhoto[];
  readoutTitle: string;
  readoutRows: string[][];
  trapTitle: string;
  trapBody: string;
  trapBullets: string[];
  interpretationTitle: string;
  interpretationRows: string[][];
  takeaways: string[];
  remember: string;
  biochemicalTestId?: string;
  relatedLearnSlug?: string;
  divr?: {
    detect: string;
    identify: string[];
    verify: string;
    report: string;
  };
};

export const atlasPages: AtlasPage[] = [
  {
    slug: 'lysine-iron-agar',
    title: 'Lysine Iron Agar Reaction Guide',
    eyebrow: 'Visual Atlas Prototype',
    summary: 'An original Learn Microbes bench visual for reading LIA tube patterns without relying on textbook photos.',
    boardTitle: 'LIA tubes A-E',
    boardNote: 'Read the slant first, then the butt, then H2S blackening.',
    ariaLabel: 'Illustrated lysine iron agar tube reactions A through E',
    visualType: 'lia',
    tubes: [
      {
        id: 'A',
        label: 'K/K',
        name: 'Alkaline slant / alkaline butt',
        colors: { slant: '#7b4fa3', butt: '#6b3a98', base: '#7d4cab' },
        note: 'Lysine decarboxylase positive. The butt turns acid first, then goes back to purple.'
      },
      {
        id: 'B',
        label: 'K/K + H2S',
        name: 'Alkaline slant / blackened butt',
        colors: { slant: '#7b4fa3', butt: '#151313', base: '#080808' },
        note: 'Hydrogen sulfide blackening can mask the butt reaction.'
      },
      {
        id: 'C',
        label: 'K/A',
        name: 'Alkaline slant / acid butt',
        colors: { slant: '#7b4fa3', butt: '#f4a51f', base: '#f2a01b' },
        note: 'Glucose fermented, lysine decarboxylase negative.'
      },
      {
        id: 'D',
        label: 'R/A',
        name: 'Red slant / acid butt',
        colors: { slant: '#c42632', butt: '#f3a51e', base: '#eda11e' },
        note: 'Red slant suggests lysine deamination.'
      },
      {
        id: 'E',
        label: 'Control',
        name: 'Uninoculated medium',
        colors: { slant: '#a98bc4', butt: '#9470b8', base: '#a07fc2' },
        note: 'Use the baseline color to judge true reaction shifts.'
      }
    ],
    readoutTitle: 'Color-to-result anchors',
    readoutRows: [
      ['Purple slant', 'Alkaline reaction', 'Usually written as K'],
      ['Yellow butt', 'Acid from glucose fermentation', 'Usually written as A'],
      ['Purple butt after early acid', 'Lysine decarboxylase positive', 'Supports LDC-positive interpretation'],
      ['Red slant', 'Lysine deaminase activity', 'Think Proteeae-style deamination logic'],
      ['Blackening', 'H2S production', 'May obscure the butt color']
    ],
    trapTitle: 'Do not read LIA as one color',
    trapBody: 'LIA is a pattern read. The slant, butt, and blackening answer different questions, so one dramatic color can hide the full interpretation.',
    trapBullets: [
      'Blackening means H2S is present.',
      'Red slant points toward deamination.',
      'Yellow butt means acid remains in the butt.'
    ],
    interpretationTitle: 'LIA study readout',
    interpretationRows: [
      ['K/A', 'Lysine decarboxylase negative', 'Glucose fermented, butt stays acid/yellow.'],
      ['K/K', 'Lysine decarboxylase positive when glucose was fermented first', 'Butt returns alkaline/purple after decarboxylation.'],
      ['K/K + H2S', 'H2S positive', 'Black precipitate can cover the butt color; report H2S separately.'],
      ['R/A', 'Lysine deaminase positive', 'Red slant with acid butt; separates deaminating organisms.'],
      ['Control', 'Baseline medium', 'Do not interpret as a patient isolate reaction.']
    ],
    takeaways: [
      'Always separate slant, butt, and H2S.',
      'LIA is especially useful in Enterobacterales branch logic.',
      'Use LIA with TSI/KIA, indole, urease, motility, and organism context.'
    ],
    remember: 'Original visuals should teach the concept, not recreate a textbook figure.',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'acetamide-utilization',
    title: 'Acetamide Utilization Visual Guide',
    eyebrow: 'Visual Atlas',
    summary: 'A bench-card style visual for recognizing acetamide utilization as growth plus alkalinization, not just a pretty blue-green tube.',
    boardTitle: 'Acetamide slants A-B',
    boardNote: 'Positive means the organism grows and shifts the medium blue from alkaline products.',
    ariaLabel: 'Illustrated acetamide utilization slants showing positive and negative reactions',
    visualType: 'utilization',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Growth with blue alkaline shift',
        colors: { slant: '#18a2be', butt: '#167c9f', base: '#0b6f91' },
        note: 'Acetamide is used; ammonia raises pH and pushes the indicator blue.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'No growth or green unchanged medium',
        colors: { slant: '#25b788', butt: '#16a36f', base: '#0f8c62' },
        note: 'No meaningful utilization; read with the control and organism context.',
        growth: 'none'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Visible growth', 'The isolate can grow using the available substrate', 'Required before trusting the color shift'],
      ['Blue medium', 'Alkaline products raised the pH', 'Supports a positive acetamide result'],
      ['Green medium', 'No alkaline shift', 'Usually negative if growth is absent or minimal'],
      ['Heavy inoculum', 'Can drag nutrients into the tube', 'May create a misleading result']
    ],
    trapTitle: 'Do not over-inoculate the slant',
    trapBody: 'Utilization tests ask whether the organism can use a specific substrate under limited conditions. Carryover from a heavy inoculum can blur that question.',
    trapBullets: [
      'Use a light inoculum from a pure culture.',
      'Judge growth and color together.',
      'Treat a weak or delayed reaction as organism- and method-dependent.'
    ],
    interpretationTitle: 'Acetamide study readout',
    interpretationRows: [
      ['Positive', 'Growth with blue alkalinization', 'Classically useful in nonfermenting Gram-negative rod workups such as Pseudomonas-style branch logic.'],
      ['Negative', 'No growth or green unchanged medium', 'Does not support acetamide utilization; correlate with oxidase, pigment, cetrimide, and growth temperature.'],
      ['Equivocal', 'Weak growth or delayed color change', 'Repeat or extend only according to local procedure; do not force a call from a faint tube.']
    ],
    takeaways: [
      'Acetamide positive is a growth-plus-blue pattern.',
      'A green tube with no meaningful growth is negative.',
      'Use acetamide as one branch point, not as a stand-alone ID.'
    ],
    remember: 'The teaching target is the decision rule: growth first, color second, profile always.',
    biochemicalTestId: 'acetamide',
    relatedLearnSlug: 'nonfermenting-gram-negative-rods'
  },
  {
    slug: 'acetate-utilization',
    title: 'Acetate Utilization Visual Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original acetate slant visual for reading growth and blue alkalinization in enteric and related bench profiles.',
    boardTitle: 'Acetate slants A-B',
    boardNote: 'A positive acetate reaction needs visible growth, often with a blue alkaline shift.',
    ariaLabel: 'Illustrated acetate utilization slants showing positive and negative reactions',
    visualType: 'utilization',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Growth with blue alkaline medium',
        colors: { slant: '#168fd0', butt: '#1179bc', base: '#0a629f' },
        note: 'The organism uses acetate and produces alkaline change.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Green medium without meaningful growth',
        colors: { slant: '#34bd8a', butt: '#21a871', base: '#16895c' },
        note: 'No usable acetate pattern; faint surface haze should be interpreted cautiously.',
        growth: 'light'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Growth on the slant', 'The organism tolerated the medium and used the carbon source', 'Needed for a positive call'],
      ['Blue color', 'Alkaline products shifted the indicator', 'Positive when paired with growth'],
      ['Green color', 'No alkaline shift', 'Negative when growth is absent or poor'],
      ['Delayed change', 'Some organisms may be slow or variable', 'Follow validated incubation timing']
    ],
    trapTitle: 'Acetate is not a single-organism answer',
    trapBody: 'Acetate is a profile-building test. It is most useful when combined with the Gram stain, colony behavior, oxidase, MacConkey growth, and the rest of the biochemical pattern.',
    trapBullets: [
      'Separate growth from color before interpreting.',
      'Do not use acetate alone to name an isolate.',
      'A faint haze is not the same as clear positive growth.'
    ],
    interpretationTitle: 'Acetate study readout',
    interpretationRows: [
      ['Positive', 'Growth with blue alkalinization', 'Supports acetate utilization in the correct organism context.'],
      ['Negative', 'No growth or unchanged green medium', 'Does not support acetate utilization; use with the rest of the profile.'],
      ['Delayed or weak', 'Subtle growth or late color shift', 'Check timing and controls before assigning significance.']
    ],
    takeaways: [
      'Read acetate as growth plus indicator change.',
      'Green without meaningful growth is negative.',
      'Use acetate to strengthen a profile, especially when separating similar Gram-negative branches.'
    ],
    remember: 'For students, the clean mental model is: substrate use creates growth; alkaline products turn the tube blue.',
    biochemicalTestId: 'acetate',
    relatedLearnSlug: 'gram-negative-rods-overview'
  },
  {
    slug: 'bacitracin-susceptibility',
    title: 'Bacitracin Susceptibility (A Disk)',
    eyebrow: 'Visual Atlas',
    summary: 'An original bench-card visual demonstrating bacitracin susceptibility for presumptive Group A strep identification.',
    searchTitle: 'Bacitracin (A Disk): Any Zone Means Group A Strep',
    searchDescription:
      'Any zone around the 0.04 unit Taxo A disk is susceptible and presumptively S. pyogenes. Growth right up to the 6 mm disk edge is resistant.',
    boardTitle: 'Bacitracin plates A-B',
    boardNote: 'Compare the zone of inhibition around the 0.04-unit bacitracin (A) disk.',
    ariaLabel: 'Illustrated bacitracin susceptibility plates showing susceptible and resistant reactions',
    visualType: 'disk-susceptibility',
    tubes: [
      {
        id: 'A',
        label: 'Susceptible (Positive)',
        name: 'Streptococcus pyogenes',
        colors: { slant: '#9e1b24', butt: '#ebd78d', base: '#9e1b24' },
        note: 'Any clear zone around the A disk counts as susceptible in a beta-hemolytic strep; presumptive identification for Group A Strep.'
      },
      {
        id: 'B',
        label: 'Resistant (Negative)',
        name: 'Streptococcus agalactiae',
        colors: { slant: '#9e1b24', butt: '#ebd78d', base: '#9e1b24' },
        note: 'No zone of inhibition; growth right up to the 6 mm disk edge.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Zone of Inhibition', 'Clear area around the disk where bacterial growth is inhibited', 'Shorthand: Zone (S)'],
      ['No Zone of Inhibition', 'Bacterial growth right up to the edge of the 6 mm disk', 'Shorthand: No Zone (R)'],
      ['Beta-Hemolysis', 'Complete lysis of red blood cells in agar, creating a cleared/yellowish appearance', 'Look for transparency around lawn'],
      ['0.04 U Disk (Taxo A)', 'Paper disk impregnated with 0.04 units of bacitracin', 'Labeled with "A"']
    ],
    trapTitle: 'Do not use bacitracin as a universal Strep ID',
    trapBody: 'Bacitracin susceptibility is only a presumptive test. It must only be performed on beta-hemolytic streptococci, as other organisms can be susceptible or resistant without clinical significance for Group A differentiation.',
    trapBullets: [
      'Perform only on pure cultures showing beta-hemolysis.',
      'Other beta-hemolytic strep (like Groups C and G) can occasionally be susceptible.',
      'Always confirm with serological typing (Lancefield groups) or PYR testing.'
    ],
    interpretationTitle: 'Bacitracin study readout',
    interpretationRows: [
      ['Susceptible (Positive)', 'Any zone of inhibition around the disk', 'Presumptive Streptococcus pyogenes (Group A streptococci) when the isolate is a beta-hemolytic strep.'],
      ['Resistant (Negative)', 'No zone of inhibition (growth up to disk)', 'Presumptively not Group A; Streptococcus agalactiae (Group B streptococci) is the usual control.'],
      ['Micrococcus vs. Staphylococcus (separate use)', 'Zone of more than 10 mm', 'Micrococcus is susceptible; Staphylococcus shows 10 mm or less. This cutoff is for catalase-positive cocci, not for Group A strep.'],
      ['Beta-Hemolytic Context', 'Must pair with morphology and catalase', 'Catalase-negative, Gram-positive cocci in chains; confirms it is streptococci first.']
    ],
    takeaways: [
      'Presumptively differentiates S. pyogenes (susceptible) from S. agalactiae (resistant).',
      'Requires a lawn of beta-hemolytic streptococci on sheep blood agar (SBA).',
      'The PYR test is more specific and has largely replaced bacitracin in modern labs, but bacitracin remains high-yield for exams (ASCP/ASCPi).'
    ],
    remember: 'PYR is positive for Group A Strep and Enterococci; use PYR alongside Bacitracin to secure your exam prep.',
    biochemicalTestId: 'bacitracin',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'bile-esculin',
    title: 'Bile Esculin Reaction Guide',
    eyebrow: 'Visual Atlas',
    summary: 'A visual reference for recognizing esculin hydrolysis in the presence of 4% bile salts as a key marker for Enterococci and Group D Streptococci.',
    searchTitle: 'Bile Esculin: Blackening Means Enterococcus or Group D',
    searchDescription:
      'Blackening of the slant is positive: the organism tolerates 4% bile and hydrolyzes esculin. Honey-amber is negative, which is where most viridans strep land.',
    boardTitle: 'Bile Esculin slants A-B',
    boardNote: 'Hydrolysis of esculin in the presence of bile creates a dark brown to black complex.',
    ariaLabel: 'Bile Esculin agar slants showing positive and negative reactions',
    visualType: 'bile-esculin',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Enterococcus faecalis',
        colors: { slant: '#121212', butt: '#181818', base: '#0a0a0a' },
        note: 'Growth and complete blackening of the slant medium.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Streptococcus pyogenes',
        colors: { slant: '#ca9e54', butt: '#b8893d', base: '#996f2a' },
        note: 'No growth and no color change (medium remains honey-amber).',
        growth: 'none'
      }
    ],
    readoutTitle: 'Color-to-result anchors',
    readoutRows: [
      ['Black precipitate', 'Esculin hydrolyzed to esculetin, reacting with ferric ions', 'Shorthand: Positive (+)'],
      ['Honey-amber medium', 'Esculin was not hydrolyzed; no ferric complex formed', 'Shorthand: Negative (-)'],
      ['Bile resistance', 'Ability to grow in 4% bile salts', 'Differentiates from other sensitive streptococci']
    ],
    trapTitle: 'Beware of weak/delayed reactions',
    trapBody: 'Some viridans streptococci can slowly hydrolyze esculin but are usually inhibited by the 4% bile salts. Do not misinterpret a slight brown tint on the slant surface as a solid positive reaction.',
    trapBullets: [
      'Positive requires >50% of the tube to be blackened.',
      'Check growth capability on selective media if esculin is weak.',
      'Ensure standard 24-48 hour incubation is complete before calling negative.'
    ],
    interpretationTitle: 'Bile Esculin study readout',
    interpretationRows: [
      ['Positive', 'Growth with blackening (>50% of tube)', 'Presumptive Enterococcus species or Streptococcus gallolyticus (formerly S. bovis) group.'],
      ['Negative', 'No growth or growth with no color change', 'Bile-sensitive or esculin-negative streptococci (e.g. S. pyogenes).'],
      ['Quality Control', 'Use E. faecalis and S. pyogenes', 'Confirms both the selectivity and differential reactivity of the agar slant.']
    ],
    takeaways: [
      'Differentiates Group D Streptococci and Enterococci from other streptococci.',
      'Requires both survival in 4% bile salts and active esculin hydrolysis.',
      'Always correlate with Gram stain morphology (GPC in pairs/chains) and catalase status (negative).'
    ],
    remember: 'PYR is also positive for Enterococcus, separating it from the S. gallolyticus (formerly S. bovis) group (PYR negative).',
    biochemicalTestId: 'bile-esculin',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'esculin-hydrolysis',
    title: 'Esculin Hydrolysis Visual Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original bench visual for reading esculin hydrolysis without confusing the plain esculin test with bile esculin.',
    searchTitle: 'Esculin Hydrolysis: Blackening, and Not the Bile Test',
    searchDescription:
      'Dark brown to black medium is positive; tan or amber is negative. Plain esculin asks only whether esculin is split, while bile esculin adds a bile hurdle.',
    boardTitle: 'Esculin slants A-B',
    boardNote: 'Positive reactions darken as esculetin reacts with ferric ions; negative tubes stay tan/amber.',
    ariaLabel: 'Esculin hydrolysis slants showing positive blackening and negative unchanged medium',
    visualType: 'esculin-hydrolysis',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Blackened slant',
        colors: { slant: '#17130f', butt: '#0e0d0b', base: '#080808' },
        note: 'Esculin is hydrolyzed; esculetin complexes with iron and darkens the medium.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Unchanged tan medium',
        colors: { slant: '#d39a55', butt: '#c98945', base: '#b67635' },
        note: 'No blackening; the tube keeps the baseline amber/tan appearance.',
        growth: 'none'
      }
    ],
    readoutTitle: 'Color-to-result anchors',
    readoutRows: [
      ['Dark brown to black medium', 'Esculin hydrolysis produced esculetin, which reacted with ferric ions', 'Positive esculin hydrolysis'],
      ['Tan or amber medium', 'No visible ferric esculetin complex formed', 'Negative reaction'],
      ['Fluorescence loss under Wood lamp', 'Esculin fluorescence can disappear when hydrolysis occurs', 'Supportive positive clue when used by the method'],
      ['No fluorescence loss', 'Esculin remains unhydrolyzed', 'Supports negative result with no blackening']
    ],
    trapTitle: 'Plain esculin is not bile esculin',
    trapBody: 'Esculin hydrolysis detects substrate breakdown, while bile esculin also tests whether the organism can grow in bile. Keep those ideas separate when studying tables and workflows.',
    trapBullets: [
      'Plain esculin does not add the selective bile question.',
      'Call a positive from clear blackening, not a faint surface shadow.',
      'Use controls and timing before deciding a slow or weak tube.'
    ],
    interpretationTitle: 'Esculin hydrolysis study readout',
    interpretationRows: [
      ['Positive', 'Blackening of the medium, often with fluorescence loss if checked', 'The organism hydrolyzes esculin; interpret with the organism group and other biochemical tests.'],
      ['Negative', 'No blackening and unchanged baseline medium', 'Esculin hydrolysis is not demonstrated.'],
      ['Bile esculin comparison', 'Bile-containing medium adds bile tolerance to the readout', 'Use the bile esculin page for Enterococcus/Group D Strep-style logic.']
    ],
    takeaways: [
      'Esculin hydrolysis is a substrate breakdown test.',
      'Blackening is the easiest visual anchor for a positive result.',
      'Do not merge plain esculin logic with bile esculin selectivity.'
    ],
    remember: 'The clean mental split: esculin asks "can it hydrolyze esculin?"; bile esculin asks that plus "can it tolerate bile?"',
    biochemicalTestId: 'esculin',
    relatedLearnSlug: 'gram-negative-rods-overview'
  },
  {
    slug: 'bile-solubility',
    title: 'Bile Solubility Test Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original bench reference illustrating the dissolution of Streptococcus pneumoniae colonies under 10% sodium desoxycholate.',
    searchTitle: 'Bile Solubility: Pneumococcus Dissolves, Viridans Does Not',
    searchDescription:
      'A drop of 10% sodium desoxycholate on active growth lyses S. pneumoniae colonies. Colonies that stay intact and raised are insoluble and not pneumococcus.',
    boardTitle: 'Bile Solubility plates A-B',
    boardNote: 'Observe colony integrity inside the drop of 10% sodium desoxycholate after 30 minutes.',
    ariaLabel: 'Illustrated colony reactions showing lysis (positive) and intact colonies (negative) under reagent drops',
    visualType: 'bile-solubility',
    tubes: [
      {
        id: 'A',
        label: 'Soluble (Positive)',
        name: 'Streptococcus pneumoniae',
        colors: { slant: '#521d1d', butt: '#8ca08c', base: '#521d1d' },
        note: 'Colonies completely dissolve (lyse) under the reagent drop, leaving only flat shiny imprints.'
      },
      {
        id: 'B',
        label: 'Insoluble (Negative)',
        name: 'Viridans group Streptococcus',
        colors: { slant: '#521d1d', butt: '#819181', base: '#521d1d' },
        note: 'Colonies remain completely intact, raised, and solid under the reagent drop.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Colony Lysis', 'Bile salts lower surface tension, activating intracellular autolytic enzymes (amidase)', 'Shorthand: Soluble (+)'],
      ['Intact Colonies', 'Lack of autolytic response; colonies remain distinct and raised', 'Shorthand: Insoluble (-)'],
      ['Reagent Drop', '10% sodium desoxycholate applied directly on active growth', 'Requires active incubation']
    ],
    trapTitle: 'Do not wash colonies away',
    trapBody: 'When applying the 10% sodium desoxycholate, gently place the drop onto the colonies rather than washing them down the agar surface. Agitation can mimic lysis by physically displacing the colonies.',
    trapBullets: [
      'Gently place 1-2 drops directly onto a well-isolated colony.',
      'Keep the plate horizontal during incubation.',
      'Old cultures may lose autolytic activity, giving false-negative results.'
    ],
    interpretationTitle: 'Bile Solubility study readout',
    interpretationRows: [
      ['Soluble (Positive)', 'Colonies disintegrate completely within 30 minutes', 'Confirms Streptococcus pneumoniae (pneumococci).'],
      ['Insoluble (Negative)', 'Colonies remain fully intact and visible', 'Presumptive alpha-hemolytic viridans streptococci or enterococci.'],
      ['Method note', 'Can also be run in tube broth', 'Broth clearing is positive; persistent turbidity is negative.']
    ],
    takeaways: [
      'Specifically identifies S. pneumoniae among alpha-hemolytic streptococci.',
      'Relies on desoxycholate-activated autolysis, not direct chemical dissolution.',
      'Correlate with optochin susceptibility (P-disk) for full presumptive confirmation.'
    ],
    remember: 'S. pneumoniae is optochin susceptible (zone >= 14 mm) and bile soluble.',
    biochemicalTestId: 'bile-solubility',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'fermentation-media',
    title: 'Fermentation Media Visual Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original broth-tube visual for reading carbohydrate fermentation as acid production, with gas captured separately in a Durham tube.',
    boardTitle: 'Fermentation broths A-D',
    boardNote: 'Read color for acid, then inspect the Durham tube for gas. Drawn with bromcresol purple: yellow is acid, purple is no acid.',
    ariaLabel: 'Illustrated fermentation broth tubes showing acid with gas, acid without gas, negative broth, and uninoculated control',
    visualType: 'fermentation',
    tubes: [
      {
        id: 'A',
        label: 'Acid + gas',
        name: 'Yellow acid shift with bubble',
        colors: { slant: '#f4c542', butt: '#f6d66f', base: '#f4c542' },
        note: 'Carbohydrate is fermented and gas is trapped in the Durham tube.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Acid only',
        name: 'Yellow acid shift, no bubble',
        colors: { slant: '#f4c542', butt: '#f6d66f', base: '#f4c542' },
        note: 'Fermentation produced acid, but gas is not detected.',
        growth: 'heavy'
      },
      {
        id: 'C',
        label: 'Negative',
        name: 'No acid color change',
        colors: { slant: '#6b4aa5', butt: '#8467b8', base: '#6b4aa5' },
        note: 'Growth without acid shift or gas. Interpret only after the validated incubation time.',
        growth: 'light'
      },
      {
        id: 'D',
        label: 'Control',
        name: 'Uninoculated baseline',
        colors: { slant: '#6b4aa5', butt: '#8467b8', base: '#6b4aa5' },
        note: 'Use the baseline tube to judge true color movement.',
        growth: 'none'
      }
    ],
    readoutTitle: 'Read acid and gas separately',
    readoutRows: [
      ['Pink/yellow acid shift', 'Carbohydrate fermentation produced acid', 'Fermentation positive'],
      ['Bubble in Durham tube', 'Gas was produced during metabolism', 'Gas positive'],
      ['No color shift', 'No acid detected from that carbohydrate', 'Fermentation negative or delayed'],
      ['Unchanged control', 'Baseline appearance for the medium and indicator', 'Do not report as an isolate reaction']
    ],
    trapTitle: 'Do not call it too early',
    trapBody: 'Some fermentation broths can look falsely nonreactive early, while later peptone use can push the medium back toward alkaline color. Timing matters.',
    trapBullets: [
      'Use the validated read window for the organism group.',
      'Record acid color and gas as separate observations.',
      'A bubble without a clear acid pattern still needs method and control review.'
    ],
    interpretationTitle: 'Fermentation study readout',
    interpretationRows: [
      ['Acid + gas', 'Fermentation positive, gas positive', 'Report acid production and gas production for the tested carbohydrate.'],
      ['Acid only', 'Fermentation positive, gas negative', 'The carbohydrate was fermented, but gas was not produced or detected.'],
      ['No acid, no gas', 'Fermentation negative or delayed', 'Interpret with incubation time, growth, and organism group.'],
      ['Late alkaline shift', 'Possible peptone use after carbohydrate is exhausted', 'Do not let late reversion erase an earlier valid acid result unless your method says to.']
    ],
    takeaways: [
      'Fermentation media answer whether a specific carbohydrate produced acid.',
      'The Durham tube answers whether gas was produced.',
      'Indicator systems differ, so learn the color logic for the medium in front of you.'
    ],
    remember: 'Best mental model: color is acid; Durham bubble is gas; timing decides whether the read is valid.',
    biochemicalTestId: 'fermentation',
    relatedLearnSlug: 'bacterial-identification-principles'
  },
  {
    slug: 'flagella-stain-wet-mount',
    title: 'Flagella Stain Wet Mount Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original schematic guide for recognizing flagellar arrangements after wet mount flagella staining.',
    boardTitle: 'Flagella patterns A-D',
    boardNote: 'Focus on attachment pattern first: around the cell, at one pole, in a tuft, or not convincingly visible.',
    ariaLabel: 'Illustrated flagella stain patterns showing peritrichous, polar, lophotrichous, and no clear flagella',
    visualType: 'flagella-stain',
    tubes: [
      {
        id: 'A',
        label: 'Peritrichous',
        name: 'Flagella around the cell',
        colors: { slant: '#55348a', butt: '#7a5cc0', base: '#d8c9ff' },
        note: 'Multiple flagella arise around the bacterial cell perimeter.'
      },
      {
        id: 'B',
        label: 'Polar',
        name: 'Single flagellum at one pole',
        colors: { slant: '#55348a', butt: '#7a5cc0', base: '#d8c9ff' },
        note: 'One visible flagellum extends from one end of the cell.'
      },
      {
        id: 'C',
        label: 'Lophotrichous',
        name: 'Tuft at one pole',
        colors: { slant: '#55348a', butt: '#7a5cc0', base: '#d8c9ff' },
        note: 'Several flagella emerge together from the same pole.'
      },
      {
        id: 'D',
        label: 'Not seen',
        name: 'No convincing attached flagella',
        colors: { slant: '#55348a', butt: '#7a5cc0', base: '#d8c9ff' },
        note: 'Background stain or debris is not enough; look for an attached, hairlike structure.'
      }
    ],
    readoutTitle: 'Pattern anchors',
    readoutRows: [
      ['Peritrichous', 'Flagella distributed around the cell', 'Think many attachment points'],
      ['Polar monotrichous', 'One flagellum at one end', 'Single tail at a pole'],
      ['Lophotrichous', 'Tuft of flagella at one pole', 'Several tails from the same end'],
      ['No clear flagella', 'No attached hairlike structure is confidently visible', 'Do not call debris positive']
    ],
    trapTitle: 'Do not count loose stain as flagella',
    trapBody: 'Flagella stains are delicate. Precipitate, scratches, dried edges, and smeared cells can produce lines that look tempting but are not truly attached flagella.',
    trapBullets: [
      'Look for a continuous attachment to the bacterial cell.',
      'Scan thin areas of the wet mount rather than thick clumps.',
      'Treat a poor preparation as noninterpretable, not negative.'
    ],
    interpretationTitle: 'Flagella stain study readout',
    interpretationRows: [
      ['Flagella present', 'One or more attached hairlike structures are visible', 'Record arrangement when it is clear: polar, peritrichous, lophotrichous, or amphitrichous.'],
      ['Flagella not seen', 'No convincing attached flagella are observed', 'May be truly absent or may reflect technique, growth phase, or staining quality.'],
      ['Quality issue', 'Heavy precipitate, dried mount, or detached filaments', 'Repeat with a fresh young culture and gentle wet mount technique.']
    ],
    takeaways: [
      'Flagella stain is a morphology and arrangement read, not just a positive/negative checkbox.',
      'Attachment to the cell is the key clue.',
      'Wet mount technique matters because harsh mixing can shear flagella from the cell.'
    ],
    remember: 'Best mental model: find the cell body first, then ask where the attached flagella come from.',
    biochemicalTestId: 'flagella',
    relatedLearnSlug: 'hanging-drop-preparation'
  },
  {
    slug: 'gelatin-hydrolysis',
    title: 'Gelatin Hydrolysis Visual Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original deep-tube visual for reading gelatinase activity by liquefaction after chilling.',
    boardTitle: 'Gelatin deeps A-B',
    boardNote: 'After incubation, chill the tube. Liquid after refrigeration is the key positive read.',
    ariaLabel: 'Illustrated gelatin hydrolysis tubes showing liquefied positive gelatin and solid negative gelatin after chilling',
    visualType: 'gelatin-hydrolysis',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Liquefied after chilling',
        colors: { slant: '#d29f4b', butt: '#f3d38a', base: '#b8732b' },
        note: 'Gelatinase digested gelatin, so the medium remains liquid after refrigeration.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Firm gel after chilling',
        colors: { slant: '#d8b36a', butt: '#f1d99a', base: '#c89445' },
        note: 'The medium solidifies after refrigeration; gelatin hydrolysis is not demonstrated.',
        growth: 'none'
      }
    ],
    readoutTitle: 'Liquefaction anchors',
    readoutRows: [
      ['Liquid after chilling', 'Gelatin was hydrolyzed and cannot reform a gel', 'Positive gelatinase'],
      ['Solid after chilling', 'Gelatin remains intact and gels at cold temperature', 'Negative reaction'],
      ['Partial liquefaction', 'Only part of the column stays liquid', 'Positive if confirmed by the method'],
      ['Warm liquid before chilling', 'Gelatin melts at incubation temperature', 'Not enough to call positive']
    ],
    trapTitle: 'Always chill before the final read',
    trapBody: 'Nutrient gelatin can be liquid simply because it is warm. The result is decided after refrigeration, when intact gelatin should solidify again.',
    trapBullets: [
      'Do not invert or tip warm tubes to force an interpretation.',
      'Compare with an uninoculated control tube after chilling.',
      'Some organisms grow slowly, so follow the full validated incubation window.'
    ],
    interpretationTitle: 'Gelatin hydrolysis study readout',
    interpretationRows: [
      ['Positive', 'Partial or complete liquefaction after chilling', 'Gelatinase is present; the medium remains fluid after refrigeration.'],
      ['Negative', 'Tube solidifies after chilling', 'Gelatinase activity is not demonstrated.'],
      ['Control', 'Uninoculated tube becomes firm after chilling', 'Confirms the medium can gel and the read is valid.']
    ],
    takeaways: [
      'The positive result is liquefaction, not a color change.',
      'Chilling separates true gelatin hydrolysis from temperature-related melting.',
      'Use gelatin hydrolysis as one enzyme clue within a broader identification profile.'
    ],
    remember: 'Best mental model: warm gelatin can melt; hydrolyzed gelatin cannot gel again when cold.',
    biochemicalTestId: 'gelatin',
    relatedLearnSlug: 'bacterial-identification-principles'
  },
  {
    slug: 'growth-at-42-c',
    title: 'Growth at 42 C Visual Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original temperature-tolerance visual for comparing growth at routine temperature with growth at 42 C.',
    boardTitle: '42 C growth slants A-B',
    boardNote: 'Positive means the organism still grows well at 42 C; negative means the 42 C tube lacks growth despite routine-temperature viability.',
    ariaLabel: 'Illustrated growth at 42 C slants showing good growth and no growth',
    visualType: 'growth-temperature',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Good growth at 42 C',
        colors: { slant: '#d8d0a6', butt: '#eee7c4', base: '#c8bd8a' },
        note: 'Visible growth on the 42 C slant supports temperature tolerance.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'No growth at 42 C',
        colors: { slant: '#d8d0a6', butt: '#eee7c4', base: '#c8bd8a' },
        note: 'The 42 C slant remains clear or shows no meaningful growth.',
        growth: 'none'
      }
    ],
    readoutTitle: 'Growth comparison anchors',
    readoutRows: [
      ['Good growth at 42 C', 'The organism tolerates elevated incubation temperature', 'Positive 42 C growth'],
      ['No growth at 42 C', 'The organism does not grow at the elevated temperature', 'Negative 42 C growth'],
      ['Growth at 35 C control', 'Confirms the inoculum was viable', 'Required comparison'],
      ['Weak growth', 'May reflect stress, temperature drift, or organism variability', 'Interpret with controls and timing']
    ],
    trapTitle: 'Do not read 42 C alone',
    trapBody: 'The elevated-temperature tube only makes sense if the same isolate grows under routine conditions. No growth at both temperatures is an invalid comparison, not a 42 C negative.',
    trapBullets: [
      'Run or confirm a routine-temperature growth control.',
      'Use the validated incubation time and temperature.',
      'Treat weak growth as a profile clue, not a stand-alone species ID.'
    ],
    interpretationTitle: 'Growth at 42 C study readout',
    interpretationRows: [
      ['Positive', 'Good growth at both routine temperature and 42 C', 'Supports a thermotolerant profile such as Pseudomonas aeruginosa in the correct context.'],
      ['Negative', 'Growth at routine temperature but no growth at 42 C', 'Supports non-42 C-tolerant pseudomonads such as P. fluorescens/putida-style patterns.'],
      ['Invalid', 'No growth in the routine-temperature comparison', 'Repeat or troubleshoot viability, inoculum, medium, or incubation conditions.']
    ],
    takeaways: [
      'Growth at 42 C is a temperature-tolerance test, not a color reaction.',
      'The routine-temperature control protects against false interpretation.',
      'Use this with oxidase, pigment, cetrimide, acetamide, and organism context.'
    ],
    remember: 'Best mental model: same organism, two temperatures; the 42 C tube only answers tolerance if the control proves viability.',
    biochemicalTestId: 'growth42',
    relatedLearnSlug: 'nonfermenting-gram-negative-rods'
  },
  {
    slug: 'hippurate-hydrolysis',
    title: 'Hippurate Hydrolysis Visual Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original reagent-tube visual for reading hippurate hydrolysis after ninhydrin is added.',
    boardTitle: 'Hippurate tubes A-B',
    boardNote: 'After incubation with substrate, ninhydrin reveals glycine as a deep purple endpoint.',
    ariaLabel: 'Illustrated hippurate hydrolysis tubes showing deep purple positive and pale negative reactions',
    visualType: 'hippurate-hydrolysis',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Deep purple after ninhydrin',
        colors: { slant: '#24103f', butt: '#5b21b6', base: '#2e1065' },
        note: 'Hippuricase released glycine, and ninhydrin produced a deep purple color.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'No purple color',
        colors: { slant: '#f1e6d3', butt: '#f8f2e8', base: '#d9c5aa' },
        note: 'No deep purple endpoint; pale yellow, pink, or colorless is read as negative.',
        growth: 'none'
      }
    ],
    readoutTitle: 'Ninhydrin endpoint anchors',
    readoutRows: [
      ['Deep purple', 'Glycine from hippurate hydrolysis reacted with ninhydrin', 'Positive hippurate hydrolysis'],
      ['No purple', 'Glycine was not detected by the reagent endpoint', 'Negative reaction'],
      ['Pale yellow or pink', 'Background reagent color without a strong purple endpoint', 'Read as negative'],
      ['Late color development', 'Over-incubation with ninhydrin can create misleading color', 'Respect the read window']
    ],
    trapTitle: 'Do not over-read the ninhydrin step',
    trapBody: 'The ninhydrin endpoint is time-sensitive. A false-positive appearance can occur if the reagent incubation runs too long or if the tube is read outside the validated window.',
    trapBullets: [
      'Use a heavy suspension only as the method requires.',
      'Read the tube during the stated ninhydrin window.',
      'Call only a clear deep purple endpoint positive.'
    ],
    interpretationTitle: 'Hippurate hydrolysis study readout',
    interpretationRows: [
      ['Positive', 'Deep purple after ninhydrin', 'Supports hippuricase activity; classically useful for Group B strep and selected Campylobacter workups.'],
      ['Negative', 'No deep purple color', 'Hippurate hydrolysis is not demonstrated.'],
      ['Questionable', 'Weak or late purple tint', 'Repeat or interpret cautiously with controls and organism context.']
    ],
    takeaways: [
      'Hippurate hydrolysis is detected indirectly through glycine plus ninhydrin.',
      'Deep purple is positive; pale yellow, pink, or colorless is negative.',
      'Timing matters after ninhydrin is added.'
    ],
    remember: 'Best mental model: hippurate breakdown releases glycine; ninhydrin makes the glycine visible as purple.',
    biochemicalTestId: 'hippurate',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'indole-production',
    title: 'Indole Production Visual Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original reagent-layer visual for reading indole production after Kovac or Ehrlich reagent is added.',
    boardTitle: 'Indole tubes A-B',
    boardNote: 'Read the reagent layer at the top: a red to pink ring is positive; no red ring is negative.',
    ariaLabel: 'Illustrated indole production tubes showing red ring positive and yellow no-ring negative reactions',
    visualType: 'indole-production',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Red/pink reagent ring',
        colors: { slant: '#d81f45', butt: '#f5e8b8', base: '#e8d99c' },
        note: 'Tryptophanase produced indole, which reacts with the reagent to form a red to pink top layer.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'No red ring',
        colors: { slant: '#f4d35e', butt: '#f5e8b8', base: '#e8d99c' },
        note: 'No red top layer forms after reagent is added.',
        growth: 'none'
      }
    ],
    readoutTitle: 'Ring-read anchors',
    readoutRows: [
      ['Red or pink top ring', 'Indole reacted with aldehyde reagent', 'Indole positive'],
      ['Yellow reagent layer', 'No indole color complex formed', 'Indole negative'],
      ['Reagent layer at top', 'Kovac or Ehrlich reagent sits above the aqueous broth', 'Read the interface, not the whole tube'],
      ['Wrong medium', 'Insufficient tryptophan may weaken the reaction', 'Use validated tryptophan-rich medium']
    ],
    trapTitle: 'Read the ring, not broth turbidity',
    trapBody: 'Indole is a reagent endpoint. Growth or cloudy broth does not by itself mean indole positive; the visible red to pink ring at the reagent layer is the readout.',
    trapBullets: [
      'Use the reagent and extraction step required by the method.',
      'Do not shake the tube after the reagent layer forms.',
      'Kovac and Ehrlich methods are interpreted in their validated organism contexts.'
    ],
    interpretationTitle: 'Indole production study readout',
    interpretationRows: [
      ['Positive', 'Red to pink ring at the top layer', 'Tryptophanase activity is demonstrated; indole is produced from tryptophan.'],
      ['Negative', 'No red color after reagent addition', 'Indole production is not demonstrated.'],
      ['Method context', 'Kovac, Ehrlich, and spot indole differ', 'Match the reagent system to the organism group and local procedure.']
    ],
    takeaways: [
      'Indole production detects tryptophanase activity.',
      'The positive visual cue is a red or pink reagent ring.',
      'Use indole as part of IMViC and broader Gram-negative identification logic.'
    ],
    remember: 'Best mental model: tryptophanase makes indole; reagent makes indole visible as a red ring.',
    biochemicalTestId: 'indole-tube',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'leucine-aminopeptidase-lap-test',
    title: 'Leucine Aminopeptidase LAP Test Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original applicator-tip visual for reading LAP disk reactions after cinnamaldehyde reagent is added.',
    boardTitle: 'LAP reactions A-B',
    boardNote: 'Positive develops red color quickly after reagent; negative stays unchanged or slightly yellow.',
    ariaLabel: 'Illustrated LAP test applicator tips showing red positive and no-color negative reactions',
    visualType: 'lap-test',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Red color on disk/tip',
        colors: { slant: '#df356d', butt: '#f3b1c5', base: '#7aa697' },
        note: 'LAP activity releases beta-naphthylamine, which forms red color after cinnamaldehyde reagent.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'No color or slight yellow',
        colors: { slant: '#f1e8c6', butt: '#fbf6e2', base: '#7aa697' },
        note: 'No red endpoint develops during the expected read window.',
        growth: 'none'
      }
    ],
    readoutTitle: 'Timed endpoint anchors',
    readoutRows: [
      ['Red color', 'Cinnamaldehyde detected beta-naphthylamine released by LAP', 'Positive LAP'],
      ['No color change', 'No detectable LAP reaction', 'Negative LAP'],
      ['Slight yellow', 'Background reagent color without red endpoint', 'Read as negative'],
      ['Delayed red', 'Color outside the read window may be unreliable', 'Use validated timing']
    ],
    trapTitle: 'Keep the disk damp, not flooded',
    trapBody: 'The LAP disk depends on substrate integrity and a concentrated colony rub. Too much water or poor disk storage can wash out or weaken the endpoint.',
    trapBullets: [
      'Moisten the disk lightly; do not supersaturate it.',
      'Use a visible colony rub from a pure culture.',
      'Read the red endpoint within the method window after reagent is added.'
    ],
    interpretationTitle: 'LAP test study readout',
    interpretationRows: [
      ['Positive', 'Red color develops after cinnamaldehyde', 'Supports LAP-positive catalase-negative Gram-positive cocci such as Enterococcus in the correct workup.'],
      ['Negative', 'No red color or only slight yellow', 'Supports LAP-negative branches such as Aerococcus/Leuconostoc-style separation in the right context.'],
      ['Invalid or weak', 'Poor disk condition, flooding, or weak inoculum', 'Repeat with a fresh disk and proper colony load.']
    ],
    takeaways: [
      'LAP is a rapid enzyme disk test.',
      'The key visual endpoint is red color after reagent.',
      'Use LAP with catalase, PYR, bile esculin, vancomycin behavior, and organism morphology.'
    ],
    remember: 'Best mental model: LAP frees the target compound; cinnamaldehyde turns that product red.',
    biochemicalTestId: 'lap',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'litmus-milk-medium',
    title: 'Litmus Milk Medium Visual Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original multi-tube visual for separating litmus milk color reactions from clot, digestion, and peptonization patterns.',
    boardTitle: 'Litmus milk patterns A-F',
    boardNote: 'Read both appearance and color: litmus milk can show acid, alkaline, reduction, clot, digestion, or peptonization.',
    ariaLabel: 'Illustrated litmus milk tubes showing acid, alkaline, no change, reduction, clot, and peptonization reactions',
    visualType: 'litmus-milk',
    tubes: [
      {
        id: 'A',
        label: 'Acid',
        name: 'Pink milk',
        colors: { slant: '#ec7f95', butt: '#f49fae', base: '#d9607c' },
        note: 'Lactose fermentation acidifies the milk and shifts litmus toward pink.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Alkaline',
        name: 'Blue to violet milk',
        colors: { slant: '#5a78c2', butt: '#86a0dc', base: '#4660a8' },
        note: 'Alkaline products shift the indicator toward blue or violet.',
        growth: 'heavy'
      },
      {
        id: 'C',
        label: 'No change',
        name: 'Baseline purple-pink',
        colors: { slant: '#b99bcb', butt: '#d3bfe0', base: '#a586ba' },
        note: 'The tube remains close to the uninoculated control color.',
        growth: 'none'
      },
      {
        id: 'D',
        label: 'Reduction',
        name: 'White/decolorized',
        colors: { slant: '#f1e6c8', butt: '#fff4d6', base: '#e4d4af' },
        note: 'Reduction of litmus decolorizes the medium independent of pH.',
        growth: 'heavy'
      },
      {
        id: 'E',
        label: 'Clot',
        name: 'Solid coagulated milk',
        colors: { slant: '#ec8b9c', butt: '#f3adb8', base: '#d9708a' },
        note: 'Acid or enzyme activity coagulates casein into a visible clot.',
        growth: 'heavy'
      },
      {
        id: 'F',
        label: 'Peptonization',
        name: 'Clearing with shrunken clot',
        colors: { slant: '#9c7aa4', butt: '#c6b0cb', base: '#745d7a' },
        note: 'Casein digestion creates clearing or watery fluid with a shrunken clot.',
        growth: 'heavy'
      }
    ],
    readoutTitle: 'Color and consistency anchors',
    readoutRows: [
      ['Pink or mauve', 'Acid production from lactose fermentation', 'Record acid reaction'],
      ['Blue or violet', 'Alkaline reaction', 'Record alkaline reaction'],
      ['White/decolorized', 'Reduction of litmus indicator', 'Record reduction separately from pH'],
      ['Clot or clearing', 'Casein coagulation or digestion changed the milk texture', 'Record appearance, not just color']
    ],
    trapTitle: 'Do not reduce litmus milk to one result',
    trapBody: 'Litmus milk is a pattern medium. A tube can show color change, reduction, clotting, gas, digestion, or peptonization across the observation period.',
    trapBullets: [
      'Record each visible change, not just positive or negative.',
      'Color and milk consistency answer different questions.',
      'Use follow-up tests because litmus milk patterns are not species-specific.'
    ],
    interpretationTitle: 'Litmus milk study readout',
    interpretationRows: [
      ['Acid', 'Pink/mauve color', 'Lactose fermentation lowered pH.'],
      ['Alkaline', 'Blue/violet color', 'Alkaline products raised pH.'],
      ['Reduction', 'White or decolorized medium', 'Litmus dye was reduced; this may mask pH color.'],
      ['Clot/digestion/peptonization', 'Texture changes in the milk', 'Casein was coagulated, digested, or peptonized; record the appearance.']
    ],
    takeaways: [
      'Litmus milk is a multi-reaction medium.',
      'Read pH color and milk consistency separately.',
      'Patterns support identification but should not be used alone.'
    ],
    remember: 'Best mental model: litmus reports color chemistry, while the milk reports casein changes.',
    biochemicalTestId: 'litmus',
    relatedLearnSlug: 'bacterial-identification-principles'
  },
  {
    slug: 'butyrate-disk',
    title: 'Butyrate Esterase Disk Guide',
    eyebrow: 'Visual Atlas',
    summary: 'A bench reference for rapid spot-test identification of Moraxella catarrhalis based on butyrate esterase activity.',
    boardTitle: 'Butyrate spot tests A-B',
    boardNote: 'Read the color shift on the bromo-chloro-indolyl butyrate disk within 5 minutes of incubation.',
    ariaLabel: 'Butyrate esterase disks showing positive blue-violet color and negative no color change',
    visualType: 'butyrate-disk',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Moraxella catarrhalis',
        colors: { slant: '#ffffff', butt: '#1e3a8a', base: '#ffffff' },
        note: 'Development of a distinct blue-violet/indigo color from indoxyl release.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Neisseria gonorrhoeae',
        colors: { slant: '#ffffff', butt: '#cbd5e1', base: '#ffffff' },
        note: 'No color change; disk remains white/grey with rubbed colony smear.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Blue-Violet Color', 'Butyrate esterase hydrolyzes substrate, releasing indoxyl which oxidizes to indigo', 'Shorthand: Positive (+)'],
      ['No Color Change', 'Substrate remains unhydrolyzed; no indoxyl release', 'Shorthand: Negative (-)'],
      ['Rubbed Inoculum', 'Heavy smear of fresh colonies applied to a moistened disk', 'Must read within 5 minutes']
    ],
    trapTitle: 'Incubation timing is critical',
    trapBody: 'Do not read the butyrate disk beyond the 5-minute incubation limit. Prolonged exposure to air and light can cause false-positive blue shifts or muddy grey discoloration.',
    trapBullets: [
      'Always read strictly within 5 minutes.',
      'Apply a heavy, fresh inoculum (18-24 hour culture).',
      'Pairs with microdase, oxidase, and Gram-negative diplococci morphology.'
    ],
    interpretationTitle: 'Butyrate study readout',
    interpretationRows: [
      ['Positive', 'Development of blue-violet color within 5 mins', 'Presumptive Moraxella catarrhalis (highly useful in respiratory isolates).'],
      ['Negative', 'No color change within 5 mins', 'Presumptive Neisseria species (e.g. N. gonorrhoeae, N. meningitidis).'],
      ['Differential logic', 'Separates Moraxella from Neisseria', 'M. catarrhalis is butyrate (+), DNase (+), and carbohydrate fermenter negative (asaccharolytic).']
    ],
    takeaways: [
      'Rapidly separates M. catarrhalis from fastidious Neisseria species.',
      'Moraxella catarrhalis is routinely isolated in otitis media, sinusitis, and COPD exacerbations.',
      'Always confirm diplococci morphology on Gram stain before reporting.'
    ],
    remember: 'M. catarrhalis shows a hockey-puck colony behavior, sliding intact across the agar surface.',
    biochemicalTestId: 'butyrate',
    relatedLearnSlug: 'neisseria-moraxella'
  },
  {
    slug: 'camp-test',
    title: 'CAMP Test Synergistic Hemolysis Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original sheep blood agar bench diagram illustrating synergistic beta-hemolysis arrowheads for Group B Streptococci.',
    boardTitle: 'CAMP reaction board',
    boardNote: 'Enhanced synergistic hemolysis occurs at the intersection of Group B Strep and beta-lysin producing S. aureus.',
    ariaLabel: 'A sheep blood agar plate showing synergistic arrowhead hemolysis for Streptococcus agalactiae',
    visualType: 'camp-test',
    tubes: [
      {
        id: 'Plate',
        label: 'CAMP Hemolysis Plate',
        name: 'Streptococcus agalactiae (A) vs Streptococcus pyogenes (B)',
        colors: { slant: '#9e1b24', butt: '#ebd78d', base: '#9e1b24' },
        note: 'Streak A (GBS) shows complete arrowhead hemolysis. Streak B (GAS) shows no synergistic enhancement.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Arrowhead Hemolysis', 'Enhanced zone of complete lysis where GBS CAMP factor meets S. aureus beta-lysin', 'Shorthand: CAMP Positive (+)'],
      ['Uniform Hemolysis', 'Standard narrow zone of beta-hemolysis without enhancement at the intersection', 'Shorthand: CAMP Negative (-)'],
      ['Central Streak', 'Inoculation line of beta-lysin producing Staphylococcus aureus', 'Creates the baseline lysin gradient']
    ],
    trapTitle: 'Do not let streaks touch',
    trapBody: 'Keep the test organism streaks perpendicular but strictly separate (2-3 mm) from the central S. aureus streak. If the streaks touch, physical mixing of colonies can make the hemolysis pattern difficult to interpret.',
    trapBullets: [
      'Draw the perpendicular streaks within 2-3 mm of the S. aureus line but do not cross it.',
      'Use a known beta-lysin producing S. aureus strain.',
      'Incubate overnight in ambient air (CO2 can cause false positives in Group A strep).'
    ],
    interpretationTitle: 'CAMP study readout',
    interpretationRows: [
      ['Positive (+)', 'Clear arrowhead-shaped zone of complete lysis', 'Presumptive Streptococcus agalactiae (Group B strep) or Listeria monocytogenes (matchbox shape).'],
      ['Negative (-)', 'No enhancement of lysis at the juncture', 'Presumptive Streptococcus pyogenes (Group A) or other beta-hemolytic streptococci.'],
      ['Listeria variant', 'L. monocytogenes produces a block or matchbox shape', 'Used to confirm Listeria identification alongside tumbling motility.']
    ],
    takeaways: [
      'Presumptively identifies Streptococcus agalactiae (Group B streptococci).',
      'Group B strep is a leading cause of neonatal sepsis, meningitis, and pneumonia.',
      'PYR negative and CAMP positive confirms presumptive Group B strep status.'
    ],
    remember: 'Group B strep is hippurate hydrolysis positive as well; use both tests for confirmation.',
    biochemicalTestId: 'camp',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'catalase-test',
    title: 'Catalase Test Reaction Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original slide-test bench reference for observing rapid oxygen bubble evolution to differentiate staphylococci from streptococci.',
    boardTitle: 'Catalase spot tests A-B',
    boardNote: 'Apply 3% hydrogen peroxide (H2O2) to colonies on a glass slide and check for immediate bubbling.',
    ariaLabel: 'Glass slides showing positive catalase bubbling and negative no bubbles',
    visualType: 'catalase',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Staphylococcus aureus',
        colors: { slant: '#0f172a', butt: '#f8fafc', base: '#0f172a' },
        note: 'Immediate, copious elaboration of white oxygen bubbles forming a frothy foam.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Streptococcus pyogenes',
        colors: { slant: '#0f172a', butt: '#cbd5e1', base: '#0f172a' },
        note: 'No bubble production; colony smear remains suspended in clear liquid.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Vigorous Bubbling', 'Catalase enzyme breaks down hydrogen peroxide into oxygen gas and water', 'Shorthand: Positive (+)'],
      ['No Bubbles', 'Lack of catalase enzyme; hydrogen peroxide remains unhydrolyzed', 'Shorthand: Negative (-)'],
      ['3% H2O2 Reagent', 'Standard hydrogen peroxide solution applied directly to colony smear', 'Must use fresh reagent']
    ],
    trapTitle: 'Beware of blood agar carryover',
    trapBody: 'Red blood cells contain catalase. If you scrape too close to the blood agar surface and carry agar into the drop of H2O2, it can produce a weak false-positive bubbling reaction.',
    trapBullets: [
      'Take colonies strictly from the top of the growth, avoiding the agar.',
      'Perform on a clean glass slide, not directly on the blood agar plate.',
      'Weak pseudocatalase reactions can occur in rare enterococci; confirm with Gram stain.'
    ],
    interpretationTitle: 'Catalase study readout',
    interpretationRows: [
      ['Positive', 'Copious, immediate bubble production', 'Presumptive Staphylococci, Micrococci, Listeria, Bacillus, or Corynebacterium.'],
      ['Negative', 'No bubble production (or trace delayed bubbles)', 'Presumptive Streptococci, Enterococci, or Lactobacilli.'],
      ['Neisseria exception', '30% H2O2 (Superoxol) is positive for N. gonorrhoeae', 'Differentiation tool for fastidious Gram-negative diplococci.']
    ],
    takeaways: [
      'Core first-pass branch point for Gram-positive cocci.',
      'Differentiates Staphylococcaceae (positive) from Streptococcaceae (negative).',
      'Extremely rapid spot test giving results within seconds.'
    ],
    remember: 'S. aureus is catalase positive and coagulase positive; S. pyogenes is catalase negative and PYR positive.',
    biochemicalTestId: 'catalase',
    relatedLearnSlug: 'staphylococcus-micrococcus'
  },
  {
    slug: 'cetrimide-agar',
    title: 'Cetrimide Selective Agar Slant',
    eyebrow: 'Visual Atlas',
    summary: 'A bench reference illustrating growth and fluorescent pigment production of Pseudomonas aeruginosa on selective cetrimide agar.',
    boardTitle: 'Cetrimide agar slants A-B',
    boardNote: 'Cetrimide is highly selective for Pseudomonas aeruginosa, which exhibits yellow-green to blue-green pigment growth.',
    ariaLabel: 'Cetrimide agar slants showing positive pigmented growth and negative no growth',
    visualType: 'cetrimide',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Pseudomonas aeruginosa',
        colors: { slant: '#4ade80', butt: '#22c55e', base: '#15803d' },
        note: 'Vigorous growth with glowing blue-green (pyocyanin) and yellow-green (pyoverdine) pigments.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Escherichia coli',
        colors: { slant: '#ebd893', butt: '#dfc87a', base: '#ca9e54' },
        note: 'Complete inhibition of growth; agar slant remains its original clear cream-yellow color.',
        growth: 'none'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Visible Growth', 'Resistant to the toxic detergent cetrimide', 'Shorthand: Positive (+)'],
      ['Yellow-Green Pigment', 'Fluorescein (pyoverdine) and pyocyanin pigments diffuse into the medium', 'Exhibits bright green color'],
      ['Complete Inhibition', 'Growth is fully blocked by cetrimide', 'Shorthand: Negative (-)']
    ],
    trapTitle: 'Look for pigment diffusion',
    trapBody: 'While a few other enteric rods can occasionally grow weakly on cetrimide agar, they do not produce the classic water-soluble green/blue pigments characteristic of Pseudomonas aeruginosa. Always evaluate both growth and pigmentation together.',
    trapBullets: [
      'Confirm fluorescent pigment under UV light if weak under ambient light.',
      'Check for characteristic sweet grape-like or tortilla odor (due to aminoacetophenone).',
      'Always correlate with a positive oxidase reaction.'
    ],
    interpretationTitle: 'Cetrimide study readout',
    interpretationRows: [
      ['Positive', 'Growth with green-blue water-soluble pigmentation', 'Presumptive Pseudomonas aeruginosa.'],
      ['Negative', 'No growth or growth without pigment', 'Does not support P. aeruginosa identification; correlate with oxidase and glucose oxidation.'],
      ['Method note', 'Also useful for isolating pure cultures', 'Maintains selective inhibition of typical skin and respiratory flora in sputum workups.']
    ],
    takeaways: [
      'Specifically isolates and presumptively identifies Pseudomonas aeruginosa.',
      'Selects via cetrimide (cetyltrimethylammonium bromide) which disrupts membranes.',
      'P. aeruginosa is a major nonfermenting Gram-negative opportunistic pathogen.'
    ],
    remember: 'P. aeruginosa is oxidase (+), cetrimide (+), Grows at 42°C (+), and is ADH (+).',
    biochemicalTestId: 'cetrimide',
    relatedLearnSlug: 'nonfermenting-gram-negative-rods'
  },
  {
    slug: 'citrate-utilization',
    title: 'Citrate Utilization (Simmons Citrate)',
    eyebrow: 'Visual Atlas',
    summary: 'An original Simmons Citrate slant guide for reading alkalinization in Enterobacterales and other Gram-negative rod profiles.',
    boardTitle: 'Simmons Citrate slants A-B',
    boardNote: 'Organisms capable of utilizing sodium citrate grow and shift the pH indicator to deep royal blue.',
    ariaLabel: 'Simmons Citrate agar slants showing positive blue alkalinization and negative unchanged green',
    visualType: 'citrate',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Klebsiella aerogenes (formerly Enterobacter aerogenes)',
        colors: { slant: '#1d4ed8', butt: '#1e40af', base: '#172554' },
        note: 'Growth with a deep royal blue color shift throughout the medium.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Escherichia coli',
        colors: { slant: '#166534', butt: '#14532d', base: '#064e3b' },
        note: 'No growth; medium remains its original forest green color.',
        growth: 'none'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Royal Blue Medium', 'Alkaline products shift bromothymol blue indicator at alkaline pH (>7.6)', 'Shorthand: Positive (+)'],
      ['Visible Growth', 'Survival and replication on citrate slant', 'Can be positive even with trace green'],
      ['Forest Green Medium', 'Medium remains unshifted (neutral pH)', 'Shorthand: Negative (-)']
    ],
    trapTitle: 'Do not use a heavy inoculum',
    trapBody: 'Using a heavy inoculum from a rich broth or colony can carry over organic nutrients and dead cell debris. The organism will feed on this carryover material, causing a false-positive color change or mock growth.',
    trapBullets: [
      'Inoculate lightly from a pure colony using a needle, not a loop.',
      'Touch only the tip of the colony.',
      'Read as a growth-plus-color pattern.'
    ],
    interpretationTitle: 'Citrate study readout',
    interpretationRows: [
      ['Positive', 'Growth with royal blue color shift', 'Presumptive Klebsiella, Enterobacter, Serratia, Citrobacter, or Salmonella species.'],
      ['Negative', 'No growth and unchanged forest green medium', 'Presumptive Escherichia coli, Shigella, Morganella, or Yersinia species.'],
      ['Trace Positive', 'Growth on slant without intense blue color', 'Interpret as positive if clear growth is visible; check controls.']
    ],
    takeaways: [
      'Key component of the classic IMViC profile (Indole, Methyl Red, Voges-Proskauer, Citrate).',
      'E. coli is classically Citrate negative; Klebsiella pneumoniae is Citrate positive.',
      'Differentiates closely related Gram-negative rods in fecal workups.'
    ],
    remember: 'E. coli is IMViC (++--); Klebsiella pneumoniae is IMViC (--++).',
    biochemicalTestId: 'citrate',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'coagulase-test',
    title: 'Coagulase Test Guide (Slide and Tube)',
    eyebrow: 'Visual Atlas',
    summary: 'An original Learn Microbes bench guide for evaluating bound coagulase (slide clumping factor) and free coagulase (tube clotting) to identify Staphylococcus aureus.',
    boardTitle: 'Coagulase Reaction Board',
    boardNote: 'Read slide tests immediately for macroscopic clumping. Tilt tube tests to check for a solid fibrin clot.',
    ariaLabel: 'Illustrated slide and tube coagulase test reactions showing positive and negative results',
    visualType: 'coagulase',
    tubes: [
      {
        id: 'A',
        label: 'Slide: Positive',
        name: 'Clumping Factor Present',
        colors: { slant: '', butt: '', base: '' },
        note: 'Rapid macroscopic clumping of bacterial cells in rabbit plasma within 10-15 seconds.'
      },
      {
        id: 'B',
        label: 'Slide: Negative',
        name: 'No Clumping (Milky)',
        colors: { slant: '', butt: '', base: '' },
        note: 'Smooth, homogenous, milky suspension with no visible particles; must confirm with a tube test.'
      },
      {
        id: 'C',
        label: 'Tube: Positive',
        name: 'Free Coagulase Present',
        colors: { slant: '', butt: '', base: '' },
        note: 'Milky suspension forms a firm, solid fibrin clot that remains at the bottom of the tube when tilted at 45 degrees.'
      },
      {
        id: 'D',
        label: 'Tube: Negative',
        name: 'Free Coagulase Absent',
        colors: { slant: '', butt: '', base: '' },
        note: 'No clot forms; suspension remains entirely liquid and flows freely along the wall of the tilted tube.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Macroscopic Clumping', 'Bound coagulase cross-links fibrinogen, agglutinating the cells', 'Positive slide reaction'],
      ['Homogenous Mixture', 'No bound coagulase present; cells stay in a uniform suspension', 'Negative slide reaction (requires tube backup)'],
      ['Firm Fibrin Clot', 'Free coagulase activates prothrombin/CRF, converting fibrinogen to a solid clot', 'Positive tube reaction (S. aureus confirmed)'],
      ['Free Flowing Liquid', 'No free coagulase; plasma remains liquid when the tube is tilted', 'Negative tube reaction (CNS confirmed)']
    ],
    trapTitle: 'Never report a negative slide test as final',
    trapBody: 'Some strains of Staphylococcus aureus only produce free coagulase (lack bound coagulase) and will test negative on a slide. Always confirm negative slide tests with a tube test.',
    trapBullets: [
      'Read slide tests within 10-15 seconds to avoid false-positive autoagglutination.',
      'Perform slide test using a water/saline control drop next to the plasma drop to rule out autoagglutination.',
      'Read tube tests at 4 hours; some strains produce fibrinolysin which can dissolve the clot by 24 hours.'
    ],
    interpretationTitle: 'Coagulase study readout',
    interpretationRows: [
      ['Slide (+), Saline (-)', 'Staphylococcus aureus', 'Bound coagulase is present. Confirms S. aureus presumptively.'],
      ['Slide (-), Saline (-)', 'Pending tube test', 'Cannot rule out S. aureus; run tube test immediately.'],
      ['Tube (+)', 'Staphylococcus aureus', 'Free coagulase is present. Solid clot formed; definitive identification.'],
      ['Tube (-)', 'Coag-Negative Staph (CNS)', 'No free coagulase. Usually S. epidermidis, S. saprophyticus, etc.'],
      ['Slide (+), Saline (+)', 'Invalid / Autoagglutination', 'The strain is autoagglutinating; must use tube test to resolve.']
    ],
    takeaways: [
      'Differentiates Staphylococcus aureus (positive) from coagulase-negative staphylococci (CNS like S. epidermidis).',
      'Slide test detects bound coagulase (clumping factor); tube test detects free extracellular coagulase.',
      'A saline control is essential on the slide to identify autoagglutinating strains.'
    ],
    remember: 'A negative slide test is only a presumptive negative. The tube test remains the gold standard referee.',
    biochemicalTestId: 'coagulase',
    relatedLearnSlug: 'staphylococcus-micrococcus'
  },
  {
    slug: 'decarboxylase-tests',
    title: 'Decarboxylase Tests (Moeller\'s Method)',
    eyebrow: 'Visual Atlas',
    summary: 'An original Learn Microbes bench guide for reading amino acid decarboxylation (Lysine, Ornithine, Arginine) reactions using Moeller\'s broth and mineral oil.',
    searchTitle: 'Decarboxylase Tests: Purple Positive, Yellow Negative',
    searchDescription:
      'Under oil in Moeller\'s broth, purple means the lysine, ornithine or arginine decarboxylase is active. The control tube must be yellow or the test is void.',
    boardTitle: 'Decarboxylase tubes A-D',
    boardNote: 'Always read the specific amino acid tube alongside the control tube (no amino acid). A valid test requires the control tube to be acid (yellow).',
    ariaLabel: 'Illustrated Moeller\'s decarboxylase broth tubes showing positive, negative, control, and uninoculated states',
    visualType: 'decarboxylase',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Decarboxylase Active (Purple)',
        colors: { slant: '', butt: '', base: '' },
        note: 'Organism fermented glucose (acid/yellow) first, then decarboxylated the amino acid, releasing alkaline amines and shifting the pH back to purple.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Decarboxylase Inactive (Yellow)',
        colors: { slant: '', butt: '', base: '' },
        note: 'Organism fermented glucose to produce acid (yellow), but lacked the specific decarboxylase enzyme, so the broth remains yellow.'
      },
      {
        id: 'C',
        label: 'Control',
        name: 'Base Control (Yellow)',
        colors: { slant: '', butt: '', base: '' },
        note: 'Control broth contains glucose but no amino acid. Must turn yellow (acid) to validate glucose fermentation. If the control is purple, the test is invalid!'
      },
      {
        id: 'D',
        label: 'Uninoculated',
        name: 'Initial Medium (Orange)',
        colors: { slant: '', butt: '', base: '' },
        note: 'Uninoculated Moeller\'s broth sits at pH 6.0 and exhibits an orange-amber color.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Purple broth', 'Alkaline reaction (decarboxylation positive)', 'The specific decarboxylase enzyme is active'],
      ['Yellow broth in amino acid tube', 'Acid reaction (decarboxylation negative)', 'The specific decarboxylase is inactive; glucose was fermented'],
      ['Yellow broth in control tube', 'Valid control test', 'Proves glucose was fermented and organism grew successfully'],
      ['Purple/Orange broth in control tube', 'Invalid test result', 'Either the organism did not grow or failed to ferment glucose; do not report results'],
      ['Translucent oil overlay', 'Sterile mineral oil barrier', 'Creates anaerobic conditions required for active decarboxylation']
    ],
    trapTitle: 'Do not ignore a purple control tube',
    trapBody: 'Decarboxylase reactions are a comparative read. The amino acid tube must be compared to the control tube. If the control tube remains purple, the test is invalid because we cannot prove the organism grew or fermented glucose.',
    trapBullets: [
      'A yellow control tube is mandatory to validate a positive purple test result.',
      'Always overlay Moeller\'s broth with at least 4 mm of sterile mineral oil prior to incubation.',
      'Without the oil overlay, oxygen exposure can cause false-positive alkaline shifts at the broth surface.'
    ],
    interpretationTitle: 'Coagulase study readout',
    interpretationRows: [
      ['Test (+) / Control (-)', 'Decarboxylase Positive', 'The organism grew, fermented glucose (yellow), and decarboxylated the amino acid (purple).'],
      ['Test (-) / Control (-)', 'Decarboxylase Negative', 'Both tubes turned yellow; glucose was fermented, but the specific amino acid was not decarboxylated.'],
      ['Test (+) / Control (+)', 'Invalid Test Result', 'Both tubes are purple. Either no growth occurred, glucose was not fermented, or the organism is nonfermenting.'],
      ['Uninoculated', 'Baseline Orange-Amber', 'Broth sits at pH 6.0 prior to inoculation. Do not interpret as a patient test.']
    ],
    takeaways: [
      'Differentiates decarboxylase-producing Enterobacteriaceae from other Gram-negative rods.',
      'Measures enzymatic ability to decarboxylate an amino acid (Lysine, Ornithine, or Arginine) to form alkaline amines.',
      'Requires an anaerobic environment created by overlaying with sterile mineral oil.'
    ],
    remember: 'A yellow control tube is your reference validation. A purple control tube voids the entire test run.',
    biochemicalTestId: 'decarboxylase',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'dnase-test',
    title: 'DNA Hydrolysis (DNase Test Agar)',
    eyebrow: 'Visual Atlas',
    summary: 'An original Learn Microbes bench guide for recognizing deoxyribonuclease (DNase) activity on methyl green agar to differentiate key staphylococci, enterics, and respiratory cocci.',
    searchTitle: 'DNase Agar: A Cleared Zone in the Methyl Green',
    searchDescription:
      'A colorless cleared zone around the growth is DNase positive; unchanged teal-green agar is negative. Among staphylococci it points to S. aureus.',
    boardTitle: 'DNase agar plates A-B',
    boardNote: 'Look for a clear, colorless zone surrounding the streak of growth, indicating DNA-methyl green complex degradation.',
    ariaLabel: 'Illustrated DNase test agar plates showing positive cleared zone and negative unchanged green agar reactions',
    visualType: 'dnase',
    tubes: [
      {
        id: 'A',
        label: 'Positive Reaction',
        name: 'DNase Enzyme Present',
        colors: { slant: '', butt: '', base: '' },
        note: 'A wide, colorless/clear zone surrounds the streak of growth because DNA hydrolysis has released methyl green from the complex.'
      },
      {
        id: 'B',
        label: 'Negative Reaction',
        name: 'DNase Enzyme Absent',
        colors: { slant: '', butt: '', base: '' },
        note: 'No DNA hydrolysis occurs; the agar medium remains its original pale green-teal color right up to the edge of the growth streak.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Colorless cleared zone', 'DNA hydrolyzed, releasing methyl green indicator', 'Positive reaction (DNase present)'],
      ['Unchanged teal-green agar', 'DNA-methyl green complex remains intact', 'Negative reaction (DNase absent)'],
      ['Cream-colored growth streak', 'Bacterial multiplication and colony formation', 'Confirms strain viability and growth']
    ],
    trapTitle: 'Do not confuse weak growth with a true zone',
    trapBody: 'A valid DNase positive result requires a clear, colorless zone extending significantly beyond the edge of the colony streak. A faint, narrow shadow directly beneath the growth is often just light scattering and should not be reported as positive.',
    trapBullets: [
      'Ensure you have heavy growth of an 18-24 hour culture before reading.',
      'Use a dark, non-reflective background underneath the plate to clearly judge the colorless halo.',
      'Some coagulase-negative staphylococci (like S. schleiferi) can produce DNase; always correlate with a coagulase test.'
    ],
    interpretationTitle: 'Coagulase study readout',
    interpretationRows: [
      ['Wide colorless zone', 'DNase Positive', 'Confirms Staphylococcus aureus (separates from CNS) or Serratia marcescens (separates from Enterobacter).'],
      ['No colorless zone (agar stays teal)', 'DNase Negative', 'Confirms coagulase-negative staphylococcus (e.g. S. epidermidis) or Klebsiella aerogenes, formerly Enterobacter aerogenes (non-degrading).'],
      ['Moraxella vs Neisseria', 'Moraxella catarrhalis (+)', 'Moraxella catarrhalis is DNase positive, while pathogenic Neisseria species are DNase negative.']
    ],
    takeaways: [
      'Differentiates DNase-producing Staphylococcus aureus and Serratia marcescens from non-producing relatives.',
      'Measures active enzymatic hydrolysis of deoxyribonucleic acid (DNA).',
      'Uses methyl green dye complexed with highly polymerized DNA as a color indicator at pH 7.5.'
    ],
    remember: 'A clear colorless halo around the colony is positive. Light scattering under thick growth is not a zone.',
    biochemicalTestId: 'dnase',
    relatedLearnSlug: 'staphylococcus-micrococcus'
  },
  {
    slug: 'methyl-red-voges-proskauer',
    title: 'Methyl Red / Voges-Proskauer (MRVP) Reaction Guide',
    eyebrow: 'Visual Atlas',
    summary: 'An original four-tube bench visual for reading the Methyl Red and Voges-Proskauer combination test used to separate members of the Enterobacteriaceae family.',
    boardTitle: 'MRVP tubes A-D',
    boardNote: 'Read MR first (color with reagent added), then VP separately. Each tube answers a different metabolic question.',
    ariaLabel: 'Illustrated MRVP broth tubes showing MR positive bright red, MR negative yellow, VP positive red after reagents, VP negative yellow',
    visualType: 'mrvp',
    tubes: [
      {
        id: 'A',
        label: 'MR Positive',
        name: 'Bright red after methyl red',
        colors: { slant: '#d01b2a', butt: '#e03040', base: '#c01525' },
        note: 'Mixed acid fermentation lowered pH below 4.4; methyl red indicator turns bright red.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'MR Negative',
        name: 'Yellow-orange after methyl red',
        colors: { slant: '#d97706', butt: '#fbbf24', base: '#b45309' },
        note: 'pH remains above 6.0; indicator stays yellow or red-orange. Not a mixed acid pattern.',
        growth: 'heavy'
      },
      {
        id: 'C',
        label: 'VP Positive',
        name: 'Red after alpha-naphthol and KOH',
        colors: { slant: '#b91c1c', butt: '#ef4444', base: '#991b1b' },
        note: 'Acetoin is oxidized to diacetyl, which reacts with creatine under KOH to produce a red complex.',
        growth: 'heavy'
      },
      {
        id: 'D',
        label: 'VP Negative',
        name: 'Yellow after reagents',
        colors: { slant: '#ca8a04', butt: '#facc15', base: '#a16207' },
        note: 'No acetoin production; the broth remains yellow after both reagents are added.',
        growth: 'heavy'
      }
    ],
    readoutTitle: 'Color-to-result anchors',
    readoutRows: [
      ['Bright red (MR)', 'Mixed acid fermentation sustained; pH dropped below 4.4', 'MR positive — classic E. coli pattern'],
      ['Yellow or orange (MR)', 'Mixed acid pathway not dominant; buffering kept pH higher', 'MR negative — classic Klebsiella/Enterobacter pattern'],
      ['Red after KOH/alpha-naphthol (VP)', 'Acetoin oxidized to diacetyl; creatine forms red complex', 'VP positive — 2,3-butanediol pathway active'],
      ['Yellow after reagents (VP)', 'No acetoin produced; no diacetyl complex formed', 'VP negative'],
      ['Timing', 'MR should not be read before 48 hours of incubation', 'Early reads may be falsely MR negative']
    ],
    trapTitle: 'Do not read MR and VP from the same tube',
    trapBody: 'MR and VP are designed as a matched pair but they must be read from separate aliquots of the same broth culture. Reading both from one tube after adding MR reagent will prevent a valid VP endpoint.',
    trapBullets: [
      'Split the MRVP broth into two tubes before adding any reagent.',
      'Add alpha-naphthol first, then KOH for the VP test; shake and wait 30 minutes.',
      'Do not report MR positive before 48 hours of incubation.'
    ],
    interpretationTitle: 'MRVP study readout',
    interpretationRows: [
      ['MR (+) VP (-)', 'E. coli pattern', 'Mixed acid fermentation organism; classic IMViC profile of (+)(-).'],
      ['MR (-) VP (+)', 'Klebsiella / Enterobacter pattern', '2,3-Butanediol pathway; classic IMViC profile of (-)(+).'],
      ['MR (+) VP (+)', 'Unusual or organism-dependent', 'Some organisms can test positive for both; correlate with colony and Gram stain.'],
      ['MR (-) VP (-)', 'Non-fermenter or slow fermenter', 'Repeat if growth is questionable; correlate with the full biochemical profile.']
    ],
    takeaways: [
      'MR and VP are always read as a pair and from separate tube aliquots.',
      'MR detects mixed acid fermentation; VP detects acetoin (2,3-butanediol pathway).',
      'E. coli is MR positive, VP negative; Klebsiella pneumoniae is MR negative, VP positive.'
    ],
    remember: 'Best mental model: MR asks if the organism makes and keeps mixed acids; VP asks if it converts those acids to a neutral product (acetoin/2,3-butanediol).',
    biochemicalTestId: 'mrvp',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'microdase-test',
    title: 'Microdase Test (Modified Oxidase)',
    eyebrow: 'Visual Atlas',
    summary: 'An original disk bench visual for reading modified oxidase activity to rapidly differentiate Micrococcus from Staphylococcus among catalase-positive Gram-positive cocci.',
    searchTitle: 'Microdase (Modified Oxidase): Micrococcus vs Staph',
    searchDescription:
      'A blue to purple disk at two minutes is positive and means Micrococcus. No color change means Staphylococcus. Read it at two minutes and no later.',
    boardTitle: 'Microdase disks A-B',
    boardNote: 'Read the disk at exactly 2 minutes. Blue to purple-blue is positive; no color change is negative.',
    ariaLabel: 'Illustrated microdase disks showing blue-purple positive Micrococcus reaction and unchanged white negative Staphylococcus reaction',
    visualType: 'microdase',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Micrococcus luteus',
        colors: { slant: '#ffffff', butt: '#5b21b6', base: '#ffffff' },
        note: 'Development of blue to purple-blue color within 2 minutes; oxidase enzyme reacted with cytochrome C to form indophenol.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Staphylococcus aureus',
        colors: { slant: '#ffffff', butt: '#e2e8f0', base: '#ffffff' },
        note: 'No color change on the disk after 2 minutes; oxidase is absent.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Blue to purple-blue disk', 'Oxidase enzyme oxidized the reagent with cytochrome C to form indophenol', 'Positive — Micrococcus'],
      ['No color change', 'Oxidase enzyme is absent; reagent remains uncolored', 'Negative — Staphylococcus'],
      ['Read at 2 minutes', 'Strictly timed endpoint prevents false-positive results from air exposure', 'Do not read after 2 minutes'],
      ['Colony smear on disk', 'Rub several colonies from blood agar onto the dry disk surface', 'Do not rehydrate the disk before use']
    ],
    trapTitle: 'Do not rehydrate the disk or read too late',
    trapBody: 'The microdase disk must be used dry. Adding water or reading the disk beyond the 2-minute window can produce a misleading color development that resembles a positive result.',
    trapBullets: [
      'Rub colonies directly onto a dry disk; do not moisten it first.',
      'Read strictly at 2 minutes; discard any color appearing after that window.',
      'Use only colonies grown on blood agar; growth from selective media may give unreliable results.'
    ],
    interpretationTitle: 'Microdase study readout',
    interpretationRows: [
      ['Positive', 'Blue to purple-blue color within 2 minutes', 'Presumptive Micrococcus species; correlate with Gram stain (GPC in tetrads) and colony morphology.'],
      ['Negative', 'No color change within 2 minutes', 'Presumptive Staphylococcus species; continue workup with coagulase, novobiocin, or PYR as appropriate.'],
      ['Limitations', 'S. sciuri, S. lentus, S. vitulus may be positive', 'Confirm species-level identification with additional tests when clinical context requires.']
    ],
    takeaways: [
      'Microdase (modified oxidase) rapidly separates Micrococcus (positive) from Staphylococcus (negative).',
      'Both genera are catalase-positive Gram-positive cocci, so catalase does not separate them.',
      'The 2-minute read window is mandatory; late color development should not be reported.'
    ],
    remember: 'Best mental model: Micrococcus has cytochrome oxidase and turns the disk purple; Staphylococcus lacks it and the disk stays white.',
    biochemicalTestId: 'microdase',
    relatedLearnSlug: 'staphylococcus-micrococcus'
  },
  {
    slug: 'motility-testing',
    title: 'Motility Testing',
    eyebrow: 'Visual Atlas',
    summary: 'A bench visual for reading semisolid motility medium deeps containing TTC indicator, used to determine whether bacterial species are motile.',
    searchTitle: 'Motility Medium: Diffuse Growth vs a Sharp Stab Line',
    searchDescription:
      'Red cloudiness spreading away from the stab is motile; a sharp red line along the stab alone is non-motile. TTC makes a faint haze easier to see.',
    boardTitle: 'Motility tubes A-B',
    boardNote: 'Diffuse red growth radiating from the stab line indicates motility. Growth restricted to the stab line indicates non-motility.',
    ariaLabel: 'Illustrated motility tubes showing diffuse red growth of E. coli (motile) and sharp red line of growth of S. aureus (non-motile)',
    visualType: 'motility',
    tubes: [
      {
        id: 'A',
        label: 'Positive (Motile)',
        name: 'Escherichia coli',
        colors: { slant: '#fec9c9', butt: '#ef4444', base: '#eab308' },
        note: 'Diffuse, cloudy red growth spreading outward from the central stab line throughout the medium.'
      },
      {
        id: 'B',
        label: 'Negative (Non-motile)',
        name: 'Staphylococcus aureus',
        colors: { slant: '#fef9c3', butt: '#fef08a', base: '#eab308' },
        note: 'Sharp, well-defined red growth restricted strictly along the path of the stab inoculation, with surrounding medium remaining clear.'
      }
    ],
    readoutTitle: 'Visual cues & outcomes',
    readoutRows: [
      ['Diffuse red cloudiness throughout', 'Organism has flagella and migrated away from the inoculation path, reducing TTC to red formazan along the way.', 'Positive — Motile (e.g., E. coli)'],
      ['Sharp red growth line only', 'Organism lacks motility; growth and TTC reduction occur strictly where the needle penetrated the agar.', 'Negative — Non-motile (e.g., S. aureus)'],
      ['No red color but cloudy', 'TTC indicator might be absent or not reduced. Check growth or check under microscope if in doubt.', 'Inconclusive — repeat test']
    ],
    trapTitle: 'Watch out for 2D spreading and loose stabs',
    trapBody: 'A wobbly needle during stabbing can create a wide path of growth that mimics motility. Always check the outer edges of the tube for a clear boundary to distinguish a "loose stab" from true active motility.',
    trapBullets: [
      'Use a straight inoculating needle, never a loop.',
      'Stab straight down the center and withdraw along the exact same path.',
      'Compare against an uninoculated control tube if the medium has background turbidity.'
    ],
    interpretationTitle: 'Clinical and taxonomic significance',
    interpretationRows: [
      ['E. coli / Enterobacterales', 'Usually motile (except Shigella and Klebsiella)', 'Helps differentiate Klebsiella (non-motile) from Enterobacter (motile).'],
      ['Bacillus species', 'B. anthracis (non-motile) vs. B. cereus (motile)', 'Crucial biodefense and diagnostic distinction.'],
      ['Listeria monocytogenes', 'Umbrella-like motility at 25°C, non-motile at 35°C', 'Temperature-dependent motility is highly diagnostic.']
    ],
    takeaways: [
      'Motility testing requires a semisolid medium (usually 0.4% agar) to allow flagellated cells to swim.',
      'TTC (triphenyltetrazolium chloride) is often added as an electron acceptor; reduced TTC forms insoluble red formazan, highlighting growth.',
      'Non-motile bacteria only grow along the stab line; motile bacteria render the entire tube cloudy.'
    ],
    remember: 'Best mental model: If the red color spreads out like a cloud, the bacteria can swim; if it is a sharp pencil line, they are stuck in place.',
    biochemicalTestId: 'motility',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'mrs-broth',
    title: 'MRS Broth (de Man, Rogosa, Sharpe)',
    eyebrow: 'Visual Atlas',
    summary: 'An original two-tube bench visual for reading gas production in MRS broth, differentiating gas-producing Leuconostoc sp. from non-gas-producing Lactobacillus sp.',
    boardTitle: 'MRS broth tubes A-B',
    boardNote: 'Confirm growth by turbidity first, then examine the Durham tube for trapped gas.',
    ariaLabel: 'Illustrated MRS broth tubes showing an inverted Durham tube with a gas bubble in tube A for Leuconostoc and a fully filled Durham tube with no gas in tube B for Lactobacillus',
    visualType: 'mrs-broth',
    tubes: [
      {
        id: 'A',
        label: 'Positive with Gas',
        name: 'Leuconostoc sp.',
        colors: { slant: '#f59e0b', butt: '#fbbf24', base: '#d97706' },
        note: 'Growth present (turbid broth) and a gas bubble is trapped at the closed top of the Durham tube, indicating gas production during glucose fermentation.',
        growth: 'heavy'
      },
      {
        id: 'B',
        label: 'Positive, No Gas',
        name: 'Lactobacillus sp.',
        colors: { slant: '#f59e0b', butt: '#fbbf24', base: '#d97706' },
        note: 'Growth present (turbid broth) but the Durham tube is completely filled with broth and contains no gas bubble; organism ferments glucose homofermentatively.',
        growth: 'heavy'
      }
    ],
    readoutTitle: 'What to examine',
    readoutRows: [
      ['Turbid amber broth + gas bubble in Durham tube', 'Organism produced CO2 during heterofermentative glucose fermentation; gas displaced broth from the inverted tube.', 'Positive with gas — Leuconostoc'],
      ['Turbid amber broth + no gas in Durham tube', 'Growth occurred but fermentation was homofermentative; no CO2 produced.', 'Positive, no gas — Lactobacillus'],
      ['Clear broth, no growth', 'Organism does not grow in MRS medium at all.', 'Negative — not a lactic acid bacterium'],
      ['Tiny bubbles vs. large bubble', 'Only a bubble displacing at least 10% of the Durham tube volume is a confirmed positive gas result.', 'Small wisps are not reportable']
    ],
    trapTitle: 'Gas in Durham tube vs. false air bubble',
    trapBody: 'Air bubbles can become trapped during inoculation or autoclaving and may be mistaken for a gas-positive result. Always compare against an uninoculated MRS broth control containing a Durham tube to confirm the baseline.',
    trapBullets: [
      'Check the control tube: a bubble in the control means gas was introduced during setup, not fermentation.',
      'Read after a full 24–48 hours; early reads may miss slower gas producers.',
      'MRS is selective for lactic acid bacteria; contamination or false positives from non-target organisms should prompt Gram stain confirmation.'
    ],
    interpretationTitle: 'MRS broth study readout',
    interpretationRows: [
      ['Turbid + gas (Durham)', 'Heterofermentative; produces CO2, ethanol, and lactic acid from glucose', 'Leuconostoc sp.; also some heterofermentative Lactobacillus species'],
      ['Turbid + no gas', 'Homofermentative; produces only lactic acid from glucose', 'Lactobacillus sp. (e.g., L. acidophilus, L. lactis)'],
      ['Clear, no growth', 'Not a lactic acid bacterium; or inhibited by selective agents', 'E. coli and other non-lactobacilli are inhibited']
    ],
    takeaways: [
      'MRS broth selects for lactic acid bacteria (lactobacilli, leuconostocs) by providing rich nutrients and acetate/citrate as selective inhibitors.',
      'The Durham tube inside the broth tube traps gas produced during fermentation at the closed (inverted) end.',
      'Gas in the Durham tube = heterofermentative (Leuconostoc pattern); no gas = homofermentative (Lactobacillus pattern).'
    ],
    remember: 'Best mental model: If the Durham tube has a clear space at its sealed top, the organism is a heterofermentor and made CO2; if it is fully submerged and filled, the organism ferments without making gas.',
    biochemicalTestId: 'mrs',
    relatedLearnSlug: 'gram-positive-bacilli-overview'
  },
  {
    slug: 'mug-test',
    title: 'MUG Test (4-Methylumbelliferyl-β-D-Glucuronide)',
    eyebrow: 'Visual Atlas',
    summary: 'A UV-fluorescence bench visual for reading the MUG disk test, used to presumptively identify β-glucuronidase-producing E. coli and other Enterobacteriaceae.',
    boardTitle: 'MUG disks A-B under 366 nm UV',
    boardNote: 'Observe disks in a darkened environment using a 366 nm long-wave UV light. Electric blue fluorescence is positive.',
    ariaLabel: 'Illustrated MUG test disks under UV light showing electric blue fluorescence for E. coli positive and no fluorescence for Klebsiella negative',
    visualType: 'mug-test',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Escherichia coli',
        colors: { slant: '#3b82f6', butt: '#60a5fa', base: '#1d4ed8' },
        note: 'Electric blue fluorescence develops on the disk within 2 hours; β-glucuronidase hydrolyzed the MUG substrate to produce the fluorescent 4-methylumbelliferyl moiety.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Klebsiella pneumoniae',
        colors: { slant: '#f1f5f9', butt: '#e2e8f0', base: '#cbd5e1' },
        note: 'No fluorescence on the disk; β-glucuronidase is absent in this organism.'
      }
    ],
    readoutTitle: 'How to read under UV',
    readoutRows: [
      ['Electric blue fluorescence on disk', 'β-glucuronidase hydrolyzed MUG substrate; 4-methylumbelliferyl moiety fluoresces at 366 nm', 'Positive — presumptive E. coli'],
      ['No fluorescence (disk stays white)', 'β-glucuronidase absent; MUG substrate remains intact and does not fluoresce', 'Negative — not E. coli pattern'],
      ['Read time', 'Incubate 35–37 °C for up to 2 hours before UV observation', 'Do not read after 2 hours'],
      ['UV wavelength', '366 nm long-wave UV only; short-wave UV (254 nm) will not show this reaction', 'Always use a long-wave UV lamp']
    ],
    trapTitle: 'Do not use colonies from EMB or MAC agar',
    trapBody: 'Colonies isolated from media containing certain dyes (EMB, MAC) may fluoresce naturally under UV light regardless of β-glucuronidase activity, leading to a false-positive interpretation. Additionally, some oxidase-negative organisms naturally fluoresce without MUG hydrolysis.',
    trapBullets: [
      'Always use colonies from a non-fluorescent medium such as blood agar or tryptic soy agar.',
      'Only test oxidase-negative organisms; oxidase-positive organisms may give misleading background fluorescence.',
      'Verotoxin-producing E. coli strains (O157:H7) are typically MUG-negative despite being E. coli; a negative result does NOT rule out VTEC.'
    ],
    interpretationTitle: 'MUG test study readout',
    interpretationRows: [
      ['Positive (fluorescent)', 'E. coli or MUG-positive Enterobacteriaceae', 'Presumptive E. coli; confirm with IMViC or additional biochemicals.'],
      ['Negative (no fluorescence)', 'Klebsiella, Enterobacter, Proteus, or most non-E. coli Enterobacteriaceae', 'Rule out VTEC (O157:H7) separately; they are MUG-negative.'],
      ['Positive limitations', 'Some non-E. coli species are MUG-positive; use with clinical context', 'Citrobacter freundii and some Salmonella are occasionally MUG-positive.']
    ],
    takeaways: [
      'MUG detects β-glucuronidase, the enzyme that hydrolyzes the fluorescent MUG substrate to 4-methylumbelliferone.',
      'Positive = electric blue fluorescence under 366 nm UV; negative = no fluorescence.',
      'Most E. coli (90–95%) are MUG-positive, but verotoxin-producing strains (VTEC/O157:H7) are characteristically MUG-negative.'
    ],
    remember: 'Best mental model: If the disk glows blue under UV, β-glucuronidase is present and the organism behaves like E. coli. If the disk stays dark, look for other organisms — or be alert for VTEC.',
    biochemicalTestId: 'mug',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'nitrate-reduction',
    title: 'Nitrate Reduction Test',
    eyebrow: 'Visual Atlas',
    summary: 'A visual guide to the nitrate reduction test, illustrating the three distinct metabolic endpoints (reduction to nitrite, reduction to nitrogen gas, or no reduction) using a Durham tube and zinc dust.',
    searchTitle: 'Nitrate Reduction: Why You Still Have to Add Zinc',
    searchDescription:
      'Red after reagents A and B is positive. No color is not yet negative: add zinc. Red then means nitrate was never reduced; still no color means it went to gas.',
    boardTitle: 'Nitrate Reduction Broths A-D',
    boardNote: 'Differentiate reduction of nitrate to nitrite, complete reduction to gaseous nitrogen (N2), and negative reactions after adding reagents A & B and zinc dust.',
    ariaLabel: 'Five tubes of nitrate broth showing positive reactions with and without gas, a true negative that turns red only after zinc dust, and an uninoculated tube',
    visualType: 'nitrate-reduction',
    tubes: [
      {
        id: 'A',
        label: 'A',
        name: 'Positive (NO3- to NO2-)',
        colors: { slant: '#ef4444', butt: '#dc2626', base: '#991b1b' },
        note: 'Red color after adding sulfanilic acid (Reagent A) and alpha-naphthylamine (Reagent B); indicates reduction of nitrate (NO3-) to nitrite (NO2-). Durham tube has no gas.'
      },
      {
        id: 'B',
        label: 'B',
        name: 'Positive (NO3- to NO2- with Gas)',
        colors: { slant: '#ef4444', butt: '#dc2626', base: '#991b1b' },
        note: 'Red color after adding Reagents A and B, with a gas bubble in the Durham tube. Indicates nitrate reduction to nitrite plus gas production from fermentation.'
      },
      {
        id: 'C',
        label: 'C',
        name: 'Positive (NO3- to N2 Gas)',
        colors: { slant: '#fef08a', butt: '#eab308', base: '#ca8a04' },
        note: 'No color after Reagents A & B, and remains colorless after adding zinc dust. Gas bubble in Durham tube indicates complete reduction to nitrogen gas (denitrification).'
      },
      {
        id: 'D',
        label: 'D',
        name: 'Negative (red only after zinc)',
        colors: { slant: '#ef4444', butt: '#dc2626', base: '#991b1b' },
        note: 'No color after Reagents A and B, then red after zinc dust. The zinc reduced nitrate the organism had left behind, so the test is negative.'
      },
      {
        id: 'E',
        label: 'E',
        name: 'Uninoculated Broth',
        colors: { slant: '#fef08a', butt: '#eab308', base: '#ca8a04' },
        note: 'Baseline medium. Amber broth, no gas bubble in Durham tube, serving as a negative control.'
      }
    ],
    readoutTitle: 'Deciphering the reaction steps',
    readoutRows: [
      ['Red color after Reagents A & B', 'Nitrate reduced to nitrite (NO2-); reacts with sulfanilic acid & alpha-naphthylamine to form red azo dye', 'Positive (NO3+ to NO2-)'],
      ['No color after Reagents A & B', 'Either nitrate is unreduced, OR reduced beyond nitrite to nongaseous/gaseous products', 'Inconclusive; must add zinc'],
      ['Red color after Zinc dust', 'Zinc chemically reduced remaining nitrate to nitrite, which then reacted with Reagents A & B', 'Negative (NO3- not reduced)'],
      ['No color after Zinc dust', 'No nitrate remained for zinc to reduce; nitrate was biologically reduced to N2, NH3, or other products', 'Positive (NO3+ to N2 or NH3)'],
      ['Gas bubble in Durham tube', 'Gaseous nitrogen (N2) or fermentation gas produced', 'Gas production indicator']
    ],
    trapTitle: 'Do not assume "no color change" means a negative test',
    trapBody: 'A colorless tube after adding Reagents A and B is the most common student pitfall. It does not mean the test is negative. You must perform the zinc dust confirmation step to determine if nitrate is still present.',
    trapBullets: [
      'Always add zinc dust to any colorless tube after adding Reagents A and B.',
      'Zinc dust is a chemical reducing agent; a red color AFTER zinc means the organism did NOT reduce the nitrate.',
      'Check for gas in the Durham tube BEFORE adding reagents. If the organism is a glucose fermenter (like many Enterobacteriaceae), gas might be from fermentation, not denitrification.'
    ],
    interpretationTitle: 'Nitrate Reduction Interpretive Matrix',
    interpretationRows: [
      ['Red after Reagents A & B', 'Nitrate reduced to Nitrite (NO3+)', 'Organism produces nitrate reductase. Common in Escherichia coli (positive control).'],
      ['Colorless after A & B, Colorless after Zinc, Gas present', 'Nitrate reduced to Nitrogen Gas (NO3+, gas+)', 'Denitrification complete. Common in Pseudomonas aeruginosa (positive control).'],
      ['Colorless after A & B, Colorless after Zinc, No gas', 'Nitrate reduced to Ammonia/other nongaseous products (NO3+)', 'Nitrate reduced beyond nitrite to nongaseous end products.'],
      ['Colorless after A & B, Red after Zinc', 'Negative for nitrate reduction', 'Nitrate remained intact in broth; zinc reduced it to nitrite. Common in Acinetobacter baumannii.'],
      ['Uninoculated Control', 'No reaction', 'Baseline comparison for color changes and Durham tube integrity.']
    ],
    takeaways: [
      'Nitrate reduction determines the ability of an organism to reduce nitrate (NO3-) to nitrite (NO2-) or other nitrogenous compounds.',
      'The test requires a sequential two-step reagent addition: Reagents A & B first, followed by zinc dust if no color develops.',
      'Enterobacteriaceae typically reduce nitrate to nitrite. Non-fermenters like Pseudomonas aeruginosa often perform complete denitrification to nitrogen gas.'
    ],
    remember: 'Best mental model: Reagents A & B detect nitrite (red = positive). Zinc dust detects nitrate (red = negative). If neither is detected, nitrate was reduced completely beyond nitrite (colorless = positive).',
    biochemicalTestId: 'nitrate',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'nitrite-reduction',
    title: 'Nitrite Reduction Test',
    eyebrow: 'Visual Atlas',
    summary: 'A visual guide to the nitrite reduction test, used to determine whether an organism can reduce nitrites to gaseous nitrogen or other nitrogenous compounds.',
    boardTitle: 'Nitrite Reduction Broths A-B',
    boardNote: 'Differentiate reduction of nitrite to nitrogen gas (colorless, gas positive) from a negative reaction (red) after adding reagents A & B.',
    ariaLabel: 'Two tubes of nitrite broth showing positive (colorless with gas) and negative (red) reactions',
    visualType: 'nitrite-reduction',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Proteus mirabilis',
        colors: { slant: '#fef08a', butt: '#eab308', base: '#ca8a04' },
        note: 'No color change after adding Reagents A and B (and zinc dust); gas bubble present in the Durham tube. Nitrite was reduced to gaseous nitrogen.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Acinetobacter baumannii',
        colors: { slant: '#ef4444', butt: '#dc2626', base: '#991b1b' },
        note: 'Broth becomes red after addition of Reagents A and B; no gas production. Nitrite remains in the medium and is unreduced.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['No color change to red', 'Nitrite has been reduced to gaseous nitrogen or other compounds', 'Positive — nitrite reduced'],
      ['Gas in Durham tube', 'Gaseous nitrogen produced from nitrite reduction', 'Positive gas indicator'],
      ['Red color', 'Nitrite is still present and reacted with reagents A and B', 'Negative — nitrite not reduced'],
      ['Zinc dust addition', 'Added if no color and no gas to check for oxidation to nitrate; red after zinc indicates oxidation occurred', 'Confirms negative if red']
    ],
    trapTitle: 'Read carefully to avoid confusing with Nitrate test',
    trapBody: 'The nitrite reduction test starts with nitrite in the broth, unlike the nitrate reduction test. Therefore, the color interpretations are the opposite of the nitrate test.',
    trapBullets: [
      'In Nitrite Reduction: Red = Negative (nitrite is still there).',
      'In Nitrate Reduction: Red (after reagents A & B) = Positive (nitrate was reduced to nitrite).',
      'Always verify which broth (nitrate vs. nitrite) you are inoculating to prevent completely inverted interpretations.'
    ],
    interpretationTitle: 'Nitrite Reduction Interpretive Matrix',
    interpretationRows: [
      ['Colorless, gas present', 'Positive', 'Nitrite reduced to gaseous nitrogen (e.g., Proteus mirabilis).'],
      ['Colorless, no gas (stays colorless after zinc)', 'Positive', 'Nitrite reduced to nongaseous nitrogen compounds.'],
      ['Red after Reagents A & B', 'Negative', 'Nitrite remains unreduced (e.g., Acinetobacter baumannii).'],
      ['Red after Zinc dust', 'Invalid/Negative', 'Nitrite was oxidized to nitrate during incubation.']
    ],
    takeaways: [
      'This test specifically asks if an organism can reduce nitrite (NO2-) further down the denitrification pathway.',
      'A red color means nitrite is still present (Negative).',
      'A colorless broth with gas means nitrite was completely reduced to nitrogen gas (Positive).'
    ],
    remember: 'Nitrite test logic: Red means the starting ingredient (nitrite) is still there, so the organism didn\'t use it. Red = Negative.',
    biochemicalTestId: 'nitrite',
    relatedLearnSlug: 'nonfermenting-gram-negative-rods'
  },
  {
    slug: 'onpg-test',
    title: 'ONPG Test',
    eyebrow: 'Visual Atlas',
    summary: 'A bench visual for the ONPG test, used to detect β-galactosidase activity to differentiate late lactose fermenters from true non-lactose fermenters.',
    searchTitle: 'ONPG Test: Yellow Positive, Colorless Negative',
    searchDescription:
      'A yellow tube is ONPG positive: the organism has beta-galactosidase and is a late lactose fermenter, not a true non-fermenter. Colorless is negative.',
    boardTitle: 'ONPG Tubes A-B',
    boardNote: 'An ONPG disk is added to a saline suspension of the organism. A yellow color shift indicates β-galactosidase hydrolyzed the substrate.',
    ariaLabel: 'Two ONPG test tubes showing a yellow positive reaction and a colorless negative reaction',
    visualType: 'onpg-test',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Shigella sonnei',
        colors: { slant: '#fde047', butt: '#eab308', base: '#ca8a04' },
        note: 'The suspension and disk turn yellow; β-galactosidase hydrolyzed ONPG to yield galactose and the yellow compound o-nitrophenol.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Salmonella typhimurium',
        colors: { slant: '#f8fafc', butt: '#f1f5f9', base: '#e2e8f0' },
        note: 'The suspension and disk remain colorless; the organism does not produce β-galactosidase.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Yellow fluid or disk', 'o-nitrophenol was released from the ONPG substrate', 'Positive for β-galactosidase'],
      ['Colorless fluid and disk', 'ONPG substrate remained intact', 'Negative for β-galactosidase'],
      ['Read time', 'Usually read at 1 to 4 hours, up to 24 hours depending on the protocol', 'Delayed positives can occur']
    ],
    trapTitle: 'Do not confuse lactose permease and β-galactosidase',
    trapBody: 'True lactose fermenters possess both lactose permease (to bring lactose into the cell) and β-galactosidase (to cleave it). Late lactose fermenters lack the permease but have the internal enzyme. ONPG is a small molecule that enters the cell without permease, revealing the hidden enzyme.',
    trapBullets: [
      'ONPG detects late lactose fermenters that appear negative on MacConkey agar at 24 hours.',
      'Organisms like Shigella sonnei or some Citrobacter species are classic late fermenters (ONPG positive).',
      'True non-fermenters (like Salmonella) lack both enzymes and are ONPG negative.'
    ],
    interpretationTitle: 'ONPG Test Interpretive Matrix',
    interpretationRows: [
      ['Yellow', 'Positive', 'Organism produces β-galactosidase. Correlates with late or rapid lactose fermentation.'],
      ['Colorless', 'Negative', 'Organism does not produce β-galactosidase. Correlates with true non-lactose fermentation.']
    ],
    takeaways: [
      'ONPG stands for o-Nitrophenyl-β-D-Galactopyranoside.',
      'The test bypasses the need for lactose permease by directly testing for the intracellular β-galactosidase enzyme.',
      'It is a high-yield test for differentiating Salmonella (ONPG-) from Shigella sonnei or Citrobacter (ONPG+).'
    ],
    remember: 'If it turns yellow, it has the enzyme to break down lactose, even if it looked like a non-fermenter on your MAC plate yesterday.',
    biochemicalTestId: 'onpg',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'optochin-test',
    title: 'Optochin (P Disk) Susceptibility Test',
    eyebrow: 'Visual Atlas',
    summary: 'A visual guide to the Optochin susceptibility test, key for the presumptive identification of Streptococcus pneumoniae.',
    searchTitle: 'Optochin (P Disk): The 14 mm Zone That Means Pneumococcus',
    searchDescription:
      'A zone of 14 mm or more around the P disk is susceptible and presumptively S. pneumoniae. Under 14 mm is equivocal, so confirm with bile solubility.',
    boardTitle: 'Optochin plates A-B',
    boardNote: 'Compare the zone of inhibition around the ethyl hydrocupreine hydrochloride (P) disk on blood agar.',
    ariaLabel: 'Two blood agar plates showing Optochin susceptibility (zone of inhibition) and resistance (growth to disk)',
    visualType: 'optochin-test',
    tubes: [
      {
        id: 'A',
        label: 'Susceptible (Positive)',
        name: 'Streptococcus pneumoniae',
        colors: { slant: '#9e1b24', butt: '#555d3e', base: '#9e1b24' },
        note: 'Optochin-sensitive organism showing a zone of inhibition ≥14 mm. Growth is inhibited, leaving the surrounding blood agar unhemolyzed (red).'
      },
      {
        id: 'B',
        label: 'Resistant (Negative)',
        name: 'Viridans group Streptococcus',
        colors: { slant: '#9e1b24', butt: '#555d3e', base: '#9e1b24' },
        note: 'Optochin-resistant organism showing growth right up to the 6 mm disk edge. The green alpha-hemolytic lawn extends to the disk.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Zone of Inhibition ≥14 mm', 'Growth is inhibited by Optochin; agar remains blood red around the disk', 'Susceptible (Presumptive S. pneumoniae)'],
      ['Zone <14 mm', 'Questionable for S. pneumoniae; needs confirmation with a bile-solubility test', 'Equivocal reaction'],
      ['No Zone of Inhibition', 'Organism grows up to the disk edge; growth converts blood to olive-green methemoglobin (alpha-hemolysis)', 'Resistant (Other viridans/alpha-strep)']
    ],
    trapTitle: 'Beware of Incubation Conditions',
    trapBody: 'Optochin plates must be incubated in a 5% CO2 incubator (or candle jar) for 18 to 24 hours. Streptococcus pneumoniae grows poorly in ambient air, which can cause falsely large, non-standardized zones of inhibition.',
    trapBullets: [
      'Incubation in CO2 is mandatory for a standardized zone diameter cut-off (14 mm).',
      'Always confirm equivocal zones (9–13 mm) using the bile-solubility test.',
      'S. pneumoniae lyses in Optochin because Optochin disrupts ATPase activity in the cell membrane.'
    ],
    interpretationTitle: 'Optochin Susceptibility Interpretive Matrix',
    interpretationRows: [
      ['Zone ≥14 mm (6 mm disk)', 'Susceptible', 'Presumptive Streptococcus pneumoniae.'],
      ['Zone <14 mm (6 mm disk)', 'Equivocal', 'Perform bile-solubility test; some S. pneumoniae are atypical or zones are borderline.'],
      ['No zone (growth to disk)', 'Resistant', 'Presumptive viridans Streptococcus or other alpha-hemolytic species.']
    ],
    takeaways: [
      'Optochin is ethyl hydrocupreine hydrochloride, a detergent-like compound that selectively lyses pneumococci.',
      'A zone of inhibition ≥14 mm using a standard 6 mm disk indicates susceptibility.',
      'The test is specifically used to differentiate S. pneumoniae from other alpha-hemolytic viridans streptococci.'
    ],
    remember: 'P is for Pneumoniae (and P-disk). Susceptible = Pneumoniae. Resistant = Other viridans strep.',
    biochemicalTestId: 'optochin',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'oxidase-test',
    title: 'Oxidase Test (Kovac\'s Method)',
    eyebrow: 'Visual Atlas',
    summary: 'A bench guide to Kovac\'s oxidase test, detecting cytochrome c oxidase activity to separate Pseudomonas (positive) from Enterobacteriaceae (negative).',
    boardTitle: 'Oxidase reaction cards A-B',
    boardNote: 'Bacterial colonies are rubbed onto filter paper saturated with Kovac\'s reagent. A dark purple color within 10 seconds is positive.',
    ariaLabel: 'Two oxidase test cards showing a dark purple positive reaction and a colorless negative reaction',
    visualType: 'oxidase-test',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Pseudomonas aeruginosa',
        colors: { slant: '#f8fafc', butt: '#581c87', base: '#3b0764' },
        note: 'Development of a deep purple/violet color within 10 seconds. Cytochrome c oxidase oxidized Kovac\'s reagent to indophenol.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Escherichia coli',
        colors: { slant: '#f8fafc', butt: '#ffffff', base: '#cbd5e1' },
        note: 'Absence of color change after rubbing the colony onto the filter paper. The organism is oxidase-negative.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Dark purple color', 'Cytochrome c oxidase oxidizes the substrate to purple indophenol', 'Positive (within 10 seconds)'],
      ['No color change / white paper', 'Reagent remains reduced (colorless)', 'Negative reaction'],
      ['10-second window', 'Must be read within 10-15 seconds; auto-oxidation can cause false-positive purple coloration later', 'Timing is critical']
    ],
    trapTitle: 'Avoid Nickel-Base Alloy Loops',
    trapBody: 'Always use a platinum inoculating wire or a sterile wooden stick. Nickel-base alloy wires containing chromium and iron (such as nichrome) can catalyze the reaction and produce a false-positive color change on the filter paper.',
    trapBullets: [
      'Nichrome loops can auto-oxidize Kovac\'s reagent, yielding false-positive purple spots.',
      'Only use colonies grown on non-selective media (avoid colonies from MacConkey agar as lactose fermentation acids can suppress oxidase reaction).',
      'The reagent is 1% tetramethyl-p-phenylenediamine dihydrochloride.'
    ],
    interpretationTitle: 'Oxidase Interpretive Matrix',
    interpretationRows: [
      ['Deep blue or purple (≤10s)', 'Positive', 'Cytochrome oxidase present. Typical for Pseudomonas, Neisseria, Campylobacter.'],
      ['No color change', 'Negative', 'Cytochrome oxidase absent. Typical for Escherichia, Klebsiella, Salmonella.']
    ],
    takeaways: [
      'The oxidase test detects cytochrome c oxidase, a key enzyme in the aerobic respiratory chain.',
      'A positive result is a deep purple/indigo spot appearing within 10 seconds.',
      'This test is a cornerstone for separating Enterobacteriaceae (all are oxidase negative) from aerobic Gram-negative rods like Pseudomonas (oxidase positive).'
    ],
    remember: 'Purple in 10s = Positive. Enterobacteriaceae are all oxidase-negative (like E. coli). Pseudomonas is oxidase-positive.',
    biochemicalTestId: 'oxidase-kovacs',
    relatedLearnSlug: 'nonfermenting-gram-negative-rods'
  },
  {
    slug: 'of-medium',
    title: 'Oxidation/Fermentation (OF) Medium (CDC Method)',
    eyebrow: 'Visual Atlas',
    summary: 'A visual guide to the OF medium test, used to classify bacteria as fermenters, oxidizers, or non-utilizers based on their carbohydrate metabolism under aerobic and anaerobic conditions.',
    boardTitle: 'OF Dextrose Tubes A-C',
    boardNote: 'Compare the open (aerobic) and oil-overlaid (anaerobic) tube pairs. Phenol red turns yellow under acid conditions.',
    ariaLabel: 'Three pairs of OF dextrose tubes showing Fermentation (both yellow), Oxidation (only open yellow at top), and Non-utilization (both red)',
    visualType: 'of-medium',
    tubes: [
      {
        id: 'A1',
        label: 'Fermenter (Open)',
        name: 'Escherichia coli',
        colors: { slant: '#eab308', butt: '#eab308', base: '#ca8a04' },
        note: 'Open tube turns completely yellow due to acid production from glucose fermentation and oxidation.'
      },
      {
        id: 'A2',
        label: 'Fermenter (Oil Overlaid)',
        name: 'Escherichia coli',
        colors: { slant: '#eab308', butt: '#eab308', base: '#ca8a04' },
        note: 'Oil-overlaid anaerobic tube turns completely yellow, demonstrating fermentative metabolism in the absence of oxygen.'
      },
      {
        id: 'B1',
        label: 'Oxidizer (Open)',
        name: 'Pseudomonas aeruginosa',
        colors: { slant: '#eab308', butt: '#dc2626', base: '#991b1b' },
        note: 'Open tube shows acid production (yellow color) restricted to the oxygen-exposed top surface layer only.'
      },
      {
        id: 'B2',
        label: 'Oxidizer (Oil Overlaid)',
        name: 'Pseudomonas aeruginosa',
        colors: { slant: '#dc2626', butt: '#dc2626', base: '#991b1b' },
        note: 'Overlaid tube remains completely red. The organism cannot ferment carbohydrate anaerobically.'
      },
      {
        id: 'C1',
        label: 'Non-utilizer (Open)',
        name: 'Moraxella sp.',
        colors: { slant: '#dc2626', butt: '#dc2626', base: '#991b1b' },
        note: 'Open tube remains completely red; no acid is produced aerobically.'
      },
      {
        id: 'C2',
        label: 'Non-utilizer (Oil Overlaid)',
        name: 'Moraxella sp.',
        colors: { slant: '#dc2626', butt: '#dc2626', base: '#991b1b' },
        note: 'Oil-overlaid tube remains completely red; no acid is produced anaerobically.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Yellow color (Acid)', 'Carbohydrate is metabolized to acid byproducts, lowering pH', 'Positive reaction (A)'],
      ['Red or Alkaline color', 'No carbohydrate metabolism; peptone utilization may turn medium deep red', 'Negative or Neutral (K)'],
      ['Mineral Oil Overlay', 'Creates an anaerobic environment inside the overlaid tube', 'Differentiates fermentation from oxidation'],
      ['Yellow top, red bottom', 'Acid produced exclusively at the aerobic surface through oxidative pathways', 'Oxidation pattern']
    ],
    trapTitle: 'Timing and Screwcaps',
    trapBody: 'If screwcap tubes are used, you must loosen the caps of the open tubes during incubation. Tight caps restrict air exchange and can prevent the alkaline reaction in control tubes or inhibit oxidation, leading to false or weakly positive interpretations.',
    trapBullets: [
      'Always loosen the screwcap of the open tube to permit adequate oxygen exposure.',
      'Slow-growing organisms may require up to 7 days of incubation before acid accumulates.',
      'A control tube of OF base without carbohydrate is inoculated alongside to confirm no alkaline base shift is misread.'
    ],
    interpretationTitle: 'OF Dextrose Interpretive Matrix',
    interpretationRows: [
      ['Open: Yellow / Overlaid: Yellow', 'Fermentation (F)', 'Organism can ferment glucose anaerobically (e.g., E. coli).'],
      ['Open: Yellow (top) / Overlaid: Red', 'Oxidation (O)', 'Organism uses glucose oxidatively only (e.g., P. aeruginosa).'],
      ['Open: Red / Overlaid: Red', 'Non-utilizer (Asaccharolytic)', 'Organism does not metabolize glucose (e.g., Moraxella).']
    ],
    takeaways: [
      'OF medium uses Hugh and Leifson\'s formulation: high carbohydrate-to-peptone ratio to prevent alkaline peptone amines from masking weak acid.',
      'Fermenters turn both tubes completely yellow (e.g., Escherichia coli).',
      'Oxidizers turn only the open tube yellow at the top, leaving the overlaid tube red (e.g., Pseudomonas aeruginosa).'
    ],
    remember: 'F is for Fermentation = both yellow. O is for Oxidation = open top yellow only. Non-utilizer = both red.',
    biochemicalTestId: 'of-medium',
    relatedLearnSlug: 'nonfermenting-gram-negative-rods'
  },
  {
    slug: 'phenylalanine-deaminase',
    title: 'Phenylalanine Deaminase Agar',
    eyebrow: 'Visual Atlas',
    summary: 'A bench guide to Phenylalanine Deaminase Agar, used to differentiate Proteus, Morganella, and Providencia (positive) from other Enterobacteriaceae (negative) by adding ferric chloride.',
    boardTitle: 'Phenylalanine slants A-B',
    boardNote: '4 to 5 drops of 10% ferric chloride are added to incubated slants. A green color shift indicates phenylalanine deaminase activity.',
    ariaLabel: 'Two phenylalanine deaminase agar slants showing positive (dark green) and negative (amber-yellow) reactions',
    visualType: 'phenylalanine-deaminase',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Proteus mirabilis',
        colors: { slant: '#042f1a', butt: '#eab308', base: '#ca8a04' },
        note: 'Slant turns a deep forest green color immediately after adding 10% ferric chloride. Phenylpyruvic acid formed a colored complex with ferric iron.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Escherichia coli',
        colors: { slant: '#f59e0b', butt: '#eab308', base: '#ca8a04' },
        note: 'Slant remains original amber/yellow color after adding 10% ferric chloride. Ferric chloride creates a temporary yellow puddle but no green complex.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Forest green slant', 'Phenylpyruvic acid (from phenylalanine deamination) binds with ferric chloride', 'Positive result'],
      ['Amber/Yellow slant', 'Phenylalanine remains intact; no phenylpyruvic acid produced', 'Negative result'],
      ['Reagent addition', 'Requires adding 10% ferric chloride (FeCl3) post-incubation; color fades within 10-15 minutes', 'Read immediately']
    ],
    trapTitle: 'Read Phenylalanine Immediately',
    trapBody: 'The green reaction product is highly unstable and will fade quickly. You must examine the slants and record results within 1-5 minutes after applying the ferric chloride drops to prevent reading a false negative.',
    trapBullets: [
      'The green colored complex (between phenylpyruvic acid and Fe3+) fades rapidly.',
      'Always roll the ferric chloride drops directly over the bacterial growth on the slant surface.',
      'Differentiates Proteus, Morganella, and Providencia (all positive) from other Enterobacteriaceae (negative).'
    ],
    interpretationTitle: 'Deaminase Interpretive Matrix',
    interpretationRows: [
      ['Deep green color on slant', 'Positive', 'Organism produces phenylalanine deaminase (e.g., Proteus mirabilis).'],
      ['No color change (amber/yellow)', 'Negative', 'Organism lacks phenylalanine deaminase (e.g., Escherichia coli).']
    ],
    takeaways: [
      'Phenylalanine deaminase removes the amine group (NH2) from phenylalanine, yielding phenylpyruvic acid and ammonia.',
      'Ferric chloride reacts directly with phenylpyruvic acid to form a green coordination compound.',
      'This test is a classic tool for identifying the Proteus-Morganella-Providencia tribe within Enterobacteriaceae.'
    ],
    remember: 'P is for Proteus (and Providencia/Phenylalanine). Green = Positive. Yellow = Negative (like E. coli).',
    biochemicalTestId: 'pad',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'pyr-test',
    title: 'L-Pyrrolidonyl Arylamidase (PYR) Test',
    eyebrow: 'Visual Atlas',
    summary: 'A bench guide to the PYR test, used for the presumptive identification of Group A streptococci (S. pyogenes) and Enterococci by detecting PYRase activity.',
    searchTitle: 'PYR Test: Bright Red Means Group A Strep or Enterococcus',
    searchDescription:
      'A bright red color after the developer reagent is PYR positive, which points to Streptococcus pyogenes or Enterococcus. Orange with no change is negative.',
    boardTitle: 'PYR reaction cards A-B',
    boardNote: 'Organisms are rubbed onto a dry PYR disk, incubated for 2 minutes, and then treated with detector reagent. A red color is positive.',
    ariaLabel: 'Two PYR reaction cards showing a red positive reaction and a colorless negative reaction',
    visualType: 'pyr-test',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Streptococcus pyogenes',
        colors: { slant: '#f8fafc', butt: '#be123c', base: '#9f1239' },
        note: 'Development of a bright cherry-red color within 1 minute after adding the detector reagent. PYR was hydrolyzed to β-naphthylamine.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Streptococcus agalactiae',
        colors: { slant: '#f8fafc', butt: '#ffffff', base: '#cbd5e1' },
        note: 'No color change or a faint yellow/orange hue on the disk after adding the detector reagent. The organism is PYR-negative.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Bright red/pink color', 'β-naphthylamine reacted with the N,N-dimethylaminocinnamaldehyde reagent', 'Positive for PYRase'],
      ['No color change / orange color', 'Substrate remained unhydrolyzed; orange color is simply the reagent\'s natural color', 'Negative reaction'],
      ['2-minute incubation', 'The slide must incubate dry for 2 minutes before the drop of developer reagent is added', 'Method constraint']
    ],
    trapTitle: 'Watch out for false negatives due to poor inoculation',
    trapBody: 'The PYR test requires a heavy inoculum. Rubbing too few colonies onto the disk can result in a false-negative or equivocal reaction. Ensure a visible, thick paste of bacterial growth is transferred from a fresh (18-24 hour) culture.',
    trapBullets: [
      'Always use a heavy inoculum of colonies.',
      'Moisten the disk slightly, but do not flood it; excess water dilutes the reacted product and weakens the red color.',
      'Do not read after 5 minutes; weak auto-coloration can eventually occur.'
    ],
    interpretationTitle: 'PYR Interpretive Matrix',
    interpretationRows: [
      ['Bright red color within 1 min', 'Positive', 'Organism produces L-pyrrolidonyl arylamidase. Presumptive S. pyogenes or Enterococcus.'],
      ['Colorless, cream, or orange', 'Negative', 'Organism lacks L-pyrrolidonyl arylamidase. Presumptive Streptococcus agalactiae (Group B).']
    ],
    takeaways: [
      'The PYR test detects L-pyrrolidonyl arylamidase, which cleaves the L-pyrrolidonyl-β-naphthylamide substrate.',
      'A positive result is a vibrant cherry red/pink spot forming on the white disk.',
      'This is one of the most reliable tests for presumptive identification of Group A Strep and Enterococci.'
    ],
    remember: 'PYR positive = Streptococcus pyogenes (Group A) and Enterococcus. PYR negative = Streptococcus agalactiae (Group B). Red = Positive.',
    biochemicalTestId: 'pyr',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'pyruvate-broth',
    title: 'Pyruvate Broth Utilization',
    eyebrow: 'Visual Atlas',
    summary: 'A bench guide to Pyruvate Broth, used to differentiate Enterococcus faecalis (positive) from Enterococcus faecium (negative) based on their ability to utilize pyruvate.',
    boardTitle: 'Pyruvate tubes A-B',
    boardNote: 'Differentiate pyruvate utilization (yellow) from a negative reaction (green) in a carbohydrate-free, nutrient-limited medium.',
    ariaLabel: 'Two tubes of pyruvate broth showing positive (yellow) and negative (green) reactions',
    visualType: 'pyruvate-broth',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Enterococcus faecalis',
        colors: { slant: '#fef08a', butt: '#eab308', base: '#ca8a04' },
        note: 'The bromthymol blue indicator changes from green to yellow, demonstrating the production of metabolic acids from pyruvate utilization.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Enterococcus faecium',
        colors: { slant: '#0d9488', butt: '#0f766e', base: '#115e59' },
        note: 'Broth remains deep green/blue-green, indicating the organism cannot utilize pyruvate (yellow-green is regarded as negative).'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Yellow color', 'Acid accumulation from the utilization of pyruvic acid, lowering pH', 'Positive reaction'],
      ['Deep green/blue-green', 'No pyruvate utilization; pH remains neutral/basic', 'Negative reaction'],
      ['Yellow-green color', 'Weak, clinically insignificant shift; must be interpreted as negative', 'Regarded as negative']
    ],
    trapTitle: 'Read Yellow-Green as Negative',
    trapBody: 'Bromthymol blue is extremely sensitive. Some organisms can slightly metabolize traces of organic nitrogen, causing a weak, yellow-green color shift. Do not misinterpret this as a positive reaction. Only a distinct, clear yellow color indicates a positive result.',
    trapBullets: [
      'Yellow-green is a negative result.',
      'This test is a critical differentiator for Enterococcus species: E. faecalis (+) vs. E. faecium (-).',
      'The medium is completely carbohydrate-free; acid is solely produced from pyruvate.'
    ],
    interpretationTitle: 'Pyruvate Interpretive Matrix',
    interpretationRows: [
      ['Bright yellow broth', 'Positive', 'Organism utilizes pyruvate (e.g., Enterococcus faecalis).'],
      ['Green, blue-green, or yellow-green', 'Negative', 'Organism does not utilize pyruvate (e.g., Enterococcus faecium).']
    ],
    takeaways: [
      'Pyruvate broth tests the ability to utilize pyruvate as an energy source in a carbohydrate-free, nutrient-limited medium.',
      'Bromthymol blue is the pH indicator: yellow is acid (positive), green is neutral/alkaline (negative).',
      'It is highly specific for separating Enterococcus species in clinical diagnostic paths.'
    ],
    remember: 'Pyruvate = Yellow (Positive) for Enterococcus faecalis. Green = Negative for Enterococcus faecium.',
    biochemicalTestId: 'pyruvate',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'salt-tolerance',
    title: 'Salt Tolerance Test (6.5% NaCl)',
    eyebrow: 'Visual Atlas',
    summary: 'A bench guide to the 6.5% NaCl salt tolerance test, used to differentiate salt-tolerant Enterococci (positive) from salt-sensitive nonenterococci (negative).',
    searchTitle: '6.5% NaCl Test: Growth Means Enterococcus',
    searchDescription:
      'Turbidity, or a purple-to-yellow shift, in 6.5% NaCl broth is positive and points to Enterococcus. A clear purple tube means the salt inhibited growth.',
    boardTitle: 'Salt tolerance tubes A-B',
    boardNote: 'Organisms are inoculated into brain-heart infusion broth with 6.5% NaCl. Growth (turbidity) and acid (yellow) are positive.',
    ariaLabel: 'Two salt tolerance tubes showing positive (yellow and turbid) and negative (purple and clear) reactions',
    visualType: 'salt-tolerance',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Enterococcus faecalis',
        colors: { slant: '#fde68a', butt: '#eab308', base: '#ca8a04' },
        note: 'Heavy visible growth (turbidity) accompanied by a color shift from purple to yellow, indicating active glucose fermentation in 6.5% NaCl.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Streptococcus gallolyticus (formerly S. bovis)',
        colors: { slant: '#d946ef', butt: '#701a75', base: '#4a044e' },
        note: 'No growth (completely clear broth) and no color change (stays deep purple/magenta). The high salt concentration completely inhibited growth.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Visible Turbidity / Cloudiness', 'Growth of the bacteria in high salt concentration', 'Primary indicator of positivity'],
      ['Yellow color shift', 'Acid produced from glucose fermentation in the BHI base', 'Confirms active metabolic growth'],
      ['Clear Purple broth', 'No bacterial growth; high salt fully inhibited the organism', 'Negative reaction']
    ],
    trapTitle: 'Turbidity is the Primary Metric',
    trapBody: 'A positive salt tolerance test is defined by growth (turbidity), with or without a color change to yellow. While most salt-tolerant organisms ferment glucose and turn the medium yellow, a turbid purple tube is still positive. A negative tube must be completely clear (no turbidity) and unchanged in color.',
    trapBullets: [
      'Always hold the tube up to a light source to check for subtle turbidity.',
      'A light inoculum is recommended to avoid confusing inoculation density with true growth.',
      'This test differentiates Enterococcus (+) from Group D Streptococci like S. gallolyticus, formerly S. bovis (-).'
    ],
    interpretationTitle: 'Salt Tolerance Interpretive Matrix',
    interpretationRows: [
      ['Turbid broth (with or without yellow)', 'Positive', 'Salt tolerant. Differentiates Enterococci (positive) from Group D Streptococci.'],
      ['Clear broth (no turbidity, stays purple)', 'Negative', 'Salt sensitive. Typical for Streptococcus gallolyticus (formerly S. bovis), Streptococcus pneumoniae.']
    ],
    takeaways: [
      'The 6.5% NaCl broth is both selective (inhibiting most Gram-positive cocci) and differential (detecting glucose fermenters).',
      'Bromcresol purple is the pH indicator: purple is neutral (negative), yellow is acid (positive).',
      'Enterococci are highly resistant to high salt concentrations, making this a cornerstone test.'
    ],
    remember: 'Salt tolerance is about growth. Clear purple = Negative. Turbid (usually yellow) = Positive (Enterococci).',
    biochemicalTestId: 'salt-tolerance',
    relatedLearnSlug: 'streptococcus-enterococcus'
  },
  {
    slug: 'spot-indole',
    title: 'Spot Indole Test',
    eyebrow: 'Visual Atlas',
    summary: 'A bench guide to the rapid Spot Indole test, detecting tryptophanase activity within 20 seconds to quickly differentiate Escherichia coli from Klebsiella.',
    searchTitle: 'Spot Indole: Blue Within 20 Seconds Is Positive',
    searchDescription:
      'Blue to blue-green on the strip within 20 seconds is positive for tryptophanase, separating E. coli from Klebsiella. A faint pink is just the reagent.',
    boardTitle: 'Spot Indole reaction cards A-B',
    boardNote: 'Organisms are rubbed onto filter paper saturated with spot indole reagent (paradimethylaminocinnamaldehyde). A blue color shift is positive.',
    ariaLabel: 'Two spot indole reaction cards showing a blue positive reaction and a colorless negative reaction',
    visualType: 'spot-indole',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Escherichia coli',
        colors: { slant: '#f8fafc', butt: '#0ea5e9', base: '#0369a1' },
        note: 'Development of a distinct blue/blue-green color within 20 seconds. Tryptophanase hydrolyzed tryptophan to indole, which coupled with cinnamaldehyde.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Klebsiella pneumoniae',
        colors: { slant: '#f8fafc', butt: '#ffffff', base: '#cbd5e1' },
        note: 'No color change or a faint pink color on the filter paper. The organism does not produce tryptophanase.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Blue/blue-green color', 'Indole coupled with paradimethylaminocinnamaldehyde to form a blue compound', 'Positive reaction (within 20s)'],
      ['No color / faint pink', 'No indole detected; slightly pink is the natural color of the reagent', 'Negative reaction'],
      ['Rapid timing', 'Must be read within 20-30 seconds of inoculation', 'Immediate reaction']
    ],
    trapTitle: 'Avoid MacConkey Agar Colonies',
    trapBody: 'Do not perform the spot indole test on colonies growing on MacConkey agar. The color of lactose-fermenting (pink) colonies can interfere with reading the reaction, and pH conditions can suppress indole production. Always use colonies from non-selective media like sheep blood agar.',
    trapBullets: [
      'Colonies must be taken from non-selective, tryptophan-rich media (e.g., blood agar).',
      'The reagent is 1% paradimethylaminocinnamaldehyde.',
      'Differentiates E. coli (+) from K. pneumoniae (-).'
    ],
    interpretationTitle: 'Spot Indole Interpretive Matrix',
    interpretationRows: [
      ['Blue or blue-green spot (≤20s)', 'Positive', 'Organism produces tryptophanase. Presumptive Escherichia coli.'],
      ['Colorless or faint pink', 'Negative', 'Organism lacks tryptophanase. Presumptive Klebsiella pneumoniae.']
    ],
    takeaways: [
      'The spot indole test is a rapid, 20-second alternative to the traditional Kovac\'s tube test.',
      'It utilizes paradimethylaminocinnamaldehyde, which is more sensitive than the p-dimethylaminobenzaldehyde in Kovac\'s reagent.',
      'It is a major diagnostic shortcut for confirming E. coli from urinary tract infections.'
    ],
    remember: 'Blue = Positive (E. coli). Colorless/Pink = Negative (Klebsiella).',
    biochemicalTestId: 'spot-indole',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'tsi-test',
    title: 'Triple Sugar Iron Agar (TSI)',
    eyebrow: 'Visual Atlas',
    summary: 'A visual guide to Triple Sugar Iron Agar (TSI), used to determine glucose/lactose/sucrose fermentation, gas production, and hydrogen sulfide (H2S) synthesis in Gram-negative rods.',
    searchTitle: 'TSI Agar: Reading Slant, Butt, Gas and H2S',
    searchDescription:
      'Yellow over yellow is A/A, red over yellow is K/A from glucose only, and red over red is K/K. A black butt is H2S; cracks or bubbles are gas.',
    boardTitle: 'TSI slants A-D',
    boardNote: 'Read both the slant (aerobic) and butt (anaerobic) color reactions, gas cracks, and black H2S precipitate.',
    ariaLabel: 'Four TSI tubes showing A/A with gas, K/A with gas and H2S, K/K non-fermenter, and uninoculated control',
    visualType: 'tsi-test',
    tubes: [
      {
        id: 'A',
        label: 'Acid/Acid, Gas, No H2S (A/A)',
        name: 'Escherichia coli',
        colors: { slant: '#fbbf24', butt: '#eab308', base: '#ca8a04' },
        note: 'Yellow slant/yellow butt. Fermentation of glucose plus lactose and/or sucrose. Bubbles/cracks push the agar up (gas positive).'
      },
      {
        id: 'B',
        label: 'Alkaline/Acid, Gas, H2S+ (K/A H2S+)',
        name: 'Salmonella typhimurium',
        colors: { slant: '#dc2626', butt: '#1e293b', base: '#0f172a' },
        note: 'Red slant/black butt. Glucose fermentation only (slant reverts to alkaline red), H2S produced (black FeS butt), and gas bubbles present.'
      },
      {
        id: 'C',
        label: 'Alkaline/Alkaline, No Gas, No H2S (K/K)',
        name: 'Pseudomonas aeruginosa',
        colors: { slant: '#dc2626', butt: '#dc2626', base: '#991b1b' },
        note: 'Red slant/red butt. Non-utilizer of glucose, lactose, and sucrose. No gas and no black precipitate.'
      },
      {
        id: 'D',
        label: 'Uninoculated Control',
        name: 'Baseline comparison',
        colors: { slant: '#dc2626', butt: '#dc2626', base: '#991b1b' },
        note: 'Uninoculated reddish-orange agar slant for comparing color changes, gas production, and baseline tube integrity.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Yellow Slant / Yellow Butt', 'Acid produced from glucose and lactose/sucrose fermentation', 'A/A (Fermenter)'],
      ['Red Slant / Yellow Butt', 'Glucose fermented only; peptones oxidized aerobically on slant back to alkaline red', 'K/A (Glucose-only fermenter)'],
      ['Red Slant / Red Butt', 'No sugars fermented; peptones utilized aerobically and anaerobically', 'K/K (Non-utilizer)'],
      ['Black Butt', 'H2S gas produced, reacting with iron indicator to form black ferrous sulfide precipitate', 'H2S Positive (usually covers K/A butt)'],
      ['Bubbles / Cracks / Agar push-up', 'Gaseous end-products (CO2 or H2) produced during fermentation', 'Gas Positive']
    ],
    trapTitle: 'Read TSI at 18 to 24 Hours Only',
    trapBody: 'TSI tubes must be read strictly between 18 and 24 hours of incubation. Reading before 18 hours can show false A/A as glucose fermentation hasn\'t reverted yet. Reading after 24 hours can show false K/A because lactose/sucrose are depleted and the slant reverts back to red, masking full fermenters.',
    trapBullets: [
      'Read strictly at 18-24 hours, not before and not after.',
      'A black butt indicates an acidic butt underneath; H2S requires acid conditions to form, confirming glucose fermentation.',
      'TSI contains 10 times more lactose/sucrose than glucose.'
    ],
    interpretationTitle: 'TSI Interpretive Matrix',
    interpretationRows: [
      ['Yellow/Yellow (A/A) + Gas', 'Glucose, lactose/sucrose fermented', 'Typical for Escherichia coli, Klebsiella pneumoniae.'],
      ['Red/Black (K/A H2S+) + Gas', 'Glucose fermented, lactose/sucrose negative, H2S and Gas', 'Typical for Salmonella typhimurium, Proteus mirabilis.'],
      ['Yellow/Black (A/A H2S+)', 'Glucose plus lactose and/or sucrose fermented, with H2S', 'Typical for Proteus vulgaris, which ferments sucrose; its H2S and slant can vary.'],
      ['Red/Red (K/K)', 'No sugars fermented; non-utilizer', 'Typical for Pseudomonas aeruginosa, Acinetobacter.'],
      ['Red/Yellow (K/A)', 'Glucose fermented only', 'Typical for Shigella flexneri.']
    ],
    takeaways: [
      'TSI agar differentiates enteric bacteria based on glucose, lactose, sucrose fermentation, and thiosulfate reduction.',
      'It contains glucose (0.1%), lactose (1%), sucrose (1%), ferrous ammonium sulfate (H2S indicator), and phenol red (pH indicator).',
      'The slant is aerobic, while the deep butt is anaerobic.'
    ],
    remember: 'A = Acid (Yellow). K = Alkaline (Red). A/A = glucose plus lactose and/or sucrose. K/A = glucose only. Black = H2S. Cracks = Gas.',
    biochemicalTestId: 'tsi',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'urease-test',
    title: 'Urease Test (Christensen\'s Method)',
    eyebrow: 'Visual Atlas',
    summary: 'A bench guide to Christensen\'s urea agar slant test, used to detect urease activity to rapidly identify Proteus species and differentiate other Enterobacteriaceae.',
    searchTitle: 'Urease Test: Pink Within 24 Hours Means Proteus',
    searchDescription:
      'Christensen\'s urea agar turns magenta when urease frees ammonia and lifts the pH. Proteus does it within 24 hours; a peach slant stays negative.',
    boardTitle: 'Urea slants A-B',
    boardNote: 'Compare the slant and butt color reactions. Hydrolysis of urea creates basic ammonia, turning the phenol red indicator pink/magenta.',
    ariaLabel: 'Two urea agar slants showing positive (bright magenta-pink) and negative (light orange) reactions',
    visualType: 'urease-test',
    tubes: [
      {
        id: 'A',
        label: 'Positive',
        name: 'Proteus vulgaris',
        colors: { slant: '#ec4899', butt: '#d946ef', base: '#c026d3' },
        note: 'The entire slant and butt turn a vibrant magenta-pink color, demonstrating rapid urea hydrolysis and alkaline pH shift.'
      },
      {
        id: 'B',
        label: 'Negative',
        name: 'Escherichia coli',
        colors: { slant: '#fdba74', butt: '#fb923c', base: '#f97316' },
        note: 'Agar slant and butt remain their original light peach/orange color, indicating no urea hydrolysis occurred.'
      }
    ],
    readoutTitle: 'What to look for',
    readoutRows: [
      ['Magenta / Pink color', 'Ammonia accumulation alkalizes the medium, shifting phenol red pH', 'Positive result'],
      ['Light orange / peach color', 'No urea hydrolysis; pH remains neutral/acidic', 'Negative result'],
      ['Rapid reaction', 'Rapidly urease-positive organisms (like Proteus) turn the medium pink within 24 hours', 'Key diagnostic clue']
    ],
    trapTitle: 'Beware of Prolonged Incubation',
    trapBody: 'Alkaline reactions can sometimes appear after prolonged incubation (beyond 48 hours) due to peptone utilization raising the pH of the medium, rather than true urease activity. For slow-growing or borderline organisms, always perform a control test using the base medium without urea.',
    trapBullets: [
      'Record results for rapid Proteus identification within 24 hours.',
      'Weakly positive organisms (like Klebsiella pneumoniae) may take several days to develop a pink color.',
      'A yellow shift at the bottom is an acidic reaction and is interpreted as negative.'
    ],
    interpretationTitle: 'Urease Interpretive Matrix',
    interpretationRows: [
      ['Vibrant magenta-pink throughout', 'Positive (Rapid)', 'Organism produces active urease (e.g., Proteus vulgaris).'],
      ['Pink slant only or delayed pink', 'Weakly Positive', 'Slow urease production (e.g., Klebsiella pneumoniae).'],
      ['No change (remains light orange)', 'Negative', 'No urease produced (e.g., Escherichia coli).']
    ],
    takeaways: [
      'The urease test detects the enzyme urease, which breaks down urea into ammonia (NH3) and carbon dioxide (CO2).',
      'Phenol red is the pH indicator: magenta/pink at pH 8.1 (positive), orange at pH 6.8 (negative).',
      'It is highly specific for separating Proteus (rapidly positive) from other lactose non-fermenting Gram-negative rods.'
    ],
    remember: 'Pink = Positive (rapid Proteus). Orange = Negative (E. coli). Ammonia makes it basic (pink).',
    biochemicalTestId: 'urease-christensen',
    relatedLearnSlug: 'enterobacterales'
  },
  {
    slug: 'xv-factor-test',
    title: 'X and V Factor Test',
    eyebrow: 'Visual Atlas',
    summary: 'A diagnostic guide for determining X (hemin) and V (NAD) factor requirements to differentiate and identify Haemophilus species.',
    searchTitle: 'X and V Factors: Reading Haemophilus Growth Patterns',
    searchDescription:
      'Growth only around the XV strip is H. influenzae. Around V and XV is H. parainfluenzae, around X and XV is H. ducreyi, and a full lawn needs neither.',
    boardTitle: 'XV Plates A-D',
    boardNote: 'Observe the growth around the paper disks impregnated with X, V, and XV factors. Growth only occurs where required accessory growth factors have diffused.',
    ariaLabel: 'Four tryptic soy agar plates streaked with bacterial suspensions and showing growth around X, V, or XV disks depending on their factor requirements.',
    visualType: 'xv-factor-test',
    tubes: [
      {
        id: 'A',
        label: 'XV Required (Positive)',
        name: 'Haemophilus influenzae',
        colors: { slant: '#cf9d26', butt: '#eae3cb', base: '#ffffff' },
        note: 'Requires both X and V factors; growth is restricted to a clear halo around the XV disk only.'
      },
      {
        id: 'B',
        label: 'V Required (Positive)',
        name: 'Haemophilus parainfluenzae',
        colors: { slant: '#cf9d26', butt: '#eae3cb', base: '#ffffff' },
        note: 'Requires V factor only; growth occurs around the V disk and the XV disk.'
      },
      {
        id: 'C',
        label: 'X Required (Positive)',
        name: 'Haemophilus ducreyi',
        colors: { slant: '#cf9d26', butt: '#eae3cb', base: '#ffffff' },
        note: 'Requires X factor only; growth occurs around the X disk and the XV disk.'
      },
      {
        id: 'D',
        label: 'No Factor Required (Negative)',
        name: 'Aggregatibacter aphrophilus',
        colors: { slant: '#cf9d26', butt: '#eae3cb', base: '#ffffff' },
        note: 'No requirement for X or V factors; confluent growth occurs over the entire surface of the agar.'
      }
    ],
    readoutTitle: 'Growth Patterns & Access Key',
    readoutRows: [
      ['Halo around XV only', 'Requires both hemin (X) and NAD (V)', 'Haemophilus influenzae'],
      ['Halo around V and XV', 'Requires nicotinamide adenine dinucleotide (V) only', 'Haemophilus parainfluenzae'],
      ['Halo around X and XV', 'Requires hemin (X) only', 'Haemophilus ducreyi'],
      ['Confluent lawn over plate', 'No requirement for external X or V growth factors', 'Aggregatibacter aphrophilus']
    ],
    trapTitle: 'Factor Carryover & Inoculum Guidelines',
    trapBody: 'Carryover of X factor from the primary growth medium can cause false-negative results (growth around V disks when X is actually required). Always follow strict suspension protocols to ensure diagnostic accuracy.',
    trapBullets: [
      'Use a sterile inoculating loop, NEVER a cotton swab, to harvest colonies to avoid carrying over agar from the primary plate.',
      'Prepare a light suspension (0.5 McFarland standard) in sterile saline or water, not broth, before seeding the test plate.',
      'Ensure the inoculum is spread evenly to form a confluent lawn, allowing distinct zone boundaries to appear.'
    ],
    interpretationTitle: 'Haemophilus Diagnostic Matrix',
    interpretationRows: [
      ['H. influenzae', 'Growth around XV only', 'Pathogen; causes meningitis, otitis media, epiglottitis, and pneumonia.'],
      ['H. parainfluenzae', 'Growth around V and XV', 'Common respiratory tract flora; occasionally opportunistic.'],
      ['H. ducreyi', 'Growth around X and XV', 'Sexually transmitted pathogen; causes chancroid (soft chancre).'],
      ['A. aphrophilus', 'Growth over entire plate', 'Oral flora; can cause endocarditis; formerly H. aphrophilus.']
    ],
    takeaways: [
      'The X factor is hemin (heat-stable iron compound), and the V factor is coenzyme I / nicotinamide adenine dinucleotide (NAD, heat-labile).',
      'Trypticase Soy Agar (TSA) or heart infusion agar serves as the nutrient base because it lacks both factors, unlike Chocolate Agar which has both.',
      'XV disks contain both hemin and NAD; therefore, any factor-requiring species will grow around the XV disk.'
    ],
    remember: 'XV disk supports all Haemophilus. V disk supports parainfluenzae. X disk supports ducreyi. Negative means growth everywhere.',
    biochemicalTestId: 'x-v-factor',
    relatedLearnSlug: 'nonfermenting-gram-negative-rods'
  },
  {
    slug: 'mucorales-rhizopus',
    title: 'Mucorales / Rhizopus: Broad Hyphae and Sporangia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Mucorales patterns: broad ribbon-like hyphae, sparse septation, right-angle branching, sporangia, and rhizoids.',
    boardTitle: 'Mucorales bench pattern: broad hyphae, sporangium, rhizoids',
    boardNote: 'Start with hyphae width and septation. Mucorales are broad, ribbon-like, pauci-septate molds. Rhizopus adds rhizoids near sporangiophores; culture work should follow mold safety SOPs.',
    ariaLabel: 'Illustrated Mucorales mold showing broad ribbon-like hyphae, a round sporangium, sporangiophore, and rhizoids',
    visualType: 'mycology-mucorales',
    tubes: [
      {
        id: 'A',
        label: 'Culture mount',
        name: 'Sporangium on sporangiophore with rhizoids',
        colors: { slant: '#dceef1', butt: '#4f5f4f', base: '#1f3f3b' },
        note: 'Look for a round sporangium at the tip of a sporangiophore. Rhizopus classically has rhizoids at the base of the sporangiophore.'
      },
      {
        id: 'B',
        label: 'Direct exam',
        name: 'Broad ribbon-like hyphae, sparse septa',
        colors: { slant: '#eef6f5', butt: '#7aa7b0', base: '#245c69' },
        note: 'KOH or tissue may show broad, folded, pauci-septate hyphae with irregular right-angle branching. Do not overcall from one broken fragment.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/rhizopus-sporangiophores-sporangia-cdc-phil.jpg',
        alt: 'Rhizopus arrhizus at 20x with two tall unbranched sporangiophores, each topped by a dark globose spore-filled sporangium.',
        caption: 'Only 20x, and that low power is the point: the sporangiophores are tall enough to see without oil. Each ends in a dark round sporangium packed with spores, like a pin head.',
        stageLabel: 'Culture mount',
        credit: 'Source: CDC / PHIL - Dr. Libero Ajello',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26741'
      },
      {
        src: '/visual-atlas/photos/mycology/rhizopus-rhizoid-cdc-phil.jpg',
        alt: 'Rhizopus rhizoid at 475x, a branching root-like structure arising from the hyphae.',
        caption: 'The rhizoid at 475x. These root-like anchors sit where the sporangiophore meets the hypha, and in Rhizopus they sit directly opposite it. Where they arise separates the genera in this group.',
        stageLabel: 'Culture mount',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=22047'
      }
    ],
    readoutTitle: 'What to look for first',
    readoutRows: [
      ['Broad ribbon-like hyphae', 'Mucorales pattern', 'Width and folded ribbon shape are the first clue'],
      ['Sparse or absent septa', 'Pauci-septate hyphae', 'Broken hyphae can mimic septa; scan several fields'],
      ['Round sporangium', 'Sporangiospores contained in a sac', 'Supports Mucorales rather than Aspergillus-style conidial chains'],
      ['Rhizoids at sporangiophore base', 'Rhizopus-type clue', 'Helpful but not always seen in every mount']
    ],
    trapTitle: 'Do not confuse crushed hyaline molds with Mucorales',
    trapBody: 'A damaged Aspergillus or other hyaline mold can look broad in one area. Use the whole pattern: hyphal width, septation, branching, and reproductive structure.',
    trapBullets: [
      'Report and handle clinically significant molds according to lab SOP and biosafety policy.',
      'Direct exam from tissue matters more than colony appearance alone when invasive disease is suspected.',
      'Mucorales workups often require rapid escalation rather than prolonged bench speculation.'
    ],
    interpretationTitle: 'Mucorales interpretation guide',
    interpretationRows: [
      ['Broad pauci-septate hyphae in tissue', 'Mucorales-like mold', 'Escalate per SOP; correlate with culture and pathology'],
      ['Sporangium plus rhizoids', 'Rhizopus-type pattern', 'Supports presumptive group-level ID in culture mount'],
      ['Septate acute-angle hyphae only', 'Consider Aspergillus or other hyaline mold', 'Look for conidial head or other reproductive clues']
    ],
    takeaways: [
      'Mucorales is a pattern-recognition diagnosis at the bench: broad, ribbon-like, sparse septa.',
      'Rhizopus adds rhizoids and sporangia, but direct tissue morphology may be incomplete.',
      'Safety and rapid escalation matter more than forcing a species-level call from a weak mount.'
    ],
    remember: 'Mucorales = broad ribbon hyphae plus sporangia. Rhizopus = rhizoids near the sporangiophore.',
    divr: {
      detect: 'KOH, tissue stain, or culture mount from mold workup',
      identify: ['Broad pauci-septate hyphae', 'Sporangium on sporangiophore', 'Rhizoids support Rhizopus-type morphology'],
      verify: 'Correlate with culture morphology and lab mold identification workflow',
      report: 'Escalate clinically significant mold findings per SOP and biosafety policy'
    }
  },
  {
    slug: 'aspergillus-fumigatus',
    title: 'Aspergillus fumigatus: Septate Hyphae and Conidial Head',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Aspergillus fumigatus patterns: septate hyphae, acute-angle branching, flask-shaped phialides, and compact columnar conidia.',
    boardTitle: 'Aspergillus fumigatus: acute-angle hyphae and compact conidial head',
    boardNote: 'Separate direct exam from culture morphology. Tissue suggests Aspergillus when hyphae are septate with acute-angle branching; culture mounts add the conidial head pattern.',
    ariaLabel: 'Illustrated Aspergillus fumigatus with septate acute-angle branching hyphae and a compact conidial head',
    visualType: 'mycology-aspergillus-fumigatus',
    tubes: [
      {
        id: 'A',
        label: 'Direct exam',
        name: 'Septate hyphae, acute-angle branching',
        colors: { slant: '#edf5f1', butt: '#5e8f8a', base: '#245c69' },
        note: 'Thin septate hyphae branching at narrow angles support Aspergillus-like hyaline mold morphology. Tissue morphology alone is not species-level ID.'
      },
      {
        id: 'B',
        label: 'Culture mount',
        name: 'Compact conidial head, phialides on vesicle',
        colors: { slant: '#d9ece8', butt: '#5c8a72', base: '#24443a' },
        note: 'A. fumigatus classically shows a flask-shaped vesicle with phialides over the upper portion and compact columnar conidia.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/aspergillus-fumigatus-conidial-head-cdc-phil.jpg',
        alt: 'Aspergillus fumigatus conidial head at 1125x, a vesicle at the tip of the conidiophore bearing uniseriate phialides with chains of conidia.',
        caption: 'Culture mount at 1125x. Follow the stalk up to the swollen vesicle at its tip, then out to the single row of phialides. One row, not two - that is what uniseriate means and it is half the identification.',
        stageLabel: 'Culture mount',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24973'
      },
      {
        src: '/visual-atlas/photos/mycology/aspergillus-fumigatus-columnar-chains-cdc-phil.jpg',
        alt: 'Aspergillus fumigatus conidial head at 970x with columnar chains of conidia sweeping upward from the vesicle.',
        caption: 'The same head slightly lower power, where the chains of conidia have stayed intact and sweep upward in a column. In a real mount they usually fall apart, so a head this complete is worth studying.',
        stageLabel: 'Culture mount',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24963'
      }
    ],
    readoutTitle: 'Aspergillus bench anchors',
    readoutRows: [
      ['Septate hyphae', 'Hyaline mold pattern', 'Narrow hyphae with regular septa'],
      ['Acute-angle branching', 'Aspergillus-like direct exam', 'Usually about 45 degrees, but tissue distortion can alter angles'],
      ['Conidial head', 'Culture morphology anchor', 'Vesicle, phialides, and conidia pattern help separate species groups'],
      ['Compact columnar head', 'A. fumigatus pattern', 'Compare with radiate heads in some other Aspergillus species']
    ],
    trapTitle: 'Direct exam is not the same as species identification',
    trapBody: 'Septate acute-angle hyphae are clinically useful, but several hyaline molds can overlap. Use culture morphology, validated ID methods, and SOP language before naming a species.',
    trapBullets: [
      'Avoid calling A. fumigatus from tissue morphology alone.',
      'Culture morphology should be interpreted with colony features and microscopic mount.',
      'Consider referral or MALDI/sequence workflows when morphology is atypical.'
    ],
    interpretationTitle: 'Aspergillus interpretation guide',
    interpretationRows: [
      ['Septate acute-angle hyphae in tissue', 'Aspergillus-like hyaline mold', 'Report according to pathology/lab wording and SOP'],
      ['Compact conidial head in culture', 'A. fumigatus group pattern', 'Confirm with local identification workflow'],
      ['Broad pauci-septate hyphae', 'Consider Mucorales', 'Different safety and clinical urgency pathway']
    ],
    takeaways: [
      'Use direct exam for the hyphal pattern and culture mount for the reproductive structure.',
      'A. fumigatus is compact and columnar compared with more radiate Aspergillus heads.',
      'Bench wording should avoid overclaiming species from tissue alone.'
    ],
    remember: 'Aspergillus = septate acute-angle hyphae. Fumigatus culture = compact columnar conidial head.',
    divr: {
      detect: 'KOH, calcofluor, tissue stain, or culture tease mount',
      identify: ['Septate acute-angle hyphae', 'Conidial head with phialides on vesicle', 'Compact columnar conidia for fumigatus pattern'],
      verify: 'Culture morphology plus validated mold ID workflow',
      report: 'Use SOP-approved language, especially for tissue-only findings'
    }
  },
  {
    slug: 'histoplasma-capsulatum',
    title: 'Histoplasma capsulatum: Intracellular Yeast and Tuberculate Macroconidia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Histoplasma: tiny intracellular yeasts in macrophages and tuberculate macroconidia in mold phase.',
    searchTitle: 'Tuberculate Macroconidia: Histoplasma in the Mold Phase',
    searchDescription:
      'Thick-walled macroconidia with blunt knobs identify the mold phase. In tissue it is a 2 to 5 micron yeast inside macrophages, narrow-budding, not broad.',
    boardTitle: 'Histoplasma: tiny intracellular yeast vs mold-phase macroconidia',
    boardNote: 'Yeast phase is the clinical recognition anchor: tiny oval yeasts inside macrophages. Mold phase may show tuberculate macroconidia, but culture handling requires safety-aware workflow.',
    ariaLabel: 'Illustrated Histoplasma showing intracellular tiny yeasts in a macrophage and mold phase tuberculate macroconidia',
    visualType: 'mycology-histoplasma',
    tubes: [
      {
        id: 'A',
        label: 'Tissue / smear',
        name: 'Tiny intracellular yeasts in macrophages',
        colors: { slant: '#e9f0ed', butt: '#6f8fa3', base: '#2f556a' },
        note: 'Small 2-5 um oval yeasts often cluster inside macrophages. A clear halo can be artifact, not a true capsule.'
      },
      {
        id: 'B',
        label: 'Mold phase',
        name: 'Tuberculate macroconidia',
        colors: { slant: '#e2efe9', butt: '#789b6d', base: '#345c3a' },
        note: 'Mold phase can form thick-walled macroconidia with knob-like projections. Handle suspected dimorphic fungi according to safety policy.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/histoplasma-yeasts-in-histiocyte-cdc-phil.jpg',
        alt: 'Gridley-stained liver tissue smear with macrophages packed full of small oval yeast-phase Histoplasma capsulatum cells.',
        caption: 'Gridley stain on a tissue smear. The large cells are macrophages and they are stuffed with small oval yeasts, each with a clear halo around it. You are looking for the host cell first, then the filling.',
        stageLabel: 'Tissue / smear',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26843'
      },
      {
        src: '/visual-atlas/photos/mycology/histoplasma-tuberculate-macroconidia-cdc-phil.jpg',
        alt: 'Histoplasma capsulatum mycelial phase at 258x, showing conidiophores each bearing a single knobby tuberculate macroconidium.',
        caption: 'The mould phase at 258x. Each stalk carries one round macroconidium covered in blunt knobs - tuberculate. Nothing else in the mould world looks like this, which is why the term is worth learning.',
        stageLabel: 'Mold phase',
        credit: 'Source: CDC / PHIL - Dr. Libero Ajello',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=28877'
      }
    ],
    readoutTitle: 'Histoplasma visual anchors',
    readoutRows: [
      ['2-5 um oval yeast', 'Histoplasma yeast phase', 'Much smaller than Blastomyces and usually intracellular'],
      ['Inside macrophages', 'Strong tissue clue', 'Scan histiocytes and reticuloendothelial specimens carefully'],
      ['No broad-based bud', 'Helps separate from Blastomyces', 'Histoplasma is tiny and narrow budding when seen'],
      ['Tuberculate macroconidia', 'Mold phase clue', 'Culture work requires appropriate safety workflow']
    ],
    trapTitle: 'Do not mistake the halo for a cryptococcal capsule',
    trapBody: 'Histoplasma may show a clear rim around tiny yeasts in tissue, but the organism is much smaller and often intracellular. Cryptococcus is usually larger and truly encapsulated.',
    trapBullets: [
      'Use size, host cell location, and budding pattern together.',
      'Culture of dimorphic fungi is a safety-sensitive workflow.',
      'Antigen or molecular testing may support diagnosis depending on specimen and setting.'
    ],
    interpretationTitle: 'Histoplasma interpretation guide',
    interpretationRows: [
      ['Tiny intracellular yeasts', 'Histoplasma-compatible morphology', 'Correlate with fungal stains, antigen, culture, and clinical setting'],
      ['Large broad-based budding yeast', 'Blastomyces pattern', 'Different morphology and reporting pathway'],
      ['Tuberculate macroconidia in mold phase', 'Histoplasma mold-phase clue', 'Do not manipulate outside approved safety workflow']
    ],
    takeaways: [
      'Histoplasma yeast is small, intracellular, and easy to miss at low power.',
      'The mold-phase macroconidia are a learning anchor, not an invitation for unsafe culture handling.',
      'Size is the fastest split from Blastomyces and Cryptococcus.'
    ],
    remember: 'Histo hides inside histiocytes: tiny intracellular yeasts first, tuberculate macroconidia later.',
    divr: {
      detect: 'Tissue stain, bone marrow smear, respiratory specimen, antigen, or culture workflow',
      identify: ['Tiny intracellular yeast', 'Macrophage association', 'Tuberculate macroconidia in mold phase'],
      verify: 'Use fungal stains and validated confirmatory testing per SOP',
      report: 'Escalate suspected dimorphic fungus findings through safety-aware workflow'
    }
  },
  {
    slug: 'blastomyces-dermatitidis',
    title: 'Blastomyces dermatitidis: Broad-Based Budding Yeast',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Blastomyces: large thick-walled yeast with broad-based budding and a mold phase with lateral conidia.',
    boardTitle: 'Blastomyces: broad-based budding yeast',
    boardNote: 'The yeast form is the high-yield recognition point: large, thick-walled, and broad-based budding. Compare size and budding pattern before reaching for lookalikes.',
    ariaLabel: 'Illustrated Blastomyces dermatitidis broad-based budding yeast and mold phase lateral conidia',
    visualType: 'mycology-blastomyces',
    tubes: [
      {
        id: 'A',
        label: 'Yeast phase',
        name: 'Large thick wall, broad-based bud',
        colors: { slant: '#e6eef1', butt: '#9a8c6a', base: '#5b4a2b' },
        note: 'Usually 8-15 um with thick refractile wall. Daughter cell attaches by a broad base rather than a narrow neck.'
      },
      {
        id: 'B',
        label: 'Mold phase',
        name: 'Oval conidia on lateral branches',
        colors: { slant: '#eaf3ee', butt: '#6f9279', base: '#34523d' },
        note: 'Mycelial form can show oval conidia borne laterally on hyphae. Culture work follows dimorphic mold safety SOPs.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/blastomyces-yeasts-in-pus-cdc-phil.jpg',
        alt: 'Pus specimen with numerous large round thick-walled yeast-phase Blastomyces dermatitidis cells, several of them budding.',
        caption: 'Pus, straight from the lesion. Large round cells with a wall thick enough to read as a double line, and several caught mid-bud. Size and wall thickness are what you register first.',
        stageLabel: 'Yeast phase',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26849'
      },
      {
        src: '/visual-atlas/photos/mycology/blastomyces-broad-based-bud-cdc-phil.jpg',
        alt: 'Blastomyces dermatitidis yeast at 970x in a pus sample, with an arrow published by the source marking a broad-based bud.',
        caption: 'The arrow is the source\'s own, marking the broad-based bud: mother and daughter joined across a wide neck rather than pinched at a point. That width is the whole distinction from Cryptococcus, and it is genuinely hard to see in a murky pus field, which is why CDC marked it.',
        stageLabel: 'Yeast phase',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=28149'
      }
    ],
    readoutTitle: 'Blastomyces recognition anchors',
    readoutRows: [
      ['Large thick-walled yeast', 'Blastomyces yeast phase', 'Larger than Histoplasma and often visible as single cells'],
      ['Broad-based budding', 'Key morphology', 'The bud has a wide attachment to the mother cell'],
      ['No capsule halo', 'Not Cryptococcus pattern', 'Capsule-focused stains point a different direction'],
      ['Lateral oval conidia', 'Mold phase clue', 'Use only within approved mold identification workflow']
    ],
    trapTitle: 'Broad-based budding is a pattern, not just a big yeast',
    trapBody: 'Size alone can mislead. Look for the thick wall and the broad connection between mother and daughter yeast cells.',
    trapBullets: [
      'Compare against Histoplasma: much smaller and usually intracellular.',
      'Compare against Cryptococcus: capsule and narrow-based budding.',
      'Dimorphic mold culture work requires safety-aware handling.'
    ],
    interpretationTitle: 'Blastomyces interpretation guide',
    interpretationRows: [
      ['Thick-walled yeast with broad bud', 'Blastomyces-compatible morphology', 'Escalate per SOP and correlate with culture or confirmatory testing'],
      ['Tiny intracellular yeasts', 'Histoplasma pattern', 'Use size and intracellular location to separate'],
      ['Encapsulated narrow-budding yeast', 'Cryptococcus pattern', 'Use capsule-focused methods if clinically appropriate']
    ],
    takeaways: [
      'Blastomyces is the broad-based budding yeast card students should know cold.',
      'Large size plus thick wall plus broad bud is stronger than any one feature alone.',
      'Keep culture-phase handling within the lab safety workflow.'
    ],
    remember: 'Blasto buds broadly: big thick-walled yeast with a wide bridge to the daughter cell.',
    divr: {
      detect: 'KOH, tissue stain, respiratory specimen, or culture workflow',
      identify: ['Large thick-walled yeast', 'Broad-based budding', 'Mold phase lateral conidia'],
      verify: 'Correlate morphology with culture and approved confirmatory methods',
      report: 'Use SOP language and escalate suspected dimorphic fungus findings'
    }
  },
  {
    slug: 'coccidioides-immitis',
    title: 'Coccidioides: Spherule and Arthroconidia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Coccidioides: tissue spherules packed with endospores and mold-phase barrel-shaped arthroconidia.',
    boardTitle: 'Coccidioides: spherules in tissue, arthroconidia in mold phase',
    boardNote: 'Tissue diagnosis centers on spherules with endospores. Mold-phase arthroconidia are highly infectious; suspected cultures require strict safety handling.',
    ariaLabel: 'Illustrated Coccidioides showing a large spherule with endospores and mold phase barrel-shaped arthroconidia',
    visualType: 'mycology-coccidioides',
    tubes: [
      {
        id: 'A',
        label: 'Tissue phase',
        name: 'Large spherule with endospores',
        colors: { slant: '#efe6de', butt: '#b58b7a', base: '#6f4132' },
        note: 'Large round spherules contain many endospores. Free endospores can mimic budding yeast if the spherule wall is not seen.'
      },
      {
        id: 'B',
        label: 'Mold phase',
        name: 'Barrel arthroconidia, alternating empty cells',
        colors: { slant: '#e5f0f3', butt: '#6d9db4', base: '#2f5e72' },
        note: 'Barrel-shaped arthroconidia are the culture hazard. Do not manipulate suspected Coccidioides culture outside approved containment.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/coccidioides-spherules-tissue-he-cdc-phil.jpg',
        alt: 'Hematoxylin and eosin stained tissue section at 480x with several Coccidioides spherules among inflammatory cells.',
        caption: 'Tissue, H&E, 480x. This is the honest view: spherules sitting in a busy inflammatory field, not isolated. Find the round double-walled outlines first and worry about the contents afterwards.',
        stageLabel: 'Tissue phase',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=28457'
      },
      {
        src: '/visual-atlas/photos/mycology/coccidioides-single-spherule-cdc-phil.jpg',
        alt: 'A single round Coccidioides immitis spherule with a thick wall and granular endospores inside.',
        caption: 'One spherule on its own. Thick wall, and the granular contents are endospores packed inside. A spherule that has not yet ruptured looks deceptively like a large yeast until you notice there is no bud.',
        stageLabel: 'Tissue phase',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=29013'
      },
      {
        src: '/visual-atlas/photos/mycology/coccidioides-barrel-arthroconidia-cdc-phil.jpg',
        alt: 'Coccidioides immitis mold phase at 500x showing chains of barrel-shaped arthroconidia along the hyphae.',
        caption: 'The mould phase at 500x, and the stage that makes this organism dangerous in the lab. Barrel-shaped arthroconidia in chains, with collapsed empty cells between them. Treat any suspicion of this as a biosafety call before an identification one.',
        stageLabel: 'Mold phase',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=29018'
      }
    ],
    readoutTitle: 'Coccidioides visual anchors',
    readoutRows: [
      ['Spherule with endospores', 'Tissue-phase clue', 'Large round structure packed with internal endospores'],
      ['Free endospores', 'Possible rupture', 'Can be mistaken for yeast if context is ignored'],
      ['Barrel arthroconidia', 'Mold-phase clue', 'Alternating arthroconidia and empty cells in hyphae'],
      ['Culture safety concern', 'High-risk mold handling', 'Follow lab containment and referral policy']
    ],
    trapTitle: 'The mold phase is a safety signal',
    trapBody: 'Coccidioides arthroconidia are infectious. The bench decision is not only identification; it is safe handling and rapid escalation.',
    trapBullets: [
      'Do not open or manipulate suspicious cultures outside approved safety procedures.',
      'Spherules in tissue are safer teaching anchors than culture morphology.',
      'Use geography, exposure history, serology, culture, and pathology together.'
    ],
    interpretationTitle: 'Coccidioides interpretation guide',
    interpretationRows: [
      ['Spherules with endospores', 'Coccidioides-compatible tissue morphology', 'Escalate and confirm per SOP'],
      ['Barrel arthroconidia in culture', 'Coccidioides mold-phase concern', 'Apply safety workflow immediately'],
      ['Small oval intracellular yeasts', 'Histoplasma pattern', 'Not a spherule/endospore pattern']
    ],
    takeaways: [
      'Coccidioides tissue form is a spherule, not a budding yeast.',
      'Mold-phase arthroconidia are the safety-critical feature.',
      'The safest next step is escalation, containment, and SOP-guided confirmation.'
    ],
    remember: 'Cocci = spherule in tissue, barrel arthroconidia in culture, safety first.',
    divr: {
      detect: 'Tissue stain, respiratory culture, serology, or reference workflow',
      identify: ['Spherules with endospores', 'Barrel arthroconidia in mold phase', 'Alternating empty cells'],
      verify: 'Confirm with approved dimorphic fungus workflow and clinical context',
      report: 'Escalate suspected culture immediately under safety policy'
    }
  },
  {
    slug: 'dermatophyte-comparison',
    title: 'Dermatophyte Comparison: Trichophyton, Microsporum, Epidermophyton',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card comparison for dermatophyte morphology: microconidia-heavy Trichophyton, spindle macroconidia of Microsporum, and club-shaped macroconidia of Epidermophyton.',
    searchTitle: 'Trichophyton, Microsporum, Epidermophyton Compared',
    searchDescription:
      'Many microconidia mean Trichophyton. Rough spindle macroconidia mean Microsporum. Smooth club macroconidia with no microconidia mean Epidermophyton.',
    boardTitle: 'Dermatophyte comparison: microconidia and macroconidia shapes',
    boardNote: 'Read dermatophytes as a pattern comparison. Trichophyton often leans on microconidia, Microsporum has rough spindle macroconidia, and Epidermophyton has smooth club-shaped macroconidia without microconidia.',
    ariaLabel: 'Illustrated dermatophyte comparison showing Trichophyton microconidia, Microsporum spindle macroconidia, and Epidermophyton club-shaped macroconidia',
    visualType: 'mycology-dermatophyte-panel',
    tubes: [
      {
        id: 'A',
        label: 'Trichophyton',
        name: 'Many microconidia along hyphae',
        colors: { slant: '#edf3ef', butt: '#6f9b82', base: '#315a42' },
        note: 'Many species show microconidia along hyphae; macroconidia may be rare or absent depending on species and medium.'
      },
      {
        id: 'B',
        label: 'Microsporum',
        name: 'Rough spindle macroconidia',
        colors: { slant: '#e6f1ef', butt: '#5f95a1', base: '#2c5d67' },
        note: 'Large spindle-shaped, rough-walled macroconidia are the classic Microsporum anchor. Microconidia may be present but are not the main clue.'
      },
      {
        id: 'C',
        label: 'Epidermophyton',
        name: 'Smooth club macroconidia, no microconidia',
        colors: { slant: '#f0efe4', butt: '#a18f5d', base: '#5f4e24' },
        note: 'Smooth, club-shaped macroconidia often occur in clusters. Microconidia are absent, which helps separate it from the other two genera.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/trichophyton-microconidia-along-hyphae-cdc-phil.jpg',
        alt: 'Trichophyton yaoundei at 400x under phase contrast, with pear-shaped microconidia sprouting along the length of the septate hyphae.',
        caption: 'Trichophyton (here T. yaoundei) at 400x. The small pear-shaped microconidia sprout singly along the sides of the hyphae. Many small spores along the filament is the genus pattern, whichever Trichophyton species you have.',
        stageLabel: 'Trichophyton',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=27155'
      },
      {
        src: '/visual-atlas/photos/mycology/microsporum-spindle-macroconidia-cdc-phil.jpg',
        alt: 'Microsporum canis var. equinum at 475x with multicellular spindle-shaped macroconidia among a mass of hyphae.',
        caption: 'Microsporum at 475x. Large multicellular macroconidia shaped like spindles, pointed at both ends, with visibly rough walls. Compare the size against the Trichophyton frame above - these are an order of magnitude bigger.',
        stageLabel: 'Microsporum',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=28339'
      },
      {
        src: '/visual-atlas/photos/mycology/epidermophyton-club-macroconidia-cdc-phil.jpg',
        alt: 'Epidermophyton floccosum showing smooth thin-walled club-shaped multicellular macroconidia in clusters on septate hyphae.',
        caption: 'Epidermophyton floccosum. Club-shaped macroconidia with smooth walls, in clusters, and no microconidia anywhere in the field. The absence is as diagnostic as the presence.',
        stageLabel: 'Epidermophyton',
        credit: 'Source: CDC / PHIL - Dr. Libero Ajello',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=4207'
      }
    ],
    readoutTitle: 'Dermatophyte genus anchors',
    readoutRows: [
      ['Many microconidia', 'Trichophyton pattern', 'Macroconidia may be rare, pencil-shaped, or species-dependent'],
      ['Rough spindle macroconidia', 'Microsporum pattern', 'Usually the most visually distinctive macroconidia group'],
      ['Smooth club macroconidia', 'Epidermophyton pattern', 'No microconidia is the key negative clue'],
      ['Hair, skin, nail source', 'Dermatophyte context', 'Match morphology with clinical specimen and culture features']
    ],
    trapTitle: 'Old cultures can lose the clean textbook pattern',
    trapBody: 'Dermatophyte mounts may be sparse, distorted, or nonsporulating. Use colony appearance, slide culture or tape prep quality, and SOP-supported confirmatory methods.',
    trapBullets: [
      'Do not force a genus from a single weak conidium.',
      'Some Trichophyton species sporulate poorly on routine media.',
      'Dermatophyte ID is a pattern plus specimen context, not one isolated shape.'
    ],
    interpretationTitle: 'Dermatophyte comparison guide',
    interpretationRows: [
      ['Microconidia dominate', 'Trichophyton likely', 'Review arrangement: singly along hyphae, clusters, or grape-like groups'],
      ['Spindle rough macroconidia', 'Microsporum likely', 'Use macroconidia wall texture and shape'],
      ['Club macroconidia, no microconidia', 'Epidermophyton likely', 'Absence of microconidia is part of the call']
    ],
    takeaways: [
      'Dermatophyte comparison is a shape language: microconidia, spindle macroconidia, or club macroconidia.',
      'The best student move is to compare the genus-level anchors before memorizing species exceptions.',
      'Poor sporulation is common, so weak mounts should trigger better prep or confirmatory workflow.'
    ],
    remember: 'Trichophyton = microconidia. Microsporum = spindle macroconidia. Epidermophyton = club macroconidia with no microconidia.',
    divr: {
      detect: 'Skin, hair, nail culture mount, tape prep, or slide culture',
      identify: ['Trichophyton microconidia patterns', 'Microsporum rough spindle macroconidia', 'Epidermophyton smooth club macroconidia without microconidia'],
      verify: 'Use culture features and local dermatophyte ID workflow',
      report: 'Report genus/species only when morphology and SOP criteria support it'
    }
  },
  {
    slug: 'candida-albicans-germ-tube',
    title: 'Candida albicans: Germ Tube and Pseudohyphae',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Candida albicans-style germ tubes and separating true germ tubes from pseudohyphae.',
    searchTitle: 'Germ Tube Test: True Germ Tube vs Pseudohypha',
    searchDescription:
      'A true germ tube leaves the yeast cell with no constriction at the origin. A pinch at the attachment point makes it a pseudohypha, not a positive result.',
    boardTitle: 'Candida albicans: germ tube vs pseudohyphae',
    boardNote: 'A true germ tube has parallel walls and no constriction at the yeast cell. Pseudohyphae show constriction at the attachment point and look more segmented.',
    ariaLabel: 'Illustrated Candida albicans yeast with a true germ tube and pseudohyphae comparison',
    visualType: 'mycology-candida-germ-tube',
    tubes: [
      {
        id: 'A',
        label: 'True germ tube',
        name: 'Parallel outgrowth, no constriction',
        colors: { slant: '#f1ece2', butt: '#8f7560', base: '#4c372c' },
        note: 'Serum germ tube positive pattern: smooth tube-like extension from yeast cell with no pinched base. Supports C. albicans/C. dubliniensis group.'
      },
      {
        id: 'B',
        label: 'Pseudohyphae',
        name: 'Constricted buds, chain-like growth',
        colors: { slant: '#edf3ef', butt: '#7a9b83', base: '#3a5d43' },
        note: 'Pseudohyphae have constrictions at septa and attachment points. Do not count these as true germ tubes.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/candida-germ-tubes-serum-cdc-phil.jpg',
        alt: 'Unstained Candida albicans cells suspended in serum, producing filamentous germ tubes with parallel walls.',
        caption: 'Cells grown in serum, unstained. The outgrowths run with parallel walls and there is no pinch where each one leaves the mother cell. No constriction at the base is the whole test.',
        stageLabel: 'True germ tube',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=21794'
      },
      {
        src: '/visual-atlas/photos/mycology/candida-pseudohyphae-gram-smear-cdc-phil.jpg',
        alt: 'Gram-stained vaginal smear with filamentous Candida pseudohyphae running through epithelial cells and debris.',
        caption: 'A Gram-stained vaginal smear, which is where you actually meet this. Follow a filament and you will find pinch points along it where each segment joins the next. Those constrictions make it a pseudohypha, not a germ tube.',
        stageLabel: 'Pseudohyphae',
        credit: 'Source: CDC / PHIL - Sherry A. Brinkman',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24036'
      }
    ],
    readoutTitle: 'Yeast form readout',
    readoutRows: [
      ['No constriction at origin', 'True germ tube', 'Classic germ tube-positive Candida pattern'],
      ['Constriction at attachment point', 'Pseudohyphae', 'Budding chain, not a true germ tube'],
      ['Rapid serum incubation', 'Screening method', 'Timing and inoculum matter for clean interpretation'],
      ['Chromogenic or confirmatory ID', 'Verification step', 'Use local yeast ID workflow before final species call']
    ],
    trapTitle: 'Do not call pseudohyphae a germ tube',
    trapBody: 'The base is the decision point. If the outgrowth pinches where it leaves the yeast cell, it is pseudohyphae, not a true germ tube.',
    trapBullets: [
      'Scan multiple yeast cells before calling the reaction.',
      'Overincubation can make interpretation messy.',
      'C. dubliniensis can also be germ tube positive, so final ID depends on the full workflow.'
    ],
    interpretationTitle: 'Candida germ tube guide',
    interpretationRows: [
      ['True germ tubes present', 'Germ tube positive yeast', 'Supports C. albicans/C. dubliniensis group; confirm per SOP'],
      ['Only pseudohyphae or budding yeast', 'Germ tube negative pattern', 'Continue yeast ID workflow'],
      ['Mixed forms or weak read', 'Indeterminate', 'Repeat or confirm with validated method']
    ],
    takeaways: [
      'Germ tube interpretation is about the base: no constriction means true germ tube.',
      'Pseudohyphae are useful morphology, but they are not a positive germ tube result.',
      'Use germ tube as a fast screen, not as a complete yeast identification system.'
    ],
    remember: 'Germ tube = no pinch. Pseudohyphae = pinched chain.',
    divr: {
      detect: 'Yeast isolate with germ tube setup or wet mount morphology',
      identify: ['True germ tube without constriction', 'Pseudohyphae with pinched attachments', 'Budding yeast background'],
      verify: 'Confirm with local yeast identification workflow',
      report: 'Use SOP-supported organism ID, especially for non-albicans Candida'
    }
  },
  {
    slug: 'cryptococcus-neoformans-capsule',
    title: 'Cryptococcus neoformans/gattii: Capsule and Narrow-Based Budding',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing encapsulated Cryptococcus yeast and narrow-based budding on direct exam or special stains.',
    boardTitle: 'Cryptococcus: capsule halo and narrow-based budding',
    boardNote: 'Cryptococcus is a yeast pattern: round to oval cells, narrow-based budding, and a capsule that may appear as a clear halo on capsule-focused preparations.',
    ariaLabel: 'Illustrated Cryptococcus yeast showing capsule halo and narrow-based budding',
    visualType: 'mycology-cryptococcus',
    tubes: [
      {
        id: 'A',
        label: 'Capsule prep',
        name: 'Clear halo around round yeast',
        colors: { slant: '#e8eef2', butt: '#6d8296', base: '#2f4c62' },
        note: 'Capsule-focused preparations can show a clear halo around round budding yeasts. Capsule size can vary by strain and specimen.'
      },
      {
        id: 'B',
        label: 'Budding yeast',
        name: 'Narrow-based budding',
        colors: { slant: '#f1efe8', butt: '#8c7a58', base: '#4b3d24' },
        note: 'Buds attach by a narrow neck, unlike Blastomyces broad-based budding. Correlate with antigen or culture workflow.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/cryptococcus-india-ink-capsule-cdc-phil.jpg',
        alt: 'India ink preparation showing round Cryptococcus neoformans yeast cells, each with a thick capsule appearing as a clear halo against the dark background.',
        caption: 'India ink. The ink cannot enter the capsule, so each yeast sits inside a clear halo on a dark ground. You are reading an absence of ink, not a stain - the capsule itself is never coloured.',
        stageLabel: 'Capsule prep',
        credit: 'Source: CDC / PHIL - Sherry A. Brinkman',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24018'
      },
      {
        src: '/visual-atlas/photos/mycology/cryptococcus-india-ink-field-cdc-phil.jpg',
        alt: 'India ink preparation at 475x with numerous encapsulated Cryptococcus neoformans cells of varying size across the field.',
        caption: 'A wider field at 475x. Halo width varies a lot between cells, and some are barely encapsulated - a thin halo does not rule Cryptococcus out. Air bubbles and fat droplets also sit clear in ink, so confirm a cell wall inside the halo.',
        stageLabel: 'Capsule prep',
        credit: 'Source: CDC / PHIL - Sherry A. Brinkman',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24002'
      }
    ],
    readoutTitle: 'Cryptococcus visual anchors',
    readoutRows: [
      ['Round encapsulated yeast', 'Cryptococcus pattern', 'Capsule may appear as a halo depending on method'],
      ['Narrow-based budding', 'Yeast morphology clue', 'Separates from broad-based Blastomyces pattern'],
      ['CSF or sterile site context', 'High-impact specimen', 'Follow urgent reporting and confirmatory workflow'],
      ['Cryptococcal antigen', 'Verification method', 'Often more sensitive than morphology alone']
    ],
    trapTitle: 'A halo is not always a capsule',
    trapBody: 'Artifacts and shrinkage can create clear spaces around organisms. Use size, budding pattern, specimen context, and confirmatory testing.',
    trapBullets: [
      'Histoplasma can show an artifactual halo but is much smaller and often intracellular.',
      'Blastomyces is larger and broad-based budding.',
      'Cryptococcal antigen testing is central in many workflows.'
    ],
    interpretationTitle: 'Cryptococcus interpretation guide',
    interpretationRows: [
      ['Encapsulated narrow-budding yeast', 'Cryptococcus-compatible morphology', 'Confirm with antigen, culture, or validated ID workflow'],
      ['Broad-based budding yeast', 'Blastomyces pattern', 'Do not call Cryptococcus based on size alone'],
      ['Tiny intracellular yeasts', 'Histoplasma pattern', 'Use size and cell location']
    ],
    takeaways: [
      'Cryptococcus is capsule plus narrow-based budding in the right specimen context.',
      'A halo alone is not enough; morphology and confirmatory testing carry the call.',
      'Sterile site yeast findings deserve prompt SOP-guided escalation.'
    ],
    remember: 'Crypto = capsule halo plus narrow neck bud.',
    divr: {
      detect: 'CSF, sterile fluid, respiratory specimen, capsule prep, antigen, or culture',
      identify: ['Round yeast', 'Capsule halo', 'Narrow-based budding'],
      verify: 'Cryptococcal antigen and validated culture/ID workflow',
      report: 'Escalate sterile site findings per SOP'
    }
  },
  {
    slug: 'sporothrix-schenckii',
    title: 'Sporothrix schenckii: Cigar Yeast and Flowerette Conidia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Sporothrix: cigar-shaped yeast in tissue and flowerette conidia in mold phase.',
    boardTitle: 'Sporothrix: cigar yeast and flowerette conidia',
    boardNote: 'Sporothrix is dimorphic. Tissue yeast may be cigar-shaped and sparse; mold phase can show conidia arranged like a small flowerette at the conidiophore tip.',
    ariaLabel: 'Illustrated Sporothrix showing cigar-shaped yeast and flowerette conidia',
    visualType: 'mycology-sporothrix',
    tubes: [
      {
        id: 'A',
        label: 'Yeast phase',
        name: 'Cigar-shaped budding yeast',
        colors: { slant: '#efe7e2', butt: '#9b6f6f', base: '#5c3434' },
        note: 'Cigar-shaped yeast forms are classic but may be few in tissue. Look for compatible morphology in the right clinical context.'
      },
      {
        id: 'B',
        label: 'Mold phase',
        name: 'Flowerette conidia',
        colors: { slant: '#e7f1ed', butt: '#6b997c', base: '#315a40' },
        note: 'Conidia may cluster at the tip of a conidiophore in a flowerette arrangement. Culture work follows dimorphic fungus safety workflow.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/sporothrix-cigar-yeast-cdc-phil.jpg',
        alt: 'Sporothrix schenckii yeast phase at 1200x showing elongated cigar-shaped cells, some budding.',
        caption: 'The yeast phase at 1200x. Elongated, tapered at the ends, genuinely cigar-shaped rather than round - and far smaller and sparser in real tissue than a culture field like this suggests.',
        stageLabel: 'Yeast phase',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26624'
      }
    ],
    readoutTitle: 'Sporothrix anchors',
    readoutRows: [
      ['Cigar-shaped yeast', 'Tissue clue', 'May be sparse; do not expect every field to show it'],
      ['Flowerette conidia', 'Mold phase clue', 'Conidia cluster at conidiophore tip'],
      ['Lymphocutaneous context', 'Clinical pattern', 'Specimen source can support the morphology'],
      ['Dimorphic mold handling', 'Safety workflow', 'Use approved culture procedures']
    ],
    trapTitle: 'Sparse tissue forms can make Sporothrix easy to miss',
    trapBody: 'The yeast form may be rare in tissue sections. A negative quick scan does not exclude infection when clinical suspicion is high.',
    trapBullets: [
      'Scan carefully and correlate with culture.',
      'Do not overcall nonspecific elongated debris as cigar yeast.',
      'Use dimorphic fungus safety workflow for cultures.'
    ],
    interpretationTitle: 'Sporothrix interpretation guide',
    interpretationRows: [
      ['Cigar-shaped yeast in tissue', 'Sporothrix-compatible clue', 'Correlate with culture and clinical pattern'],
      ['Flowerette conidia in mold phase', 'Sporothrix mold-phase clue', 'Confirm through approved workflow'],
      ['Broad-based budding yeast', 'Blastomyces pattern', 'Different dimorphic yeast morphology']
    ],
    takeaways: [
      'Sporothrix teaches the difference between tissue yeast clues and culture mold clues.',
      'Cigar yeast is high-yield but not always abundant.',
      'Flowerette conidia make a clean visual anchor for the mold phase.'
    ],
    remember: 'Sporothrix = cigar yeast in tissue, flowerette conidia in mold.',
    divr: {
      detect: 'Tissue, drainage, culture, or dimorphic fungus workup',
      identify: ['Cigar-shaped yeast', 'Flowerette conidia', 'Dimorphic pattern'],
      verify: 'Culture and validated identification workflow',
      report: 'Use SOP language and safety-aware culture handling'
    }
  },
  {
    slug: 'paracoccidioides-brasiliensis',
    title: 'Paracoccidioides brasiliensis: Multiple Budding Yeast',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Paracoccidioides multiple budding yeast, often described as a pilot-wheel pattern.',
    boardTitle: 'Paracoccidioides: multiple budding yeast',
    boardNote: 'The recognition anchor is a large yeast with multiple narrow-neck buds around the mother cell. Compare against Blastomyces, which usually has a single broad-based bud.',
    ariaLabel: 'Illustrated Paracoccidioides yeast with multiple buds around a central mother cell',
    visualType: 'mycology-paracoccidioides',
    tubes: [
      {
        id: 'A',
        label: 'Tissue yeast',
        name: 'Multiple buds around mother cell',
        colors: { slant: '#efe9df', butt: '#a0825d', base: '#5b4226' },
        note: 'Large yeast with multiple buds attached around the perimeter. This multi-budding pattern is the key visual clue.'
      },
      {
        id: 'B',
        label: 'Comparator',
        name: 'Single broad bud is not the same pattern',
        colors: { slant: '#e9f0ed', butt: '#8a8f70', base: '#4c5133' },
        note: 'Blastomyces typically shows a single broad-based bud. Paracoccidioides shows multiple buds around one mother cell.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/paracoccidioides-steering-wheel-cdc-phil.jpg',
        alt: 'Paracoccidioides brasiliensis yeast phase at 970x with mother cells carrying multiple daughter buds around the periphery in a steering-wheel pattern.',
        caption: 'At 970x, look for a mother cell ringed by daughter buds on narrow necks - the mariner-wheel or steering-wheel pattern. Not every cell shows it, so scan the field rather than judging the first yeast you land on.',
        stageLabel: 'Tissue yeast',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26606'
      }
    ],
    readoutTitle: 'Paracoccidioides anchors',
    readoutRows: [
      ['Multiple peripheral buds', 'Paracoccidioides pattern', 'Buds form around the mother yeast cell'],
      ['Large mother cell', 'Dimorphic yeast clue', 'Use size and budding arrangement together'],
      ['Single broad bud', 'Blastomyces comparator', 'Not the same as multiple-budding pattern'],
      ['Exposure context', 'Supportive clue', 'Geography and clinical setting matter']
    ],
    trapTitle: 'Do not reduce this to "big yeast"',
    trapBody: 'The diagnostic idea is the budding arrangement. A large yeast with one broad bud points away from Paracoccidioides.',
    trapBullets: [
      'Look for multiple buds, not just large cell size.',
      'Compare directly with Blastomyces when teaching this card.',
      'Confirm through culture, pathology, or reference methods per SOP.'
    ],
    interpretationTitle: 'Paracoccidioides interpretation guide',
    interpretationRows: [
      ['Multiple budding yeast', 'Paracoccidioides-compatible morphology', 'Correlate with clinical and geographic context'],
      ['Single broad-based bud', 'Blastomyces pattern', 'Different budding architecture'],
      ['Tiny intracellular yeasts', 'Histoplasma pattern', 'Different size and host-cell location']
    ],
    takeaways: [
      'Paracoccidioides is a budding-arrangement card.',
      'Multiple buds around one mother cell are more important than the nickname.',
      'Use this as a comparator against Blastomyces.'
    ],
    remember: 'Para = many buds around one parent cell.',
    divr: {
      detect: 'Tissue, smear, culture, or dimorphic fungus workflow',
      identify: ['Large yeast', 'Multiple peripheral buds', 'Comparator against Blastomyces'],
      verify: 'Confirm through validated workflow and clinical context',
      report: 'Use SOP-supported dimorphic fungus reporting language'
    }
  },
  {
    slug: 'fusarium-sickle-macroconidia',
    title: 'Fusarium spp.: Sickle-Shaped Macroconidia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Fusarium: multicelled sickle or canoe-shaped macroconidia with hyaline septate hyphae.',
    boardTitle: 'Fusarium: sickle-shaped multicelled macroconidia',
    boardNote: 'Fusarium is an opportunistic hyaline mold pattern. The teaching anchor is a curved, multicelled macroconidium shaped like a canoe or sickle.',
    ariaLabel: 'Illustrated Fusarium showing curved multicelled macroconidia and septate hyphae',
    visualType: 'mycology-fusarium',
    tubes: [
      {
        id: 'A',
        label: 'Macroconidia',
        name: 'Curved sickle-shaped, multicelled',
        colors: { slant: '#e8f2f4', butt: '#5d9ab0', base: '#2b5d70' },
        note: 'Macroconidia are curved and divided by septa. This shape is a strong visual anchor for Fusarium-style morphology.'
      },
      {
        id: 'B',
        label: 'Hyphae',
        name: 'Hyaline septate mold',
        colors: { slant: '#edf4f0', butt: '#6f9a86', base: '#335c48' },
        note: 'Septate hyphae support a hyaline mold pattern. Use macroconidia and validated methods to separate from lookalikes.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/fusarium-sickle-macroconidia-cdc-phil.jpg',
        alt: 'Fusarium species at 475x with clumps of elongated sickle-shaped multicellular macroconidia along the hyphae.',
        caption: 'At 475x, clumps of long curved macroconidia with internal cross walls - canoe or sickle shaped, tapering at both ends. Once you have seen a field like this the genus is hard to mistake.',
        stageLabel: 'Macroconidia',
        credit: 'Source: CDC / PHIL - Dr. Hilliard F. Hardin',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=23085'
      },
      {
        src: '/visual-atlas/photos/mycology/fusarium-hyphae-cornea-pas-cdc-phil.jpg',
        alt: 'PAS-stained corneal tissue from a case of mycotic keratitis, with filamentous Fusarium oxysporum hyphae running through the stroma.',
        caption: 'Corneal tissue, PAS, from a keratitis case - which is how this organism usually reaches a lab. In tissue you get hyphae and nothing else: no macroconidia, no genus clue. Culture is what names it.',
        stageLabel: 'Hyphae',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=21786'
      }
    ],
    readoutTitle: 'Fusarium visual anchors',
    readoutRows: [
      ['Curved macroconidia', 'Fusarium pattern', 'Canoe or sickle shape is the main clue'],
      ['Multiple septa in macroconidia', 'Multicelled conidium', 'Do not confuse with simple oval conidia'],
      ['Hyaline septate hyphae', 'Opportunistic mold context', 'Overlaps with other hyaline molds'],
      ['Sterile site or immunocompromised host', 'Clinical importance', 'Escalate per SOP']
    ],
    trapTitle: 'Macroconidia shape matters more than color',
    trapBody: 'Colony color can vary and is not enough. Teach learners to find the multicelled curved macroconidia and then confirm through the lab workflow.',
    trapBullets: [
      'Do not identify Fusarium from septate hyphae alone.',
      'Compare with dermatophyte macroconidia and Aspergillus conidial heads.',
      'Opportunistic mold significance depends heavily on source and patient context.'
    ],
    interpretationTitle: 'Fusarium interpretation guide',
    interpretationRows: [
      ['Sickle macroconidia with septa', 'Fusarium-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Compact conidial head', 'Aspergillus pattern', 'Different reproductive structure'],
      ['Rough spindle macroconidia', 'Microsporum pattern', 'Dermatophyte context and source differ']
    ],
    takeaways: [
      'Fusarium is a macroconidia-shape card.',
      'Curved, multicelled conidia are the anchor.',
      'Clinical significance depends on specimen source and host context.'
    ],
    remember: 'Fusarium = curved sickle macroconidia with septa.',
    divr: {
      detect: 'Culture mount, sterile site mold workup, or opportunistic mold evaluation',
      identify: ['Curved multicelled macroconidia', 'Hyaline septate hyphae', 'Opportunistic mold context'],
      verify: 'Validated mold identification workflow',
      report: 'Interpret with source, host status, and SOP guidance'
    }
  },
  {
    slug: 'penicillium-talaromyces',
    title: 'Penicillium / Talaromyces: Brush Conidiophores and Fission Yeast',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Penicillium-like brush conidiophores and Talaromyces marneffei yeast division by fission.',
    boardTitle: 'Penicillium/Talaromyces: brush mold, fission yeast clue',
    boardNote: 'Penicillium-type molds form brush-like conidiophores. Talaromyces marneffei is dimorphic and its yeast phase divides by fission with a central septum.',
    ariaLabel: 'Illustrated Penicillium brush-like conidiophore and Talaromyces fission yeast with central septum',
    visualType: 'mycology-penicillium-talaromyces',
    tubes: [
      {
        id: 'A',
        label: 'Mold phase',
        name: 'Brush-like conidiophore',
        colors: { slant: '#e8f1ed', butt: '#5f927a', base: '#2f5a43' },
        note: 'Branching phialides form a brush-like head with chains of conidia. Many Penicillium-like molds share this general architecture.'
      },
      {
        id: 'B',
        label: 'Yeast phase',
        name: 'Fission yeast with central septum',
        colors: { slant: '#efe9e0', butt: '#9a765f', base: '#5a3928' },
        note: 'Talaromyces marneffei yeast divides by fission and may show a central transverse septum rather than budding.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/penicillium-penicillus-brush-cdc-phil.jpg',
        alt: 'Penicillium at 570x with septate hyaline hyphae and several penicilli, brush-like clusters of conidia at the ends of the conidiophores.',
        caption: 'At 570x the conidiophore splits near its tip into a tight brush of phialides, each shedding a chain of conidia. That brush is the penicillus, and it is where the genus gets its name.',
        stageLabel: 'Mold phase',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26587'
      },
      {
        src: '/visual-atlas/photos/mycology/talaromyces-fission-yeast-gms-cdc-phil.jpg',
        alt: 'Grocott-Gomori methenamine silver stained specimen at 1400x showing Talaromyces marneffei yeast cells dividing by fission.',
        caption: 'GMS at 1400x. These cells divide by splitting across a central septum rather than budding, so look for a cross wall through the middle instead of a daughter cell on the outside. That single feature separates Talaromyces from every yeast on the previous cards.',
        stageLabel: 'Yeast phase',
        credit: 'Source: CDC / PHIL - Dr. Libero Ajello',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=25884'
      }
    ],
    readoutTitle: 'Penicillium/Talaromyces anchors',
    readoutRows: [
      ['Brush-like conidiophore', 'Penicillium-type mold clue', 'Branching phialides with chains of conidia'],
      ['Central septum in yeast', 'Talaromyces marneffei clue', 'Fission division rather than budding'],
      ['Dimorphic behavior', 'Talaromyces context', 'Mold and yeast phases have different clues'],
      ['Clinical context', 'Opportunistic/systemic mycosis concern', 'Interpret with source, geography, and host status']
    ],
    trapTitle: 'Not every Penicillium-like mold is Talaromyces',
    trapBody: 'Brush-like mold morphology is broad. The fission yeast phase and clinical context are what make Talaromyces marneffei a distinct teaching pattern.',
    trapBullets: [
      'Do not call Talaromyces from brush morphology alone.',
      'Look for yeast-phase fission with a central septum when relevant.',
      'Use validated identification or reference workflow for clinically significant isolates.'
    ],
    interpretationTitle: 'Penicillium/Talaromyces interpretation guide',
    interpretationRows: [
      ['Brush-like conidiophore only', 'Penicillium-like mold', 'Continue mold ID workflow; do not overcall'],
      ['Fission yeast with central septum', 'Talaromyces marneffei clue', 'Correlate with dimorphic fungus workflow'],
      ['Budding yeast forms', 'Different yeast pattern', 'Compare with Candida, Cryptococcus, Blastomyces, or Sporothrix']
    ],
    takeaways: [
      'Penicillium-like mold morphology is a brush pattern.',
      'Talaromyces marneffei yeast phase divides by fission with a central septum.',
      'The safest bench habit is to avoid species-level overcalls from mold architecture alone.'
    ],
    remember: 'Penicillium brushes; Talaromyces yeast splits by fission.',
    divr: {
      detect: 'Culture mount, tissue, blood culture, or dimorphic/opportunistic fungus workflow',
      identify: ['Brush-like conidiophore', 'Fission yeast with transverse septum', 'Clinical context'],
      verify: 'Validated ID or reference workflow',
      report: 'Use SOP-supported reporting for clinically significant isolates'
    }
  },
  {
    slug: 'scopulariopsis-rough-conidia',
    title: 'Scopulariopsis spp.: Penicillus-Like Brush and Rough Conidia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Scopulariopsis: penicillus-like brush of annellides bearing chains of rough, thick-walled, lemon-shaped conidia.',
    boardTitle: 'Scopulariopsis: brush of annellides with rough lemon-shaped conidia',
    boardNote: 'Scopulariopsis sits in the opportunistic mold group. The teaching anchor is a Penicillium-like brush whose conidia are rough or echinulate with a flat base, not smooth.',
    ariaLabel: 'Illustrated Scopulariopsis showing a brush-like conidiophore bearing chains of rough lemon-shaped conidia',
    visualType: 'mycology-scopulariopsis',
    tubes: [
      {
        id: 'A',
        label: 'Conidiophore',
        name: 'Penicillus-like brush of annellides',
        colors: { slant: '#efe9df', butt: '#9a8260', base: '#5a4326' },
        note: 'Annellides form a brush that resembles Penicillium at first glance. The conidia-producing cells widen as chains build, which is the annellide clue.'
      },
      {
        id: 'B',
        label: 'Conidia',
        name: 'Rough, thick-walled, lemon-shaped',
        colors: { slant: '#efe6da', butt: '#a07a4f', base: '#5e3d1c' },
        note: 'Conidia are rough or echinulate with a flat truncate base, often described as lemon-shaped. Surface texture separates it from smooth Penicillium conidia.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/scopulariopsis-annellide-chains-cdc-phil.jpg',
        alt: 'Scopulariopsis at 475x with septate hyphae bearing numerous basipetal chains of rough-walled conidia from annellides.',
        caption: 'At 475x, chains of conidia rising from the conidiophore in a loose brush. New conidia form at the base and push the older ones up the chain, so the oldest sits at the tip.',
        stageLabel: 'Conidiophore',
        credit: 'Source: CDC / PHIL - Dr. Hilliard F. Hardin',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=23076'
      },
      {
        src: '/visual-atlas/photos/mycology/scopulariopsis-rough-conidia-cdc-phil.jpg',
        alt: 'Scopulariopsis slide culture at 970x showing chains of knobby, spherical, tuberculated conidia.',
        caption: 'At 970x the wall texture carries the identification: knobby and tuberculated, not smooth. Compare against the Penicillium brush, which produces a similar shape with a smooth wall.',
        stageLabel: 'Conidia',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=16419'
      }
    ],
    readoutTitle: 'Scopulariopsis visual anchors',
    readoutRows: [
      ['Penicillus-like brush', 'Penicillium mimic clue', 'Looks brush-like, so check conidial surface before calling Penicillium'],
      ['Rough or echinulate conidia', 'Scopulariopsis pattern', 'Spiny surface is the main separator from smooth lookalikes'],
      ['Flat truncate base on conidia', 'Lemon-shaped clue', 'Base shape supports Scopulariopsis over oval Penicillium conidia'],
      ['Sterile site or nail/skin source', 'Clinical context', 'Significance depends on source and host; interpret per SOP']
    ],
    trapTitle: 'A brush shape alone can read as Penicillium',
    trapBody: 'Low-power brush morphology overlaps with Penicillium. The separator is conidial surface and base shape: Scopulariopsis conidia are rough with a flat base, while Penicillium conidia are smooth.',
    trapBullets: [
      'Do not call Penicillium from brush architecture alone.',
      'Examine conidial surface texture at high power before deciding.',
      'Use validated identification for clinically significant or sterile-site isolates.'
    ],
    interpretationTitle: 'Scopulariopsis interpretation guide',
    interpretationRows: [
      ['Brush with rough lemon-shaped conidia', 'Scopulariopsis-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Brush with smooth oval conidia', 'Penicillium pattern', 'Different surface and base shape'],
      ['Brush with delicate tapering phialides', 'Paecilomyces pattern', 'Compare conidiogenous cell shape']
    ],
    takeaways: [
      'Scopulariopsis is a conidial-surface card.',
      'Rough, flat-based, lemon-shaped conidia separate it from Penicillium.',
      'Clinical significance depends on specimen source and host context.'
    ],
    remember: 'Scopulariopsis = brush plus rough lemon-shaped conidia with a flat base.',
    divr: {
      detect: 'Culture tease mount, nail or skin source, or opportunistic mold workup',
      identify: ['Penicillus-like brush of annellides', 'Rough echinulate conidia', 'Flat truncate conidial base'],
      verify: 'Validated mold identification workflow',
      report: 'Interpret with source, host status, and SOP guidance'
    }
  },
  {
    slug: 'paecilomyces-tapering-phialides',
    title: 'Paecilomyces spp.: Long Tapering Phialides',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Paecilomyces: long slender phialides that taper to a fine point, bearing delicate divergent chains of conidia.',
    boardTitle: 'Paecilomyces: long tapering phialides with delicate conidial chains',
    boardNote: 'Paecilomyces is another opportunistic mold that mimics Penicillium. The anchor is a long phialide that tapers to a thin neck, with chains that spread apart rather than forming a tight brush.',
    ariaLabel: 'Illustrated Paecilomyces showing long tapering phialides bearing delicate divergent chains of conidia',
    visualType: 'mycology-paecilomyces',
    tubes: [
      {
        id: 'A',
        label: 'Phialides',
        name: 'Long, tapering to a fine point',
        colors: { slant: '#e9efe6', butt: '#7f9a6f', base: '#3f5a30' },
        note: 'Phialides are long and slender, narrowing to a thin neck. This tapering shape is the main separator from the shorter, plumper phialides of Penicillium.'
      },
      {
        id: 'B',
        label: 'Conidial chains',
        name: 'Delicate divergent chains',
        colors: { slant: '#eef0e6', butt: '#94a06f', base: '#4f5a30' },
        note: 'Chains of small oval conidia spread apart in loose divergent arrangements rather than forming a tight columnar brush.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/paecilomyces-tapering-phialides-cdc-phil.jpg',
        alt: 'Paecilomyces at 475x with branched conidiophores on septate hyaline hyphae, each tipped by a tapered phialide bearing a chain of elliptical conidia.',
        caption: 'At 475x, each phialide narrows to a fine point and the conidial chains spray outward rather than sitting in a tight column. Beside the Penicillium frame the difference reads immediately: divergent and delicate, not a compact brush.',
        stageLabel: 'Phialides',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg and Dr. Hilliard F. Hardin',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=23113'
      }
    ],
    readoutTitle: 'Paecilomyces visual anchors',
    readoutRows: [
      ['Long tapering phialides', 'Paecilomyces pattern', 'Fine narrowing neck is the main clue'],
      ['Divergent conidial chains', 'Loose brush clue', 'Chains spread apart rather than packing into columns'],
      ['Penicillium-like outline', 'Mimic warning', 'Low-power shape overlaps; check phialide taper'],
      ['Sterile site or device source', 'Clinical context', 'Significance depends on source and host; interpret per SOP']
    ],
    trapTitle: 'Tapering phialides separate it from Penicillium',
    trapBody: 'Paecilomyces and Penicillium both form branched conidiophores. The separator is phialide shape: Paecilomyces phialides are long and taper to a fine point, and its conidial chains diverge instead of forming compact columns.',
    trapBullets: [
      'Do not call Penicillium from branched architecture alone.',
      'Look for the long tapering phialide neck at high power.',
      'Use validated identification for clinically significant or sterile-site isolates.'
    ],
    interpretationTitle: 'Paecilomyces interpretation guide',
    interpretationRows: [
      ['Long tapering phialides, divergent chains', 'Paecilomyces-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Short plump phialides, compact brush', 'Penicillium pattern', 'Different phialide shape and chain packing'],
      ['Rough lemon-shaped conidia', 'Scopulariopsis pattern', 'Compare conidial surface and base']
    ],
    takeaways: [
      'Paecilomyces is a phialide-shape card.',
      'Long tapering phialides and divergent chains separate it from Penicillium.',
      'Clinical significance depends on specimen source and host context.'
    ],
    remember: 'Paecilomyces = long tapering phialides with delicate divergent chains.',
    divr: {
      detect: 'Culture tease mount, device-associated source, or opportunistic mold workup',
      identify: ['Long tapering phialides', 'Delicate divergent conidial chains', 'Penicillium-like overall shape'],
      verify: 'Validated mold identification workflow',
      report: 'Interpret with source, host status, and SOP guidance'
    }
  },
  {
    slug: 'scedosporium-lomentospora',
    title: 'Scedosporium / Lomentospora: Flask Cells and Annelloconidia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Scedosporium and Lomentospora: flask-shaped conidiogenous cells producing single annelloconidia at the tip on hyaline septate hyphae.',
    boardTitle: 'Scedosporium / Lomentospora: flask cells with single annelloconidia',
    boardNote: 'Scedosporium and Lomentospora are opportunistic hyaline molds. The anchor is a flask-shaped conidiogenous cell bearing single oval annelloconidia at the tip, set on septate hyphae.',
    ariaLabel: 'Illustrated Scedosporium showing flask-shaped conidiogenous cells with single oval annelloconidia on septate hyphae',
    visualType: 'mycology-scedosporium',
    tubes: [
      {
        id: 'A',
        label: 'Conidiogenous cell',
        name: 'Flask-shaped, single tip conidium',
        colors: { slant: '#e8f1ee', butt: '#5f8f86', base: '#27524a' },
        note: 'Flask-shaped or annellidic cells produce a single oval conidium at the tip. Conidia often gather as small clusters at the apex.'
      },
      {
        id: 'B',
        label: 'Hyphae',
        name: 'Hyaline septate mold',
        colors: { slant: '#edf4f0', butt: '#6f9a86', base: '#335c48' },
        note: 'Septate hyphae place this in the hyaline mold group. Conidiogenous cell shape, not hyphae alone, points toward Scedosporium or Lomentospora.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/scedosporium-conidiogenous-cells-cdc-phil.jpg',
        alt: 'Pseudallescheria boydii at 475x with septate hyaline hyphae and long conidiophores bearing smooth round single conidia, some formed directly on the hyphae.',
        caption: 'At 475x, a single smooth oval conidium sits at the tip of each stalk, and some sit directly on the hypha with no stalk at all. One conidium per tip, never a chain - that is the whole pattern.',
        stageLabel: 'Conidiogenous cell',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26590'
      },
      {
        src: '/visual-atlas/photos/mycology/scedosporium-hyphae-tissue-cdc-phil.jpg',
        alt: 'Tissue section with invasive filamentous septate hyphae from an experimental Pseudallescheria boydii infection.',
        caption: 'In tissue it is septate hyphae and nothing more, indistinguishable from Aspergillus or Fusarium at this magnification. The card beside this one exists because tissue cannot answer the question and culture has to.',
        stageLabel: 'Hyphae',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=27778'
      }
    ],
    readoutTitle: 'Scedosporium / Lomentospora anchors',
    readoutRows: [
      ['Flask-shaped conidiogenous cell', 'Scedosporium pattern', 'Swollen base tapering to a neck is the main clue'],
      ['Single oval conidium at the tip', 'Annelloconidium clue', 'Conidia form one at a time, often clustering at the apex'],
      ['Hyaline septate hyphae', 'Opportunistic mold context', 'Overlaps with Aspergillus and Fusarium on hyphae alone'],
      ['Sterile site or near-drowning history', 'Clinical context', 'Significance depends on source and host; interpret per SOP']
    ],
    trapTitle: 'Septate hyphae alone do not separate the hyaline molds',
    trapBody: 'Scedosporium, Aspergillus, and Fusarium all show septate hyphae. The separator here is the flask-shaped conidiogenous cell bearing a single tip conidium, not the hyphae.',
    trapBullets: [
      'Do not call Aspergillus or Fusarium from septate hyphae alone.',
      'Look for single tip conidia on flask-shaped cells.',
      'Lomentospora prolificans is often multidrug resistant; escalate clinically significant isolates per SOP.'
    ],
    interpretationTitle: 'Scedosporium / Lomentospora interpretation guide',
    interpretationRows: [
      ['Flask cells with single tip conidia', 'Scedosporium-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Compact conidial head on a vesicle', 'Aspergillus pattern', 'Different reproductive structure'],
      ['Curved multicelled macroconidia', 'Fusarium pattern', 'Different conidial shape']
    ],
    takeaways: [
      'Scedosporium and Lomentospora are conidiogenous-cell-shape cards.',
      'Flask cells with single tip conidia separate them from other hyaline molds.',
      'Lomentospora resistance makes correct identification and SOP escalation important.'
    ],
    remember: 'Scedosporium / Lomentospora = flask cells with single oval conidia on septate hyphae.',
    divr: {
      detect: 'Culture tease mount, sterile site, or opportunistic mold workup',
      identify: ['Flask-shaped conidiogenous cells', 'Single oval annelloconidia at the tip', 'Hyaline septate hyphae'],
      verify: 'Validated mold identification workflow',
      report: 'Flag possible Lomentospora resistance; interpret with source, host, and SOP'
    }
  },
  {
    slug: 'trichosporon-arthroconidia',
    title: 'Trichosporon spp.: Arthroconidia and Blastoconidia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Trichosporon: a yeast-like organism producing both rectangular arthroconidia and budding blastoconidia, distinct from Candida.',
    boardTitle: 'Trichosporon: arthroconidia plus blastoconidia, not Candida',
    boardNote: 'Trichosporon is a yeast-like organism that breaks hyphae into rectangular arthroconidia while also forming budding blastoconidia. The mix is the teaching anchor that separates it from Candida.',
    ariaLabel: 'Illustrated Trichosporon showing rectangular arthroconidia in a chain alongside budding blastoconidia',
    visualType: 'mycology-trichosporon',
    tubes: [
      {
        id: 'A',
        label: 'Arthroconidia',
        name: 'Rectangular, in chains',
        colors: { slant: '#efe9e0', butt: '#9a8466', base: '#56412a' },
        note: 'Hyphae fragment into rectangular arthroconidia laid end to end. Rectangular fragmentation is the main clue away from Candida.'
      },
      {
        id: 'B',
        label: 'Blastoconidia',
        name: 'Budding yeast cells',
        colors: { slant: '#eee7da', butt: '#a0825c', base: '#5a3e22' },
        note: 'Budding blastoconidia appear alongside the arthroconidia. The combination of both forms is what defines the Trichosporon pattern.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/trichosporon-rectangular-arthroconidia-cdc-phil.jpg',
        alt: 'Cutaneotrichosporon cutaneum at 1200x with hyphae fragmenting into chains of rectangular arthroconidia.',
        caption: 'At 1200x, follow a hypha and watch it break into rectangles end to end. Arthroconidia are cut from the hypha rather than budded off it, which is why the corners stay square.',
        stageLabel: 'Arthroconidia',
        credit: 'Source: CDC / PHIL - Dr. William Kaplan',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=28129'
      },
      {
        src: '/visual-atlas/photos/mycology/trichosporon-blastoconidia-brightfield-cdc-phil.jpg',
        alt: 'Slide culture at 400x under bright field showing Trichosporon pseudohyphae, blastoconidia and rectangular arthroconidia together.',
        caption: 'A wider field at 400x with all three elements at once: pseudohyphae, budding blastoconidia and square arthroconidia. Producing both budded and fragmented cells is the genus feature.',
        stageLabel: 'Blastoconidia',
        credit: 'Source: CDC / PHIL - Dr. Hilliard F. Hardin',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=22955'
      }
    ],
    readoutTitle: 'Trichosporon visual anchors',
    readoutRows: [
      ['Rectangular arthroconidia', 'Trichosporon pattern', 'End-to-end fragmentation is the main clue'],
      ['Budding blastoconidia', 'Yeast-like clue', 'Buds appear with the arthroconidia, not alone'],
      ['Both forms together', 'Trichosporon anchor', 'The mix separates it from Candida and Geotrichum'],
      ['Blood, urine, or hair source', 'Clinical context', 'Significance depends on source and host; interpret per SOP']
    ],
    trapTitle: 'Not every yeast-like organism is Candida',
    trapBody: 'Trichosporon can be mistaken for Candida on a quick look, but it produces rectangular arthroconidia in addition to buds. Geotrichum makes arthroconidia without true blastoconidia, so the presence of both forms favors Trichosporon.',
    trapBullets: [
      'Do not default a yeast-like organism to Candida.',
      'Look for rectangular arthroconidia plus budding blastoconidia together.',
      'Use validated identification for clinically significant or sterile-site isolates.'
    ],
    interpretationTitle: 'Trichosporon interpretation guide',
    interpretationRows: [
      ['Arthroconidia plus blastoconidia', 'Trichosporon-compatible morphology', 'Confirm by validated yeast ID workflow'],
      ['Buds and pseudohyphae, no arthroconidia', 'Candida pattern', 'Different reproductive forms'],
      ['Arthroconidia without true buds', 'Geotrichum pattern', 'Compare for budding blastoconidia']
    ],
    takeaways: [
      'Trichosporon is a mixed-morphology card.',
      'Arthroconidia plus blastoconidia separate it from Candida and Geotrichum.',
      'Clinical significance depends on specimen source and host context.'
    ],
    remember: 'Trichosporon = rectangular arthroconidia plus budding blastoconidia.',
    divr: {
      detect: 'Wet mount or tease mount from yeast-like growth; blood, urine, or hair source',
      identify: ['Rectangular arthroconidia in chains', 'Budding blastoconidia', 'Both forms present together'],
      verify: 'Validated yeast identification workflow',
      report: 'Interpret with source, host status, and SOP guidance'
    }
  },
  {
    slug: 'dematiaceous-alternaria-curvularia',
    title: 'Alternaria vs Curvularia: Dematiaceous Conidia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual comparing two dematiaceous molds: Alternaria muriform conidia with a tapered beak versus Curvularia curved conidia with a swollen central cell.',
    boardTitle: 'Dematiaceous molds: Alternaria beaked muriform vs Curvularia curved conidia',
    boardNote: 'Both are pigmented (dematiaceous) molds with brown septate hyphae. Conidial shape separates them: Alternaria is muriform with a beak, Curvularia is curved with a larger central cell.',
    ariaLabel: 'Illustrated comparison of Alternaria muriform beaked conidia and Curvularia curved conidia with a swollen central cell',
    visualType: 'mycology-dematiaceous-panel',
    tubes: [
      {
        id: 'A',
        label: 'Alternaria',
        name: 'Muriform conidia with a beak',
        colors: { slant: '#e6e0d4', butt: '#7a6a4a', base: '#3f3320' },
        note: 'Conidia are muriform, divided by both crosswise and lengthwise septa, and taper into a beak-like extension. Chains often form in branching arrangements.'
      },
      {
        id: 'B',
        label: 'Curvularia',
        name: 'Curved conidia, swollen central cell',
        colors: { slant: '#e4ddd0', butt: '#806c48', base: '#42321c' },
        note: 'Conidia are curved by an enlarged central cell that bends the conidium. Cross septa divide it, but there are no lengthwise septa and no beak.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/alternaria-muriform-conidia-cdc-phil.jpg',
        alt: 'Lactophenol cotton blue photomicrograph of Alternaria with septate hyphae and multicellular obclavate conidia showing both transverse and longitudinal septa.',
        caption: 'Start here for the septa. Each conidium is crossed by transverse walls, and several are also divided lengthwise - that two-way division is what muriform means. The conidia at upper right show the tapered end clearly.',
        stageLabel: 'Alternaria',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=27938'
      },
      {
        src: '/visual-atlas/photos/mycology/alternaria-beaked-conidia-chain-cdc-phil.jpg',
        alt: 'Lactophenol cotton blue photomicrograph at 400x of an Alternaria branching chain of pigmented conidia, each tapering to a beak-like apex.',
        caption: 'The same organism read for shape instead. Conidia sit in a branching chain, each rounded at the base and drawn out into a beak at the tip. The pigment sits in the conidia themselves, which is what dematiaceous means.',
        stageLabel: 'Alternaria',
        credit: 'Source: CDC / PHIL - Dr. Hilliard F. Hardin',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=23084'
      },
      {
        src: '/visual-atlas/photos/mycology/curvularia-curved-conidia-conidiophore-cdc-phil.jpg',
        alt: 'Photomicrograph at 570x of Curvularia showing sympodial geniculate conidiophores bearing septate conidia, with several conidia free in the field.',
        caption: 'The whole Curvularia call in one frame at 570x. Each conidium carries three or four cross walls and one swollen, darker central cell that bends it into a curve. No lengthwise septa anywhere, and no beak.',
        stageLabel: 'Curvularia',
        credit: 'Source: CDC / PHIL',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26583'
      },
      {
        src: '/visual-atlas/photos/mycology/curvularia-conidiophore-apex-cdc-phil.jpg',
        alt: 'Photomicrograph of a Curvularia conidiophore apex with a cluster of septate conidia radiating from the tip.',
        caption: 'A closer look at where the conidia attach. The conidiophore bends at each point it produced one, leaving a knee-like zig-zag - that is what sympodial means. Set one conidium against the Alternaria frames: curved and smooth-ended, never beaked.',
        stageLabel: 'Curvularia',
        credit: 'Source: CDC / PHIL - Dr. Libero Ajello',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=27185'
      }
    ],
    readoutTitle: 'Dematiaceous comparison anchors',
    readoutRows: [
      ['Brown septate hyphae', 'Dematiaceous group', 'Pigment is visible without staining; places both in the dark-mold group'],
      ['Muriform conidia with a beak', 'Alternaria pattern', 'Crosswise and lengthwise septa plus a tapered beak'],
      ['Curved conidia, swollen central cell', 'Curvularia pattern', 'Central cell enlargement bends the conidium'],
      ['Sterile site or sinus source', 'Clinical context', 'Significance depends on source and host; interpret per SOP']
    ],
    trapTitle: 'Pigment groups them, conidial shape separates them',
    trapBody: 'Both molds are dematiaceous, so brown hyphae alone do not distinguish them. Use conidial structure: Alternaria conidia are muriform with a beak, while Curvularia conidia are curved by a swollen central cell without lengthwise septa.',
    trapBullets: [
      'Do not separate dematiaceous molds by pigment alone.',
      'Look for the beak and muriform septa of Alternaria versus the curved central cell of Curvularia.',
      'Use validated identification for clinically significant or sterile-site isolates.'
    ],
    interpretationTitle: 'Dematiaceous interpretation guide',
    interpretationRows: [
      ['Muriform beaked conidia, brown hyphae', 'Alternaria-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Curved conidia with swollen central cell', 'Curvularia-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Hyaline septate hyphae, no pigment', 'Not dematiaceous', 'Reconsider Aspergillus, Fusarium, or Scedosporium']
    ],
    takeaways: [
      'Both are dematiaceous molds with brown septate hyphae.',
      'Alternaria conidia are muriform with a beak; Curvularia conidia are curved by a swollen central cell.',
      'Clinical significance depends on specimen source and host context.'
    ],
    remember: 'Alternaria = beaked muriform conidia. Curvularia = curved conidia with a swollen central cell.',
    divr: {
      detect: 'Culture tease mount or tape prep showing pigmented mold; sinus or sterile site source',
      identify: ['Brown septate hyphae', 'Alternaria: muriform beaked conidia', 'Curvularia: curved conidia with swollen central cell'],
      verify: 'Validated mold identification workflow',
      report: 'Interpret with source, host status, and SOP guidance'
    }
  },
  {
    slug: 'sclerotic-bodies-chromo-vs-phaeo',
    title: 'Sclerotic Bodies: Chromoblastomycosis vs Phaeohyphomycosis',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual contrasting muriform sclerotic bodies in tissue with dematiaceous septate hyphae, the split that separates chromoblastomycosis from phaeohyphomycosis.',
    boardTitle: 'Dematiaceous tissue forms: sclerotic bodies vs pigmented septate hyphae',
    boardNote: 'Many dematiaceous molds look alike in culture. The tissue form is what splits the disease: clustered muriform sclerotic bodies point to chromoblastomycosis, while pigmented septate hyphae point to phaeohyphomycosis.',
    ariaLabel: 'Illustrated comparison of clustered brown muriform sclerotic bodies and pigmented septate hyphae with budding yeast',
    visualType: 'mycology-sclerotic-bodies',
    tubes: [
      {
        id: 'A',
        label: 'Sclerotic bodies',
        name: 'Clustered muriform brown cells',
        colors: { slant: '#e7ddcf', butt: '#8a5a3a', base: '#4a2a18' },
        note: 'Thick-walled brown cells in clusters, divided by septa in more than one plane (muriform). Often called copper pennies. This tissue form defines chromoblastomycosis.'
      },
      {
        id: 'B',
        label: 'Pigmented hyphae',
        name: 'Dematiaceous septate hyphae',
        colors: { slant: '#e2dccd', butt: '#6f5e40', base: '#38301c' },
        note: 'Brown septate hyphae, sometimes with budding yeast forms. Pigmented hyphae in tissue point to phaeohyphomycosis rather than chromoblastomycosis.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/sclerotic-bodies-medlar-tissue-cdc-phil.jpg',
        alt: 'Three pigmented thick-walled sclerotic bodies in tissue from a case of human chromoblastomycosis at 1125x.',
        caption: 'Tissue at 1125x, and the cluster in the centre is the finding: thick-walled brown cells dividing by splitting across the middle rather than budding. Medlar bodies, and they mean chromoblastomycosis whichever species caused it.',
        stageLabel: 'Sclerotic bodies',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=28111'
      },
      {
        src: '/visual-atlas/photos/mycology/dematiaceous-pigmented-hyphae-brain-cdc-phil.jpg',
        alt: 'Brain tissue section with darkly stained septate filamentous hyphae of Cladophialophora bantiana.',
        caption: 'The other half of the distinction. Brain tissue showing dark septate hyphae rather than round sclerotic cells - that is phaeohyphomycosis, and it is a different disease from the one above even when the same group of fungi causes it.',
        stageLabel: 'Pigmented hyphae',
        credit: 'Source: CDC / PHIL - Dr. Libero Ajello',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24679'
      }
    ],
    readoutTitle: 'Tissue-form anchors',
    readoutRows: [
      ['Clustered muriform brown cells', 'Sclerotic bodies', 'Septa in two planes; copper-penny look defines chromoblastomycosis'],
      ['Brown septate hyphae in tissue', 'Phaeohyphomycosis form', 'Pigmented hyphae, sometimes with yeast forms'],
      ['Visible brown pigment without stain', 'Dematiaceous group', 'Pigment is present on H&E and on Fontana-Masson'],
      ['Subcutaneous or sinus source', 'Clinical context', 'Significance depends on source and host; interpret per SOP']
    ],
    trapTitle: 'The tissue form decides the disease name, not the genus',
    trapBody: 'Several genera can cause either disease. Do not assign chromoblastomycosis from culture alone. The defining feature is the tissue form: muriform sclerotic bodies for chromoblastomycosis, pigmented septate hyphae for phaeohyphomycosis.',
    trapBullets: [
      'Do not call chromoblastomycosis without sclerotic bodies in tissue.',
      'Fontana-Masson can confirm melanin when pigment is faint.',
      'Correlate tissue form with culture identification and clinical source.'
    ],
    interpretationTitle: 'Tissue-form interpretation guide',
    interpretationRows: [
      ['Muriform sclerotic bodies in tissue', 'Chromoblastomycosis', 'Correlate with culture; report tissue form per SOP'],
      ['Pigmented septate hyphae or yeast in tissue', 'Phaeohyphomycosis', 'Correlate with culture and clinical source'],
      ['Faint or absent visible pigment', 'Confirm melanin', 'Fontana-Masson stain supports a dematiaceous process']
    ],
    takeaways: [
      'Tissue form, not genus, separates chromoblastomycosis from phaeohyphomycosis.',
      'Sclerotic bodies are clustered, muriform, and thick-walled.',
      'Fontana-Masson confirms melanin when pigment is hard to see.'
    ],
    remember: 'Sclerotic bodies = chromoblastomycosis. Pigmented hyphae = phaeohyphomycosis.',
    divr: {
      detect: 'Tissue section, KOH of crust or biopsy, or culture with Fontana-Masson',
      identify: ['Muriform sclerotic bodies for chromoblastomycosis', 'Pigmented septate hyphae for phaeohyphomycosis', 'Melanin confirmed by Fontana-Masson'],
      verify: 'Correlate tissue form with culture identification',
      report: 'Report tissue form and correlate with source and SOP'
    }
  },
  {
    slug: 'bipolaris-exserohilum-poroconidia',
    title: 'Bipolaris vs Exserohilum: Poroconidia and Hilum',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual comparing two dematiaceous molds with multicelled poroconidia on geniculate conidiophores, separated by the protruding hilum of Exserohilum.',
    boardTitle: 'Poroconidia molds: Bipolaris flat hilum vs Exserohilum protruding hilum',
    boardNote: 'Both form multicelled poroconidia on a bent, zig-zag (geniculate) conidiophore. The separator is the hilum: Bipolaris has a slightly flattened scar, Exserohilum has a strongly protruding hilum.',
    ariaLabel: 'Illustrated comparison of Bipolaris poroconidia with a flat hilum and Exserohilum poroconidia with a protruding hilum on geniculate conidiophores',
    visualType: 'mycology-bipolaris-exserohilum',
    tubes: [
      {
        id: 'A',
        label: 'Bipolaris',
        name: 'Poroconidia, flat hilum',
        colors: { slant: '#e6dccc', butt: '#7e6442', base: '#3f3018' },
        note: 'Multicelled oblong poroconidia borne sympodially on a geniculate conidiophore. The hilum is only slightly flattened and does not strongly protrude.'
      },
      {
        id: 'B',
        label: 'Exserohilum',
        name: 'Poroconidia, protruding hilum',
        colors: { slant: '#e3d9c8', butt: '#856640', base: '#432f16' },
        note: 'Elongated multicelled poroconidia with a strongly protruding hilum at the base. The projecting hilum is the main separator from Bipolaris.'
      }
    ],
    readoutTitle: 'Poroconidia comparison anchors',
    readoutRows: [
      ['Geniculate (zig-zag) conidiophore', 'Poroconidia group', 'Sympodial growth bends the conidiophore at each scar'],
      ['Oblong poroconidia, flat hilum', 'Bipolaris pattern', 'Hilum slightly flattened, not projecting'],
      ['Elongated conidia, protruding hilum', 'Exserohilum pattern', 'Projecting hilum is the key separator'],
      ['Sinus or subcutaneous source', 'Clinical context', 'Significance depends on source and host; interpret per SOP']
    ],
    trapTitle: 'Both make poroconidia; the hilum separates them',
    trapBody: 'Bipolaris, Exserohilum, and Drechslera all form multicelled poroconidia on geniculate conidiophores. Use the hilum: a flat scar favors Bipolaris, a strongly protruding hilum favors Exserohilum. Drechslera shows few conidia and is rare in clinical work.',
    trapBullets: [
      'Do not separate these by conidiophore shape alone.',
      'Examine the hilum at the conidial base before deciding.',
      'Use validated identification for clinically significant or sterile-site isolates.'
    ],
    interpretationTitle: 'Poroconidia interpretation guide',
    interpretationRows: [
      ['Oblong poroconidia, flat hilum', 'Bipolaris-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Elongated poroconidia, protruding hilum', 'Exserohilum-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Muriform conidia with beak', 'Alternaria pattern', 'Different conidial structure']
    ],
    takeaways: [
      'Bipolaris and Exserohilum are hilum-shape cards.',
      'A protruding hilum points to Exserohilum; a flat hilum points to Bipolaris.',
      'Clinical significance depends on specimen source and host context.'
    ],
    remember: 'Bipolaris = flat hilum. Exserohilum = protruding hilum. Both = geniculate poroconidia.',
    divr: {
      detect: 'Culture tease mount or tape prep showing pigmented mold; sinus or sterile site source',
      identify: ['Geniculate conidiophore with poroconidia', 'Bipolaris: flat hilum', 'Exserohilum: protruding hilum'],
      verify: 'Validated mold identification workflow',
      report: 'Interpret with source, host status, and SOP guidance'
    }
  },
  {
    slug: 'cladosporium-shield-cells',
    title: 'Cladosporium: Shield Cells and Fragile Chains',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing Cladosporium: erect branching conidiophores with shield-shaped cells and fragile chains of elliptical dematiaceous blastoconidia.',
    boardTitle: 'Cladosporium: shield cells and easily dislodged conidial chains',
    boardNote: 'Cladosporium is a slow-growing dematiaceous mold. The anchors are shield-shaped cells at branch points and fragile branching chains of dark elliptical conidia that dislodge easily during mounting.',
    ariaLabel: 'Illustrated Cladosporium showing erect branching conidiophores with shield cells and chains of elliptical dematiaceous conidia',
    visualType: 'mycology-cladosporium',
    tubes: [
      {
        id: 'A',
        label: 'Shield cells',
        name: 'Branch-point cells with two scars',
        colors: { slant: '#dfe2cf', butt: '#5e6b40', base: '#2f3a1c' },
        note: 'Shield-shaped cells sit at branch points and bear two or more dark scars where conidia attach. These cells anchor the branching chains.'
      },
      {
        id: 'B',
        label: 'Conidial chains',
        name: 'Fragile branching chains',
        colors: { slant: '#dee1cd', butt: '#67703f', base: '#34391a' },
        note: 'Elliptical dark conidia form branching chains that break apart easily during mount preparation. Intact chains are best seen on a tape prep.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/cladosporium-shield-cells-chains-cdc-phil.jpg',
        alt: 'Cladosporium slide culture at 970x showing a conidiophore branching into chains of conidia.',
        caption: 'At 970x, trace a chain back to where it branches. The cell sitting at each branch point is a shield cell, carrying scars where two chains left it. The chains break apart easily, so expect loose conidia everywhere in the field.',
        stageLabel: 'Shield cells',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26386'
      }
    ],
    readoutTitle: 'Cladosporium visual anchors',
    readoutRows: [
      ['Shield cells at branch points', 'Cladosporium pattern', 'Two or more dark attachment scars per cell'],
      ['Branching chains of conidia', 'Acropetal chain clue', 'Chains build outward and branch'],
      ['Chains dislodge during mounting', 'Fragility clue', 'Tape prep preserves intact chains better than a tease mount'],
      ['Skin, sinus, or environmental source', 'Clinical context', 'Often a contaminant; interpret with source and host per SOP']
    ],
    trapTitle: 'Fragile chains break, so absence of long chains is not exclusion',
    trapBody: 'Cladosporium conidial chains fall apart easily when slides are made, leaving scattered conidia that can be misread. Look for shield cells and dark attachment scars, and use a tape prep to keep chains intact.',
    trapBullets: [
      'Do not exclude Cladosporium just because chains look broken.',
      'Look for shield cells and dark hila as confirmatory clues.',
      'Distinguish a likely contaminant from a true pathogen using source and host context.'
    ],
    interpretationTitle: 'Cladosporium interpretation guide',
    interpretationRows: [
      ['Shield cells with branching dark chains', 'Cladosporium-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Collarette phialides with conidial clusters', 'Phialophora pattern', 'Different conidiogenous structure'],
      ['Mixed sporulation with denticles', 'Fonsecaea pattern', 'Compare chromoblastomycosis agents']
    ],
    takeaways: [
      'Cladosporium is a shield-cell card.',
      'Shield cells and fragile branching chains are the anchors.',
      'Tape prep preserves the chains that tease mounts tend to break.'
    ],
    remember: 'Cladosporium = shield cells plus fragile branching chains of dark conidia.',
    divr: {
      detect: 'Tape prep or culture tease mount of a slow-growing pigmented mold',
      identify: ['Shield cells with dark attachment scars', 'Branching chains of elliptical conidia', 'Chains fragile during mounting'],
      verify: 'Validated mold identification workflow',
      report: 'Interpret with source, host status, and SOP guidance'
    }
  },
  {
    slug: 'chromoblastomycosis-agents',
    title: 'Chromoblastomycosis Agents: Sporulation Types',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual comparing how three chromoblastomycosis agents sporulate: Phialophora collarette phialides, Fonsecaea mixed denticulate types, and Cladophialophora long fragile chains.',
    boardTitle: 'Chromoblastomycosis agents: collarette, mixed denticulate, and long chains',
    boardNote: 'These agents share sclerotic bodies in tissue but differ in culture sporulation. Phialophora makes collarette phialides, Fonsecaea shows mixed denticulate sporulation, and Cladophialophora forms long fragile conidial chains.',
    ariaLabel: 'Illustrated comparison of Phialophora collarette phialides, Fonsecaea denticulate sporulation, and Cladophialophora long conidial chains',
    visualType: 'mycology-chromo-agents',
    tubes: [
      {
        id: 'A',
        label: 'Phialophora',
        name: 'Collarette phialides',
        colors: { slant: '#e0ddce', butt: '#6a5d40', base: '#352d1a' },
        note: 'Flask or cup-shaped phialides with a distinct saucer-like collarette. Oval conidia are produced through the apical pore and cluster near the opening.'
      },
      {
        id: 'B',
        label: 'Fonsecaea',
        name: 'Mixed denticulate sporulation',
        colors: { slant: '#ded9c9', butt: '#6f5b3a', base: '#382c16' },
        note: 'Mixed sporulation: single-celled conidia arise on short denticles around the conidiophore, with truncated short chains and some collarette types also present.'
      },
      {
        id: 'C',
        label: 'Cladophialophora',
        name: 'Long fragile conidial chains',
        colors: { slant: '#dde0cc', butt: '#5f6b3c', base: '#303a1a' },
        note: 'Long, sparsely branched, fragile chains of elliptical conidia without prominent shield cells. Chains break apart easily during mount preparation.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/phialophora-collarette-phialide-cdc-phil.jpg',
        alt: 'Phialophora verrucosa at 1960x with septate hyphae and clumps of mucilaginous conidia gathered at the tip of a flask-shaped phialide.',
        caption: 'At 1960x, flask-shaped phialides with conidia balled up at the mouth. The conidia are held in mucilage so they stay put instead of forming chains, and the flared collarette at the opening is the feature to find.',
        stageLabel: 'Phialophora',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=27787'
      },
      {
        src: '/visual-atlas/photos/mycology/fonsecaea-shield-cell-chains-cdc-phil.jpg',
        alt: 'Fonsecaea pedrosoi at 1550x, where shield-shaped primary conidia give rise to branching chains of secondary conidia.',
        caption: 'Fonsecaea at 1550x runs several sporulation types at once, which is the genus feature. Here it is the Cladosporium type: shield-shaped primary cells throwing short branching chains.',
        stageLabel: 'Fonsecaea',
        credit: 'Source: CDC / PHIL - Dr. Libero Ajello',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=25144'
      },
      {
        src: '/visual-atlas/photos/mycology/cladophialophora-wavy-conidial-chains-cdc-phil.jpg',
        alt: 'Cladophialophora bantiana at 475x with long wavy branching chains of conidia.',
        caption: 'Long, sparsely branched, distinctly wavy chains at 475x. Much longer than the Fonsecaea chains above and far more fragile - the chains are usually broken by the time the mount reaches the scope.',
        stageLabel: 'Cladophialophora',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=29188'
      }
    ],
    readoutTitle: 'Chromoblastomycosis sporulation anchors',
    readoutRows: [
      ['Collarette phialides', 'Phialophora type', 'Saucer-like collarette with conidia at the apical pore'],
      ['Denticulate mixed sporulation', 'Fonsecaea type', 'Conidia on short denticles around the conidiophore'],
      ['Long fragile conidial chains', 'Cladophialophora type', 'Sparsely branched chains, no prominent shield cells'],
      ['Sclerotic bodies in tissue', 'Shared tissue form', 'All three produce muriform sclerotic bodies in tissue']
    ],
    trapTitle: 'Tissue form is shared, so culture sporulation separates the agents',
    trapBody: 'All three produce sclerotic bodies in tissue, so the tissue form cannot name the genus. Use culture sporulation: collarette phialides for Phialophora, mixed denticulate types for Fonsecaea, and long fragile chains for Cladophialophora.',
    trapBullets: [
      'Do not name the genus from sclerotic bodies alone.',
      'Read the culture sporulation type carefully; mixed types favor Fonsecaea.',
      'Use validated identification for clinically significant isolates.'
    ],
    interpretationTitle: 'Chromoblastomycosis agent interpretation guide',
    interpretationRows: [
      ['Collarette phialides with conidial clusters', 'Phialophora-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Mixed denticulate sporulation', 'Fonsecaea-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Long fragile conidial chains', 'Cladophialophora-compatible morphology', 'Confirm by validated mold ID workflow']
    ],
    takeaways: [
      'The agents share sclerotic bodies in tissue but differ in culture sporulation.',
      'Collarette, denticulate, and long-chain patterns separate the three genera.',
      'Mixed sporulation is a useful clue toward Fonsecaea.'
    ],
    remember: 'Phialophora collarette, Fonsecaea denticulate mix, Cladophialophora long chains; all = sclerotic bodies in tissue.',
    divr: {
      detect: 'Culture tease mount or slide culture of a slow-growing pigmented mold',
      identify: ['Phialophora: collarette phialides', 'Fonsecaea: mixed denticulate sporulation', 'Cladophialophora: long fragile chains'],
      verify: 'Validated mold identification workflow',
      report: 'Correlate with sclerotic bodies in tissue and SOP guidance'
    }
  },
  {
    slug: 'exophiala-black-yeast',
    title: 'Exophiala / Hortaea: Black Yeast to Annellophores',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual for recognizing black yeast morphology: early annellidic budding yeast cells maturing to tapered tube-like annellophores in Exophiala and Hortaea.',
    boardTitle: 'Black yeast: annellidic budding maturing to tapered annellophores',
    boardNote: 'Exophiala and related black yeasts start as dark budding yeast cells that reproduce by annellides, then mature into hyphae bearing tapered tube-like annellophores. The two-stage change is the teaching anchor.',
    ariaLabel: 'Illustrated black yeast showing early dark budding yeast cells and mature septate hyphae with tapered tube-like annellophores',
    visualType: 'mycology-exophiala',
    tubes: [
      {
        id: 'A',
        label: 'Young culture',
        name: 'Dark annellidic budding yeast',
        colors: { slant: '#ddd8c8', butt: '#5a4d36', base: '#2c2414' },
        note: 'Early growth shows dark yeast-like cells that bud by annellides rather than simple blastoconidia. Colonies are shiny and black at this stage.'
      },
      {
        id: 'B',
        label: 'Mature culture',
        name: 'Tapered tube-like annellophores',
        colors: { slant: '#dad6c6', butt: '#5f5238', base: '#2f2616' },
        note: 'With age, septate hyphae form annellophores that taper to a narrow tip. Clusters of oval to round conidia gather at and below the tip.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/exophiala-annellides-conidia-cdc-phil.jpg',
        alt: 'Exophiala jeanselmei slide culture at 970x with hyphal swellings and annellides bearing clusters of ellipsoidal conidia.',
        caption: 'Slide culture at 970x. The conidia gather in loose balls at the tips of tapered conidiogenous cells rather than in chains, and the hyphae carry swellings along their length.',
        stageLabel: 'Mature culture',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=23776'
      },
      {
        src: '/visual-atlas/photos/mycology/exophiala-peg-conidiogenous-cells-cdc-phil.jpg',
        alt: 'Exophiala jeanselmei at 970x with short peg-like conidiogenous cells bearing clusters of elongated cigar-shaped conidia on vacuolated septate hyphae.',
        caption: 'A second mount of the same organism. Here the conidiogenous cells are short pegs rather than long tubes - the same structure at a different stage, which is why one mount is never enough to call this genus.',
        stageLabel: 'Mature culture',
        credit: 'Source: CDC / PHIL - Dr. Hilliard F. Hardin',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=23413'
      }
    ],
    readoutTitle: 'Black yeast visual anchors',
    readoutRows: [
      ['Dark budding yeast in young culture', 'Annellidic yeast clue', 'Reproduces by annellides; shiny black colony'],
      ['Tapered tube-like annellophores', 'Mature Exophiala clue', 'Narrowing tip with conidia clustered at the apex'],
      ['Shift from yeast to hyphae with age', 'Two-stage pattern', 'Young yeast matures into a mold-like culture'],
      ['Subcutaneous or skin source', 'Clinical context', 'Hortaea werneckii causes tinea nigra; interpret per SOP']
    ],
    trapTitle: 'Early black yeast can read as a simple budding yeast',
    trapBody: 'A young black yeast culture can resemble an ordinary budding yeast. Watch the culture mature: the appearance of tapered annellophores and septate hyphae confirms a dematiaceous black yeast rather than Candida or Cryptococcus.',
    trapBullets: [
      'Do not stop at budding yeast in a young dark culture.',
      'Let the culture mature to reveal annellophores and hyphae.',
      'Use validated identification for clinically significant isolates.'
    ],
    interpretationTitle: 'Black yeast interpretation guide',
    interpretationRows: [
      ['Dark budding yeast maturing to annellophores', 'Exophiala-compatible morphology', 'Confirm by validated mold ID workflow'],
      ['Tinea nigra with brown hyphae and yeast', 'Hortaea werneckii pattern', 'Correlate with superficial skin source'],
      ['Pale budding yeast, no pigment', 'Not a black yeast', 'Reconsider Candida or Cryptococcus']
    ],
    takeaways: [
      'Black yeasts shift from dark budding yeast to annellophore-bearing hyphae.',
      'Annellides and tapered annellophores separate them from Candida and Cryptococcus.',
      'Hortaea werneckii is the tinea nigra agent in this group.'
    ],
    remember: 'Black yeast = dark annellidic buds maturing to tapered annellophores.',
    divr: {
      detect: 'Culture tease mount over time; KOH of superficial skin for tinea nigra',
      identify: ['Dark annellidic budding yeast in young culture', 'Tapered tube-like annellophores at maturity', 'Pigmented septate hyphae'],
      verify: 'Validated mold identification workflow',
      report: 'Interpret with source, host status, and SOP guidance'
    }
  },
  {
    slug: 'aspergillus-species-comparison',
    title: 'Aspergillus Species: Conidial Head Comparison',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visual comparing Aspergillus conidial heads: fumigatus compact columnar, niger biseriate radiate, flavus variable, and terreus with accessory aleurioconidia.',
    searchTitle: 'Aspergillus: Conidial Heads of fumigatus, flavus, niger',
    searchDescription:
      'A. fumigatus has a compact uniseriate columnar head. A. niger is a biseriate radiate sphere with black conidia; A. flavus is yellow-green with a rough stalk.',
    boardTitle: 'Aspergillus comparison: head shape and seriation across four species',
    boardNote: 'These four share septate acute-angle hyphae. Separate them by conidial head shape and seriation, not by hyphae. Keep species claims tied to culture morphology and validated workflow.',
    ariaLabel: 'Illustrated comparison of Aspergillus fumigatus, niger, flavus, and terreus conidial heads',
    visualType: 'mycology-aspergillus-comparison',
    tubes: [
      {
        id: 'A',
        label: 'A. fumigatus',
        name: 'Compact columnar, uniseriate',
        colors: { slant: '#d9ece8', butt: '#5c8a72', base: '#24443a' },
        note: 'Compact columnar head with phialides over the upper vesicle only (uniseriate). Conidia column points upward. Tolerates higher temperatures.'
      },
      {
        id: 'B',
        label: 'A. niger',
        name: 'Radiate biseriate, dark conidia',
        colors: { slant: '#e0dccf', butt: '#6a6048', base: '#33291a' },
        note: 'Look for a large radiate conidial head with dark conidia and biseriate structures around the vesicle.'
      },
      {
        id: 'C',
        label: 'A. flavus',
        name: 'Radiate, variable seriation, rough stalk',
        colors: { slant: '#e6e2cd', butt: '#8a8048', base: '#4a4018' },
        note: 'Radiate head that may be uniseriate, biseriate, or both. Conidiophore wall is rough. Colonies are often yellow-green.'
      },
      {
        id: 'D',
        label: 'A. terreus',
        name: 'Compact biseriate, aleurioconidia',
        colors: { slant: '#e7ddd0', butt: '#9a7c54', base: '#56381c' },
        note: 'Small compact columnar biseriate head, plus accessory aleurioconidia borne singly on the hyphae. The accessory conidia are the terreus clue.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/aspergillus-fumigatus-conidial-head-cdc-phil.jpg',
        alt: 'Aspergillus fumigatus conidial head at 1125x with a single row of phialides on the vesicle and columnar chains of conidia.',
        caption: 'Start here. One row of phialides on the vesicle, chains sweeping upward in a narrow column, smooth stalk. Every other species on this card is read against it.',
        stageLabel: 'A. fumigatus',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24973'
      },
      {
        src: '/visual-atlas/photos/mycology/aspergillus-niger-conidial-head-cdc-phil.jpg',
        alt: 'Aspergillus niger conidial head attached to its conidiophore, large, globose and dark brown with conidia radiating in all directions.',
        caption: 'A complete sphere rather than a column - conidia radiate out on every side, and they are dark enough to see without any stain. Radiate and black is the whole call.',
        stageLabel: 'A. niger',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=3965'
      },
      {
        src: '/visual-atlas/photos/mycology/aspergillus-flavus-rough-stipe-head-cdc-phil.jpg',
        alt: 'Aspergillus flavus at 258x with a rough-textured conidiophore stipe running to the edge of a conidial head.',
        caption: 'The head itself sits at the frame edge here, so read the stalk instead: its wall is visibly rough and pitted, where fumigatus is smooth. That roughness is the feature, and it is the one PHIL shows well for this species.',
        stageLabel: 'A. flavus',
        credit: 'Source: CDC / PHIL - Dr. Libero Ajello',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=25203'
      },
      {
        src: '/visual-atlas/photos/mycology/aspergillus-terreus-columnar-head-cdc-phil.jpg',
        alt: 'Aspergillus terreus conidial heads showing compact columnar biseriate arrangement with long chains of spherical conidia on smooth-walled stalks.',
        caption: 'Several heads at once, each a tight compact column. Two rows of cells sit between vesicle and conidia rather than one, which is what biseriate means - compare the single row on the fumigatus frame.',
        stageLabel: 'A. terreus',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=19340'
      }
    ],
    readoutTitle: 'Aspergillus comparison anchors',
    readoutRows: [
      ['Compact columnar, uniseriate', 'A. fumigatus pattern', 'Phialides on the upper vesicle only; thermotolerant'],
      ['Radiate biseriate, dark conidia', 'A. niger pattern', 'Full sphere head; black colonies'],
      ['Radiate, variable seriation, rough stalk', 'A. flavus pattern', 'Uni- or biseriate; yellow-green colonies'],
      ['Compact biseriate plus aleurioconidia', 'A. terreus pattern', 'Accessory hyphal conidia are the key separator']
    ],
    trapTitle: 'Hyphae are shared; the head tells the species group',
    trapBody: 'All four show septate acute-angle hyphae, so hyphae cannot separate them. Use head shape, seriation, conidiophore wall, and accessory structures, and keep species-level claims tied to culture morphology and validated workflow.',
    trapBullets: [
      'Do not separate Aspergillus species by hyphae alone.',
      'Note seriation (uniseriate vs biseriate) and head shape together.',
      'Confirm atypical or clinically significant isolates with MALDI or sequencing.'
    ],
    interpretationTitle: 'Aspergillus comparison interpretation guide',
    interpretationRows: [
      ['Compact columnar uniseriate head', 'A. fumigatus group', 'Confirm with culture morphology and validated workflow'],
      ['Radiate biseriate head, dark conidia', 'A. niger group', 'Correlate with black colony color'],
      ['Radiate variable head, rough stalk', 'A. flavus group', 'Correlate with yellow-green colony color'],
      ['Compact biseriate head plus aleurioconidia', 'A. terreus group', 'Look for accessory hyphal conidia']
    ],
    takeaways: [
      'Aspergillus species share hyphae but differ in conidial head structure.',
      'Track head shape, seriation, stalk texture, and accessory conidia together.',
      'Keep species-level identification tied to culture morphology and validated methods.'
    ],
    remember: 'fumigatus compact columnar, niger radiate dark, flavus rough variable, terreus aleurioconidia.',
    divr: {
      detect: 'Culture tease mount from a hyaline mold with septate acute-angle hyphae',
      identify: ['Head shape and seriation', 'Conidiophore wall texture', 'Colony color and accessory aleurioconidia'],
      verify: 'Culture morphology plus validated mold ID workflow',
      report: 'Use SOP-approved species-group language; confirm atypical isolates'
    }
  },
  {
    slug: 'viral-cytopathic-effect-panel',
    title: 'Viral Cytopathic Effect: Culture Pattern Panel',
    eyebrow: 'Visual Atlas / Virology',
    summary: 'Original bench-card visual for reviewing common cytopathic effect patterns in viral culture: rounding, syncytia, plaques, and inclusion-like change.',
    boardTitle: 'Viral CPE panel: read the cell monolayer pattern',
    boardNote: 'CPE is a pattern screen, not a final identification by itself. Read the distribution, cell shape, timing, and confirm with the laboratory algorithm.',
    ariaLabel: 'Illustrated viral cytopathic effect panel showing rounding, syncytia, plaques, and inclusion-like change',
    visualType: 'virology-cpe-panel',
    tubes: [
      {
        id: 'A',
        label: 'Rounding',
        name: 'Cells round up and detach',
        colors: { slant: '#eaf4f5', butt: '#78aeb7', base: '#245c69' },
        note: 'Monolayer cells become swollen, rounded, and refractile. Note timing and cell line, then confirm by method-specific testing.'
      },
      {
        id: 'B',
        label: 'Syncytia',
        name: 'Fused cells with shared cytoplasm',
        colors: { slant: '#eef1e6', butt: '#8cae7a', base: '#3f6b4f' },
        note: 'Multinucleated fused cells suggest a syncytial pattern. Use this as a visual clue, not a standalone organism call.'
      },
      {
        id: 'C',
        label: 'Plaques',
        name: 'Focal clearing in a monolayer',
        colors: { slant: '#f5eee3', butt: '#c9a26a', base: '#7a5530' },
        note: 'Discrete cleared foci show localized cell destruction. Plaque size and tempo can help organize the workup.'
      },
      {
        id: 'D',
        label: 'Inclusion-like',
        name: 'Altered nuclei or cytoplasm',
        colors: { slant: '#f4e9ee', butt: '#c27d99', base: '#74415a' },
        note: 'Dense nuclear or cytoplasmic changes can be a useful review anchor. Confirm with stain, antigen, molecular, or SOP-directed methods.'
      }
    ],
    readoutTitle: 'What to look for in viral culture',
    readoutRows: [
      ['Rounded refractile cells', 'General CPE pattern', 'Record cell line, timing, and distribution'],
      ['Multinucleated fused cells', 'Syncytial pattern', 'Think fusion pattern, then confirm by workflow'],
      ['Clear foci in monolayer', 'Plaque pattern', 'Localized lysis helps organize the read'],
      ['Nuclear or cytoplasmic change', 'Inclusion-like pattern', 'Use as an anchor, not a final ID']
    ],
    trapTitle: 'CPE points the workup, but it does not finish it',
    trapBody: 'Different viruses and cell lines can produce overlapping patterns. The safest study habit is to describe the pattern first, then connect it to the confirmatory method used by the lab.',
    trapBullets: [
      'Document timing and cell line with the morphology.',
      'Avoid naming a virus from CPE alone.',
      'Use antigen, stain, molecular, or validated culture confirmation as directed.'
    ],
    interpretationTitle: 'Viral CPE study interpretation guide',
    interpretationRows: [
      ['Diffuse rounding', 'CPE present', 'Continue with lab confirmation pathway'],
      ['Syncytia', 'Fusion-type CPE', 'Correlate with respiratory or herpesvirus-style algorithms'],
      ['Focal plaques', 'Localized lytic effect', 'Correlate with culture system and timing'],
      ['No CPE', 'No visible change at that read', 'Does not exclude virus if method sensitivity or timing is limited']
    ],
    takeaways: [
      'Start by describing the cell pattern before naming anything.',
      'Timing, cell line, and distribution matter.',
      'CPE is a screening clue that needs confirmation.'
    ],
    remember: 'CPE is the monolayer speaking. Describe it first, then confirm it.',
    divr: {
      detect: 'Cell culture monolayer with visible change',
      identify: ['Rounding', 'Syncytia', 'Plaques', 'Inclusion-like change'],
      verify: 'Confirm with validated stain, antigen, culture, or molecular workflow',
      report: 'Use SOP-approved result language'
    }
  },
  {
    slug: 'herpesvirus-cpe',
    title: 'Herpesvirus-Style CPE: Multinucleation and Molding',
    eyebrow: 'Visual Atlas / Virology',
    summary: 'Original bench-card visual for reviewing herpesvirus-style cytopathic effect, including multinucleation, nuclear molding, and marginated chromatin.',
    boardTitle: 'Herpesvirus-style CPE: the three M pattern',
    boardNote: 'For study purposes, group the pattern as multinucleation, molding, and margination. Confirm by the method used in the laboratory.',
    ariaLabel: 'Illustrated herpesvirus cytopathic effect showing multinucleated cells, nuclear molding, and marginated chromatin',
    visualType: 'virology-herpesvirus-cpe',
    tubes: [
      {
        id: 'A',
        label: 'Multinucleation',
        name: 'Several nuclei in one enlarged cell',
        colors: { slant: '#eef3f6', butt: '#91b7c2', base: '#285f72' },
        note: 'Fused enlarged cell with several nuclei. This is the easiest first anchor when reviewing herpesvirus-style CPE.'
      },
      {
        id: 'B',
        label: 'Molding',
        name: 'Nuclei press into each other',
        colors: { slant: '#f3eee6', butt: '#c5a171', base: '#765331' },
        note: 'Adjacent nuclei look crowded or shaped by contact. Read together with multinucleation and chromatin pattern.'
      },
      {
        id: 'C',
        label: 'Margination',
        name: 'Chromatin pushed to nuclear edge',
        colors: { slant: '#f5e8ec', butt: '#c9859a', base: '#743f57' },
        note: 'Chromatin appears rimmed at the nuclear membrane. In real work, confirm with stain, antigen, or molecular method.'
      }
    ],
    readoutTitle: 'Three M review anchors',
    readoutRows: [
      ['Multiple nuclei in one cell', 'Multinucleation', 'Fusion-type viral effect'],
      ['Nuclei press together', 'Molding', 'Crowded molded nuclear contours'],
      ['Rimmed chromatin', 'Margination', 'Chromatin pushed toward the edge']
    ],
    trapTitle: 'Do not turn the mnemonic into a diagnosis',
    trapBody: 'The three M pattern helps students recognize herpesvirus-style CPE, but the lab still relies on validated confirmation and specimen context.',
    trapBullets: [
      'Use the pattern as a visual recognition anchor.',
      'Confirm with the method in use, such as DFA, culture confirmation, or NAAT.',
      'Separate morphology review from clinical management.'
    ],
    interpretationTitle: 'Herpesvirus-style CPE guide',
    interpretationRows: [
      ['Multinucleation plus molding', 'Herpesvirus-style pattern', 'Confirm through validated workflow'],
      ['Single feature only', 'Incomplete pattern', 'Correlate with specimen and test method'],
      ['No visible CPE', 'No morphologic clue', 'Does not rule out infection in molecular-first workflows']
    ],
    takeaways: [
      'Use the three M pattern: multinucleation, molding, margination.',
      'Morphology helps recognition but confirmation carries the result.',
      'Keep wording tied to the method, not a visual guess.'
    ],
    remember: 'Herpesvirus-style CPE is a three M study pattern.',
    divr: {
      detect: 'Cell culture or cytology material with viral-type cell changes',
      identify: ['Multinucleation', 'Molding', 'Margination'],
      verify: 'Confirm with validated viral testing workflow',
      report: 'Report according to assay and SOP language'
    }
  },
  {
    slug: 'cmv-owl-eye-inclusion',
    title: 'CMV Inclusion Pattern: Owl-Eye Study Card',
    eyebrow: 'Visual Atlas / Virology',
    summary: 'Original bench-card visual for recognizing the classic cytomegalovirus inclusion pattern as a morphology review anchor.',
    searchTitle: 'Owl\'s Eye Inclusion: The Classic CMV Pattern',
    searchDescription:
      'A markedly enlarged cell holding one large intranuclear inclusion with a dense center and a pale halo. That combination is the cytomegalovirus owl\'s eye.',
    boardTitle: 'CMV inclusion pattern: enlarged cell with owl-eye nucleus',
    boardNote: 'The study pattern is cytomegaly plus a large intranuclear inclusion and a surrounding halo. Use morphology as an anchor, not a complete result.',
    ariaLabel: 'Illustrated CMV owl-eye inclusion pattern with enlarged cell, intranuclear inclusion, and clear halo',
    visualType: 'virology-cmv-inclusion',
    tubes: [
      {
        id: 'A',
        label: 'Cytomegaly',
        name: 'Enlarged infected cell',
        colors: { slant: '#eef2f3', butt: '#8fb0ba', base: '#2d5c6a' },
        note: 'The cell is larger than its neighbors. Enlarged cell size sets up the CMV morphology clue.'
      },
      {
        id: 'B',
        label: 'Owl-eye',
        name: 'Dense intranuclear inclusion with halo',
        colors: { slant: '#f3e8ed', butt: '#ba7b96', base: '#6e3d55' },
        note: 'Large central intranuclear inclusion with a pale halo. Treat as a classic morphology anchor requiring method-based correlation.'
      }
    ],
    readoutTitle: 'CMV morphology anchors',
    readoutRows: [
      ['Enlarged cell', 'Cytomegaly', 'Cell size stands out from background cells'],
      ['Large intranuclear inclusion', 'Owl-eye pattern', 'Dense center with pale halo'],
      ['Background inflammation or tissue effect', 'Context clue', 'Correlate with specimen and method']
    ],
    trapTitle: 'Classic-looking does not mean standalone',
    trapBody: 'The owl-eye pattern is memorable, but virology results still depend on specimen type, stain, immunostain, culture, antigen, or molecular workflow.',
    trapBullets: [
      'Use the inclusion pattern as a study cue.',
      'Do not replace assay interpretation with morphology alone.',
      'Connect the finding to the method used by the lab.'
    ],
    interpretationTitle: 'CMV inclusion study guide',
    interpretationRows: [
      ['Cytomegaly plus owl-eye inclusion', 'CMV-style morphology', 'Confirm through method-specific workflow'],
      ['Small nonspecific nuclear change', 'Not enough for pattern call', 'Look for full size and inclusion pattern'],
      ['Molecular positive without visible inclusion', 'Method detects target, not morphology', 'Interpret through assay instructions']
    ],
    takeaways: [
      'CMV morphology is about cell size plus inclusion pattern.',
      'The halo helps the owl-eye clue stand out.',
      'Assay method and specimen context still control reporting.'
    ],
    remember: 'CMV is cytomegaly plus the owl-eye inclusion pattern.',
    divr: {
      detect: 'Enlarged cell or viral inclusion clue',
      identify: ['Cytomegaly', 'Large intranuclear inclusion', 'Halo'],
      verify: 'Correlate with validated stain, antigen, culture, or molecular method',
      report: 'Use method-specific result language'
    }
  },
  {
    slug: 'respiratory-virus-naat-panel',
    title: 'Respiratory Virus NAAT Panel: Result Logic',
    eyebrow: 'Visual Atlas / Virology',
    summary: 'Original bench-card visual for reviewing respiratory virus molecular panel logic from specimen to target result.',
    boardTitle: 'Respiratory NAAT panel: specimen to target result',
    boardNote: 'Molecular panels answer whether specific targets were detected in that specimen. They do not grade disease severity or replace specimen quality review.',
    ariaLabel: 'Illustrated respiratory virus NAAT panel workflow from specimen through extraction, amplification, target result, and interpretation note',
    visualType: 'virology-respiratory-naat',
    tubes: [
      {
        id: 'A',
        label: 'Specimen',
        name: 'Nasopharyngeal, nasal, or respiratory source',
        colors: { slant: '#eef3f1', butt: '#88b6aa', base: '#2c635a' },
        note: 'Start with source and collection quality. The result belongs to the submitted specimen and the assay targets on the panel.'
      },
      {
        id: 'B',
        label: 'Target detected',
        name: 'Amplification crosses threshold',
        colors: { slant: '#edf4f6', butt: '#74b3c0', base: '#245c69' },
        note: 'Detected means a target signal was found by that assay. Report wording follows the platform and laboratory SOP.'
      },
      {
        id: 'C',
        label: 'Not detected',
        name: 'No target signal above cutoff',
        colors: { slant: '#f4efe7', butt: '#c6aa78', base: '#725b34' },
        note: 'Not detected means no listed target was detected by that method. It does not prove absence of every respiratory virus.'
      }
    ],
    readoutTitle: 'Respiratory panel readout anchors',
    readoutRows: [
      ['Good specimen plus valid controls', 'Interpretable panel', 'Proceed to target-level readout'],
      ['Target detected', 'Assay target found', 'Use exact organism or target wording from the panel'],
      ['No listed target detected', 'Negative panel result', 'Limited to included targets and assay performance'],
      ['Invalid control', 'Uninterpretable run', 'Repeat or recollect per SOP']
    ],
    trapTitle: 'A panel is a target list, not a complete respiratory diagnosis',
    trapBody: 'Students should read panel results as assay-specific target detection. Collection quality, timing, targets included, and current SOP all matter.',
    trapBullets: [
      'Check controls before interpreting targets.',
      'Do not infer organisms that are not on the panel.',
      'Use the report language supported by the assay.'
    ],
    interpretationTitle: 'Respiratory NAAT interpretation guide',
    interpretationRows: [
      ['Detected target', 'Positive for that target', 'Report with exact assay wording'],
      ['Multiple targets detected', 'Co-detection pattern', 'Verify panel rules and reporting language'],
      ['All targets not detected', 'No included target detected', 'Correlate with collection quality and timing'],
      ['Invalid', 'No result', 'Repeat according to SOP']
    ],
    takeaways: [
      'Molecular panels detect targets included on the panel.',
      'Controls and specimen quality come before interpretation.',
      'Negative means not detected by that assay, not every virus excluded.'
    ],
    remember: 'NAAT reads targets in a specimen. Keep the wording that precise.',
    divr: {
      detect: 'Submitted respiratory specimen and valid assay controls',
      identify: ['Detected targets', 'Not detected targets', 'Invalid control state'],
      verify: 'Check platform rules and SOP reporting language',
      report: 'Report target-specific results only'
    }
  },
  {
    slug: 'hepatitis-b-serology-patterns',
    title: 'Hepatitis B Serology: Marker Pattern Study Card',
    eyebrow: 'Visual Atlas / Virology',
    summary: 'Original bench-card visual for learning common hepatitis B serology marker patterns without turning them into a clinical management algorithm.',
    boardTitle: 'HBV serology markers: surface, core, and immunity pattern',
    boardNote: 'Read HBsAg, anti-HBs, and anti-HBc together. This is a study anchor; real interpretation follows current lab algorithms and clinical context.',
    ariaLabel: 'Illustrated hepatitis B serology marker patterns for HBsAg, anti-HBs, anti-HBc IgM, and total anti-HBc',
    visualType: 'virology-hepatitis-b-serology',
    tubes: [
      {
        id: 'A',
        label: 'Susceptible',
        name: 'No HBV markers detected',
        colors: { slant: '#f5f1e8', butt: '#d6c394', base: '#7a693d' },
        note: 'HBsAg negative, anti-HBs negative, anti-HBc negative. Study pattern: no marker of infection or immunity detected.'
      },
      {
        id: 'B',
        label: 'Immune pattern',
        name: 'Anti-HBs present',
        colors: { slant: '#edf4ef', butt: '#8bb987', base: '#356d45' },
        note: 'Anti-HBs positive suggests an immunity marker. Anti-HBc helps separate vaccine-style pattern from past infection pattern.'
      },
      {
        id: 'C',
        label: 'Acute pattern',
        name: 'HBsAg plus anti-HBc IgM',
        colors: { slant: '#f3e8eb', butt: '#c28191', base: '#743d4d' },
        note: 'HBsAg positive with anti-HBc IgM positive is the classic acute-study pattern. Confirm and report according to the lab algorithm.'
      }
    ],
    readoutTitle: 'HBV marker anchors',
    readoutRows: [
      ['HBsAg', 'Surface antigen', 'Current antigen marker in classic patterns'],
      ['Anti-HBs', 'Surface antibody', 'Immunity marker'],
      ['Anti-HBc IgM', 'Core IgM antibody', 'Recent infection pattern marker'],
      ['Total anti-HBc', 'Core antibody history marker', 'Helps separate vaccine-style from infection-history patterns']
    ],
    trapTitle: 'HBV serology is a pattern read',
    trapBody: 'One marker alone can mislead. Students should read the marker set together and leave final reporting to the current laboratory algorithm.',
    trapBullets: [
      'Do not interpret anti-HBs without checking anti-HBc.',
      'IgM anti-HBc changes the pattern meaning.',
      'Use current SOP and public health reporting rules where applicable.'
    ],
    interpretationTitle: 'HBV serology study guide',
    interpretationRows: [
      ['All three common markers negative', 'Susceptible-style pattern', 'No serologic marker detected in this study set'],
      ['Anti-HBs only', 'Vaccine-style immunity pattern', 'Anti-HBc negative helps support this pattern'],
      ['Anti-HBs plus total anti-HBc', 'Past infection-style immunity pattern', 'HBsAg negative in the classic resolved pattern'],
      ['HBsAg plus anti-HBc IgM', 'Acute-style pattern', 'Use current lab algorithm for final interpretation']
    ],
    takeaways: [
      'HBV serology is read as a marker set.',
      'Anti-HBs alone is not the same as anti-HBs plus anti-HBc.',
      'Use study patterns, then follow the current lab algorithm.'
    ],
    remember: 'Surface antigen asks current marker. Surface antibody asks immunity. Core antibody asks exposure history.',
    divr: {
      detect: 'HBV serology marker set',
      identify: ['HBsAg', 'Anti-HBs', 'Anti-HBc IgM', 'Total anti-HBc'],
      verify: 'Compare the full marker pattern with current lab algorithm',
      report: 'Use validated interpretive comments and SOP language'
    }
  },
  {
    slug: 'hiv-screening-algorithm',
    title: 'HIV Screening Algorithm: Study Flow',
    eyebrow: 'Visual Atlas / Virology',
    summary: 'Original bench-card visual for reviewing the common HIV laboratory screening flow: Ag/Ab screen, differentiation assay, and NAT follow-up concept.',
    boardTitle: 'HIV screening study flow: screen, differentiate, resolve',
    boardNote: 'This is an educational review of laboratory logic. Real reporting follows the current testing algorithm, assay instructions, and facility SOP.',
    ariaLabel: 'Illustrated HIV screening algorithm showing antigen antibody screen, differentiation assay, and NAT follow-up concept',
    visualType: 'virology-hiv-screening',
    tubes: [
      {
        id: 'A',
        label: 'Ag/Ab screen',
        name: 'Initial combined screening assay',
        colors: { slant: '#eef2f5', butt: '#84aebe', base: '#2e6170' },
        note: 'A reactive screen starts the algorithm. It is a screening result and needs the next step defined by the laboratory workflow.'
      },
      {
        id: 'B',
        label: 'Differentiation',
        name: 'HIV-1 and HIV-2 antibody separation',
        colors: { slant: '#f0eee6', butt: '#c0a86d', base: '#756037' },
        note: 'Differentiation testing helps sort antibody reactivity patterns. Interpret with the exact assay and current algorithm.'
      },
      {
        id: 'C',
        label: 'NAT follow-up',
        name: 'RNA target used to resolve discordance',
        colors: { slant: '#f3e8ed', butt: '#bf829b', base: '#6e4058' },
        note: 'NAT is used in defined follow-up situations, especially discordant patterns. Keep wording tied to the validated workflow.'
      }
    ],
    readoutTitle: 'HIV algorithm study anchors',
    readoutRows: [
      ['Nonreactive screen', 'No screen reactivity', 'Report by assay language'],
      ['Reactive screen', 'Needs algorithm follow-up', 'Move to differentiation step'],
      ['Differentiation reactive', 'Antibody pattern identified', 'Use current reporting algorithm'],
      ['Screen reactive, differentiation nonreactive or indeterminate', 'Discordant pattern', 'NAT follow-up concept']
    ],
    trapTitle: 'Screening language matters',
    trapBody: 'The first test is a screen. Students should avoid final-sounding language until the algorithm is complete and the lab report language supports it.',
    trapBullets: [
      'Separate screening reactivity from final interpretation.',
      'Use the exact assay and algorithm wording.',
      'Do not use this card for clinical management decisions.'
    ],
    interpretationTitle: 'HIV screening study guide',
    interpretationRows: [
      ['Ag/Ab nonreactive', 'Screen nonreactive pattern', 'Report according to assay wording'],
      ['Ag/Ab reactive plus differentiation reactive', 'Confirmed algorithm pattern', 'Use current reporting language'],
      ['Ag/Ab reactive plus differentiation nonreactive', 'Needs NAT resolution', 'Follow the lab algorithm'],
      ['Indeterminate pattern', 'Unresolved by current step', 'SOP defines repeat or follow-up']
    ],
    takeaways: [
      'Think screen, differentiate, resolve.',
      'Reactive screening results need algorithm completion.',
      'Keep result language tied to the assay and SOP.'
    ],
    remember: 'HIV lab logic is screen first, differentiate next, NAT when the algorithm needs resolution.',
    divr: {
      detect: 'Initial HIV Ag/Ab screen result',
      identify: ['Screen reactivity', 'Differentiation pattern', 'Need for NAT resolution'],
      verify: 'Complete the current laboratory algorithm',
      report: 'Use approved assay and SOP wording'
    }
  },
  {
    slug: 'viral-em-morphology-panel',
    title: 'Electron Micrograph Morphology: Four Classic Silhouettes',
    eyebrow: 'Visual Atlas / Virology',
    summary: 'Original bench-card visual for reviewing classic negative-stain electron micrograph shapes used as morphology anchors: rotavirus wheel, coronavirus corona, adenovirus icosahedron, and small round structured virus.',
    boardTitle: 'EM viral morphology: read the silhouette, then confirm',
    boardNote: 'Negative-stain EM gives a shape clue, not a final identification. Use the outline as a study anchor and confirm with antigen, molecular, or SOP-directed methods.',
    ariaLabel: 'Illustrated electron micrograph morphology panel showing rotavirus wheel shape, coronavirus corona spikes, adenovirus icosahedral capsid, and small round structured virus',
    visualType: 'virology-em-morphology',
    tubes: [
      {
        id: 'A',
        label: 'Rotavirus',
        name: 'Wheel-like capsid with short radiating spokes',
        colors: { slant: '#e7eef0', butt: '#6fa3ad', base: '#234e57' },
        note: 'About 70 nm wheel ("rota" = wheel). Short capsomere spokes radiate from a hub, giving a cartwheel rim. Pair the shape with stool antigen or molecular testing.'
      },
      {
        id: 'B',
        label: 'Coronavirus',
        name: 'Enveloped virion with club-shaped surface spikes',
        colors: { slant: '#f5ecd8', butt: '#caa05c', base: '#7a5524' },
        note: 'Pleomorphic enveloped particle with a fringe of club-shaped peplomers ("solar corona"). Spikes carry knobbed tips. Confirm with the respiratory molecular workflow.'
      },
      {
        id: 'C',
        label: 'Adenovirus',
        name: 'Non-enveloped icosahedral capsid, hexagonal profile',
        colors: { slant: '#eaf0ee', butt: '#7e9e86', base: '#39604a' },
        note: 'About 70-90 nm, sharp hexagonal (icosahedral) outline with 20 facets; fibers may project from vertices. Use morphology as an anchor, then confirm.'
      },
      {
        id: 'D',
        label: 'Norovirus (Norwalk)',
        name: 'Small round virus with cup-shaped surface depressions',
        colors: { slant: '#f1e8ee', butt: '#b783a0', base: '#6c3d57' },
        note: 'About 27-32 nm. "Small round structured" outline with feathery rim and cup-like surface hollows (calicivirus family). Stool molecular testing confirms.'
      }
    ],
    readoutTitle: 'What to look for by silhouette',
    readoutRows: [
      ['Wheel with radiating short spokes', 'Rotavirus pattern', 'Cartwheel rim; correlate with stool antigen or molecular result'],
      ['Fringe of club-shaped spikes', 'Coronavirus pattern', 'Solar-corona envelope; correlate with respiratory molecular testing'],
      ['Sharp hexagonal capsid', 'Adenovirus pattern', 'Icosahedral facets; vertex fibers may be visible'],
      ['Small round, feathery cup-pitted surface', 'Small round structured virus', 'Calicivirus/norovirus look; confirm by molecular stool testing']
    ],
    trapTitle: 'EM shape narrows the field but does not name the virus',
    trapBody: 'Negative-stain morphology overlaps between agents, depends on stain quality and particle orientation, and cannot give a serotype or strain. Describe the silhouette first, then connect it to the confirmatory method the lab uses.',
    trapBullets: [
      'Record stain, size estimate, and orientation with the shape.',
      'Avoid a final virus call from EM appearance alone.',
      'Confirm with antigen, molecular, or validated culture as directed.'
    ],
    interpretationTitle: 'EM morphology study interpretation guide',
    interpretationRows: [
      ['Wheel silhouette', 'Rotavirus-type morphology', 'Correlate with gastroenteritis antigen or molecular workup'],
      ['Corona of spikes', 'Coronavirus-type morphology', 'Correlate with respiratory molecular workflow'],
      ['Hexagonal capsid', 'Adenovirus-type morphology', 'Correlate with respiratory, ocular, or enteric context'],
      ['Small round pitted particle', 'Norovirus-type morphology', 'Correlate with outbreak or molecular stool testing']
    ],
    takeaways: [
      'Anchor each virus to one silhouette: wheel, corona, hexagon, pitted sphere.',
      'EM gives morphology, not a strain or serotype.',
      'Always close the loop with a confirmatory method.'
    ],
    remember: 'EM is a shape clue: rota = wheel, corona = crown, adeno = hexagon, noro = pitted sphere.',
    divr: {
      detect: 'Negative-stain electron micrograph particle',
      identify: ['Wheel (rotavirus)', 'Corona of spikes (coronavirus)', 'Hexagonal capsid (adenovirus)', 'Small round pitted (norovirus)'],
      verify: 'Confirm with antigen, molecular, or validated method',
      report: 'Use SOP-approved morphology and result language'
    }
  },
  {
    slug: 'giardia-lamblia',
    title: 'Giardia lamblia: Trophozoite and Cyst',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Giardia trophozoite and cyst morphology in wet preparations and stained stool concentrates, including median body placement and nuclear arrangement.',
    searchTitle: 'Giardia: Falling-Leaf Trophozoite and Four-Nucleus Cyst',
    searchDescription:
      'The trophozoite is pear-shaped with paired anterior nuclei and two comma-shaped median bodies. The oval cyst holds up to four nuclei and curved fibrils.',
    alsoCalled: ['Giardia duodenalis', 'Giardia intestinalis'],
    boardTitle: 'Giardia lamblia: trophozoite and cyst',
    boardNote: 'Trophozoite (en face): bilateral symmetry, paired nuclei ("owl eyes"), two comma-shaped median bodies, ventral sucking disc. Lateral view: "shepherd\'s crook" shape. Cyst: oval, up to 4 nuclei, retracted curved axonemes.',
    ariaLabel: 'Illustrated Giardia lamblia trophozoite showing bilateral symmetry and paired nuclei, and cyst form showing four nuclei with retracted axonemes',
    visualType: 'microscope-giardia',
    tubes: [
      {
        id: 'A',
        label: 'Trophozoite',
        name: 'Bilateral symmetry, owl-eye nuclei, 2 comma-shaped median bodies',
        colors: { slant: '#e4ded4', butt: '#7c6fa2', base: '#4a3060' },
        note: '10-20 um. En face: bilateral symmetry, two nuclei ("owl eyes"), two comma-shaped median bodies (Giardia-specific). Lateral view: "shepherd\'s crook." Falling-leaf motility in saline wet mount.'
      },
      {
        id: 'B',
        label: 'Cyst',
        name: 'Oval cyst, curved axoneme fibrils on iodine',
        colors: { slant: '#e8d48a', butt: '#c49a3a', base: '#5c3210' },
        note: '8-14 um oval. Mature: 4 nuclei; immature: 1-2. Curved axoneme fibrils visible on iodine stain. Chlorine-resistant, environmentally stable.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/giardia-trophozoite-trichrome-cdc-dpdx.jpg',
        alt: 'Giardia duodenalis trophozoite on a trichrome-stained stool smear, showing the pear shape, paired anterior nuclei and curved median bodies.',
        caption: 'Trichrome smear. The two anterior nuclei and the curved median bodies behind them are the pair of features no other intestinal protozoan shows together.',
        stageLabel: 'Trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/giardiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/giardia-cyst-iodine-cdc-dpdx.jpg',
        alt: 'Giardia duodenalis cyst in an iodine-stained wet mount, showing the oval cyst wall, internal nuclei and curved axoneme fibrils.',
        caption: 'Iodine wet mount. Look for the oval wall with a clear gap beneath it, the nuclei pushed toward one end, and the curved fibrils crossing the body.',
        stageLabel: 'Cyst',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/giardiasis/index.html'
      }
    ],
    readoutTitle: 'What to look for by stage',
    readoutRows: [
      ['Pear shape, bilateral symmetry (en face)', 'Trophozoite', 'Mirror-symmetric from front to back when viewed face-on; most distinctive low-power clue'],
      ['"Shepherd\'s crook" or spoon shape (lateral)', 'Trophozoite', 'Lateral view - sucking disc curves one face; aids ID when en-face view is unavailable'],
      ['Paired anterior nuclei ("owl eyes")', 'Trophozoite', 'Two nuclei in anterior half, each with a small central karyosome; bilateral placement is key'],
      ['Two comma-shaped median bodies', 'Trophozoite', 'Posterior to nuclei; claw- or comma-shaped; unique to Giardia among intestinal protozoa - best seen on trichrome'],
      ['Oval cyst, <=4 nuclei, retracted fibrils', 'Cyst', 'Mature cyst has 4 nuclei; curved axoneme fibrils visible on iodine; nuclei may cluster at one end in immature forms'],
      ['Falling-leaf motility', 'Live trophozoite', 'Characteristic tumbling/rotating movement in saline wet mount; lost in cold or old specimens']
    ],
    trapTitle: 'Immature cysts with 1-2 nuclei are not a different species',
    trapBody: 'Immature Giardia cysts frequently show only 1-2 visible nuclei. This is a maturation stage, not a separate organism. Never exclude Giardia based on nuclear count alone - examine the full slide.',
    trapBullets: [
      'Trophozoites predominate in watery diarrheal stool; formed stool more often yields cysts only.',
      'Median bodies are Giardia-specific - no other intestinal protozoan has this structure.',
      'EIA antigen test and multiplex molecular panels offer higher sensitivity than O&P microscopy alone; use when clinical suspicion is high.'
    ],
    interpretationTitle: 'Giardia morphology identification guide',
    interpretationRows: [
      ['Bilateral symmetry, 2 nuclei, comma-shaped median bodies', 'Trophozoite', 'Trichrome stain shows median bodies and flagellar detail; saline wet mount captures motility'],
      ['Oval, <=4 nuclei, curved axoneme fibrils, thick cyst wall', 'Cyst', 'Iodine highlights nuclei and retracted fibrils; concentration method (formalin-ethyl acetate) improves yield'],
      ['Equivocal morphology or low-burden specimen', 'Confirm with EIA or NAAT', 'Antigen detection (EIA) and multiplex GI panels are more sensitive for light infections']
    ],
    takeaways: [
      'Bilateral symmetry (en face) and "shepherd\'s crook" (lateral) are the two views to know.',
      'Median bodies - comma-shaped, posterior to the nuclei - are unique to Giardia and confirm the identification.',
      'Cysts are chlorine-resistant, environmentally stable, and the infective stage; trophozoites do not survive outside a host.'
    ],
    remember: 'Two eyes (nuclei) + two commas (median bodies) = Giardia trophozoite. Oval + curved fibrils = cyst.',
    relatedLearnSlug: 'intestinal-protozoa',
    divr: {
      detect: 'Stool O&P - iodine wet prep (cysts), saline wet mount (trophozoite motility), or trichrome stain; formalin-ethyl acetate concentration',
      identify: ['Trophozoite: bilateral symmetry, paired owl-eye nuclei, 2 comma-shaped median bodies (Giardia-specific)', 'Lateral view: shepherd\'s crook shape', 'Cyst: oval 8-14 um, <=4 nuclei, curved axoneme fibrils visible on iodine'],
      verify: 'EIA antigen or multiplex GI PCR when morphology equivocal or clinical suspicion high',
      report: 'Report stage (trophozoite or cyst); confirm per lab SOP; clinical correlation required'
    }
  },
  {
    slug: 'cryptosporidium-oocyst',
    title: 'Cryptosporidium: Modified Acid-Fast Oocyst',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visual for recognizing Cryptosporidium oocysts on modified acid-fast stain: staining intensity variability, thick-wall vs. thin-wall biology, and yeast as the primary morphologic mimic.',
    searchTitle: 'Cryptosporidium Oocysts on Modified Acid-Fast',
    searchDescription:
      'Oocysts are round, 4 to 6 microns and stain pink-red, while yeasts keep the green counterstain. Staining is patchy, so scan several fields before reporting.',
    boardTitle: 'Cryptosporidium oocyst: modified AFB vs. yeast comparator',
    boardNote: 'Oocysts stain pink-red (acid-fast positive) with variable intensity against malachite green. About 80% are thick-walled (passed in stool); about 20% are thin-walled (cause autoinfection). Yeast co-occurs and stays green.',
    ariaLabel: 'Illustrated Cryptosporidium oocysts shown pink-red against a blue-green background, and yeast comparator cells shown in green',
    visualType: 'microscope-cryptosporidium',
    tubes: [
      {
        id: 'A',
        label: 'Oocyst (AFB+)',
        name: 'Round 4-6 um, variable pink-red (AFB+)',
        colors: { slant: '#b8d4d8', butt: '#c8345a', base: '#8a1840' },
        note: '4-6 um round. Modified AFB: pink-red staining varies from bright to faint "ghost" on the same slide - variable intensity is expected. Contains 4 sporozoites; thick-walled (80%) exit in feces, thin-walled (20%) cause autoinfection.'
      },
      {
        id: 'B',
        label: 'Yeast (non-AFB)',
        name: 'Green, non-AFB - yeast mimic',
        colors: { slant: '#b8d4d8', butt: '#4a8c58', base: '#2a5c38' },
        note: '3-8 um, non-acid-fast: retains green counterstain. May bud or form pseudohyphae. A slide with only green structures = no Cryptosporidium.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/cryptosporidium-oocyst-acidfast-cdc-dpdx.jpg',
        alt: 'Cryptosporidium oocysts stained bright pink-red by modified acid-fast against a blue-green counterstained field.',
        caption: 'Modified acid-fast. The oocysts hold the carbol fuchsin and sit bright pink-red against the blue-green background. At 4 to 6 um they are smaller than anything else in the field that stains red.',
        stageLabel: 'Oocyst, modified acid-fast',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/cryptosporidiosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/cryptosporidium-oocyst-dic-cdc-dpdx.jpg',
        alt: 'Six Cryptosporidium oocysts in an unstained wet mount under differential interference contrast, with internal sporozoites visible.',
        caption: 'Unstained wet mount under DIC. Round, 4 to 6 um, with the curved sporozoites visible inside the wall. This is the size and shape you are hunting for before any stain goes on.',
        stageLabel: 'Oocyst, unstained wet mount',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/cryptosporidiosis/index.html'
      }
    ],
    readoutTitle: 'What to look for on modified acid-fast stain',
    readoutRows: [
      ['Pink-red round structures, 4-6 um', 'Cryptosporidium oocysts (positive)', 'Staining intensity varies on the same slide - scan multiple fields before calling negative'],
      ['"Ghost" oocysts - correct size, no stain uptake', 'Possible over-decolorization or thin-walled oocysts', 'Thin-walled forms may not stain; IFA or molecular testing required for confirmation'],
      ['Four internal sporozoites (faint crescents)', 'Sporulated mature oocyst', 'Visible in some preparations at oil immersion; confirms identity when seen'],
      ['Green round structures, similar size', 'Non-acid-fast yeast (negative)', 'Retain malachite green counterstain; do not interpret as oocysts regardless of number or distribution'],
      ['Budding or pseudohyphal chains', 'Yeast - exclude Cryptosporidium', 'Cryptosporidium oocysts never bud'],
      ['Round structures >6 um', 'Consider other coccidia', 'Cyclospora cayetanensis: 8-10 um, acid-fast variable, autofluorescent; Cystoisospora belli: ~30 um - use size to differentiate']
    ],
    trapTitle: 'Staining intensity varies markedly - "ghost" oocysts are still real',
    trapBody: 'On the same modified AFB slide, some Cryptosporidium oocysts stain brightly, others faintly, and some appear nearly unstained. Scanning only for bright-pink structures causes false negatives. The correct approach is to scan the full smear and correlate size with a calibrated micrometer.',
    trapBullets: [
      'Always run positive and negative controls with every modified AFB batch - technique variation is the most common cause of false negatives.',
      'IFA (immunofluorescence) is more sensitive and specific than modified AFB for low-burden specimens and is preferred when available.',
      'Multiplex molecular GI panels (PCR) offer highest sensitivity, particularly in immunocompromised patients where thin-walled autoinfection cycles can cause massive oocyst shedding.'
    ],
    interpretationTitle: 'Cryptosporidium modified acid-fast interpretation',
    interpretationRows: [
      ['Pink-red (any intensity), round, 4-6 um, no budding', 'Cryptosporidium oocyst - positive', 'Note staining intensity and internal sporozoite detail if visible; report with size estimate'],
      ['Green, round, 3-8 um, may bud', 'Yeast - non-acid-fast, negative for Cryptosporidium', 'Document presence if clinically relevant (immunocompromised host); not Cryptosporidium'],
      ['Correct size, no staining, or equivocal', 'Indeterminate - confirm with IFA or molecular test', 'Do not report as negative based on morphology alone when clinical suspicion is high']
    ],
    takeaways: [
      'Modified AFB staining intensity is variable - scan the full slide; don\'t rely on bright-pink structures only.',
      'Thick-walled oocysts (80%) leave in stool -> infect new hosts. Thin-walled (20%) excyst in intestine -> autoinfection in immunocompromised patients.',
      'IFA and multiplex GI PCR panels are substantially more sensitive than modified AFB for low-burden or equivocal specimens.'
    ],
    remember: '4-6 um + any pink (even faint) + no budding = Cryptosporidium. Green = yeast. Variable staining on the same slide is expected.',
    relatedLearnSlug: 'intestinal-protozoa',
    divr: {
      detect: 'Stool or respiratory specimen - modified acid-fast stain (Kinyoun cold method or modified Ziehl-Neelsen); always run positive control',
      identify: ['Round 4-6 um oocysts, pink-red on modified AFB - intensity varies from bright to ghost on the same slide', '4 sporozoites visible as faint internal crescents in some preparations', 'Yeast mimic: green (non-AFB), may bud - negative for Cryptosporidium'],
      verify: 'IFA or multiplex GI PCR for equivocal or low-burden cases; IFA preferred when available',
      report: 'Report as Cryptosporidium oocysts detected; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'entamoeba-histolytica',
    title: 'Entamoeba histolytica: Trophozoite and Cyst',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing E. histolytica/dispar trophozoite and cyst morphology, with nuclear structure detail, erythrophagocytosis as the pathogenicity clue, and E. coli chromatoid comparison.',
    searchTitle: 'Entamoeba histolytica: Trophozoite and Cyst Features',
    searchDescription:
      'A central karyosome with fine even peripheral chromatin, up to four nuclei in the mature cyst, and blunt chromatoid bars. Ingested red cells mean pathogenic.',
    boardTitle: 'Entamoeba histolytica: trophozoite and cyst',
    boardNote: 'Trophozoite: ameboid, single nucleus (central karyosome, fine even peripheral chromatin), ingested RBCs = pathogenic E. histolytica. Cyst: round, <=4 nuclei, chromatoidal bars with smooth blunt ends (vs. E. coli: splintered).',
    ariaLabel: 'Illustrated Entamoeba histolytica trophozoite showing ameboid shape and ingested RBCs, and cyst form showing four nuclei and chromatoidal bars',
    visualType: 'microscope-entamoeba',
    tubes: [
      {
        id: 'A',
        label: 'Trophozoite',
        name: 'Ameboid - ingested RBCs = pathognomonic',
        colors: { slant: '#dce8d0', butt: '#7898b8', base: '#3a5870' },
        note: '12-60 um ameboid. Ingested RBCs = E. histolytica (pathognomonic). Central karyosome + fine even peripheral chromatin. Explosive unidirectional pseudopod motility in fresh saline mount.'
      },
      {
        id: 'B',
        label: 'Cyst',
        name: 'Round cyst, blunt chromatoid bars',
        colors: { slant: '#e8d890', butt: '#c4a040', base: '#5c3210' },
        note: '10-20 um round. Mature: 4 nuclei with central karyosome, fine even chromatin. Chromatoidal bars: smooth blunt ends (vs. E. coli: splintered, pointed). Iodine stain shows glycogen mass in immature cysts.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/entamoeba-trophozoite-rbc-trichrome-cdc-dpdx.jpg',
        alt: 'Entamoeba histolytica trophozoite on a trichrome-stained stool smear, containing dark ingested erythrocytes.',
        caption: 'Trichrome smear. The dark inclusions packed inside the amoeba are swallowed red cells. On morphology alone that is the one finding that separates E. histolytica from the identical-looking E. dispar.',
        stageLabel: 'Trophozoite with ingested red cells',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/amebiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/entamoeba-cyst-trichrome-cdc-dpdx.jpg',
        alt: 'Entamoeba histolytica cyst on a trichrome-stained stool smear, showing nuclei with small central karyosomes.',
        caption: 'Trichrome smear. Count nuclei across focal planes rather than in one: a mature cyst has four, each with a small central karyosome and fine, evenly spread peripheral chromatin.',
        stageLabel: 'Cyst',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/amebiasis/index.html'
      }
    ],
    readoutTitle: 'What to look for by stage',
    readoutRows: [
      ['Ingested RBCs in trophozoite cytoplasm', 'E. histolytica - pathogenic (treat)', 'Erythrophagocytosis is pathognomonic; the only morphologic feature separating histolytica from dispar'],
      ['Central karyosome, fine even peripheral chromatin', 'E. histolytica/dispar nucleus', 'Compare to E. coli: eccentric karyosome + coarse, irregular peripheral chromatin - nucleus structure is the secondary level of ID'],
      ['Ameboid, unidirectional pseudopods', 'Live trophozoite', 'Explosive, directional motility; non-directional tumbling = non-pathogenic amoebae'],
      ['Round cyst, 1-4 nuclei, same nuclear structure', 'E. histolytica/dispar cyst', 'Mature cyst: 4 nuclei; immature: 1-2 with visible glycogen mass (brown on iodine, fades with maturation)'],
      ['Chromatoidal bars - smooth, blunt, rounded ends', 'E. histolytica/dispar cyst (not E. coli)', 'Blunt ends = Entamoeba histolytica/dispar group; pointed, splintered, irregular ends = E. coli'],
      ['Ingested bacteria or debris, no RBCs', 'Non-pathogenic amoeba or E. histolytica/dispar', 'Non-specific; bacteria ingestion does not confirm or exclude pathogenicity']
    ],
    trapTitle: 'E. histolytica and E. dispar are morphologically identical without ingested RBCs',
    trapBody: 'E. dispar is morphologically indistinguishable from E. histolytica by O&P examination when erythrophagocytosis is absent. E. dispar is nonpathogenic and far more prevalent worldwide. Reporting as E. histolytica without RBC ingestion or confirmatory testing leads to unnecessary treatment.',
    trapBullets: [
      'E. hartmanni is a smaller nonpathogenic species: trophozoite <10 um, cyst <8 um - size alone differentiates it from E. histolytica/dispar.',
      'Chromatoidal bar end-shape (blunt vs. splintered) is the most reliable cyst-level distinction from E. coli cysts.',
      'E. histolytica EIA antigen or PCR is required for species-level confirmation; report as "E. histolytica/dispar complex" when molecular testing is unavailable and RBCs are not seen.'
    ],
    interpretationTitle: 'Entamoeba histolytica morphology identification guide',
    interpretationRows: [
      ['Ameboid trophozoite, ingested RBCs present', 'E. histolytica - pathogenic; report and treat', 'Erythrophagocytosis is morphologic proof of pathogenicity; no further testing needed before clinical action'],
      ['Ameboid trophozoite, no RBCs, correct nuclear structure', 'E. histolytica/dispar complex', 'Morphology alone insufficient; send EIA antigen test or PCR for species-level identification'],
      ['Round cyst, <=4 nuclei, blunt chromatoids', 'E. histolytica/dispar cyst', 'Note nuclear count and chromatoid detail; confirm species before treatment; blunt ends rule out E. coli']
    ],
    takeaways: [
      'Ingested RBCs in a trophozoite = E. histolytica - the only morphologic proof of pathogenicity.',
      'Nuclear structure: central karyosome + fine even peripheral chromatin = E. histolytica/dispar group. Eccentric karyosome + coarse chromatin = E. coli.',
      'Blunt chromatoidal bars = E. histolytica/dispar cyst; splintered/irregular = E. coli cyst.'
    ],
    remember: 'RBCs ingested = E. histolytica (treat). No RBCs = report as E. histolytica/dispar complex. Blunt bars vs. splintered bars = histolytica/dispar vs. E. coli.',
    relatedLearnSlug: 'intestinal-protozoa',
    divr: {
      detect: 'Stool O&P - trichrome or iron-hematoxylin stain; iodine wet prep for cysts; fresh warm specimen for trophozoite motility',
      identify: ['Trophozoite: ameboid, ingested RBCs = pathognomonic for E. histolytica (not E. dispar)', 'Nuclear structure: central karyosome + fine even peripheral chromatin (vs. E. coli: eccentric karyosome, coarse chromatin)', 'Cyst: round <=4 nuclei, smooth blunt chromatoid bar ends'],
      verify: 'Without RBCs, cannot distinguish E. histolytica from E. dispar by morphology - EIA antigen or PCR required for species ID',
      report: 'RBCs present: report E. histolytica (pathogenic). No RBCs: report E. histolytica/dispar complex; confirm species per SOP before treatment decision'
    }
  },
  {
    slug: 'trichomonas-vaginalis',
    title: 'Trichomonas vaginalis: Wet Mount and Stained',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Trichomonas vaginalis by wet mount motility pattern and stained morphology: 4 free anterior flagella, 1 recurrent flagellum forming the undulating membrane, and the rigid axostyle.',
    boardTitle: 'Trichomonas vaginalis: wet mount vs. stained preparation',
    boardNote: 'Trophozoite only, no cyst stage. Wet mount: tumbling/spinning motility, 4 free anterior flagella, undulating membrane (1 recurrent flagellum runs about 2/3 body length). Stained: pear shape, anterior nucleus, axostyle protrusion visible.',
    ariaLabel: 'Illustrated Trichomonas vaginalis trophozoite in wet mount showing flagella and undulating membrane, and in stained preparation with more defined morphology',
    visualType: 'microscope-trichomonas',
    tubes: [
      {
        id: 'A',
        label: 'Wet Mount',
        name: 'Tumbling motility, 4 anterior flagella',
        colors: { slant: '#f0ede6', butt: '#9ab0c0', base: '#3a6070' },
        note: '7-30 um. Tumbling jerky motility: 4 free anterior flagella + undulating membrane (1 recurrent flagellum, ~2/3 body length). Axostyle protrudes from posterior end. Process within 30 min - motility lost rapidly.'
      },
      {
        id: 'B',
        label: 'Stained',
        name: 'Pear shape, axostyle visible on stain',
        colors: { slant: '#d4e4c8', butt: '#6a7ab4', base: '#2c3c78' },
        note: 'Pear shape, single anterior nucleus, axostyle visible posteriorly. Flagella and undulating membrane countable on Giemsa or Pap stain. NAAT is the diagnostic standard; stain is backup when motility is lost.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/trichomonas-trophozoite-culture-cdc-dpdx.jpg',
        alt: 'Two Trichomonas vaginalis trophozoites from culture stained with Giemsa, pear shaped with anterior flagella and an undulating membrane.',
        caption: 'Giemsa, from culture. Pear shaped, with the flagella at the front and the undulating membrane running back along one side - the cleanest view of the structures you will get.',
        stageLabel: 'Stained',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichomoniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/trichomonas-trophozoite-vaginal-smear-cdc-dpdx.jpg',
        alt: 'Trichomonas vaginalis trophozoites in a Giemsa-stained vaginal smear among host cells and debris.',
        caption: 'The same organism in a real vaginal smear. Smaller, paler and sitting among host cells - and this is why the still image misleads.',
        stageLabel: 'Stained',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichomoniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/trichomonas-trophozoite-giemsa-cdc-dpdx.jpg',
        alt: 'Trichomonas vaginalis trophozoites in a Giemsa-stained vaginal smear at higher magnification.',
        caption: 'Worth saying plainly: the bench diagnosis is a saline wet mount, and it is made on the jerky twitching motility, which no photograph can show. Treat these as orientation, not as the test.',
        stageLabel: 'Stained',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichomoniasis/index.html'
      }
    ],
    readoutTitle: 'What to look for by preparation',
    readoutRows: [
      ['Tumbling, jerky, non-progressive motility', 'Live trophozoite - wet mount positive', 'Most reliable real-time clue; must process specimen within ~30 min of collection to preserve motility'],
      ['4 free anterior flagella', 'Trophozoite', 'Four flagella project from the anterior end; individually countable on stained smear; confirm with undulating membrane'],
      ['Undulating membrane (~2/3 body length)', 'Trophozoite', '1 recurrent flagellum forms the membrane edge; rippling movement contributes to rotational motility'],
      ['Axostyle - posterior pointed protrusion', 'Trophozoite', 'Rigid rod runs longitudinally through the organism; protruding tip visible at posterior end on wet mount and stained preparations'],
      ['Single anterior nucleus', 'Trophozoite', 'Vesicular chromatin; anterior placement; no cyst stage - only trophozoites are diagnostically relevant'],
      ['No cyst found', 'Expected - T. vaginalis has no cyst stage', 'Absence of cysts is a feature, not a gap; cyst-forming species (Trichomonas tenax, T. hominis) are nonpathogenic commensals']
    ],
    trapTitle: 'Wet mount sensitivity is ~60-70% - a negative result does not exclude infection',
    trapBody: 'Motility is lost within minutes to hours at low temperature or in old specimens. Many false negatives on wet mount are due to delayed processing, cold transport, or low parasite burden. A single negative wet mount should not be used to rule out T. vaginalis in a symptomatic patient.',
    trapBullets: [
      'NAAT (molecular testing) has sensitivity >95% and is the current standard of care recommended by CDC; wet mount is a screening tool only.',
      'WBCs in vaginal specimens are motile and can be mistaken for trophozoites at low magnification - confirm pear shape and flagella at higher power.',
      'T. vaginalis has no cyst stage; any round cyst-like structure in a vaginal specimen is a different organism (or artifact).'
    ],
    interpretationTitle: 'Trichomonas vaginalis identification guide',
    interpretationRows: [
      ['Tumbling motility + pear shape + flagella', 'T. vaginalis - positive; report and treat', 'Report immediately; process time is critical - motility lost rapidly'],
      ['Pear shape, axostyle, 4 flagella on stain', 'T. vaginalis - stained morphology positive', 'Acceptable for diagnosis when wet mount is unavailable; confirm with NAAT if feasible'],
      ['No motile organisms; no flagellated cells on stain', 'Wet mount / stain negative - not definitive', 'Do not exclude infection; send NAAT; clinical history of vaginal discharge, odor, or pH >4.5 increases pretest probability']
    ],
    takeaways: [
      'Tumbling motility + 4 anterior flagella + undulating membrane = T. vaginalis on wet mount - process within 30 minutes.',
      'No cyst stage: every motile flagellated cell in a vaginal saline prep is either T. vaginalis or a non-pathogenic flagellate - use size and motility pattern to discriminate.',
      'NAAT sensitivity >95% vs. ~60% for wet mount; a negative wet mount must be followed by NAAT in symptomatic patients.'
    ],
    remember: 'Wet mount negative ≠ infection excluded. NAAT is the standard. 4 anterior flagella + undulating membrane = T. vaginalis.',
    relatedLearnSlug: 'parasitology-overview',
    divr: {
      detect: 'Vaginal or urethral swab - saline wet mount (process within 30 min of collection); Giemsa or Pap stain if motility is lost',
      identify: ['Tumbling, jerky rotational motility on wet mount', '4 free anterior flagella + undulating membrane (~2/3 body length)', 'Axostyle protrudes from posterior end; no cyst stage'],
      verify: 'NAAT (sensitivity >95%) is the diagnostic standard; negative wet mount alone does not exclude infection',
      report: 'Wet mount positive: report T. vaginalis; negative wet mount - send NAAT per SOP before excluding; clinical correlation required'
    }
  },
  {
    slug: 'enterobius-vermicularis-egg',
    title: 'Enterobius vermicularis: Perianal Tape Prep Egg',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Enterobius vermicularis (pinworm) eggs on perianal tape prep: asymmetric D-shape, thin colorless shell, and visible internal larva.',
    boardTitle: 'Enterobius vermicularis egg: tape prep morphology',
    boardNote: 'D-shaped (one flat side), thin colorless shell, 50-60 x 20-30 um. Contains fully developed larva when freshly deposited. Collected by perianal tape prep (cellophane tape or Swube paddle), not routine O&P stool exam.',
    ariaLabel: 'Illustrated Enterobius vermicularis egg showing asymmetric D-shape with visible internal larva on tape prep background',
    visualType: 'microscope-enterobius',
    tubes: [
      {
        id: 'A',
        label: 'Egg (fresh)',
        name: 'D-shaped, thin colorless shell, visible larva inside',
        colors: { slant: '#eee8d8', butt: '#b0a070', base: '#5a4820' },
        note: '50-60 x 20-30 um. Asymmetric: one side flat, one side curved - the definitive shape clue. Thin, colorless shell. Fully developed larva visible inside when freshly collected. NOT found by routine stool O&P - requires perianal tape prep.'
      },
      {
        id: 'B',
        label: 'Egg (hatched/older)',
        name: 'Collapsed shell, larva absent or indistinct, may appear flattened',
        colors: { slant: '#e4dcc8', butt: '#8a7858', base: '#3a2c10' },
        note: 'Older or post-hatch eggs lose internal larval detail and the shell may appear wrinkled or collapsed. Still D-shaped in outline. Distinction from fresh egg is primarily internal content - shell outline persists. Correct collection timing (early morning, before bathing) maximizes fresh egg yield.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/enterobius-eggs-tape-prep-cdc-dpdx.jpg',
        alt: 'A dense cluster of Enterobius vermicularis eggs collected on a cellulose tape preparation.',
        caption: 'Cellulose tape prep from the perianal skin, which is how this one is actually found. Stool is the wrong specimen. Note how many eggs a single positive tape can carry.',
        stageLabel: 'Eggs on a tape prep',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/enterobiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/enterobius-egg-wetmount-cdc-dpdx.jpg',
        alt: 'A single Enterobius vermicularis egg in a wet mount, oval with one side flattened.',
        caption: 'One egg up close. Oval with one side flattened and the other curved, so it looks slightly lopsided. That asymmetry is the feature to hold on to.',
        stageLabel: 'Single egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/enterobiasis/index.html'
      }
    ],
    readoutTitle: 'What to look for on tape prep',
    readoutRows: [
      ['D-shaped egg, one flat side', 'Enterobius vermicularis', 'Asymmetric shape is pathognomonic - no other intestinal helminth egg has this morphology'],
      ['Visible larva inside', 'Fresh egg - confirms identity', 'Larval detail fades in older preparations; shape alone is sufficient for ID'],
      ['Thin colorless shell, 50-60 um', 'E. vermicularis', 'Shell is much thinner than Ascaris or Trichuris; no thick outer coat'],
      ['Round or oval symmetric eggs on tape', 'Not E. vermicularis', 'Symmetric oval eggs on tape prep may be environmental contaminants or artifact; pinworm eggs are D-shaped'],
      ['No eggs on tape', 'Possible false negative', 'Collect 3 consecutive early-morning preps before calling negative; eggs deposited nocturnally']
    ],
    trapTitle: 'Pinworm eggs are not found on routine O&P stool exam',
    trapBody: 'Enterobius eggs are deposited perianally, not in feces. Routine ova and parasite examination of stool will miss most infections. The correct method is perianal tape prep collected in the early morning before bathing or defecation, on 3 consecutive days.',
    trapBullets: [
      'Female worms migrate nocturnally to deposit eggs perianally - daytime collection significantly reduces yield.',
      'D-shaped asymmetric outline is diagnostic; larvae inside confirm freshness but are not required for ID.',
      'Most common helminth infection in the US; school-age children are the highest-risk group.'
    ],
    interpretationTitle: 'Enterobius tape prep interpretation guide',
    interpretationRows: [
      ['D-shaped egg, flat side, thin shell, larva inside', 'Enterobius vermicularis - positive', 'Report and treat; household contacts should also be evaluated given fecal-oral and environmental transmission'],
      ['D-shaped outline, collapsed shell, no larval detail', 'Enterobius vermicularis - positive (older egg)', 'Shape alone is sufficient for ID; report as positive'],
      ['No eggs on 1 tape prep', 'Indeterminate - false negative likely', 'Collect 3 consecutive early-morning preps; sensitivity increases to ~90% with 3 exams']
    ],
    takeaways: [
      'D-shaped (asymmetric, one flat side) is the diagnostic clue - no other worm egg has this shape.',
      'Tape prep only: routine stool O&P will miss Enterobius in virtually all cases.',
      'Collect early morning on 3 consecutive days for best sensitivity.'
    ],
    remember: 'D-shape + thin shell + larva inside = Enterobius egg. Tape prep, not O&P.',
    divr: {
      detect: 'Perianal tape prep (cellophane tape or Swube paddle), early morning before bathing - NOT routine stool O&P',
      identify: ['D-shaped egg: one flat side, one curved side - pathognomonic outline', 'Thin colorless shell, 50-60 x 20-30 um', 'Larva visible inside in fresh preparations'],
      verify: 'D-shape is pathognomonic; collect 3 consecutive early-morning preps for ~90% sensitivity',
      report: 'Report as Enterobius vermicularis eggs present; note collection timing; do not report from single artifact-like structure'
    }
  },
  {
    slug: 'strongyloides-stercoralis-larva',
    title: 'Strongyloides stercoralis: Rhabditiform Larva',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Strongyloides stercoralis rhabditiform larva in fresh stool: short buccal channel and visible genital primordium as the key morphologic clues against hookworm larval mimic.',
    boardTitle: 'Strongyloides stercoralis: rhabditiform vs. filariform larva',
    boardNote: 'Rhabditiform (passed in stool): short buccal channel (key vs. hookworm: long buccal channel), genital primordium visible. Filariform (infective): longer, notched tail, no genital primordium. Size ~250 um (rhabditiform).',
    ariaLabel: 'Illustrated Strongyloides stercoralis rhabditiform larva showing short buccal channel and genital primordium, with filariform comparator',
    visualType: 'microscope-strongyloides',
    tubes: [
      {
        id: 'A',
        label: 'Rhabditiform',
        name: 'Short buccal channel, genital primordium visible, ~250 um',
        colors: { slant: '#e8f0e0', butt: '#6a9860', base: '#2a4820' },
        note: '~250 um. Short buccal channel is the primary clue vs. hookworm larvae (long buccal channel). Genital primordium: a cluster of cells visible in the mid-body - not present in hookworm rhabditiform larvae. Found in fresh stool; Baermann or agar plate method improves sensitivity. The stage passed in stool in primary infections.'
      },
      {
        id: 'B',
        label: 'Filariform',
        name: 'Notched tail, ~550 um, infective stage',
        colors: { slant: '#d8e8d0', butt: '#4a7848', base: '#1a3810' },
        note: '~550 um. Infective stage - develops from rhabditiform in soil or intestine (autoinfection). Notched tail (vs. hookworm filariform: pointed tail). No genital primordium. Finding filariform larvae in stool suggests hyperinfection - a clinical emergency in immunocompromised patients.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/strongyloides-rhabditiform-larva-cdc-dpdx.jpg',
        alt: 'A Strongyloides stercoralis rhabditiform larva in a wet mount, with arrows added by the source marking the short buccal cavity and the prominent genital primordium.',
        caption: 'Wet mount. The arrows are the source’s own: they mark the short buccal cavity at the head and the large genital primordium partway down. Those two features separate this from a hookworm larva.',
        stageLabel: 'Rhabditiform larva',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/strongyloidiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/strongyloides-filariform-larva-cdc-dpdx.jpg',
        alt: 'A Strongyloides stercoralis filariform larva in a wet mount, long and slender with a notched tail.',
        caption: 'Wet mount, no markings. The infective stage: longer, slimmer, with no obvious buccal cavity and a notched tail at the end.',
        stageLabel: 'Filariform larva',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/strongyloidiasis/index.html'
      }
    ],
    readoutTitle: 'What to look for by larval stage',
    readoutRows: [
      ['Short buccal channel', 'Strongyloides rhabditiform', 'Most critical clue vs. hookworm rhabditiform larvae which have a longer buccal channel'],
      ['Genital primordium (cell cluster, mid-body)', 'Strongyloides rhabditiform', 'Not present in hookworm larvae; confirms Strongyloides when visible'],
      ['Notched tail', 'Strongyloides filariform larva', 'Hookworm filariform has a pointed tail - use tail shape to differentiate infective stages'],
      ['~250 um length, actively motile', 'Rhabditiform in fresh stool', 'Must examine fresh warm stool (within 1-2 hours) or use Baermann/agar plate method'],
      ['Filariform larvae in stool (not soil-exposed)', 'Possible hyperinfection or dissemination', 'In immunocompromised hosts, finding filariform in stool or other sites warrants urgent evaluation']
    ],
    trapTitle: 'Hookworm rhabditiform larvae are the primary mimic',
    trapBody: 'If hookworm eggs are also present (Strongyloides does not pass eggs in stool), larvae may hatch from hookworm eggs in old stool specimens. The short buccal channel and genital primordium of Strongyloides are the critical distinguishing features.',
    trapBullets: [
      'Strongyloides does not pass eggs in stool - finding rhabditiform larvae without eggs is expected for Strongyloides.',
      'Hookworm passes eggs (not larvae) in fresh stool; larvae only appear if stool sits at room temperature >24 h.',
      'Strongyloides serology (ELISA) is highly sensitive and often the preferred initial test; O&P sensitivity for Strongyloides is low in light infections.'
    ],
    interpretationTitle: 'Strongyloides larval identification guide',
    interpretationRows: [
      ['Rhabditiform larva, short buccal channel, genital primordium', 'Strongyloides stercoralis', 'Report and treat; evaluate for hyperinfection risk (immunosuppression, steroid use)'],
      ['Rhabditiform larva, long buccal channel, no genital primordium', 'Hookworm rhabditiform (from hatched egg)', 'Confirm by finding hookworm eggs in the same specimen; examine fresh stool only'],
      ['Filariform larva in stool, notched tail', 'Strongyloides filariform - possible hyperinfection', 'Urgent: assess immune status; filariform larvae may carry gut bacteria causing sepsis in hyperinfection syndrome']
    ],
    takeaways: [
      'Short buccal channel + genital primordium = Strongyloides rhabditiform (vs. hookworm: long buccal channel, no genital primordium).',
      'Strongyloides passes larvae, not eggs - rhabditiform larvae in stool without eggs = Strongyloides until proven otherwise.',
      'Filariform larvae in stool = possible hyperinfection: assess immune status urgently.'
    ],
    remember: 'Short buccal channel + genital primordium = Strongyloides. Long buccal channel = hookworm. Filariform in stool = hyperinfection risk.',
    divr: {
      detect: 'Fresh stool (<2 h); Baermann funnel or agar plate culture improves sensitivity; serology (ELISA) for chronic or low-burden cases',
      identify: ['Rhabditiform: short buccal channel (key vs. hookworm: long), genital primordium visible mid-body', 'Filariform: notched tail, longer (~550 um), no genital primordium', 'Strongyloides passes larvae - not eggs - in stool'],
      verify: 'Hookworm rhabditiform mimic: long buccal channel, no genital primordium; serology sensitive for chronic infections',
      report: 'Report larval stage (rhabditiform or filariform); if filariform present in stool, note possible hyperinfection - clinical correlation required'
    }
  },
  {
    slug: 'hookworm-egg',
    title: 'Hookworm: Oval Thin-Shelled Egg with Morula',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing hookworm eggs (Ancylostoma duodenale and Necator americanus) in stool: oval, thin-shelled, with segmented morula and a clear space between shell and embryo.',
    boardTitle: 'Hookworm egg: thin shell, morula, clear space',
    boardNote: 'Oval, 55-75 x 35-45 um, thin colorless shell with a visible clear space between shell and embryo. Contains 2-8 cell morula in freshly passed stool. A. duodenale and N. americanus eggs are morphologically identical.',
    ariaLabel: 'Illustrated hookworm egg showing thin colorless oval shell with segmented morula and clear space inside',
    visualType: 'microscope-hookworm',
    tubes: [
      {
        id: 'A',
        label: 'Fresh egg',
        name: 'Oval, thin shell, morula, clear space',
        colors: { slant: '#ece8d8', butt: '#a09068', base: '#4a3818' },
        note: '55-75 x 35-45 um. Oval. Thin, colorless shell. Clear (unstained) space between shell wall and embryo. Contains 2-8 cell morula in freshly passed stool. In old specimens, larva may develop and hatch - do not examine stool older than 24 h without refrigeration.'
      },
      {
        id: 'B',
        label: 'Embryonated egg',
        name: 'Developed larva inside, shell intact, found in old or held specimens',
        colors: { slant: '#e0dcc8', butt: '#7a6848', base: '#3a2810' },
        note: 'If stool is not examined fresh, hookworm eggs embryonate and may hatch, releasing rhabditiform larvae that mimic Strongyloides. Key: fresh hookworm stool shows morula (not larvae). Finding larvae in fresh stool (not old specimen) = Strongyloides. Refrigerate stool if processing is delayed.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/hookworm-egg-wetmount-cdc-dpdx.jpg',
        alt: 'A hookworm egg in an unstained wet mount, thin-shelled with a multicelled morula inside and a clear space under the shell.',
        caption: 'Unstained wet mount. Thin, smooth, colourless shell with a clear gap under it and a ball of four to eight cells inside. Hookworm species cannot be told apart on the egg.',
        stageLabel: 'Egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/hookworm/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/hookworm-rhabditiform-larva-cdc-dpdx.jpg',
        alt: 'A hookworm rhabditiform larva in a wet preparation.',
        caption: 'Wet preparation. Larvae appear when a stool sits too long before examination, and a hookworm larva has a long buccal cavity, unlike the short one in Strongyloides.',
        stageLabel: 'Rhabditiform larva',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/hookworm/index.html'
      }
    ],
    readoutTitle: 'What to look for in fresh stool',
    readoutRows: [
      ['Oval, thin colorless shell, 55-75 um', 'Hookworm egg', 'Thin shell + clear space between shell and morula is the bench clue; size distinguishes from Strongyloides (no eggs in stool)'],
      ['2-8 cell morula inside', 'Fresh hookworm egg', 'Morula = recently passed egg; well-developed larva inside = old specimen held at room temperature'],
      ['Clear (unstained) space between shell and embryo', 'Hookworm - present in fresh specimens', 'Space shrinks as embryo develops; its presence confirms freshness'],
      ['Thin shell without knobbed outer coat', 'Hookworm - not Ascaris', 'Ascaris lumbricoides eggs have a thick outer coat (fertile) or no outer coat (unfertile); hookworm has a thin, smooth shell'],
      ['Larvae in fresh stool (no eggs)', 'Strongyloides, not hookworm', 'Hookworm larvae appear only in old stool; Strongyloides passes larvae in fresh stool']
    ],
    trapTitle: 'Old stool specimens produce hookworm larvae that mimic Strongyloides',
    trapBody: 'Hookworm eggs hatch at room temperature within hours to days. If a stool specimen is not examined fresh, larvae present may be hookworm-derived - not Strongyloides. Always correlate with specimen age and storage conditions.',
    trapBullets: [
      'A. duodenale and N. americanus are morphologically identical - species differentiation requires larval culture or molecular testing.',
      'Hookworm eggs stain poorly with iodine; wet preparation (normal saline or iodine) is standard for O&P.',
      'Concentration methods (formalin-ethyl acetate sedimentation or zinc sulfate flotation) improve sensitivity for light infections.'
    ],
    interpretationTitle: 'Hookworm egg identification guide',
    interpretationRows: [
      ['Oval, thin shell, morula, clear space - fresh stool', 'Hookworm egg - positive', 'Report and treat; species ID (A. duodenale vs. N. americanus) not required clinically'],
      ['Oval, thin shell, larvae inside - old stool', 'Hookworm egg (embryonated) - positive, note specimen age', 'Confirm specimen was not fresh; larvae in old stool from hookworm eggs do not indicate Strongyloides'],
      ['Thin-shelled egg, no outer coat, similar size', 'Hookworm vs. other nematodes', 'Compare size and shell structure; Trichuris is barrel-shaped with bipolar plugs; Ascaris has thick coat']
    ],
    takeaways: [
      'Thin colorless oval shell + morula + clear space = hookworm egg in fresh stool.',
      'Never examine stool older than 24 h at room temperature for helminth larvae - hatched larvae may be mistaken for Strongyloides.',
      'A. duodenale and N. americanus eggs cannot be morphologically distinguished; species ID is not clinically required.'
    ],
    remember: 'Oval + thin shell + morula + clear space = hookworm. Fresh stool only for larvae differentiation.',
    divr: {
      detect: 'Fresh stool (<24 h at room temp) - saline or iodine wet prep; formalin-ethyl acetate sedimentation concentration',
      identify: ['Oval, thin colorless shell, 55-75 x 35-45 um', 'Clear space between shell wall and embryo', '2-8 cell morula in freshly passed stool; larvae only appear in old or held specimens'],
      verify: 'A. duodenale and N. americanus morphologically identical - species differentiation not clinically required; larvae in old stool may be hookworm-derived, not Strongyloides',
      report: 'Report as hookworm eggs detected; note specimen freshness; clinical correlation required'
    }
  },
  {
    slug: 'trichuris-trichiura-egg',
    title: 'Trichuris trichiura: Barrel-Shaped Egg with Bipolar Plugs',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Trichuris trichiura (whipworm) eggs in stool: barrel-shaped brown shell with hyaline bipolar plugs at each end - one of the most visually distinctive helminth eggs.',
    searchTitle: 'Trichuris Eggs: Barrel Shape With a Plug at Each End',
    searchDescription:
      'The whipworm egg is a 50 to 55 micron barrel with a thick golden-brown shell and a clear hyaline plug at both poles. A fresh egg holds a single cell.',
    boardTitle: 'Trichuris trichiura egg: barrel shape and bipolar plugs',
    boardNote: 'Barrel-shaped (football-shaped), golden-brown shell, 50-55 x 22-24 um. Hyaline (colorless) plugs protrude from both poles. Unsegmented single cell inside when freshly passed. Eggs float with zinc sulfate but not with formalin-ethyl acetate sedimentation alone.',
    ariaLabel: 'Illustrated Trichuris trichiura egg showing barrel shape with bipolar hyaline plugs at each end',
    visualType: 'microscope-trichuris',
    tubes: [
      {
        id: 'A',
        label: 'Egg',
        name: 'Barrel shape, bipolar hyaline plugs',
        colors: { slant: '#f0e4b0', butt: '#a07830', base: '#5c3c10' },
        note: '50-55 x 22-24 um. Barrel (football) shape is pathognomonic among intestinal helminth eggs. Golden-brown thick shell. Hyaline (colorless, refractile) plugs protrude from both poles. Interior contains a single unsegmented cell in freshly passed stool. Light infections may be missed - use concentration methods.'
      },
      {
        id: 'B',
        label: 'Embryonated egg',
        name: 'Embryonated - plugs intact',
        colors: { slant: '#e8d898', butt: '#886820', base: '#402808' },
        note: 'In older or soil-derived specimens, the single cell develops into a fully formed larva. Bipolar plugs remain intact. The barrel outline and plug morphology are unchanged regardless of internal development stage - shape alone identifies this egg. Embryonated eggs are infective; handle with standard precautions.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/trichuris-egg-typical-cdc-dpdx.jpg',
        alt: 'Trichuris trichiura egg in a wet mount, barrel-shaped with a clear polar plug at each end.',
        caption: 'Wet mount. The barrel outline with a clear plug at each end is unmistakable once you have seen it, and the plugs sit flush rather than protruding.',
        stageLabel: 'Typical egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichuriasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/trichuris-egg-atypical-cdc-dpdx.jpg',
        alt: 'An atypical Trichuris trichiura egg in a wet mount, distorted in shape with irregular polar plugs.',
        caption: 'Wet mount. The same species, distorted. Atypical eggs turn up in treated patients and in heavy infections, so an odd shape is not a reason to call it something else.',
        stageLabel: 'Atypical egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichuriasis/index.html'
      }
    ],
    readoutTitle: 'What to look for in stool',
    readoutRows: [
      ['Barrel (football) shape', 'Trichuris trichiura', 'Pathognomonic among intestinal helminths - no other common egg has this symmetric barrel outline'],
      ['Bipolar hyaline plugs', 'T. trichiura - confirm', 'Colorless, refractile plugs at each pole; if absent, reconsider ID; plugs persist regardless of internal development stage'],
      ['Golden-brown thick shell', 'T. trichiura', 'Shell color and thickness distinguish from thin-shelled hookworm; Ascaris has similar thickness but different shape'],
      ['Single cell inside (fresh)', 'Unsegmented T. trichiura egg', 'No morula - unlike hookworm (2-8 cells); fully developed larva = older specimen or soil-derived'],
      ['50-55 um length', 'T. trichiura', 'Size eliminates most mimics; Capillaria hepatica and C. philippinensis have similar plugged eggs but different clinical context']
    ],
    trapTitle: 'Capillaria eggs are a size-matched mimic with bipolar plugs',
    trapBody: 'Capillaria hepatica and C. philippinensis eggs also have bipolar plugs and a similar barrel shape but differ in size (C. hepatica: 51-67 um, pitted shell) and clinical context (hepatic vs. intestinal vs. seafood exposure). Trichuris bipolar plugs are smoother and more protruding. Clinical history resolves most cases.',
    trapBullets: [
      'T. trichiura causes whipworm infection via fecal-oral route in warm climates; eggs require 3-4 weeks in soil to become infective.',
      'Heavy infections cause rectal prolapse and iron-deficiency anemia, especially in children.',
      'Zinc sulfate flotation (specific gravity 1.18) improves recovery; formalin-ethyl acetate alone may not float these denser eggs.'
    ],
    interpretationTitle: 'Trichuris trichiura egg identification guide',
    interpretationRows: [
      ['Barrel shape, bipolar plugs, golden-brown shell', 'Trichuris trichiura - positive', 'Report with approximate burden estimate (few, moderate, many eggs per low-power field)'],
      ['Similar shape, pitted shell, different size', 'Capillaria spp. - rule out', 'Use clinical history (hepatic mass vs. intestinal symptoms vs. fish ingestion) and morphologic detail to differentiate'],
      ['Barrel outline, no internal detail visible', 'T. trichiura - acceptable ID', 'Bipolar plugs alone are sufficient for positive report; internal cell stage does not affect ID']
    ],
    takeaways: [
      'Barrel shape + bipolar hyaline plugs = Trichuris trichiura - one of the most morphologically distinctive helminth eggs.',
      'Bipolar plugs are retained in all developmental stages - use shape + plugs regardless of internal content.',
      'Capillaria spp. are the primary mimic; differentiate using plug texture, size, and clinical context.'
    ],
    remember: 'Barrel shape + bipolar plugs = Trichuris. No other common intestinal egg looks like this.',
    divr: {
      detect: 'Fresh or fixed stool - saline or iodine wet prep; zinc sulfate flotation (SG 1.18) concentration improves recovery',
      identify: ['Barrel (football) shape, golden-brown shell, 50-55 x 22-24 um', 'Bipolar hyaline plugs at both poles - retained in all developmental stages', 'Unsegmented single cell when freshly passed'],
      verify: 'Shape + plugs are pathognomonic among common intestinal helminths; Capillaria spp. are size-matched mimics - use plug texture and clinical/geographic context',
      report: 'Report as Trichuris trichiura eggs detected; estimate burden per low-power field per lab SOP; clinical correlation required'
    }
  },
  {
    slug: 'plasmodium-falciparum-smear',
    title: 'Plasmodium falciparum: Thin Blood Smear',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Plasmodium falciparum on Giemsa-stained thin blood smear: delicate ring forms, multiple rings per RBC, accole (applique) forms, and banana-shaped gametocytes as diagnostic anchors.',
    boardTitle: 'Plasmodium falciparum: ring forms and gametocyte',
    boardNote: 'Ring forms: delicate, small (1/5 of RBC diameter), multiple per RBC, accole (peripheral placement). Double chromatin dots in some rings. RBC size is normal (not enlarged). Gametocyte: banana-shaped (crescent) - pathognomonic for P. falciparum. No visible schizonts on peripheral smear (sequestered).',
    ariaLabel: 'Illustrated Plasmodium falciparum thin blood smear showing multiple delicate ring forms in a normal-sized RBC and a banana-shaped gametocyte',
    visualType: 'microscope-plasmodium',
    tubes: [
      {
        id: 'A',
        label: 'Ring forms',
        name: 'Delicate rings, accole forms, multiple per RBC',
        colors: { slant: '#f4e0d8', butt: '#d4607880', base: '#7a1830' },
        note: 'Ring diameter ~1/5 of RBC diameter (smaller than other Plasmodium). Multiple rings per RBC (>1 ring = strong P. falciparum clue). Accole (applique) forms: ring positioned at the very edge of the RBC membrane. Double chromatin dots in some rings. RBC not enlarged (Schuffner dots absent). Schizonts not visible on peripheral smear - sequestered in deep vessels.'
      },
      {
        id: 'B',
        label: 'Gametocyte',
        name: 'Banana (crescent) shape, pathognomonic for P. falciparum',
        colors: { slant: '#e8d0c8', butt: '#984858', base: '#5a2028' },
        note: 'Banana/crescent shape is pathognomonic - no other Plasmodium species produces crescent gametocytes. Appear 7-15 days into infection. Macro- (female) and microgametocytes (male) differ slightly in color and chromatin. Their presence alongside ring forms confirms P. falciparum. Peripheral smear may show gametocytes even after ring forms clear with treatment.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-falciparum-rings-cdc-dpdx.jpg',
        alt: 'Plasmodium falciparum ring-form trophozoites on a Giemsa-stained thin blood film, several small rings in normal-sized red cells.',
        caption: 'Thin film, Giemsa. Small delicate rings, some carrying two chromatin dots, and more than one parasite in a single cell. Heavy parasitaemia with rings and nothing else points hard at falciparum.',
        stageLabel: 'Ring forms',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-falciparum-gametocyte-cdc-dpdx.jpg',
        alt: 'A banana-shaped Plasmodium falciparum gametocyte on a Giemsa-stained thin blood film.',
        caption: 'Thin film. The banana-shaped gametocyte. Nothing else on a malaria film looks like this, so finding one settles the species even when the rings are ambiguous.',
        stageLabel: 'Gametocyte',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-falciparum-maurers-clefts-cdc-dpdx.jpg',
        alt: 'Plasmodium falciparum ring forms on a Giemsa-stained thin film, with coarse red Maurer\'s clefts in the host cell cytoplasm.',
        caption: 'Thin film. The coarse red blotches in the infected cells are Maurer\'s clefts. Fewer and coarser than the fine, even Schuffner\'s stippling of vivax and ovale, and the host cells stay normal size.',
        stageLabel: 'Maurer\'s clefts',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      }
    ],
    readoutTitle: 'What to look for on thin blood smear',
    readoutRows: [
      ['Multiple rings per RBC (>1)', 'P. falciparum - strong clue', 'Other Plasmodium species rarely show more than 1 ring per RBC; >1 ring per cell is a key P. falciparum feature'],
      ['Accole (applique) ring at RBC margin', 'P. falciparum', 'Ring form adhered to the inner margin of the RBC - characteristic positioning; other species show central or random placement'],
      ['Double chromatin dots in ring', 'P. falciparum ring (some)', 'Single chromatin dot is more common; when present, double dots are specific for P. falciparum'],
      ['RBC normal size, no Schuffner dots', 'P. falciparum (not P. vivax or P. ovale)', 'P. vivax and P. ovale enlarge the RBC and show Schuffner dots; P. malariae has band-form trophozoites in normal RBCs'],
      ['Banana-shaped gametocyte', 'P. falciparum - pathognomonic', 'Crescent/banana gametocyte is found only in P. falciparum; confirms species even without ring morphology details'],
      ['No schizonts on peripheral smear', 'P. falciparum - expected', 'Schizonts are sequestered in deep capillaries; absence from blood smear does not exclude P. falciparum']
    ],
    trapTitle: 'High parasitemia on smear indicates severe malaria risk',
    trapBody: 'P. falciparum causes the most severe malaria. Any parasitemia >5% (% of infected RBCs) suggests severe disease. The smear alone underestimates true parasitemia due to deep-vessel sequestration. Urgent clinical correlation and treatment are required even at low smear counts if P. falciparum is suspected.',
    trapBullets: [
      'RDT (rapid diagnostic test) and PCR are used alongside smear; thick smear is more sensitive for detecting low parasitemia.',
      'P. knowlesi mimics P. malariae on smear but causes rapidly progressive severe disease - use PCR in returned travelers from Southeast Asia.',
      'Giemsa stain (pH 7.2) is the gold standard; Wright-Giemsa is an acceptable alternative. Thin smear for species ID, thick smear for parasite count.'
    ],
    interpretationTitle: 'P. falciparum smear interpretation guide',
    interpretationRows: [
      ['Delicate rings, multiple/RBC, accole, ± double chromatin', 'P. falciparum ring stage - positive', 'Quantify parasitemia (% infected RBCs); report immediately; initiate treatment discussion'],
      ['Banana-shaped gametocyte', 'P. falciparum gametocyte - species confirmed', 'Pathognomonic; report even if ring forms are absent or reduced after partial treatment'],
      ['Ring forms, RBC not enlarged, no Schuffner dots, no schizonts', 'P. falciparum or P. malariae', 'P. malariae has band-form trophozoites and lower parasitemia; confirm with PCR if morphology is equivocal']
    ],
    takeaways: [
      'Multiple rings per RBC + accole placement + delicate ring size = P. falciparum.',
      'Banana gametocyte is pathognomonic for P. falciparum - report species confirmed when seen.',
      'No schizonts on peripheral smear is expected (not a gap); quantify parasitemia and report urgently.'
    ],
    remember: 'Multiple delicate rings/RBC + accole + banana gametocyte = P. falciparum. Normal RBC size, no Schuffner dots, no schizonts on smear.',
    divr: {
      detect: 'EDTA peripheral blood - thick smear (sensitivity/count) + thin smear (species ID); Giemsa pH 7.2; oil immersion at 1000x',
      identify: ['Delicate ring forms ~1/5 RBC diameter; multiple rings per RBC', 'Accole (applique) forms: ring at RBC membrane edge', 'Banana/crescent gametocyte - pathognomonic for P. falciparum', 'Normal RBC size; no Schuffner dots; no schizonts in peripheral blood'],
      verify: 'RDT and PCR alongside smear; quantify parasitemia (% infected RBCs); thick smear for sensitivity',
      report: 'Report species and parasitemia %; urgent notification required for P. falciparum; molecular or antigen testing may be used depending on method - clinical correlation required'
    }
  },
  {
    slug: 'babesia-ring-forms',
    title: 'Babesia spp.: Ring Forms and Maltese Cross Tetrad',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Babesia spp. on Giemsa-stained thin blood smear: small pleomorphic ring forms, extracellular merozoites, and the pathognomonic Maltese cross (tetrad) arrangement.',
    boardTitle: 'Babesia ring forms and tetrad (Maltese cross)',
    boardNote: 'Ring forms smaller than P. falciparum (1-5 um), often extracellular, up to 4 rings per RBC. Tetrad (Maltese cross): 4 merozoites in cross arrangement - pathognomonic for Babesia. No hemozoin (malaria pigment). RBC not enlarged. B. microti (US) vs. B. divergens (Europe) differ in severity but not reliably in morphology.',
    ariaLabel: 'Illustrated Babesia ring forms in red blood cell showing multiple small rings, and Maltese cross tetrad arrangement',
    visualType: 'microscope-babesia',
    tubes: [
      {
        id: 'A',
        label: 'Ring forms',
        name: 'Small pleomorphic rings, extracellular forms',
        colors: { slant: '#f4e0d8', butt: '#c05870', base: '#6a1828' },
        note: '1-5 um. Smaller than P. falciparum rings. Pleomorphic - size and shape vary within a single smear. Multiple rings per RBC (up to 4). Extracellular ring forms (merozoites free in plasma) are a Babesia clue absent in Plasmodium. No hemozoin (malaria pigment). RBC not enlarged, no Schuffner dots.'
      },
      {
        id: 'B',
        label: 'Tetrad (Maltese cross)',
        name: 'Maltese cross tetrad - pathognomonic',
        colors: { slant: '#f0dcd0', butt: '#a84860', base: '#5a1020' },
        note: '4 merozoites arranged in a cross (Maltese cross or tetrad) - pathognomonic for Babesia, never seen in Plasmodium. Not always visible; absence does not exclude Babesia. Scanning multiple low-power fields before calling negative is essential. When found, report as Babesia spp. and note the tetrad.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/babesia-rings-cdc-dpdx.jpg',
        alt: 'Babesia ring forms in a Giemsa-stained thin blood smear, several small rings of varying size inside red cells.',
        caption: 'Thin Giemsa smear. Several small rings in one cell, each a slightly different size and shape. Nothing brown or black anywhere, because Babesia makes no malaria pigment.',
        stageLabel: 'Ring forms',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/babesiosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/babesia-tetrad-cdc-dpdx.jpg',
        alt: 'Babesia tetrad in a Giemsa-stained thin blood smear, four merozoites joined in a cross inside one red cell.',
        caption: 'The cross sits in the middle of the field: four merozoites joined at a point. One of these in a whole smear is enough to call Babesia.',
        stageLabel: 'Tetrad (Maltese cross)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/babesiosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/babesia-extracellular-cdc-dpdx.jpg',
        alt: 'Babesia in a Giemsa-stained thin blood smear showing ring forms lying free in the plasma outside red cells.',
        caption: 'Look in the plasma between the cells, not only inside them. Rings lying free outside a red cell are a Babesia finding; Plasmodium does not do this.',
        stageLabel: 'Ring forms',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/babesiosis/index.html'
      }
    ],
    readoutTitle: 'What to look for on thin blood smear',
    readoutRows: [
      ['Tetrad (Maltese cross) - 4 merozoites in cross', 'Babesia - pathognomonic', 'Not always present; absence does not exclude Babesia; presence confirms species'],
      ['Extracellular ring forms (free in plasma)', 'Babesia - strong clue', 'Plasmodium does not produce extracellular rings; finding rings outside RBCs strongly suggests Babesia'],
      ['Multiple small rings/RBC, pleomorphic', 'Babesia or P. falciparum', 'Babesia rings are smaller and more pleomorphic; no malaria pigment; use tetrad/extracellular rings to differentiate'],
      ['No hemozoin (malaria pigment)', 'Babesia - supports (Plasmodium: pigment in older stages)', 'Absence of brown/black pigment in late-stage cells is a Babesia clue; Plasmodium produces hemozoin from hemoglobin digestion'],
      ['RBC not enlarged, no Schuffner dots', 'Babesia or P. falciparum/malariae', 'Enlarged RBC with Schuffner dots = P. vivax or P. ovale; normal size RBCs shared by Babesia and P. falciparum'],
      ['Travel to endemic area (northeast US coast, splenectomy)', 'Babesia microti risk', 'B. microti is tick-borne (Ixodes scapularis); asplenic and immunocompromised patients are at highest risk for severe disease']
    ],
    trapTitle: 'Babesia rings mimic P. falciparum - use tetrad and extracellular forms to differentiate',
    trapBody: 'Both Babesia and P. falciparum show multiple small rings per RBC in normal-sized cells without Schuffner dots. The Maltese cross (tetrad) and extracellular rings are the only morphologic features specific to Babesia. PCR is required for species-level confirmation and for distinguishing Babesia from P. falciparum when morphology is equivocal.',
    trapBullets: [
      'Splenectomized patients can develop severe life-threatening Babesia infections even with B. microti, which is typically self-limited in immunocompetent hosts.',
      'B. divergens (Europe) is more virulent than B. microti; ring forms are similar but B. divergens often shows a higher percentage of infected RBCs.',
      'PCR and serology (IFA) are the confirmatory methods; morphology alone is insufficient for species-level ID.'
    ],
    interpretationTitle: 'Babesia smear interpretation guide',
    interpretationRows: [
      ['Maltese cross tetrad present', 'Babesia spp. - confirmed', 'Report as Babesia spp.; send PCR for species confirmation; assess spleen status and immune function'],
      ['Small pleomorphic rings, extracellular forms, no pigment', 'Babesia probable - confirm with PCR', 'Report as suspicious for Babesia; PCR is confirmatory; exclude P. falciparum by clinical history and morphology'],
      ['Multiple small rings, RBC not enlarged, equivocal', 'Babesia vs. P. falciparum', 'Use travel history, tick exposure, splenectomy; send PCR and malaria RDT; do not delay treatment']
    ],
    takeaways: [
      'Maltese cross tetrad is pathognomonic for Babesia - report if found even if rings are equivocal.',
      'Extracellular ring forms (free in plasma) = Babesia; Plasmodium does not produce them.',
      'No hemozoin, normal RBC size, no Schuffner dots - shared with P. falciparum; use tetrad + clinical context to differentiate.'
    ],
    remember: 'Tetrad (Maltese cross) + extracellular rings + no pigment = Babesia. PCR confirms species.',
    divr: {
      detect: 'EDTA peripheral blood - Giemsa thin smear; thick smear for low parasitemia; PCR for species confirmation',
      identify: ['Small pleomorphic ring forms 1-5 um - more variable in size than P. falciparum rings', 'Extracellular ring forms free in plasma (absent in Plasmodium)', 'Maltese cross (tetrad): 4 merozoites in cross arrangement - pathognomonic when present; no hemozoin (malaria pigment)'],
      verify: 'PCR required for species confirmation; IFA serology; differentiate from P. falciparum by tetrad + extracellular rings + no hemozoin',
      report: 'Report as Babesia spp. if morphology consistent; confirm with PCR; molecular or antigen testing may be used depending on method - clinical correlation required'
    }
  },
  {
    slug: 'trypanosoma-trypomastigote',
    title: 'Trypanosoma cruzi: Trypomastigote in Blood Film',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Trypanosoma cruzi on Giemsa-stained thin blood film: C- or U-shaped trypomastigote with large posterior kinetoplast, undulating membrane, and single anterior flagellum.',
    boardTitle: 'Trypanosoma cruzi: trypomastigote and amastigote',
    boardNote: 'Trypomastigote (blood): C- or U-shaped, 16-20 um, large posterior kinetoplast, undulating membrane, anterior free flagellum. Amastigote (tissue): round/oval, 1-4 um, kinetoplast bar visible. T. brucei trypomastigote: smaller kinetoplast, more slender, no C-shape.',
    ariaLabel: 'Illustrated Trypanosoma cruzi trypomastigote showing C-shape with large posterior kinetoplast and undulating membrane in blood film',
    visualType: 'microscope-trypanosoma',
    tubes: [
      {
        id: 'A',
        label: 'Trypomastigote',
        name: 'C-shape, large posterior kinetoplast',
        colors: { slant: '#f8f0e8', butt: '#7858a0', base: '#3a2860' },
        note: '16-20 um. C- or U-shaped body in blood smear is the key low-power clue. Large round-to-oval posterior kinetoplast (filled with kinetoplast DNA) - larger than T. brucei. Undulating membrane runs along body length. Single anterior free flagellum. Found in blood during acute Chagas disease. T. brucei has a smaller kinetoplast and more slender, straight body.'
      },
      {
        id: 'B',
        label: 'Amastigote',
        name: 'Round amastigotes in macrophage, two dark dots',
        colors: { slant: '#e8dcd0', butt: '#6848a0', base: '#2c1858' },
        note: '1-4 um. Found intracellularly in cardiac muscle, smooth muscle, and macrophages during chronic Chagas disease. Round to oval, no external flagellum, small dark nucleus + bar-shaped kinetoplast side by side. Pseudocysts (nests of amastigotes) in cardiac tissue are the hallmark of chronic disease. Not typically found in blood smear - require tissue biopsy or PCR for diagnosis in chronic phase.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/tcruzi-trypomastigote-cshape-cdc-dpdx.jpg',
        alt: 'Trypanosoma cruzi trypomastigote in a Giemsa-stained thin blood film, curved into a C between the red cells.',
        caption: 'Thin Giemsa film at scanning power. The organism is the curved body lying between the red cells. Find the C first, then look for anything smaller.',
        stageLabel: 'Trypomastigote',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trypanosomiasisamerican/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/tcruzi-trypomastigote-kinetoplast-cdc-dpdx.jpg',
        alt: 'High magnification of a Trypanosoma cruzi trypomastigote showing the large dark posterior kinetoplast and undulating membrane.',
        caption: 'The same stage at high power. The dark blob at the back end is the kinetoplast, and its size is what separates T. cruzi from T. brucei.',
        stageLabel: 'Trypomastigote',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trypanosomiasisamerican/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/tcruzi-amastigotes-heart-cdc-dpdx.jpg',
        alt: 'Trypanosoma cruzi amastigotes packed inside a cardiac muscle fibre in a hematoxylin and eosin stained tissue section.',
        caption: 'Heart muscle, H&E. A pseudocyst: a nest of round amastigotes packed inside one muscle fibre. This is chronic Chagas, and it is a tissue finding, not a blood one.',
        stageLabel: 'Amastigote',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trypanosomiasisamerican/index.html'
      }
    ],
    readoutTitle: 'What to look for in blood film and tissue',
    readoutRows: [
      ['C- or U-shape, large posterior kinetoplast', 'T. cruzi trypomastigote', 'C-shape in blood smear is the primary low-power clue; T. brucei is more slender and straight'],
      ['Large round posterior kinetoplast', 'T. cruzi (vs. T. brucei: small subterminal)', 'Kinetoplast size and position differ: T. cruzi = large posterior; T. brucei = small, subterminal'],
      ['Undulating membrane + anterior free flagellum', 'Trypomastigote (both species)', 'Present in all Trypanosoma blood forms; distinguishes from Leishmania (amastigote, no flagellum in tissue)'],
      ['Round cells 1-4 um with nucleus + kinetoplast bar, intracellular', 'Amastigote in tissue', 'Pseudocysts in cardiac muscle are characteristic of chronic Chagas; not found in peripheral blood smear'],
      ['No trypomastigotes in blood, cardiac symptoms, Latin American exposure', 'Chronic Chagas - consider PCR/serology', 'Parasitemia is low or absent in chronic phase; diagnosis requires serology (2 different tests) or PCR']
    ],
    trapTitle: 'T. cruzi and T. brucei trypomastigotes differ in shape and kinetoplast size',
    trapBody: 'T. cruzi: C- or U-shaped, large posterior kinetoplast. T. brucei (African trypanosomiasis): more slender, straight or slightly curved, small subterminal kinetoplast. Clinical and geographic context is essential - Chagas disease (Americas, Triatoma bug vector) vs. sleeping sickness (sub-Saharan Africa, tsetse fly vector).',
    trapBullets: [
      'Acute Chagas: trypomastigotes visible in blood smear; chronic phase requires serology (two tests) or PCR.',
      'T. brucei rhodesiense (East African) causes rapidly fatal sleeping sickness; T. brucei gambiense (West African) has a slower course.',
      'Congenital Chagas is an important route of transmission in non-endemic countries; screen pregnant women from endemic areas.'
    ],
    interpretationTitle: 'Trypanosoma identification guide',
    interpretationRows: [
      ['C/U-shaped trypomastigote, large posterior kinetoplast', 'T. cruzi - acute Chagas disease', 'Report urgently; begin evaluation for cardiac involvement; benznidazole or nifurtimox indicated'],
      ['Slender trypomastigote, small subterminal kinetoplast', 'T. brucei - African trypanosomiasis', 'Report urgently; CSF examination required to stage disease (hemolymphatic vs. CNS stage)'],
      ['Intracellular amastigotes, round + kinetoplast bar, cardiac tissue', 'T. cruzi chronic Chagas', 'Tissue diagnosis; confirm with serology; PCR used in chronic and congenital cases']
    ],
    takeaways: [
      'C/U-shape + large posterior kinetoplast = T. cruzi trypomastigote in blood.',
      'T. brucei: slender, straight, small subterminal kinetoplast - geographic context (Africa) confirms.',
      'Chronic Chagas: parasitemia absent; use serology (2 tests required) or PCR.'
    ],
    remember: 'C-shape + large posterior kinetoplast = T. cruzi. Slender + small kinetoplast = T. brucei. Geographic context always applies.',
    divr: {
      detect: 'EDTA peripheral blood (acute phase) - Giemsa thin or thick smear; buffy coat concentration; tissue biopsy for chronic phase',
      identify: ['Trypomastigote: C- or U-shaped body, 16-20 um, large round posterior kinetoplast', 'Undulating membrane + anterior free flagellum', 'Amastigote in tissue: round 1-4 um, nucleus + bar-shaped kinetoplast, intracellular in cardiac or smooth muscle'],
      verify: 'Serology (2 different assays required for diagnosis); PCR for chronic and congenital cases; morphology alone is insufficient for species-level ID',
      report: 'Report trypomastigote morphology and stain method; confirm per lab SOP; clinical correlation required'
    }
  },
  {
    slug: 'toxoplasma-gondii-tachyzoite',
    title: 'Toxoplasma gondii: Tachyzoite and Tissue Cyst',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Toxoplasma gondii tachyzoites and bradyzoite-filled tissue cysts: crescent-shaped tachyzoites, nucleus toward the broad end, and bradyzoites in PAS-positive tissue cysts.',
    searchTitle: 'Toxoplasma Tachyzoites: Crescent Shape, Nucleus at One End',
    searchDescription:
      'Tachyzoites are crescent-shaped and 4 to 8 microns, with one pointed end and the nucleus toward the broad end. Giemsa gives blue cytoplasm and a red nucleus.',
    boardTitle: 'Toxoplasma gondii: tachyzoite and tissue cyst with bradyzoites',
    boardNote: 'Tachyzoite: crescent/banana shape, 2-3 um wide x 4-8 um long, Giemsa: pale blue cytoplasm, red nucleus at broad end. Bradyzoites: within tissue cysts (up to 100 um), cyst wall PAS-positive. Brain, eye, heart, and skeletal muscle are primary tissue cyst locations.',
    ariaLabel: 'Illustrated Toxoplasma gondii tachyzoite showing crescent shape with nucleus at broad end, and tissue cyst containing bradyzoites',
    visualType: 'microscope-toxoplasma',
    tubes: [
      {
        id: 'A',
        label: 'Tachyzoite',
        name: 'Crescent 4-8 um, nucleus at broad end',
        colors: { slant: '#f0e8d8', butt: '#9878b8', base: '#4a2858' },
        note: '2-3 um wide x 4-8 um long. Crescent or banana shape. Giemsa: cytoplasm stains pale blue, nucleus stains red toward the broader end. One end is more pointed than the other. Found in acute infections, immunocompromised hosts, and congenital toxoplasmosis. Multiply rapidly (acute phase) by endodyogeny. Seen in BAL, CSF, peritoneal washings, and tissue impression smears.'
      },
      {
        id: 'B',
        label: 'Tissue cyst',
        name: 'Tissue cyst up to 100 um, bradyzoites inside',
        colors: { slant: '#e8dcc8', butt: '#c09868', base: '#603818' },
        note: 'Tissue cyst: up to 100 um, thin but distinct wall, PAS-positive. Contains hundreds of bradyzoites (slow-multiplying form, chronic stage). Bradyzoites are morphologically similar to tachyzoites but smaller and within the cyst. Preferentially located in brain, retina, cardiac and skeletal muscle. Cysts persist lifelong; reactivate under immunosuppression (CD4 <100 cells/umL).'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/toxoplasma-tachyzoites-cdc-dpdx.jpg',
        alt: 'Toxoplasma gondii tachyzoites in a Giemsa-stained smear of peritoneal fluid, crescent shaped with the nucleus toward the broad end.',
        caption: 'Giemsa smear of peritoneal fluid. Each crescent is asymmetric: one end pointed, the other blunt, with the nucleus sitting toward the blunt end.',
        stageLabel: 'Tachyzoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/toxoplasmosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/toxoplasma-tissue-cyst-brain-cdc-dpdx.jpg',
        alt: 'Toxoplasma gondii tissue cyst in brain tissue stained with hematoxylin and eosin, filled with bradyzoites.',
        caption: 'Brain tissue, H&E. The cyst is the round body filling the centre of the field, and the grain inside it is hundreds of bradyzoites.',
        stageLabel: 'Tissue cyst',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/toxoplasmosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/toxoplasma-tissue-cyst-unstained-cdc-dpdx.jpg',
        alt: 'Unstained Toxoplasma gondii tissue cyst showing the thin cyst wall and densely packed bradyzoites.',
        caption: 'The same structure unstained. With no colour to read, the thin wall and the packed bradyzoites inside are easier to make out.',
        stageLabel: 'Tissue cyst',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/toxoplasmosis/index.html'
      }
    ],
    readoutTitle: 'What to look for in stained preparations',
    readoutRows: [
      ['Crescent/banana shape, 4-8 um, nucleus at broad end', 'Toxoplasma tachyzoite', 'Giemsa or Wright stain shows pale blue cytoplasm and red nucleus; BAL or CSF are the most common diagnostic specimens'],
      ['One pointed end, one rounded end', 'Tachyzoite morphology', 'Asymmetry is the key shape clue; distinguishes from Leishmania amastigotes (round, smaller, intracellular)'],
      ['Round cyst up to 100 um, PAS+ wall, many organisms inside', 'Tissue cyst with bradyzoites', 'Hematoxylin-eosin shows cyst outline; PAS highlights cyst wall; bradyzoites visible at high magnification'],
      ['Intracellular clusters in macrophages (acute)', 'Tachyzoites or early tissue cysts', 'In acute phase, tachyzoites replicate in any nucleated cell; in immunocompromised, brain cysts reactivate'],
      ['No diagnostic stage in feces from human', 'Oocysts only from cats', 'Humans shed no diagnostic stages in stool; serology (IgM/IgG) and PCR are primary diagnostic tools']
    ],
    trapTitle: 'Serology, not morphology, is the primary diagnostic tool for toxoplasmosis',
    trapBody: 'Toxoplasma tachyzoites are rarely seen on smear in immunocompetent hosts. The primary diagnostic approach is serology (IgM for acute, IgG for past infection, IgG avidity for timing). PCR on CSF, amniotic fluid, or BAL is used for CNS, congenital, and immunocompromised cases. Morphology is confirmatory when organisms are seen.',
    trapBullets: [
      'Reactivation in HIV (CD4 <100) produces encephalitis; brain imaging shows ring-enhancing lesions; CSF PCR is the preferred diagnostic test.',
      'Congenital toxoplasmosis: fetal infection from primary maternal infection - IgM in newborn serum or PCR of amniotic fluid for diagnosis.',
      'Oocysts in cat feces are infective after 1-5 days sporulation; avoid changing cat litter during pregnancy.'
    ],
    interpretationTitle: 'Toxoplasma gondii identification guide',
    interpretationRows: [
      ['Crescent tachyzoites, pale blue cytoplasm, red nucleus at broad end', 'T. gondii tachyzoites - active infection', 'Report with specimen source; confirm with PCR and serology; urgent in CNS or congenital cases'],
      ['Round cyst, PAS+ wall, bradyzoites inside, in brain/muscle tissue', 'T. gondii tissue cyst - latent infection', 'Indicates seropositive/past infection; reactivation risk under immunosuppression; no treatment unless reactivation occurs'],
      ['Equivocal morphology', 'Confirm with PCR or serology', 'Tachyzoites may be confused with other intracellular organisms; PCR on specimen is definitive']
    ],
    takeaways: [
      'Crescent shape + nucleus at broad end = T. gondii tachyzoite on Giemsa/Wright stain.',
      'Tissue cyst (up to 100 um, PAS+ wall, bradyzoites inside) in brain/muscle = latent toxoplasmosis.',
      'Serology and PCR are the primary diagnostic tools; morphology is confirmatory when organisms are visualized.'
    ],
    remember: 'Crescent tachyzoite = acute. PAS+ tissue cyst with bradyzoites = latent/chronic. Serology and PCR drive diagnosis, not smear.',
    divr: {
      detect: 'BAL, CSF, peritoneal fluid, or tissue impression smear - Giemsa or Wright stain; serology for most cases (IgM/IgG)',
      identify: ['Tachyzoite: crescent 4-8 um, pale blue cytoplasm, red nucleus at broad end (Giemsa)', 'One pointed end, one rounded end - asymmetric shape', 'Tissue cyst: round up to 100 um, PAS-positive wall, bradyzoites packed inside'],
      verify: 'PCR on CSF/BAL/amniotic fluid for CNS/congenital; IgM + IgG serology; IgG avidity for timing of primary infection',
      report: 'Report tachyzoites with specimen source and stain; do not report from single artifact-like structure; confirm per SOP; clinical correlation required'
    }
  },
  {
    slug: 'leishmania-amastigotes',
    title: 'Leishmania spp.: Amastigotes in Tissue',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Leishmania donovani amastigotes (Leishman-Donovan bodies) in macrophages/Kupffer cells on Giemsa stain: small round organisms with nucleus and rod-shaped kinetoplast side by side.',
    boardTitle: 'Leishmania amastigote (LD body) and promastigote',
    boardNote: 'Amastigote (LD body): 2-4 um, round/oval, intracellular in macrophages/Kupffer cells. Giemsa: pale blue cytoplasm, purple nucleus, rod-shaped kinetoplast at right angle to nucleus. No external flagellum. Promastigote (culture/sand fly): elongated 15-25 um, anterior flagellum, kinetoplast anterior.',
    ariaLabel: 'Illustrated Leishmania amastigotes in Kupffer cell showing nucleus and rod-shaped kinetoplast, and promastigote form with anterior flagellum',
    visualType: 'microscope-leishmania',
    tubes: [
      {
        id: 'A',
        label: 'Amastigote (LD body)',
        name: 'Round 2-4 um - nucleus + kinetoplast bar (LD body)',
        colors: { slant: '#f4e8e0', butt: '#c07858', base: '#602820' },
        note: '2-4 um. Round to oval. No external flagellum. Giemsa: cytoplasm pale blue, round purple nucleus + bar-shaped kinetoplast (at roughly right angle to nucleus or perpendicular - "two dark dots" per cell). Found in macrophages, Kupffer cells (liver), spleen, bone marrow, and skin macrophages depending on species. L. donovani = visceral (kala-azar); L. major/tropica = cutaneous; L. braziliensis = mucocutaneous.'
      },
      {
        id: 'B',
        label: 'Promastigote',
        name: 'Elongated, anterior flagellum - culture form',
        colors: { slant: '#e8f0d8', butt: '#7898a0', base: '#285860' },
        note: '15-25 um elongated body. Anterior kinetoplast. Single anterior free flagellum. This is the form found in the sand fly vector (Lutzomyia in New World; Phlebotomus in Old World) and in NNN (Novy-MacNeal-Nicolle) culture medium. Not found in tissue smears from patients. Identifying promastigotes in culture confirms Leishmania but species-level ID requires molecular methods or isoenzyme analysis.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/leishmania-amastigotes-giemsa-cdc-dpdx.jpg',
        alt: 'Leishmania amastigotes in a Giemsa-stained tissue scraping, small round bodies in and around host macrophages.',
        caption: 'Giemsa tissue scraping. The large purple cells are host macrophages, and the speckling in and around them is amastigotes. Each one carries two dark dots.',
        stageLabel: 'Amastigote (LD body)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/leishmaniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/leishmania-amastigotes-touchprep-cdc-dpdx.jpg',
        alt: 'Leishmania amastigotes in a Giemsa-stained touch preparation, one macrophage filled with organisms.',
        caption: 'Touch prep, Giemsa. One macrophage is filled with amastigotes while the cells around it are empty. That is what a positive looks like at the bench.',
        stageLabel: 'Amastigote (LD body)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/leishmaniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/leishmania-amastigotes-he-cdc-dpdx.jpg',
        alt: 'Leishmania amastigotes in a skin biopsy stained with hematoxylin and eosin, lining the walls of vacuoles.',
        caption: 'Skin biopsy, H&E. The amastigotes line the walls of the vacuoles in a ring. H&E shows you they are there; Giemsa is what shows the kinetoplast.',
        stageLabel: 'Amastigote (LD body)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/leishmaniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/leishmania-promastigotes-culture-cdc-dpdx.jpg',
        alt: 'Leishmania promastigotes from culture, elongated bodies with anterior flagella clustered into rosettes.',
        caption: 'Culture, not patient tissue. Long bodies with a free flagellum, gathered into rosettes. You will not see this stage in a smear from a patient.',
        stageLabel: 'Promastigote',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/leishmaniasis/index.html'
      }
    ],
    readoutTitle: 'What to look for in tissue smears and biopsies',
    readoutRows: [
      ['Round 2-4 um organisms in macrophage cytoplasm', 'Leishmania amastigotes (LD bodies)', 'Giemsa on tissue impression smear or aspirate; bone marrow and spleen aspirate for visceral disease'],
      ['Nucleus + rod-shaped kinetoplast per organism', '"Two dark dots" pattern per amastigote', 'Both nucleus and kinetoplast stain dark purple on Giemsa; perpendicular arrangement distinguishes from Histoplasma or other round intracellular fungi'],
      ['No external flagellum visible in tissue forms', 'Amastigote - expected', 'Flagellum present only in promastigote (insect stage); absence in tissue is a feature, not a gap'],
      ['Elongated, anterior flagellum, anterior kinetoplast', 'Promastigote - culture or sand fly form', 'Seen in cultures; confirms Leishmania genus; molecular testing needed for species ID'],
      ['Macrophage rupture, free amastigotes', 'High burden infection', 'Free amastigotes may be seen in smears when parasitized macrophages rupture; count associated cells for burden estimate']
    ],
    trapTitle: 'Leishmania amastigotes mimic Histoplasma capsulatum in tissue',
    trapBody: 'Both Leishmania amastigotes and Histoplasma capsulatum appear as small round organisms within macrophages on H&E. Key distinction: Leishmania has a visible kinetoplast (bar-shaped dark structure) on Giemsa - Histoplasma does not have a kinetoplast and is GMS/PAS positive (fungal cell wall). Giemsa is essential for Leishmania diagnosis; GMS/PAS for fungi.',
    trapBullets: [
      'Visceral leishmaniasis (kala-azar): fever, splenomegaly, weight loss, pancytopenia - bone marrow or spleen aspirate for diagnosis.',
      'Cutaneous leishmaniasis: ulcerating skin lesion; aspirate from lesion margin (not center); rk39 antigen test available for L. donovani complex.',
      'Species identification matters for treatment (L. braziliensis requires systemic therapy); PCR on tissue is the most reliable method.'
    ],
    interpretationTitle: 'Leishmania identification guide',
    interpretationRows: [
      ['Round 2-4 um in macrophages, nucleus + kinetoplast on Giemsa', 'Leishmania amastigotes - positive', 'Report with specimen source and abundance; send PCR for species ID; clinical syndrome guides treatment selection'],
      ['Similar cells without kinetoplast, GMS/PAS positive', 'Histoplasma capsulatum - not Leishmania', 'Kinetoplast presence is the decisive feature; run GMS if fungi are suspected alongside Leishmania'],
      ['Promastigotes in culture or sand fly form', 'Leishmania spp. - genus confirmed', 'Culture on NNN medium at 22-26 degrees C; species ID by PCR/RFLP or isoenzyme electrophoresis']
    ],
    takeaways: [
      'Amastigote (LD body): round 2-4 um in macrophages, nucleus + bar-shaped kinetoplast at right angle = Leishmania on Giemsa.',
      'Kinetoplast is the key differentiator from Histoplasma - Histoplasma lacks a kinetoplast on Giemsa.',
      'Promastigotes (elongated + anterior flagellum) are the culture/insect form - not seen in tissue from patients.'
    ],
    remember: 'Two dark dots (nucleus + kinetoplast) in macrophage on Giemsa = Leishmania LD body. No kinetoplast = not Leishmania.',
    divr: {
      detect: 'Bone marrow aspirate (visceral), skin lesion margin biopsy (cutaneous), or spleen aspirate - Giemsa stain; NNN culture at 22-26 degrees C',
      identify: ['Amastigote (LD body): round 2-4 um, intracellular in macrophages or Kupffer cells', 'Two dark dots per cell: round nucleus + bar-shaped kinetoplast at roughly right angle', 'No external flagellum in tissue forms'],
      verify: 'Kinetoplast on Giemsa distinguishes from Histoplasma (no kinetoplast; GMS/PAS positive fungi); PCR for species-level ID',
      report: 'Report as Leishmania amastigotes with specimen source; do not report from single artifact-like structure; confirm per SOP; clinical correlation required'
    }
  },
  {
    slug: 'ascaris-lumbricoides-egg',
    title: 'Ascaris lumbricoides: Mammillated and Decorticate Eggs',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for Ascaris lumbricoides eggs: the bile-stained mammillated (bumpy) fertile egg - the most recognizable helminth egg in clinical parasitology - and the decorticate variant that has lost its outer coat.',
    searchTitle: 'Ascaris Eggs: Mammillated, Decorticate and Infertile',
    searchDescription:
      'The fertile egg is oval and 45 to 70 microns with a thick bumpy coat. Decorticate eggs have lost that coat; infertile eggs are longer with granular content.',
    boardTitle: 'Ascaris lumbricoides egg: fertile mammillated vs. decorticate/infertile',
    boardNote: 'Fertile egg: oval 45-70 um, thick bile-stained mammillated outer coat (bumpy), thick inner shell, unsegmented single cell. Decorticate: same fertile egg without mammillated coat - smooth surface, common after zinc sulfate flotation. Infertile: elongated 80-90 um, irregular outline, disorganized granular content - hardest form to identify.',
    ariaLabel: 'Illustrated Ascaris lumbricoides fertile egg showing bile-stained mammillated bumpy outer coat and inner shell, beside a smooth decorticate egg and a longer, granular infertile egg',
    visualType: 'microscope-ascaris',
    tubes: [
      {
        id: 'A',
        label: 'Fertile egg',
        name: 'Oval 45-70 um, mammillated outer coat',
        colors: { slant: '#f5e8c8', butt: '#c8880a', base: '#6a3808' },
        note: '45-70 um. Oval. Thick bile-stained (golden-brown) mammillated outer coat - the bumpy exterior is pathognomonic. Thick inner shell. Single unsegmented cell inside. The most common and recognizable form in clinical stool. High daily egg output (up to 200,000/day) means concentration is often not necessary for heavy infections.'
      },
      {
        id: 'B',
        label: 'Decorticate (left), infertile (right)',
        name: 'Lost its coat vs. longer, granular',
        colors: { slant: '#ece4c0', butt: '#9a7028', base: '#50280a' },
        note: 'Decorticate: fertile egg that has lost its mammillated coat - oval, thick inner shell, smooth surface. Common after zinc sulfate flotation or mechanical processing. Infertile: more elongated (80-90 um), thinner shell, coat thin or missing, irregular outline, disorganized granular content - the most difficult Ascaris egg to recognize. Finding classic mammillated eggs in the same specimen is the best confirmation for decorticate and infertile forms.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/ascaris-egg-fertilized-cdc-dpdx.jpg',
        alt: 'Fertilized Ascaris lumbricoides egg in a wet mount, oval with a thick shell and a bumpy outer coat.',
        caption: 'Wet mount. Round to oval, thick-shelled, with the lumpy mammillated coat around the outside and a single dense cell filling the middle. This is the common form you will meet.',
        stageLabel: 'Fertilized egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/ascariasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/ascaris-egg-unfertilized-cdc-dpdx.jpg',
        alt: 'Unfertilized Ascaris lumbricoides egg in a wet mount, longer and narrower with a thin irregular coat and disorganised granular contents.',
        caption: 'Wet mount. Longer, narrower, with a thinner and more irregular coat and coarse disorganised granules inside instead of one tidy cell. Same worm, and it still counts as a positive.',
        stageLabel: 'Unfertilized egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/ascariasis/index.html'
      }
    ],
    readoutTitle: 'What to look for in stool',
    readoutRows: [
      ['Oval, thick mammillated (bumpy) outer coat, bile-stained, 45-70 um', 'Ascaris lumbricoides fertile egg', 'Pathognomonic - no other common intestinal helminth egg has a thick bumpy outer coat at this size'],
      ['Oval, thick inner shell, smooth outer surface', 'Decorticate Ascaris egg', 'Coat lost during concentration; look for classic mammillated eggs in same prep for confirmation'],
      ['Elongated, irregular outline, disorganized granular content', 'Possible infertile Ascaris egg', 'Hardest form to ID alone; correlate with clinical context and presence of fertile eggs in specimen'],
      ['Single unsegmented (non-segmented) cell', 'Ascaris fertile egg feature', 'No morula or larva - unlike hookworm (morula inside) or Enterobius (larva inside)'],
      ['No outer coat, thick inner shell, oval outline', 'Decorticate vs. other helminth eggs', 'Decorticate Ascaris egg can resemble hookworm or other thin-shelled eggs - the thick shell and single cell separate it from hookworm, which is thin-shelled with a few cells inside']
    ],
    trapTitle: 'Decorticate and infertile Ascaris eggs are commonly misidentified',
    trapBody: 'Decorticate eggs (lacking the mammillated coat) are common after zinc sulfate flotation and can resemble other thick-shelled eggs. Infertile eggs are elongated with disorganized content and may not be recognized as Ascaris without context. Finding classic mammillated fertile eggs in the same specimen is the best confirmation strategy.',
    trapBullets: [
      'Ascaris is the most prevalent intestinal helminth worldwide - endemic in areas with poor sanitation and soil contamination.',
      'High daily egg output (up to 200,000 eggs/day per female) means most infections are detected without concentration.',
      'When the outer coat is absent, use the thick shell and the single unsegmented cell to anchor the ID. Size alone is not enough: hookworm eggs overlap at 57-76 um.'
    ],
    interpretationTitle: 'Ascaris lumbricoides egg identification guide',
    interpretationRows: [
      ['Oval, thick mammillated outer coat, bile-stained, 45-70 um', 'Ascaris lumbricoides fertile egg - positive', 'Report and treat; anthelmintic therapy indicated; screen household contacts in endemic settings'],
      ['Oval, smooth outer surface, thick inner shell', 'Decorticate Ascaris egg - consistent with positive', 'Confirm by finding mammillated eggs in same prep; report as A. lumbricoides consistent with; clinical correlation required'],
      ['Elongated, irregular, disorganized granular content', 'Possible infertile Ascaris egg', 'Still a positive once confirmed. Look for fertile eggs and get a second read before reporting; confirm per lab SOP']
    ],
    takeaways: [
      'Mammillated (bumpy) bile-stained outer coat on an oval egg = Ascaris lumbricoides fertile egg - pathognomonic.',
      'Decorticate eggs (smooth, no outer coat) are common after concentration methods - look for classic eggs in the same prep.',
      'Infertile eggs are elongated and irregular - difficult to ID alone; clinical context and co-detection of fertile eggs is required.'
    ],
    remember: 'Bumpy bile-stained oval = Ascaris. Decorticate (smooth oval, thick shell) = common after flotation. Infertile = elongated and irregular.',
    divr: {
      detect: 'Fresh or fixed stool - saline or iodine wet prep; formalin-ethyl acetate sedimentation; zinc sulfate flotation (may decorticate eggs)',
      identify: ['Fertile: oval 45-70 um, thick bile-stained mammillated (bumpy) outer coat, single unsegmented cell inside', 'Decorticate: oval, smooth surface, thick inner shell - coat lost during concentration', 'Infertile: elongated 80-90 um, irregular outline, disorganized granular content'],
      verify: 'Mammillated coat on fertile egg is pathognomonic; confirm decorticate/infertile by finding classic fertile eggs in same specimen; thick shell and single unsegmented cell support ID when coat is absent',
      report: 'Report as Ascaris lumbricoides eggs detected; note egg type if relevant; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'trichostrongylus-egg',
    title: 'Trichostrongylus spp.: Elongated Hookworm-Like Egg',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for Trichostrongylus spp. eggs: larger, more elongated, and with at least one tapered end compared to hookworm. Advanced morula when passed. A size-matched hookworm mimic that requires careful measurement to distinguish.',
    boardTitle: 'Trichostrongylus egg vs. hookworm comparator',
    boardNote: 'Trichostrongylus: elongated oval, 73-95 x 40-50 um, asymmetric, one or both ends tapered. Advanced morula (~16 cells) when freshly passed. Hookworm (comparator): rounder oval, 55-75 um, symmetric blunt ends, early morula (4-8 cells). Both have thin shells and a clear space.',
    ariaLabel: 'Illustrated Trichostrongylus egg showing elongated oval with tapered end and advanced morula, compared to rounder hookworm egg with early morula',
    visualType: 'microscope-trichostrongylus',
    tubes: [
      {
        id: 'A',
        label: 'Trichostrongylus',
        name: 'Elongated oval 73-95 um, tapered end, advanced morula',
        colors: { slant: '#eae8dc', butt: '#907858', base: '#3a2818' },
        note: '73-95 x 40-50 um. More elongated than hookworm. One or both ends tapered or pointed. Advanced morula (often 16+ cells, or near larval stage) when freshly passed - more developed than hookworm at time of passing. Thin shell with clear space between shell and embryo. A zoonotic infection from soil or plant contamination in regions with sheep, goats, and other grazing animals (Asia, Middle East, Africa, rural South America).'
      },
      {
        id: 'B',
        label: 'Hookworm (comparator)',
        name: 'Rounder oval 55-75 um, blunt ends, early morula',
        colors: { slant: '#e4e0d4', butt: '#786848', base: '#302010' },
        note: '55-75 x 35-45 um. Rounder, symmetric oval with blunt ends at both poles. Early morula (2-8 cells) when freshly passed - less developed than Trichostrongylus at time of passing. Thin shell with clear space between shell and embryo. Differentiation from Trichostrongylus requires careful size measurement and assessment of end shape and morula cell count.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/trichostrongylus-egg-wetmount-cdc-dpdx.jpg',
        alt: 'Trichostrongylus egg in an unstained wet mount of stool beside a 100 micrometre scale bar published with the image.',
        caption: 'The source published this frame with its own 100 um scale bar, which is exactly what this call needs: the egg runs most of that length, well past hookworm size, and one end tapers while the other stays blunt.',
        stageLabel: 'Trichostrongylus',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichostrongylosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/trichostrongylus-egg-developing-larva-cdc-dpdx.jpg',
        alt: 'Trichostrongylus egg in an unstained wet mount containing a developing larva.',
        caption: 'A more advanced egg, with a larva already coiled inside. Hookworm eggs passed fresh hold an early morula of a few cells, not this.',
        stageLabel: 'Trichostrongylus',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichostrongylosis/index.html'
      }
    ],
    readoutTitle: 'Trichostrongylus vs. hookworm - key discriminators',
    readoutRows: [
      ['More elongated oval, asymmetric outline', 'Trichostrongylus, not hookworm', 'Higher length-to-width ratio; one end typically more tapered - key low-power shape clue'],
      ['73-95 um long (larger than hookworm)', 'Trichostrongylus', 'Size overlap exists; use calibrated ocular micrometer for critical ID - key discriminator in practice'],
      ['One or both ends tapered or pointed', 'Trichostrongylus morphology', 'Hookworm ends are blunt and rounded; pointed or tapered ends increase suspicion for Trichostrongylus'],
      ['Advanced morula when passed (16+ cells)', 'Trichostrongylus - more developed', 'Hookworm morula is at 4-8 cell stage at time of passing; Trichostrongylus is further along in embryonation'],
      ['Thin shell, clear space between shell and embryo', 'Feature shared with hookworm - not discriminating', 'Both Trichostrongylus and hookworm share thin shell and clear space; use size, shape, and morula stage for ID']
    ],
    trapTitle: 'Trichostrongylus eggs are frequently misreported as hookworm',
    trapBody: 'Trichostrongylus eggs are found in routine stool specimens and commonly misidentified as hookworm due to similar morphology. Clinical consequences are minor as both respond to similar anthelmintics, but accurate identification matters in epidemiologic surveys and for distinguishing from other elongated eggs such as Capillaria philippinensis.',
    trapBullets: [
      'Geographic and exposure context: Trichostrongylus is more common in Asia, Middle East, and rural regions with grazing animals - zoonotic transmission.',
      'Capillaria philippinensis is another elongated egg mimic (~45 um, smaller) with less prominent polar plugs; associated with freshwater fish ingestion in endemic areas.',
      'Concentration methods (formalin-ethyl acetate sedimentation, zinc sulfate flotation) are both effective; larval culture on charcoal can provide species-level ID.'
    ],
    interpretationTitle: 'Trichostrongylus egg identification guide',
    interpretationRows: [
      ['Elongated oval, tapered end(s), 73-95 um, advanced morula', 'Trichostrongylus spp. - positive', 'Report with size measurement; clinical correlation required; anthelmintic treatment as clinically indicated'],
      ['Rounder oval, blunt ends, 55-75 um, early morula', 'Hookworm (Ancylostoma or Necator)', 'Differentiate by size and end shape; both respond to similar anthelmintics; report with clinical context'],
      ['Elongated egg, uncertain species', 'Trichostrongylus vs. hookworm - equivocal', 'Measure carefully; report with morphologic description; larval culture or molecular testing for definitive species ID; confirm per lab SOP']
    ],
    takeaways: [
      'Elongated oval + tapered end(s) + advanced morula = Trichostrongylus over hookworm.',
      'Size (73-95 um vs. 55-75 um for hookworm) is the most reliable discriminating feature - use a calibrated ocular micrometer.',
      'Both species respond to similar anthelmintic treatment; precise species ID is primarily of epidemiologic importance.'
    ],
    remember: 'Elongated + pointed end(s) + advanced morula = Trichostrongylus. Rounder + blunt ends + small morula = hookworm. Measure both.',
    divr: {
      detect: 'Fresh stool - saline or iodine wet prep; formalin-ethyl acetate sedimentation; zinc sulfate flotation; larval culture on charcoal for species confirmation',
      identify: ['Elongated oval, 73-95 um - larger and more elongated than hookworm (55-75 um)', 'One or both ends tapered or pointed; advanced morula when freshly passed (vs. hookworm: early morula, blunt ends)', 'Thin shell with clear space between shell and embryo'],
      verify: 'Calibrated ocular micrometer measurement is the most reliable tool; geographic exposure (grazing animals) supports Trichostrongylus; larval culture for definitive species ID',
      report: 'Report as Trichostrongylus spp. eggs detected with morphologic description and size; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'trichinella-spiralis-larva',
    title: 'Trichinella spiralis: Encysted Larva in Striated Muscle',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for Trichinella spiralis diagnosis: the coiled larva encapsulated in a nurse cell within striated muscle, seen on compressed muscle squash preparation and on H&E tissue section.',
    boardTitle: 'Trichinella spiralis: nurse cell capsule in striated muscle',
    boardNote: 'Muscle squash: coiled larva visible within an oval nurse cell capsule in the muscle fiber. H&E section: spindle-shaped fibrous capsule with coiled larva, surrounded by eosinophilic inflammatory infiltrate. Deltoid muscle is the preferred biopsy site. Not detected by routine stool O&P - Trichinella does not produce eggs passed in stool.',
    ariaLabel: 'Illustrated Trichinella spiralis coiled larva in oval nurse cell capsule within striated muscle, plus H&E section showing inflammatory capsule',
    visualType: 'microscope-trichinella',
    tubes: [
      {
        id: 'A',
        label: 'Muscle squash',
        name: 'Coiled larva in oval nurse cell capsule',
        colors: { slant: '#f8eed8', butt: '#c09050', base: '#503010' },
        note: 'Compressed muscle squash (between two slides): oval to spindle nurse cell capsule containing a tightly coiled (1-2 turns) larva. Larva is bright curved worm within the clear capsule space. Examine fresh or after HCl-pepsin digestion. The capsule forms from the host\'s modified muscle fiber cells. Deltoid muscle is the preferred biopsy site - taken from the most tender area.'
      },
      {
        id: 'B',
        label: 'H&E section',
        name: 'Spindle capsule, eosinophilic infiltrate',
        colors: { slant: '#f5e0e8', butt: '#b87898', base: '#582838' },
        note: 'H&E tissue section: spindle-shaped fibrous capsule (pale pink) surrounding a coiled larva in cross or longitudinal profile. Eosinophilic inflammatory infiltrate during acute infection; fibrosis and eventual calcification in chronic/resolved infection. Adult worms are in the small intestinal mucosa during weeks 1-2 of infection - rarely recovered in tissue biopsy. Calcified cysts may be incidentally noted on X-ray in old resolved infections.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/trichinella-encysted-larvae-he-cdc-dpdx.jpg',
        alt: 'Encysted Trichinella larvae coiled inside skeletal muscle tissue, stained with hematoxylin and eosin at 400x.',
        caption: 'Skeletal muscle, H&E. Each larva lies coiled inside a nurse cell the parasite made out of the host muscle fibre itself.',
        stageLabel: 'H&E section',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichinellosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/trichinella-nurse-cell-he-cdc-dpdx.jpg',
        alt: 'Trichinella larvae in muscle tissue stained with hematoxylin and eosin, showing several coiled larvae in nurse cells.',
        caption: 'Several in one field. The coil is the giveaway - a cross-section through a coiled worm gives you several cuts of the same larva in one capsule.',
        stageLabel: 'H&E section',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichinellosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/trichinella-larvae-pepsin-digest-cdc-dpdx.jpg',
        alt: 'Two Trichinella larvae coiled inside nurse cells in pressed bear meat that was partially digested with pepsin.',
        caption: 'Pressed bear meat, partially digested with pepsin. Both larvae are still coiled in their capsules between the muscle fibers. Full digestion is what frees them.',
        stageLabel: 'Muscle squash',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/trichinellosis/index.html'
      }
    ],
    readoutTitle: 'What to look for in muscle biopsy',
    readoutRows: [
      ['Oval nurse cell capsule with coiled larva in muscle fiber', 'T. spiralis - diagnostic', 'Muscle squash is most sensitive; HCl-pepsin digestion releases larvae for identification and larval burden count (LPG)'],
      ['Spindle fibrous capsule, coiled larva, eosinophilic infiltrate', 'T. spiralis on H&E', 'Dense inflammatory cuff in early/heavy infection; fibrosis develops over weeks; calcification begins ~6-18 months'],
      ['Coiled larva 1 mm x 36 um', 'Trichinella larva dimensions', 'Count larvae per gram (LPG) in digested muscle - guides severity assessment; >200 LPG = severe infection'],
      ['No eggs or larvae in stool', 'Trichinella - not a stool-detectable infection', 'Stool O&P is NOT appropriate for trichinosis diagnosis; muscle biopsy or serology required'],
      ['Calcified spindle capsule, no viable larva', 'Old/resolved T. spiralis infection', 'Remote infection; larvae may remain viable for years before calcification; not necessarily indicative of active disease']
    ],
    trapTitle: 'Trichinella is not detected by routine stool O&P - a common ordering error',
    trapBody: 'Ordering stool O&P for suspected trichinosis is a common error. Trichinella spiralis does not produce eggs passed in stool. Diagnosis requires muscle biopsy (squash or H&E section) or serology (ELISA for anti-Trichinella IgG). Serology becomes positive ~3-5 weeks post-infection.',
    trapBullets: [
      'Undercooked pork, bear, or walrus meat is the most common exposure - cooking to 160 degrees F (71 degrees C) destroys all larvae.',
      'Clinical triad: periorbital edema + myalgia + eosinophilia after ingestion of suspect meat strongly supports trichinosis.',
      'Preferred biopsy site is the deltoid muscle from the most tender area; examine both as squash prep and H&E section.'
    ],
    interpretationTitle: 'Trichinella spiralis diagnosis guide',
    interpretationRows: [
      ['Coiled larva in oval nurse cell capsule in muscle fiber', 'T. spiralis - positive', 'Confirm with serology; report larval burden (LPG); anthelmintic + corticosteroids as clinically indicated'],
      ['Positive anti-Trichinella IgG ELISA', 'Probable T. spiralis infection', 'Serology is most practical; muscle biopsy if high suspicion and serology negative; serology may be negative in first 3-5 weeks'],
      ['Calcified spindle capsule, no viable larva', 'Old/resolved T. spiralis infection', 'Remote infection; clinical context required; not necessarily indicative of active disease requiring treatment']
    ],
    takeaways: [
      'Coiled larva in oval nurse cell capsule within striated muscle = Trichinella spiralis - diagnostic.',
      'Routine stool O&P is NOT appropriate - Trichinella does not pass eggs in stool; use muscle biopsy or serology.',
      'Clinical context: periorbital edema + myalgia + eosinophilia + undercooked meat ingestion = trichinosis until proven otherwise.'
    ],
    remember: 'Coiled worm in oval muscle capsule = Trichinella. Not in stool. Muscle squash + serology. Deltoid biopsy.',
    divr: {
      detect: 'Deltoid muscle biopsy - compressed squash prep (fresh or HCl-pepsin digestion) or H&E section; serology (anti-Trichinella IgG ELISA) is most practical after 3-5 weeks',
      identify: ['Oval to spindle-shaped nurse cell capsule within striated muscle fiber', 'Coiled larva (1-2 turns) inside capsule; ~1 mm x 36 um when uncoiled', 'Eosinophilic inflammatory infiltrate and fibrous capsule on H&E'],
      verify: 'HCl-pepsin digestion releases free larvae for count (LPG); serology confirms infection in most cases; muscle biopsy if serology negative with high clinical suspicion',
      report: 'Report as Trichinella spiralis larvae identified with specimen source and larval burden (LPG); clinical correlation required'
    }
  },
  {
    slug: 'microfilariae-blood-smear',
    title: 'Microfilariae: Sheathed vs. Unsheathed - Blood Smear',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for distinguishing microfilariae in thick blood smears: sheath presence and nuclei in the tail differentiate Wuchereria bancrofti (sheathed, no tail nuclei) from Loa loa (sheathed, nuclei to tail tip). Brugia malayi and Onchocerca volvulus noted for comparison.',
    searchTitle: 'Microfilariae: Sheath First, Then Nuclei in the Tail',
    searchDescription:
      'Nuclei running to the very tip mean Loa loa. No nuclei at the tip means W. bancrofti, or Brugia malayi when two discrete terminal nuclei follow a body kink.',
    boardTitle: 'Microfilaria ID: sheath + tail nuclei - the two critical features',
    boardNote: 'W. bancrofti: sheathed (sheath stains faintly or not on Giemsa), no nuclei in tail tip. Loa loa: sheathed (pink-red sheath on Giemsa), nuclei extend continuously to tail tip. Brugia malayi: sheathed (pink-red sheath), two discrete nuclei at tail tip separated by a clear space. Onchocerca volvulus: unsheathed, no tail nuclei - in skin snip, not blood.',
    ariaLabel: 'Illustrated microfilaria of Wuchereria bancrofti in blood smear showing sheath and clean tail, compared to Loa loa with sheath and continuous nuclei to tail tip',
    visualType: 'microscope-microfilaria',
    tubes: [
      {
        id: 'A',
        label: 'W. bancrofti',
        name: 'Sheathed, no tail nuclei - nocturnal periodicity',
        colors: { slant: '#f8e8e0', butt: '#a87070', base: '#482018' },
        note: '244-296 um long. Gently curved. Sheath present but stains faintly or not on Giemsa (Delafield hematoxylin stains sheath better). Tail tapered and clean - no nuclei in distal tip. Nocturnal periodicity (peak in peripheral blood 10 pm-2 am); collect blood at night. Causes lymphedema, elephantiasis, and hydrocele in chronic infection.'
      },
      {
        id: 'B',
        label: 'Loa loa',
        name: 'Sheathed, nuclei to tail tip - diurnal periodicity',
        colors: { slant: '#f0e8d8', butt: '#907050', base: '#402010' },
        note: '250-300 um long. Sheath present and stains pink-red on Giemsa. Body nuclei extend continuously all the way to the tail tip - key differentiator. Diurnal periodicity (peak 10 am-2 pm); collect blood mid-day. Transmitted by Chrysops (deer fly) in Central/West Africa. Do NOT administer DEC or ivermectin without caution in high microfilaria burden - risk of encephalopathy.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/microfilaria-wbancrofti-whole-cdc-dpdx.jpg',
        alt: 'Wuchereria bancrofti microfilaria in a Giemsa-stained thick blood smear, a gently curved thread among white cell nuclei.',
        caption: 'Thick Giemsa smear. The whole microfilaria is a gently curved thread. The dark clumps scattered around it are white cell nuclei, not part of the worm.',
        stageLabel: 'W. bancrofti',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/lymphaticfilariasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/microfilaria-wbancrofti-tail-cdc-dpdx.jpg',
        alt: 'Close-up of the posterior end of a Wuchereria bancrofti microfilaria, with the column of nuclei stopping short of a clear tail tip.',
        caption: 'The tail end of that same worm. Follow the column of nuclei down and watch where it stops: the tip itself stays clear. That is W. bancrofti.',
        stageLabel: 'W. bancrofti',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/lymphaticfilariasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/microfilaria-loaloa-tail-nuclei-cdc-dpdx.jpg',
        alt: 'Loa loa microfilaria in a Giemsa-stained thick blood smear, with nuclei continuing to the tip of the tail.',
        caption: 'Loa loa for contrast, from the DPDx loiasis page. Here the nuclei keep going all the way to the end of the tail, with no clear tip.',
        stageLabel: 'Loa loa',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/loiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/microfilaria-bmalayi-cdc-dpdx.jpg',
        alt: 'Brugia malayi microfilaria in a Giemsa-stained thick blood smear showing two terminal nuclei separated by a gap.',
        caption: 'Brugia malayi, the third pattern in the same family: nuclei run to the tail, but the last two sit apart at the very tip with a clear gap between them.',
        stageLabel: 'B. malayi (comparison)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/lymphaticfilariasis/index.html'
      }
    ],
    readoutTitle: 'Microfilaria species - key discriminators',
    readoutRows: [
      ['Sheathed, no nuclei in tail tip', 'W. bancrofti or B. malayi', 'Both sheathed with no nuclei at tip; W. bancrofti: smooth tapered tail; B. malayi: two discrete terminal nuclei + secondary kink in body'],
      ['Sheathed, nuclei continuous to tail tip', 'Loa loa', 'Nuclei run uninterrupted to the very last cell at the tip - most reliable single differentiating feature'],
      ['Sheath stains pink-red on Giemsa', 'Loa loa or Brugia malayi', 'W. bancrofti sheath stains faintly or not at all on Giemsa - pink-red sheath shifts toward Loa or Brugia'],
      ['Unsheathed, no tail nuclei, from skin snip', 'Onchocerca volvulus', 'Skin snip (iliac crest or scapular area) incubated in saline - not blood draw; O. volvulus is absent from blood'],
      ['Secondary curve/kink + two discrete terminal tail nuclei', 'Brugia malayi', 'Characteristic body kink not in W. bancrofti; two discrete tail nuclei (not continuous) with a clear space between them']
    ],
    trapTitle: 'Collecting blood at the wrong time of day is the most common reason microfilariae are missed',
    trapBody: 'W. bancrofti and B. malayi are nocturnally periodic - draw blood at midnight. Loa loa is diurnally periodic - draw blood at noon. O. volvulus microfilariae are in skin, not blood - order skin snip, not blood draw. Knott\'s concentration (blood + 2% formalin, centrifuged) increases detection sensitivity and preserves sheath morphology.',
    trapBullets: [
      'Thick blood smear with Giemsa + Delafield hematoxylin staining is the standard method - thick smear concentrates the organisms.',
      'Do NOT administer DEC to patients with Loa loa microfilaremia >8,000 microfilariae/mL - risk of fatal encephalopathy.',
      'Antigen detection (OG4C3 for W. bancrofti) is available in some reference labs and does not require timed blood collection.'
    ],
    interpretationTitle: 'Microfilaria species identification guide',
    interpretationRows: [
      ['Sheathed, no tail nuclei, nocturnal blood', 'Wuchereria bancrofti', 'Report; diethylcarbamazine (DEC) or ivermectin + albendazole per guidelines; clinical correlation required'],
      ['Sheathed, nuclei to tail tip, diurnal blood, pink sheath', 'Loa loa', 'Report; check microfilaria density before treatment; DEC and ivermectin require caution at high densities; refer to infectious disease'],
      ['Sheathed, two discrete tail nuclei, pink sheath', 'Brugia malayi or B. timori', 'Report as Brugia spp. with morphologic findings; species-level PCR available at reference labs'],
      ['Unsheathed, no tail nuclei, skin snip', 'Onchocerca volvulus', 'Report from skin snip only; ivermectin is treatment of choice; do not administer DEC - risk of Mazzotti reaction']
    ],
    takeaways: [
      'Sheath absent = Onchocerca (skin snip). Sheath + no tail nuclei = W. bancrofti or B. malayi. Sheath + nuclei to tip = Loa loa.',
      'Sheath stain on Giemsa: faint/absent = W. bancrofti; pink-red = Loa loa or Brugia - key reagent tip.',
      'Timing of blood draw is critical: W. bancrofti/Brugia = midnight; Loa loa = noon.'
    ],
    remember: 'No sheath = O. volvulus (skin snip only). Sheath + clean tail = W. bancrofti. Sheath + nuclei to tip = Loa loa. Draw blood at the right time.',
    divr: {
      detect: 'Thick blood smear (Giemsa + Delafield hematoxylin) drawn at correct time of day; Knott\'s concentration for low-density; skin snip for Onchocerca volvulus only',
      identify: ['Sheath present or absent - first discriminating feature', 'Tail nuclei: none (W. bancrofti, Brugia, Onchocerca), continuous to tip (Loa loa), two discrete terminal (Brugia malayi)', 'Sheath staining on Giemsa: faint (W. bancrofti) vs. pink-red (Loa loa, Brugia)'],
      verify: 'Species confirmed by sheath, tail nuclei pattern, periodicity, and collection time; PCR for species-level ID in reference labs',
      report: 'Report as [species] microfilariae with stain used, collection time, and density estimate; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'taenia-spp-egg',
    title: 'Taenia spp. Egg and Gravid Proglottid',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for Taenia species identification: the round radially-striated embryophore egg (morphologically identical between T. solium and T. saginata) and the gravid proglottid uterine branch count that separates the two clinically critical species.',
    boardTitle: 'Taenia egg (species indeterminate) + proglottid branch count for species ID',
    boardNote: 'Taenia spp. egg: round, 30-45 um, thick radially striated embryophore, inner oncosphere with 3 hooklet pairs. T. solium vs. T. saginata: identical by egg - distinguish by gravid proglottid. T. saginata: >13 lateral uterine branches per side. T. solium: 7-13 lateral branches. T. solium eggs can cause cysticercosis - species distinction has major clinical consequence.',
    ariaLabel: 'Illustrated Taenia spp. egg with thick radially striated embryophore and hooklets, plus gravid proglottid comparison showing many uterine branches for T. saginata versus fewer branches for T. solium',
    visualType: 'microscope-taenia-egg',
    tubes: [
      {
        id: 'A',
        label: 'Taenia egg',
        name: 'Round 30-45 um, radially striated embryophore',
        colors: { slant: '#f5e8c8', butt: '#907048', base: '#3a2010' },
        note: '30-45 um. Nearly round. Thick outer embryophore with prominent radial striations (spoke-like pattern). Inner oncosphere: round with 3 pairs (6) of hooklets. Eggs of T. solium and T. saginata are morphologically identical. Also indistinguishable from Echinococcus granulosus eggs - clinical context is critical. When T. solium is possible, alert the clinician: cysticercosis risk to contacts who ingest eggs.'
      },
      {
        id: 'B',
        label: 'Gravid proglottid',
        name: 'Uterine branches: >13 = T. saginata; 7-13 = T. solium',
        colors: { slant: '#e8e0d0', butt: '#706048', base: '#302010' },
        note: 'Gravid proglottid (excreted segment): inject with India ink through uterine pore to visualize lateral uterine branches. T. saginata: >13 lateral branches per side - dichotomously branching, thin. T. solium: 7-13 branches per side - fewer, thicker. Species distinction is critical: T. solium tapeworm carriers shed eggs that can cause cysticercosis (CNS, eye, muscle) in contacts and in the patient themselves via autoinfection.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/taenia-egg-hooks-cdc-dpdx.jpg',
        alt: 'Taenia egg teased from a proglottid, showing the thick radially striated embryophore and the hooks of the oncosphere inside.',
        caption: 'The taeniid egg at its clearest: a thick shell crossed by radial lines like the spokes of a wheel. Inside, the small dark hooks belong to the oncosphere.',
        stageLabel: 'Taenia egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/taeniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/taenia-eggs-wetmount-cdc-dpdx.jpg',
        alt: 'Two Taenia eggs in an unstained wet mount of stool among debris.',
        caption: 'The same egg as you will actually meet it: two of them in a field of debris, small and dark. The radial striations are what pick them out from everything else.',
        stageLabel: 'Taenia egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/taeniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/taenia-egg-striated-shell-cdc-dpdx.jpg',
        alt: 'A single Taenia egg in an unstained wet mount, the striated shell visible against surrounding debris.',
        caption: 'A single egg at higher power. Nothing here tells you which Taenia species it is, and nothing ever will - the eggs are identical. That is why the proglottid matters.',
        stageLabel: 'Taenia egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/taeniasis/index.html'
      }
    ],
    readoutTitle: 'What to look for in stool',
    readoutRows: [
      ['Round, thick radially striated embryophore, 30-45 um', 'Taenia spp. egg - cannot determine species by egg alone', 'Also indistinguishable from Echinococcus granulosus eggs; clinical context is essential'],
      ['Inner oncosphere with 3 hooklet pairs (6 hooklets)', 'Taenia or Echinococcus cestode egg feature', 'Hooklet pairs distinguish cestode eggs from other helminth eggs; clinical context separates Taenia from Echinococcus'],
      ['>13 lateral uterine branches per side', 'T. saginata gravid proglottid', 'India ink injection to fill uterine branches; count from uterine stem to proglottid margin; dichotomous branching pattern'],
      ['7-13 lateral uterine branches per side', 'T. solium gravid proglottid', 'Fewer, thicker branches; immediately alert clinician - cysticercosis risk and public health implications'],
      ['Scolex: 4 suckers + rostellum with hooks', 'T. solium scolex ("armed")', 'T. saginata scolex: 4 suckers, no rostellum ("unarmed"); rostellum with hooks confirms T. solium if scolex recovered']
    ],
    trapTitle: 'T. solium eggs in environment pose cysticercosis risk to contacts and to the patient',
    trapBody: 'T. solium tapeworm carriers shed eggs that can be ingested by contacts (and via autoinfection by the carrier), causing cysticercosis - larval cysts in brain (neurocysticercosis), eye, or other tissues. Neurocysticercosis is the most common cause of adult-onset seizures in many endemic regions. When T. solium is identified or suspected, notify the clinician immediately.',
    trapBullets: [
      'Taenia eggs in stool are infectious and environmentally stable - handle with appropriate precautions.',
      'T. saginata causes only intestinal infection (taeniasis); T. solium causes both taeniasis and cysticercosis - the distinction is life-critical.',
      'India ink injection: 28-gauge needle at uterine pore end of proglottid; inject slowly; clear in glycerol before counting branches.'
    ],
    interpretationTitle: 'Taenia species identification guide',
    interpretationRows: [
      ['Taenia eggs in stool, no proglottid available', 'Taenia spp. - species indeterminate', 'Report as Taenia spp. eggs; alert clinician to T. solium possibility; request proglottid or scolex for species ID'],
      ['Proglottid: >13 lateral uterine branches', 'Taenia saginata', 'Report as T. saginata; praziquantel or niclosamide; lower public health concern than T. solium'],
      ['Proglottid: 7-13 lateral uterine branches', 'Taenia solium', 'Report as T. solium; urgent clinician notification; praziquantel; follow local public health protocols for cysticercosis risk']
    ],
    takeaways: [
      'Taenia spp. egg: round, thick radially striated - species cannot be determined from the egg alone.',
      'Species determination requires gravid proglottid India ink branch count: >13 = T. saginata; 7-13 = T. solium.',
      'T. solium identification is a critical alert - immediate clinician communication for cysticercosis risk assessment.'
    ],
    remember: 'Taenia egg = species indeterminate. Proglottid decides: >13 branches = T. saginata (beef). 7-13 branches = T. solium (pork, cysticercosis risk).',
    divr: {
      detect: 'Stool O&P (saline or iodine wet prep; formalin-ethyl acetate concentration); proglottid segments often found grossly in stool or on perianal skin',
      identify: ['Round egg, 30-45 um, thick radially striated embryophore, 3 hooklet pairs inside - species indeterminate by egg', 'Gravid proglottid India ink branch count: >13 = T. saginata; 7-13 = T. solium', 'Scolex with rostellum + hooks = T. solium ("armed"); no rostellum = T. saginata ("unarmed")'],
      verify: 'India ink proglottid branch count is the standard method; PCR for species-level confirmation; scolex examination if recovered',
      report: 'Report as Taenia spp. eggs (species indeterminate) if only eggs present; report species if proglottid confirms; clinical correlation required'
    }
  },
  {
    slug: 'paragonimus-westermani-egg',
    title: 'Paragonimus westermani and Clonorchis sinensis Eggs',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for lung and liver trematode eggs: Paragonimus westermani (large, golden-brown, operculated with shouldered rim) found in sputum or stool, and Clonorchis sinensis (tiny flask-shaped, operculated with prominent shoulders and abopercular knob) found in stool.',
    boardTitle: 'Trematode eggs: Paragonimus (large, shouldered) vs. Clonorchis (tiny, vase-shaped)',
    boardNote: 'Paragonimus westermani: 80-120 x 45-60 um - large, ovoid, golden-brown, shouldered opercular rim, thickened abopercular shell. In sputum (rust-colored) or stool. Clonorchis sinensis: 28-34 x 12-19 um - very small, flask-shaped, yellow-brown, prominent opercular shoulders (inner ridge at opercular rim), small abopercular knob, embryonated when passed. In stool.',
    ariaLabel: 'Illustrated Paragonimus westermani egg showing large oval operculated egg with shouldered opercular rim and thickened abopercular wall, beside tiny Clonorchis sinensis flask-shaped egg with opercular shoulders',
    visualType: 'microscope-paragonimus',
    tubes: [
      {
        id: 'A',
        label: 'Paragonimus westermani',
        name: 'Large 80-120 um, shouldered operculum, thickened abopercular shell',
        colors: { slant: '#f0e4c0', butt: '#b89050', base: '#5a3010' },
        note: '80-120 x 45-60 um. Large, broadly ovoid, golden-brown. Shouldered operculum - the egg wall thickens and forms a rim (shoulder) where the operculum meets the shell; the operculum appears to sit in a groove. Abopercular shell is notably thickened. Unembryonated when passed (uniform granular content). Found in: sputum (characteristic rust-colored hemoptysis) or stool (if sputum swallowed). Lung fluke - acquired by ingestion of raw or undercooked freshwater crabs or crayfish.'
      },
      {
        id: 'B',
        label: 'Clonorchis sinensis',
        name: 'Tiny 28-34 um, flask-shaped, opercular shoulders, abopercular knob',
        colors: { slant: '#e8e0c8', butt: '#9a7838', base: '#3a2810' },
        note: '28-34 x 12-19 um. Very small - the smallest common trematode egg. Flask or vase-shaped (narrow at opercular end, widening toward the middle). Yellow-brown. Prominent opercular shoulders (inner ridge clearly visible at opercular rim - diagnostic). Small knob at the abopercular end. Embryonated (miracidium inside) when passed. Found in stool. Bile duct fluke - acquired from raw or undercooked freshwater fish. Opisthorchis viverrini (Southeast Asia) is morphologically identical.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/paragonimus-egg-operculum-cdc-dpdx.jpg',
        alt: 'Paragonimus westermani egg in an unstained wet mount, golden brown with a flattened operculum seated on shoulders at one end.',
        caption: 'Golden brown and large. One end is flattened where the operculum sits, and the rim steps outward on either side of it - those are the shoulders.',
        stageLabel: 'Paragonimus westermani',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/paragonimiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/paragonimus-egg-abopercular-thickening-cdc-dpdx.jpg',
        alt: 'Paragonimus westermani egg in an unstained wet mount of stool showing the thickened shell at the abopercular end.',
        caption: 'Follow the shell away from the operculum to the far end, where it thickens visibly. That thickening plus the shoulders is the pair that makes the call.',
        stageLabel: 'Paragonimus westermani',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/paragonimiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/paragonimus-egg-lung-biopsy-cdc-dpdx.jpg',
        alt: 'Paragonimus egg in a lung biopsy section stained with hematoxylin and eosin, surrounded by inflammatory cells.',
        caption: 'Lung tissue, H&E. Worth knowing because this organism reaches the lab in rust-coloured sputum as often as in stool, and in tissue the shell is all you get.',
        stageLabel: 'Paragonimus westermani',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/paragonimiasis/index.html'
      }
    ],
    readoutTitle: 'Trematode egg differential - what to look for',
    readoutRows: [
      ['Large ovoid egg, 80-120 um, shouldered operculum, golden-brown, thickened abopercular shell', 'Paragonimus westermani', 'Largest common trematode egg in sputum; shouldered operculum + abopercular thickening = diagnostic pattern'],
      ['Small flask-shaped egg, 28-34 um, prominent opercular shoulders, abopercular knob', 'Clonorchis sinensis or Opisthorchis spp.', 'Smallest common trematode egg; prominent shoulders + tiny knob at both poles; requires concentration method and high-power exam'],
      ['Rust-colored sputum + operculated egg', 'Paragonimus - paragonimiasis', 'Rust-colored "coffee-ground" hemoptysis is characteristic; examine both sputum and stool for eggs'],
      ['Operculated egg, 58-76 um, no pronounced shoulder', 'Diphyllobothrium latum (cestode, not trematode)', 'D. latum: operculated, yellowish-brown, smooth rim without shoulder, small knob - rule out by size and shoulder absence'],
      ['Very large operculated egg, 130-150 um, no shoulder', 'Fasciola hepatica (sheep liver fluke)', 'Fasciola eggs are larger than Paragonimus and lack the shouldered opercular rim; geographic exposure to sheep pastures or watercress']
    ],
    trapTitle: 'Paragonimus eggs confused with D. latum; Clonorchis eggs missed due to their tiny size',
    trapBody: 'Paragonimus eggs in sputum may be overlooked or confused with Diphyllobothrium latum (fish tapeworm) - D. latum is operculated but lacks the shouldered rim and is a cestode, not a trematode. Clonorchis eggs are the smallest common trematode egg and require careful concentration (formalin-ethyl acetate sedimentation) and high-power examination.',
    trapBullets: [
      'Always examine sputum AND stool for Paragonimus - sputum may be positive when stool concentration is negative.',
      'Fasciola hepatica: 130-150 x 65-90 um - larger than Paragonimus, lacks shouldered opercular rim; geographic exposure to sheep, watercress, or freshwater vegetation.',
      'Clonorchis/Opisthorchis geography: C. sinensis (East Asia, China, Korea); O. viverrini (Southeast Asia, Thailand, Laos) - morphologically indistinguishable.'
    ],
    interpretationTitle: 'Trematode egg identification guide',
    interpretationRows: [
      ['Large ovoid 80-120 um, shouldered opercular rim, abopercular thickening', 'Paragonimus westermani - positive', 'Report with specimen source (sputum or stool); praziquantel treatment; clinical correlation and imaging recommended'],
      ['Small flask-shaped 28-34 um, prominent opercular shoulders, abopercular knob', 'Clonorchis sinensis or Opisthorchis spp.', 'Report with geographic context; praziquantel treatment; liver function tests and biliary imaging recommended'],
      ['Operculated egg not matching above patterns', 'Trematode egg - consult reference table', 'Measure carefully; consult species-specific size table; consider Fasciola (larger, no shoulder), D. latum (no shoulder, cestode)']
    ],
    takeaways: [
      'Paragonimus: large 80-120 um, golden-brown, shouldered opercular rim + thickened abopercular shell - in sputum or stool.',
      'Clonorchis: tiny 28-34 um, flask-shaped, prominent opercular shoulders + abopercular knob - smallest common trematode egg.',
      'Fasciola (130-150 um) is larger than Paragonimus and lacks the shouldered rim - the largest common operculated trematode egg.'
    ],
    remember: 'Paragonimus: large, shouldered, in sputum or stool. Clonorchis: tiny, vase-shaped with knob. Fasciola: largest operculated egg, no shoulder.',
    divr: {
      detect: 'Formalin-ethyl acetate sedimentation (method of choice); direct saline prep; sputum exam for Paragonimus - examine concentrated sediment from spontaneous or induced sputum',
      identify: ['Paragonimus: 80-120 um, ovoid, shouldered opercular rim, thickened abopercular shell, golden-brown, unembryonated', 'Clonorchis: 28-34 um, flask-shaped, prominent opercular shoulders, abopercular knob, embryonated, yellow-brown', 'Measure with calibrated ocular micrometer - size is the primary discriminator among operculated eggs'],
      verify: 'Calibrated micrometer; reference size table for operculated eggs; clinical and geographic context; serology available for Paragonimus (ELISA) and Fasciola',
      report: 'Report as [species] eggs with specimen source and measured size; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'schistosoma-egg',
    title: 'Schistosoma spp. Eggs: Spine Location by Species',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for Schistosoma species identification by egg spine position: S. mansoni (large, prominent lateral spine), S. haematobium (terminal spine), and S. japonicum (small, rudimentary lateral spine or none).',
    searchTitle: 'Schistosoma Eggs: Terminal vs Lateral Spine',
    searchDescription:
      'A terminal spine means S. haematobium in urine. A large lateral spine means S. mansoni in stool; a rudimentary one means S. japonicum. None are operculated.',
    boardTitle: 'Schistosoma egg spine: lateral = S. mansoni, terminal = S. haematobium, small/absent = S. japonicum',
    boardNote: 'S. mansoni: 114-180 x 45-70 um - large, prominent lateral spine. In stool. S. haematobium: 110-170 x 40-70 um - terminal spine. In urine (or stool). S. japonicum: 70-100 x 55-65 um - smallest, nearly round, small rudimentary lateral spine (may be absent). In stool. All eggs are non-operculated and contain a fully developed miracidium when fresh. In tissue sections, S. mansoni and S. japonicum shells are acid-fast positive; S. haematobium is negative.',
    ariaLabel: 'Illustrated Schistosoma mansoni egg with prominent lateral spine and Schistosoma haematobium egg with terminal spine',
    visualType: 'microscope-schistosoma',
    tubes: [
      {
        id: 'A',
        label: 'S. mansoni',
        name: 'Large lateral spine - in stool',
        colors: { slant: '#f0e8d4', butt: '#9a7850', base: '#402810' },
        note: '114-180 x 45-70 um. Large, elongated. Prominent lateral spine at roughly the middle-to-posterior portion - this is the most recognizable feature. Contains a fully developed miracidium (embryonated). Found in stool - blood flukes in mesenteric venules of the large intestine. Endemic in Africa, Brazil, Caribbean, and Middle East. The shell stains acid-fast positive in tissue sections, less reliably in stool - do not confuse with AFB organisms.'
      },
      {
        id: 'B',
        label: 'S. haematobium',
        name: 'Terminal spine - in urine',
        colors: { slant: '#e8e0d0', butt: '#887050', base: '#382010' },
        note: '110-170 x 40-70 um. Elongated, pointed at one end. Terminal spine at the abopercular (posterior) pole - the spine projects from the very tip. Found primarily in urine (bladder venule worms) - collect urine at noon when egg excretion peaks; may also be found in stool. Associated with urinary schistosomiasis, hematuria, and bladder cancer risk in endemic regions. Endemic in Africa and Middle East.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/schistosoma-mansoni-egg-lateral-spine-cdc-dpdx.jpg',
        alt: 'Schistosoma mansoni egg in an unstained wet mount with a prominent spine projecting from the side of the shell.',
        caption: 'The spine comes off the side, near one end, and points away from the long axis. Lateral spine, stool specimen: S. mansoni.',
        stageLabel: 'S. mansoni',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/schistosomiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/schistosoma-haematobium-egg-terminal-spine-cdc-dpdx.jpg',
        alt: 'Schistosoma haematobium egg in a wet mount of a urine concentrate with a spine at one end of the shell.',
        caption: 'Here the spine sits at the end, continuing the long axis like a point on a lemon. Terminal spine, urine specimen: S. haematobium.',
        stageLabel: 'S. haematobium',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/schistosomiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/schistosoma-japonicum-egg-cdc-dpdx.jpg',
        alt: 'Schistosoma japonicum egg in an unstained wet mount of stool, rounder than the other species with no obvious spine.',
        caption: 'S. japonicum for contrast: rounder, and the spine is so small it is usually not visible at all. A round schistosome egg with no spine you can find is not a negative.',
        stageLabel: 'S. japonicum (comparison)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/schistosomiasis/index.html'
      }
    ],
    readoutTitle: 'Schistosoma species - what to look for',
    readoutRows: [
      ['Large elongated egg, prominent lateral spine, in stool', 'Schistosoma mansoni', 'Lateral spine at mid-to-posterior portion is pathognomonic for S. mansoni; examine stool with concentration method'],
      ['Elongated egg, pointed terminal spine at one pole, in urine', 'Schistosoma haematobium', 'Terminal spine at the posterior tip; collect urine at noon peak; filter 10 mL urine through membrane filter for best yield'],
      ['Small, nearly round egg, rudimentary or no visible spine', 'Schistosoma japonicum', '70-100 x 55-65 um - smallest and most round; small lateral spine may be absent or barely visible; found in stool; Far East distribution'],
      ['Embryonated egg (miracidium visible inside)', 'Schistosoma egg - eggs are embryonated when passed', 'All Schistosoma eggs contain a fully developed miracidium when freshly passed - this distinguishes them from unembryonated trematode eggs'],
      ['No operculum', 'Schistosoma feature - not an operculated trematode egg', 'Schistosoma eggs have no operculum - all other common trematode eggs (Paragonimus, Clonorchis, Fasciola, D. latum) are operculated']
    ],
    trapTitle: 'S. japonicum eggs may be missed due to their small size and subtle spine',
    trapBody: 'S. japonicum eggs are the smallest Schistosoma eggs and have a rudimentary or absent lateral spine - they may be overlooked or confused with other round organisms. Multiple stool examinations may be needed. Rectal biopsy has higher sensitivity for S. japonicum than stool exam in low-burden infections.',
    trapBullets: [
      'For S. haematobium: collect urine midday (10 am-2 pm) - egg excretion peaks at noon; filter 10 mL through a 10-um membrane filter.',
      'Katayama fever (acute schistosomiasis): occurs 2-8 weeks post-exposure - serology is more sensitive than stool/urine at this stage.',
      'Schistosoma eggs in tissue biopsy: rectal snip or bladder biopsy increases diagnostic yield for chronic low-density infections.'
    ],
    interpretationTitle: 'Schistosoma species identification guide',
    interpretationRows: [
      ['Large egg, prominent lateral spine, in stool', 'Schistosoma mansoni - positive', 'Report; praziquantel treatment; clinical correlation; baseline CBC and liver function'],
      ['Elongated egg, terminal spine, in urine or stool', 'Schistosoma haematobium - positive', 'Report; praziquantel; urinalysis, renal function; imaging if long-standing infection (bladder wall changes)'],
      ['Small nearly-round egg, small/no spine, in stool', 'Schistosoma japonicum - positive', 'Report; praziquantel (higher dose than other species); hepatic ultrasound in heavy or chronic infection']
    ],
    takeaways: [
      'S. mansoni: large + prominent lateral spine + in stool. S. haematobium: terminal spine + in urine. S. japonicum: smallest + nearly round + minimal spine.',
      'No operculum on any Schistosoma egg - the absence of an operculum distinguishes Schistosoma from all common operculated trematode eggs.',
      'Collect at the right time from the right specimen: stool for S. mansoni/japonicum; urine at noon for S. haematobium.'
    ],
    remember: 'Lateral spine = S. mansoni (stool). Terminal spine = S. haematobium (urine). Small, round, tiny spine = S. japonicum (stool). No operculum on any.',
    divr: {
      detect: 'Stool O&P with concentration (S. mansoni, S. japonicum); urine filtration at midday (S. haematobium); rectal or bladder biopsy for low-burden or chronic infection',
      identify: ['Lateral spine (mid-to-posterior): S. mansoni, 114-180 um', 'Terminal spine: S. haematobium, 110-170 um; in urine primarily', 'Small, nearly round, minimal spine: S. japonicum, 70-100 um; in stool; Far East'],
      verify: 'Egg morphology and spine position are usually sufficient; serology (ELISA) for early infection or low-burden; PCR at reference labs for species confirmation',
      report: 'Report as Schistosoma [species] eggs with specimen source; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'hymenolepis-nana-egg',
    title: 'Hymenolepis nana and H. diminuta Eggs',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for dwarf and rat tapeworm egg identification: H. nana (thin-shelled, 6 hooklets, polar filaments in the space between oncosphere and eggshell - diagnostic) versus H. diminuta (same size range but no polar filaments, larger eggs).',
    boardTitle: 'Hymenolepis eggs: polar filaments (H. nana) vs. no polar filaments (H. diminuta)',
    boardNote: 'H. nana: 30-47 um, round to oval, thin shell, inner oncosphere with 3 hooklet pairs, polar filaments in the space between the oncosphere and outer shell - pathognomonic. H. diminuta: 70-85 um, larger, round, thick shell, inner oncosphere with 3 hooklet pairs, NO polar filaments, yellowish color. H. nana is the most common tapeworm in the US (direct fecal-oral transmission, no intermediate host required).',
    ariaLabel: 'Illustrated Hymenolepis nana egg showing thin shell, oncosphere with hooklets, and polar filaments, compared to Hymenolepis diminuta egg with no polar filaments',
    visualType: 'microscope-hymenolepis',
    tubes: [
      {
        id: 'A',
        label: 'H. nana',
        name: 'Round 30-47 um, polar filaments - diagnostic',
        colors: { slant: '#f5ecd0', butt: '#988050', base: '#383010' },
        note: '30-47 um. Round to broadly oval. Thin outer shell. Inner oncosphere with 3 hooklet pairs (6 hooklets). Polar filaments in the space between the oncosphere and the outer shell - 4-8 thread-like filaments running from each pole of the oncosphere - this is the pathognomonic feature that distinguishes H. nana from all other cestode eggs. Most common tapeworm in the US. Direct fecal-oral transmission - no intermediate host required. Common in children and institutions.'
      },
      {
        id: 'B',
        label: 'H. diminuta',
        name: 'Larger 70-85 um, no polar filaments, yellowish',
        colors: { slant: '#ece4c0', butt: '#8a7038', base: '#382808' },
        note: '70-85 um. Larger than H. nana. Round to oval, yellow-brown outer shell. Inner oncosphere with 3 hooklet pairs. NO polar filaments between oncosphere and outer shell - clear space is empty. Transmitted via accidental ingestion of insect intermediate hosts (flour beetles, grain beetles) - rare human infection. Rats and mice are the natural definitive hosts. H. diminuta infection in humans is uncommon and typically mild.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/hymenolepis-nana-egg-hooks-cdc-dpdx.jpg',
        alt: 'Hymenolepis nana egg in an unstained wet mount showing the oncosphere with hooks and polar filaments in the space around it.',
        caption: 'Two shells, one inside the other. The inner one holds the oncosphere and its hooks; the gap between them is where to look next.',
        stageLabel: 'H. nana',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/hymenolepiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/hymenolepis-nana-egg-polar-filaments-cdc-dpdx.jpg',
        alt: 'Hymenolepis nana egg in an unstained wet mount with polar filaments clearly visible between the oncosphere and the outer shell.',
        caption: 'Here the gap has fine threads crossing it, running from the poles of the inner shell. Polar filaments. Find those and the call is H. nana.',
        stageLabel: 'H. nana',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/hymenolepiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/hymenolepis-nana-egg-wetmount-cdc-dpdx.jpg',
        alt: 'Hymenolepis nana egg in an unstained wet mount of stool.',
        caption: 'A third example, because the filaments do not always sit in one plane of focus. If you cannot see them, rack the fine focus through the egg before deciding.',
        stageLabel: 'H. nana',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/hymenolepiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/hymenolepis-diminuta-egg-cdc-dpdx.jpg',
        alt: 'Hymenolepis diminuta egg in an unstained wet mount, larger than H. nana with no polar filaments in the space around the oncosphere.',
        caption: 'H. diminuta for contrast. Bigger, rounder, and the gap around the oncosphere is empty - no filaments. That absence is the whole distinction.',
        stageLabel: 'H. diminuta',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/hymenolepiasis/index.html'
      }
    ],
    readoutTitle: 'Hymenolepis egg differential',
    readoutRows: [
      ['Small round egg 30-47 um, thin shell, polar filaments in clear space', 'Hymenolepis nana', 'Polar filaments (thread-like strands between oncosphere and outer shell) are pathognomonic for H. nana'],
      ['Larger round egg 70-85 um, yellow-brown shell, no polar filaments', 'Hymenolepis diminuta', 'Clear space between oncosphere and outer shell is empty (no filaments); size distinguishes from H. nana'],
      ['3 hooklet pairs (6 hooklets) inside oncosphere', 'Hymenolepis or other cestode egg feature', 'Hooklets in inner oncosphere are shared with Taenia eggs; size and filament presence distinguish'],
      ['Taenia egg (30-45 um) vs. H. nana (30-47 um)', 'Overlap in size - use shell and filaments', 'Taenia egg has thick radially striated embryophore; H. nana has thin shell + polar filaments; both about the same size'],
      ['Direct fecal-oral transmission, no intermediate host', 'H. nana biology', 'H. nana is unique among tapeworms - eggs are infectious when swallowed directly; autoinfection can occur; no insect needed']
    ],
    trapTitle: 'H. nana polar filaments may be subtle - use good optics and concentration',
    trapBody: 'The polar filaments of H. nana can be difficult to see on direct wet prep, especially in fixed specimens. Formalin-ethyl acetate concentration and iodine staining improve visualization. The filaments are thread-like structures running from the poles of the inner oncosphere to the outer shell - do not mistake the clear space for simply having "no filaments."',
    trapBullets: [
      'H. nana has no intermediate host - children can have large worm burdens from autoinfection; treat all household contacts in institutions.',
      'H. diminuta requires an insect intermediate host (grain beetle) - human infections are rare and typically self-limited.',
      'Niclosamide or praziquantel are both effective for H. nana; repeat stool exam 3-4 weeks post-treatment to confirm clearance.'
    ],
    interpretationTitle: 'Hymenolepis species identification guide',
    interpretationRows: [
      ['Small round 30-47 um, thin shell, polar filaments', 'Hymenolepis nana - positive', 'Report; praziquantel; treat household contacts and institutional contacts; repeat stool exam post-treatment'],
      ['Larger round 70-85 um, yellow-brown shell, no filaments', 'Hymenolepis diminuta - positive', 'Report; praziquantel; inquire about grain beetle exposure; typically mild infection'],
      ['Round cestode egg, filaments or no filaments uncertain', 'Hymenolepis spp. - needs clarification', 'Measure carefully; use concentration and iodine stain to look for filaments; consult reference material; report with description']
    ],
    takeaways: [
      'H. nana: small 30-47 um, thin shell, polar filaments between oncosphere and outer shell - pathognomonic.',
      'H. diminuta: larger 70-85 um, yellow-brown shell, NO polar filaments - clear space between oncosphere and shell is empty.',
      'H. nana is the most common US tapeworm - direct fecal-oral transmission, no insect needed; H. diminuta requires a beetle intermediate host.'
    ],
    remember: 'Polar filaments = H. nana (pathognomonic). No filaments + larger + yellow-brown = H. diminuta. Size + filaments = the two distinguishing features.',
    divr: {
      detect: 'Stool O&P with formalin-ethyl acetate concentration (method of choice); iodine wet prep to visualize hooklets and filaments; direct saline prep adequate for heavy infections',
      identify: ['H. nana: round 30-47 um, thin shell, inner oncosphere with 3 hooklet pairs, polar filaments (thread-like) in the space between oncosphere and outer shell', 'H. diminuta: round 70-85 um, yellow-brown shell, 3 hooklet pairs, NO polar filaments - empty clear space', 'Polar filament presence/absence is the key discriminating feature'],
      verify: 'Iodine stain and concentration improve visualization of filaments; measure carefully (size discriminates H. nana from H. diminuta); repeat exam if negative and high suspicion',
      report: 'Report as Hymenolepis nana or H. diminuta eggs; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'diphyllobothrium-latum-egg',
    title: 'Diphyllobothrium latum: Operculated Fish Tapeworm Egg',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for the fish tapeworm egg: Diphyllobothrium latum produces the largest egg of the common intestinal cestodes - broadly oval, operculated, yellow-brown, with a small knob at the abopercular end and an unembryonated interior.',
    boardTitle: 'D. latum egg: operculated, smooth-rimmed, yellow-brown, 58-76 um',
    boardNote: 'D. latum: 58-76 x 40-50 um - broadly oval, yellow-brown, thin shell. Operculum at one pole (flat lid, no shoulder). Small knob (abopercular button) at the opposite pole. Unembryonated when passed. Found in stool. Acquired from raw or undercooked freshwater fish (salmon, pike, perch). Associated with vitamin B₁₂ deficiency/megaloblastic anemia in heavy infections.',
    ariaLabel: 'Illustrated Diphyllobothrium latum egg showing broadly oval operculated egg with smooth opercular rim, yellow-brown shell, and small abopercular knob',
    visualType: 'microscope-diphyllobothrium',
    tubes: [
      {
        id: 'A',
        label: 'D. latum egg',
        name: 'Oval 58-76 um, operculated, smooth rim, abopercular knob',
        colors: { slant: '#f0e8d0', butt: '#a88848', base: '#4a2810' },
        note: '58-76 x 40-50 um. Broadly oval. Yellow-brown thin shell. Operculum at one pole - a flat lid with a smooth rim (no shoulder or prominent ridge at the opercular junction - key difference from Paragonimus). Small abopercular knob (button-like) at the opposite pole. Unembryonated when passed. Found in stool. The largest common intestinal cestode egg. Acquired by ingestion of raw or undercooked freshwater fish. May cause megaloblastic anemia via vitamin B₁₂ competition.'
      },
      {
        id: 'B',
        label: 'Key comparators',
        name: 'Paragonimus (shouldered rim) vs. Fasciola (no knob, larger)',
        colors: { slant: '#e8e0cc', butt: '#907848', base: '#3a2810' },
        note: 'Paragonimus westermani (80-120 um): larger, prominent shouldered opercular rim (the operculum sits in a groove with a widened shell rim - absent in D. latum). Fasciola hepatica (130-150 um): largest operculated egg, no opercular shoulder, no abopercular knob, very large. Clonorchis sinensis (28-34 um): much smaller, vase-shaped with prominent shoulder and knob. D. latum occupies the middle size range with a smooth rim and small knob - no other common trematode/cestode occupies this morphologic space.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/diphyllobothrium-egg-operculum-cdc-dpdx.jpg',
        alt: 'Diphyllobothrium egg in an unstained wet mount showing the smooth oval shell and the operculum at one end.',
        caption: 'An oval shell with a lid at one end, seated flush and smooth - no shoulders where it meets the shell. The opposite end carries a small knob.',
        stageLabel: 'D. latum egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/diphyllobothriasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/diphyllobothrium-eggs-open-operculum-cdc-dpdx.jpg',
        alt: 'Two diphyllobothrium eggs in an unstained wet mount of stool with the opercula open.',
        caption: 'Two eggs with the lid sprung open. An open operculum is a useful find: it proves the structure is a lid rather than a thin patch of shell.',
        stageLabel: 'D. latum egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/diphyllobothriasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/diphyllobothrium-eggs-in-proglottid-cdc-dpdx.jpg',
        alt: 'Diphyllobothriid eggs still inside a proglottid.',
        caption: 'Eggs still packed inside a proglottid. Worth recognising, because a segment passed whole can be the specimen you are handed rather than a stool smear.',
        stageLabel: 'D. latum egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/diphyllobothriasis/index.html'
      }
    ],
    readoutTitle: 'D. latum vs. operculated trematode eggs',
    readoutRows: [
      ['Broadly oval, 58-76 um, smooth opercular rim, small abopercular knob', 'Diphyllobothrium latum (cestode)', 'The smooth rim (no shoulder) + small knob + intermediate size = D. latum; not a trematode'],
      ['Shouldered opercular rim (groove at opercular junction)', 'Paragonimus westermani (trematode)', 'Paragonimus is larger (80-120 um) and has a prominent shouldered rim; D. latum rim is smooth'],
      ['Very large operculated egg (130-150 um), no shoulder, no knob', 'Fasciola hepatica (trematode)', 'Fasciola is the largest common operculated egg; lacks both opercular shoulder and abopercular knob'],
      ['Very small flask-shaped egg (28-34 um), prominent shoulders', 'Clonorchis sinensis (trematode)', 'Much smaller than D. latum; prominent opercular shoulders; abopercular knob present'],
      ['Vitamin B₁₂ deficiency + operculated egg in stool', 'D. latum - fish tapeworm', 'D. latum competes for vitamin B₁₂ in the terminal ileum - megaloblastic anemia is a complication in heavy infection']
    ],
    trapTitle: 'D. latum is a cestode (tapeworm), not a trematode - treat differently',
    trapBody: 'D. latum eggs resemble operculated trematode eggs but this is a cestode (tapeworm). Treatment is praziquantel or niclosamide - the same drugs that treat other tapeworms. The key clinical association is vitamin B₁₂ deficiency with megaloblastic anemia in heavy infections. Recheck stool 3-6 weeks after treatment.',
    trapBullets: [
      'Endemic regions: Great Lakes (US), Scandinavia, Siberia, Far East - wherever raw freshwater fish (salmon, pike, perch) is consumed.',
      'Proglottids (segments) are much wider than long (about 2-4 mm long x 10-12 mm wide) - the opposite of Taenia proglottids; the broad proglottid is how D. latum got its name ("latum" = broad).',
      'Plerocercoid larva in freshwater fish is the infective stage - cooking to 60 degrees C (140 degrees F) or freezing at −20 degrees C for 24 hours kills the larva.'
    ],
    interpretationTitle: 'Diphyllobothrium latum identification guide',
    interpretationRows: [
      ['Broadly oval 58-76 um, smooth opercular rim, abopercular knob', 'Diphyllobothrium latum - positive', 'Report; praziquantel; measure vitamin B₁₂; dietary history (raw freshwater fish); avoid raw fish going forward'],
      ['Similar egg without knob or with shoulder', 'Reconsider - see comparator table', 'With shoulder = Paragonimus; much larger = Fasciola; much smaller = Clonorchis; measure and re-examine'],
      ['Broad proglottid (wider than long) in stool', 'D. latum proglottid', 'Typical proglottid is 2-4 mm long x 10-12 mm wide; much wider than long - distinctive cestode segment morphology']
    ],
    takeaways: [
      'D. latum: broadly oval 58-76 um, smooth opercular rim (no shoulder), small abopercular knob, yellow-brown - the largest common intestinal cestode egg.',
      'Smooth rim (no shoulder) distinguishes D. latum from Paragonimus; smaller size distinguishes it from Fasciola.',
      'Vitamin B₁₂ deficiency + megaloblastic anemia in a fish-eating patient = D. latum until proven otherwise.'
    ],
    remember: 'D. latum: smooth rim + small knob + yellow-brown + 58-76 um. No shoulder (≠ Paragonimus). Freshwater fish source. May deplete vitamin B₁₂.',
    divr: {
      detect: 'Stool O&P with formalin-ethyl acetate concentration; direct saline prep if heavy infection; proglottid examination if segments passed',
      identify: ['Broadly oval, 58-76 um, yellow-brown thin shell', 'Operculum at one pole - smooth rim with no prominent shoulder or groove', 'Small abopercular knob (button) at opposite pole; unembryonated interior'],
      verify: 'Measure carefully - size and rim morphology distinguish D. latum from Paragonimus (80-120 um, shouldered) and Fasciola (130-150 um); proglottid morphology confirms if segments recovered',
      report: 'Report as Diphyllobothrium latum eggs with measured size; vitamin B₁₂ level recommended; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'echinococcus-granulosus-hydatid',
    title: 'Echinococcus granulosus: Hydatid Sand and Protoscoleces',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for Echinococcus granulosus (hydatid disease) laboratory findings: protoscoleces in hydatid fluid (with suckers and hooklets), brood capsules, and the thick laminated cyst wall in tissue - not detected by routine stool O&P.',
    boardTitle: 'Echinococcus granulosus: protoscolex in hydatid fluid + thick laminated cyst wall',
    boardNote: 'Hydatid disease: fluid from surgically excised or aspirated hydatid cyst contains "hydatid sand" - protoscoleces (immature scoleces with 4 suckers + rostellum with 2 rows of hooklets) and free hooklets. Brood capsules may also be present. Cyst wall on histology: thick laminated (wavy, acellular) outer wall + inner germinal (nucleated) layer. Stool O&P is NOT appropriate - E. granulosus eggs are not passed in human stool.',
    ariaLabel: 'Illustrated Echinococcus granulosus protoscolex showing suckers and hooklets in hydatid fluid, plus laminated cyst wall showing layered structure',
    visualType: 'microscope-echinococcus',
    tubes: [
      {
        id: 'A',
        label: 'Protoscolex (hydatid sand)',
        name: '4 suckers + rostellum with 2 rows of hooklets',
        colors: { slant: '#f0ecd8', butt: '#a09060', base: '#3a2810' },
        note: 'Protoscolex: small (170-220 um), invaginated or evaginated. 4 suckers (cup-shaped, clearly visible on evaginated forms). Rostellum with 2 rows of hooks (large and small alternating). Free hooklets may be seen in fluid (20-40 um, curved with a pointed blade). Hydatid sand = fluid containing protoscoleces + free hooklets + brood capsules - aspirated from cyst under image guidance or at surgery. Handle with care - cyst rupture can cause anaphylaxis and seeding of secondary cysts.'
      },
      {
        id: 'B',
        label: 'Laminated cyst wall',
        name: 'Thick wavy acellular outer layer + germinal inner layer',
        colors: { slant: '#e8e4d4', butt: '#888068', base: '#302818' },
        note: 'Histology of cyst wall: thick outer laminated layer (wavy, acellular, eosinophilic - like a stack of membranes or "frosted glass" appearance) and a thin inner germinal (nucleated epithelial) layer from which protoscoleces and brood capsules bud. A fibrous host-derived pericyst surrounds the laminated wall. The laminated wall is pathognomonic for Echinococcus - Entamoeba hepatic abscess and pyogenic abscess lack this structure. PAS stain highlights the laminated wall.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/echinococcus-cyst-wall-layers-cdc-dpdx.jpg',
        alt: 'Cross-section of an Echinococcus granulosus hydatid cyst stained with hematoxylin and eosin, with letters published by the source marking each layer.',
        caption: 'The letters are the source\'s own: A host tissue, B the acellular laminated layer, C the germinal layer, D a brood capsule arising from it, E protoscolices inside, F their hooklets.',
        stageLabel: 'Laminated cyst wall',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/echinococcosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/echinococcus-protoscolex-hooklets-cdc-dpdx.jpg',
        alt: 'Magnified Echinococcus granulosus protoscolex stained with hematoxylin and eosin showing a row of hooklets.',
        caption: 'One protoscolex at higher power. The row of hooklets across the middle is what you are hunting for in the aspirate.',
        stageLabel: 'Protoscolex (hydatid sand)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/echinococcosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/echinococcus-hydatid-sand-cdc-dpdx.jpg',
        alt: 'Protoscolices liberated from a hydatid cyst, two of them evaginated with the scolex everted.',
        caption: 'Hydatid sand: protoscolices freed from the cyst fluid. The two at the right have turned themselves inside out, which is why they look like a different organism.',
        stageLabel: 'Protoscolex (hydatid sand)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/echinococcosis/index.html'
      }
    ],
    readoutTitle: 'What to look for in hydatid fluid or tissue',
    readoutRows: [
      ['Small oval structures with suckers and hooklets in fluid', 'Echinococcus protoscoleces (hydatid sand)', 'Evaginated forms show 4 suckers and rostellar hooklets clearly; invaginated forms appear as granular ovals - look for free hooklets to confirm'],
      ['Free hooklets (20-40 um, curved with blade and handle)', 'Echinococcus granulosus hooklets', 'Hooklets persist long after protoscolex degeneration - a single hooklet in cyst fluid is diagnostic of echinococcal cyst'],
      ['Thick wavy acellular eosinophilic outer layer on H&E', 'Laminated cyst wall - pathognomonic for Echinococcus', 'PAS stain highlights the laminated wall; no germinal cells in the outer layer; host fibrous pericyst visible outside'],
      ['No eggs in stool', 'Expected - E. granulosus does not produce eggs in human hosts', 'Humans are accidental intermediate hosts; eggs are passed only by definitive hosts (dogs); stool O&P is not appropriate'],
      ['Thick-walled hepatic lesion with daughter cysts on imaging', 'Hydatid cyst - suspect E. granulosus', 'Imaging appearance (cysts within cysts, calcified wall) precedes laboratory diagnosis; serology confirms; avoid percutaneous drainage without treatment']
    ],
    trapTitle: 'Accidental cyst rupture during aspiration or surgery can cause anaphylaxis and dissemination',
    trapBody: 'Hydatid cyst fluid is highly allergenic - rupture can cause severe anaphylaxis. The PAIR procedure (Puncture-Aspiration-Injection-Re-aspiration) under albendazole cover is now an accepted technique with appropriate precautions. Avoid aspiration without surgery or PAIR protocol. Secondary cyst seeding from spillage can occur - handle all cyst specimens with extreme care.',
    trapBullets: [
      'Serologic tests (ELISA, Western blot for E. granulosus antigen B) are the first-line diagnostic in most settings - more practical than fluid analysis.',
      'E. multilocularis (alveolar echinococcosis) produces an infiltrative, tumor-like cyst without a smooth wall - more invasive and harder to treat.',
      'Definitive hosts (dogs, wolves) pass eggs in stool - humans are infected by ingesting eggs from contaminated soil, water, or food in contact with dogs.'
    ],
    interpretationTitle: 'Echinococcus granulosus laboratory identification guide',
    interpretationRows: [
      ['Protoscoleces with suckers + hooklets, or free hooklets, in cyst fluid', 'Echinococcus granulosus - positive', 'Report; albendazole therapy; surgical or PAIR intervention per guidelines; infectious disease and surgery consultation'],
      ['Thick laminated eosinophilic acellular wall on histology', 'Echinococcal cyst - pathognomonic', 'Report with histologic description; PAS stain confirms; serology for confirmation; no viable protoscoleces needed for diagnosis'],
      ['Positive serology (ELISA/Western blot for echinococcal antigen)', 'Probable E. granulosus infection', 'Most practical first-line test; confirm with imaging; fluid/tissue analysis if cyst accessible; clinical correlation required']
    ],
    takeaways: [
      'Hydatid sand (protoscoleces + free hooklets in cyst fluid) = Echinococcus granulosus - diagnostic.',
      'Laminated acellular cyst wall on H&E is pathognomonic for Echinococcus - no other hepatic lesion has this structure.',
      'Routine stool O&P is NOT appropriate - humans are intermediate hosts; E. granulosus eggs are not passed in human stool.'
    ],
    remember: 'Hydatid sand (suckers + hooklets in cyst fluid) = Echinococcus. Laminated wavy wall on histology = pathognomonic. Not in stool. Serology first.',
    divr: {
      detect: 'Hydatid cyst fluid (at surgery or PAIR under albendazole cover) - direct examination for protoscoleces and free hooklets; histology of cyst wall; serology (ELISA) is first-line non-invasive test',
      identify: ['Protoscolex: oval 170-220 um, 4 suckers + rostellum with 2 rows of hooklets', 'Free hooklets: 20-40 um, curved, blade and handle visible - single hooklet is diagnostic', 'Laminated cyst wall: thick, wavy, acellular eosinophilic outer layer + thin nucleated germinal inner layer'],
      verify: 'Serology (ELISA for antigen B, Western blot) confirms; imaging shows characteristic cyst morphology; histology with PAS stain confirms laminated wall',
      report: 'Report as Echinococcus granulosus with specimen source and findings; clinical correlation and imaging required; urgent consultation recommended; confirm per lab SOP'
    }
  },
{
    slug: 'plasmodium-species-comparison',
    title: 'Plasmodium Species Comparison: vivax, ovale, malariae vs. falciparum',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card comparison of the four major Plasmodium species on Giemsa-stained thin blood smear: RBC enlargement, Schüffner dots, trophozoite morphology, schizont characteristics, and gametocyte shape.',
    boardTitle: 'Plasmodium species: RBC size and trophozoite morphology',
    boardNote: 'P. vivax: enlarged RBC + Schüffner dots + ameboid trophozoite. P. ovale: oval/fimbriated RBC + Schüffner dots + compact trophozoite. P. malariae: normal RBC + band-form trophozoite + rosette schizont. P. falciparum (reference): normal RBC + no Schüffner dots + delicate ring forms + banana gametocyte.',
    ariaLabel: 'Illustrated comparison of four Plasmodium species: vivax in an enlarged RBC with Schüffner dots, malariae band form in a normal RBC, ovale in an oval fimbriated RBC with Schüffner dots, and falciparum rings with a banana gametocyte',
    visualType: 'microscope-plasmodium-panel',
    tubes: [
      {
        id: 'A',
        label: 'P. vivax',
        name: 'Enlarged RBC, Schüffner dots, ameboid trophozoite',
        colors: { slant: '#f5ede0', butt: '#e08050', base: '#4c2a60' },
        note: 'RBC enlarged (up to 1.5-2x normal). Schüffner dots (stippling of RBC cytoplasm) - present in vivax and ovale, absent in falciparum and malariae. Trophozoite ameboid/irregular in shape. Schizont: 12-24 merozoites arranged in irregular cluster. Gametocyte: oval/round, fills enlarged RBC. Tertian fever (48h cycle). Associated with hypnozoite relapse from liver.'
      },
      {
        id: 'B',
        label: 'P. malariae',
        name: 'Normal RBC, band-form trophozoite, rosette schizont',
        colors: { slant: '#f5ede0', butt: '#e08050', base: '#4c2a60' },
        note: 'RBC normal size or slightly smaller. No Schüffner dots. Band-form trophozoite: stretches across full width of RBC - pathognomonic for malariae. Rosette schizont: 6-12 merozoites arranged in a daisy-wheel around central pigment mass. Quartan fever (72h cycle). Low parasitemia. P. knowlesi mimics malariae on smear but causes rapidly severe disease - PCR required in Southeast Asia travelers.'
      },
      {
        id: 'C',
        label: 'P. ovale',
        name: 'Oval, fimbriated RBC, Schüffner dots, compact trophozoite',
        colors: { slant: '#f5ede0', butt: '#e08050', base: '#4c2a60' },
        note: 'Oval RBC with a fimbriated (jagged) edge at one end, which separates ovale from vivax. Schüffner dots present. Trophozoite stays compact. Less common globally. Causes relapse through hypnozoites, like vivax.'
      },
      {
        id: 'D',
        label: 'P. falciparum (reference)',
        name: 'Normal RBC, no Schüffner dots, delicate rings, banana gametocyte',
        colors: { slant: '#f5ede0', butt: '#e08050', base: '#4c2a60' },
        note: 'RBC normal size, no Schüffner dots. Multiple delicate rings and a banana-shaped (crescent) gametocyte. Schizonts are not usually seen on peripheral smear.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-compare-falciparum-rings-cdc-dpdx.jpg',
        alt: 'Plasmodium falciparum ring forms on a Giemsa-stained thin film, small rings in normal-sized red cells.',
        caption: 'Small delicate rings, often several in one cell, in host cells of normal size. Some sit flat against the cell membrane as applique forms.',
        stageLabel: 'P. falciparum rings',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-compare-vivax-rings-cdc-dpdx.jpg',
        alt: 'A Plasmodium vivax ring form on a Giemsa-stained thin film, in a visibly enlarged pale red cell.',
        caption: 'A larger ring in a host cell that is visibly enlarged and pale. At this stage the size of the cell tells you more than the shape of the ring.',
        stageLabel: 'P. vivax rings',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-compare-malariae-rings-cdc-dpdx.jpg',
        alt: 'A Plasmodium malariae ring form on a Giemsa-stained thin film, compact and thick in a normal-sized red cell.',
        caption: 'A compact, thick-walled ring in a host cell of normal size or smaller. The cytoplasm looks denser than vivax at the same stage.',
        stageLabel: 'P. malariae rings',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-compare-ovale-rings-cdc-dpdx.jpg',
        alt: 'A Plasmodium ovale ring form on a Giemsa-stained thin film, in a slightly enlarged red cell.',
        caption: 'A ring in a slightly enlarged cell. Ovale and vivax overlap heavily at ring stage; the oval outline and fimbriated edge come later, so do not commit on rings alone.',
        stageLabel: 'P. ovale rings',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      }
    ],
    readoutTitle: 'Species-level morphology differentiation guide',
    readoutRows: [
      ['Enlarged RBC + Schüffner dots + ameboid trophozoite', 'P. vivax', 'RBC enlargement is the first low-power clue; Schüffner dots visible on Giemsa in well-stained films'],
      ['Oval/fimbriated RBC + Schüffner dots + compact oval trophozoite', 'P. ovale', 'Fimbriated (jagged/irregular) RBC edge at oval end distinguishes ovale from vivax; less common globally'],
      ['Normal RBC + band-form trophozoite + rosette schizont', 'P. malariae', 'Band-form crossing full RBC diameter is pathognomonic; 72h cycle (quartan fever)'],
      ['Normal RBC + multiple delicate rings + banana gametocyte', 'P. falciparum (reference)', 'No Schüffner dots, no RBC enlargement, no schizonts on peripheral smear; crescent gametocyte is pathognomonic'],
      ['Schüffner dots present', 'P. vivax OR P. ovale only', 'Neither P. falciparum nor P. malariae produce Schüffner dots - presence excludes these two species'],
      ['Rosette schizont (6-12 merozoites around central pigment)', 'P. malariae', 'Daisy-wheel arrangement is characteristic; helps confirm malariae when band-form is not seen']
    ],
    trapTitle: 'P. knowlesi mimics P. malariae on smear but causes severe disease',
    trapBody: 'P. knowlesi band-form trophozoites are morphologically identical to P. malariae on Giemsa stain. P. knowlesi has a 24-hour cycle and rapidly progressive disease - not the mild quartan fever of P. malariae. PCR is mandatory for travelers returning from Borneo and Southeast Asia when malariae morphology is suspected.',
    trapBullets: [
      'P. vivax and P. ovale both cause relapsing malaria via hypnozoites - primaquine/tafenoquine required for radical cure; screen for G6PD deficiency before use.',
      'Mixed infections with two Plasmodium species are possible - scan the full smear systematically before finalizing species.',
      'RBC enlargement is best appreciated on a thin smear stained at the correct pH (Giemsa pH 7.2); over-staining can obscure Schüffner dots.'
    ],
    interpretationTitle: 'Plasmodium species differentiation guide',
    interpretationRows: [
      ['Enlarged RBC, Schüffner dots, ameboid trophozoite', 'P. vivax - report and treat; primaquine for radical cure', 'Screen G6PD before primaquine/tafenoquine; assess for splenomegaly'],
      ['Normal RBC, band-form trophozoite, rosette schizont, low parasitemia', 'P. malariae - report; exclude P. knowlesi by travel history + PCR', 'P. malariae can cause nephrotic syndrome; low parasitemia but chronic'],
      ['Oval fimbriated RBC, Schüffner dots, compact trophozoite', 'P. ovale - report and treat; primaquine for radical cure', 'Less common globally; morphologically most like vivax but distinct fimbriated RBC end']
    ],
    takeaways: [
      'Enlarged RBC + Schüffner dots = P. vivax or P. ovale. Normal RBC, no dots = P. falciparum or P. malariae.',
      'Band-form trophozoite crossing the RBC diameter = P. malariae (pathognomonic).',
      'P. knowlesi mimics P. malariae morphologically - PCR is required in Southeast Asia travelers regardless of species ID on smear.'
    ],
    remember: 'Schüffner dots = vivax or ovale. Band-form = malariae. Banana gametocyte = falciparum. knowlesi mimics malariae. Enlarged RBC separates vivax/ovale from the rest.',
    relatedLearnSlug: 'malaria-blood-films',
    divr: {
      detect: 'EDTA peripheral blood - Giemsa thin + thick smear; Giemsa pH 7.2 for optimal Schüffner dot visualization; oil immersion at 1000x',
      identify: ['P. vivax: enlarged RBC, Schüffner dots, ameboid trophozoite, 12-24 merozoite schizont', 'P. malariae: normal RBC, band-form trophozoite, rosette schizont (6-12 merozoites around central pigment)', 'P. ovale: oval/fimbriated RBC, Schüffner dots, compact oval trophozoite', 'P. falciparum: normal RBC, no Schüffner dots, delicate rings, banana gametocyte - reference'],
      verify: 'PCR for species confirmation; mandatory for P. knowlesi exclusion in Southeast Asia travelers; RDT for rapid antigen detection; quantify parasitemia',
      report: 'Report species and parasitemia %; P. falciparum = urgent notification; PCR confirmation per lab SOP; clinical correlation required'
    }
  },
  {
    slug: 'cyclospora-cystoisospora-maf',
    title: 'Cyclospora vs. Cystoisospora on Modified Acid-Fast',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card comparison of Cyclospora cayetanensis and Cystoisospora belli oocysts on modified acid-fast stain: size difference (8-10 um vs. 25-30 um), staining intensity variability (Cyclospora), and sporoblast count differentiation.',
    boardTitle: 'Cyclospora and Cystoisospora oocysts on modified acid-fast stain',
    boardNote: 'Cyclospora cayetanensis: ~8-10 um, round, variable acid-fast staining (same slide may show bright pink to unstained), autofluorescent under UV (365 nm). Cystoisospora belli: ~25-30 um, elongated oval, usually strongly acid-fast, single sporoblast (immature) or 2 sporocysts (mature). Cryptosporidium (comparator): 4-6 um - always smaller than Cyclospora.',
    ariaLabel: 'Illustrated Cyclospora oocyst at 8-10 um with variable acid-fast staining compared to larger elongated Cystoisospora oocyst at 25-30 um',
    visualType: 'microscope-cyclospora-cystoisospora',
    tubes: [
      {
        id: 'A',
        label: 'Cyclospora cayetanensis',
        name: '8-10 um round, variable acid-fast, autofluorescent',
        colors: { slant: '#d8e0d0', butt: '#c84050', base: '#782030' },
        note: '8-10 um round oocysts. Modified acid-fast: variable staining - bright pink/red to faint "ghost" on the same slide; some oocysts may not stain at all. Autofluorescence under UV (365 nm) is a key confirmatory property: Cyclospora fluoresces blue-green to green; yeast and Cryptosporidium do not fluoresce. Wrinkled appearance on some preparations. Transmitted via contaminated produce and water (raspberries, cilantro outbreaks).'
      },
      {
        id: 'B',
        label: 'Cystoisospora belli',
        name: '25-30 um elongated oval, strongly acid-fast, single sporoblast',
        colors: { slant: '#d8e0d0', butt: '#d06040', base: '#602010' },
        note: '25-30 um, elongated oval (longer than wide). Usually strongly acid-fast (pink-red). Immature oocysts (most common in stool) contain a single round sporoblast. Mature oocysts contain 2 sporocysts. Larger than Cyclospora (~3x larger) - size is the primary bench differentiator. Immunocompromised patients (especially HIV/AIDS) are at highest risk for severe/disseminated disease. Sporadic in immunocompetent hosts in temperate regions.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/cyclospora-oocyst-acidfast-cdc-dpdx.jpg',
        alt: 'Cyclospora cayetanensis oocysts on a modified acid-fast stain, one deeply stained and the surrounding oocysts unstained.',
        caption: 'Modified acid-fast. Cyclospora stains unevenly: the oocyst at centre took the stain while those around it stayed clear. Variable uptake across 8 to 10 um spheres is the pattern, not a failed stain.',
        stageLabel: 'Cyclospora oocyst, modified acid-fast',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/cyclosporiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/cyclospora-oocyst-uv-autofluorescence-cdc-dpdx.jpg',
        alt: 'A Cyclospora cayetanensis oocyst autofluorescing as a bright blue ring under ultraviolet microscopy.',
        caption: 'The same organism under UV, with no stain at all. Cyclospora autofluoresces as a blue ring, which is the fastest way to settle an equivocal modified acid-fast.',
        stageLabel: 'Cyclospora oocyst, UV',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/cyclosporiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/cystoisospora-oocyst-acidfast-cdc-dpdx.jpg',
        alt: 'A large ellipsoidal Cystoisospora belli oocyst on a modified acid-fast stain, containing a single sporoblast.',
        caption: 'Modified acid-fast. Cystoisospora is in a different size class: a 25 to 30 um ellipse rather than a sphere, with the sporoblast inside. If it is long and oval, it is not Cyclospora.',
        stageLabel: 'Cystoisospora belli oocyst, modified acid-fast',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/cystoisosporiasis/index.html'
      }
    ],
    readoutTitle: 'Modified acid-fast size and staining comparison',
    readoutRows: [
      ['Round, 8-10 um, variable acid-fast staining', 'Cyclospora cayetanensis', 'Variable staining on same slide is expected and characteristic - do not call negative based on ghost oocysts alone'],
      ['Elongated oval, 25-30 um, strongly acid-fast, single sporoblast', 'Cystoisospora belli', 'Size (~3x larger than Cyclospora) is the primary differentiator; elongated shape distinguishes from round Cyclospora'],
      ['Round, 4-6 um, variable acid-fast', 'Cryptosporidium parvum/hominis (size comparator)', 'Smaller than Cyclospora; always round; no autofluorescence; size calibration essential for discrimination'],
      ['Autofluorescence under UV 365 nm (blue-green/green)', 'Cyclospora - confirms identity', 'Unique to Cyclospora among intestinal coccidia; Cystoisospora and Cryptosporidium do not autofluoresce'],
      ['2 sporocysts in an elongated oocyst', 'Mature Cystoisospora belli', 'Mature form; most shed oocysts are immature (1 sporoblast); 2 sporocysts = definitive identification'],
      ['Variable staining with wrinkled surface, 8-10 um', 'Cyclospora - wrinkled oocyst', 'Wrinkled or morula-like internal structure on some fixed preparations; UV autofluorescence confirms if needed']
    ],
    trapTitle: 'Cyclospora\'s variable staining causes false negatives on modified AFB',
    trapBody: 'Cyclospora oocysts show highly variable modified acid-fast staining - on a single slide some oocysts are bright pink, others faint, and some are essentially unstained. This variability is characteristic of Cyclospora and can cause false negatives if only bright-staining structures are examined. UV autofluorescence (365 nm) is confirmatory and should be used when Cyclospora is suspected and acid-fast results are equivocal.',
    trapBullets: [
      'Size calibration with a stage micrometer is essential - Cyclospora (8-10 um), Cystoisospora (25-30 um), and Cryptosporidium (4-6 um) look similar on modified AFB without measurement.',
      'Cystoisospora in immunocompromised patients can disseminate to lymph nodes and organs - not just a self-limited diarrhea in this population.',
      'Molecular GI panels (PCR) now offer more sensitive detection than modified AFB for all three coccidia.'
    ],
    interpretationTitle: 'Cyclospora and Cystoisospora modified acid-fast identification guide',
    interpretationRows: [
      ['Round, 8-10 um, variable acid-fast, autofluorescence positive', 'Cyclospora cayetanensis - positive', 'Report; TMP-SMX is treatment of choice; notify public health if outbreak suspected (foodborne)'],
      ['Elongated oval, 25-30 um, strongly acid-fast, single sporoblast (immature)', 'Cystoisospora belli - positive', 'Report; TMP-SMX; assess immune status; severe/prolonged disease expected in HIV/AIDS'],
      ['8-10 um, ghost oocysts only, equivocal AFB', 'Possible Cyclospora - confirm with UV autofluorescence or PCR', 'Do not call negative based on absent staining alone; autofluorescence under 365 nm UV is highly specific']
    ],
    takeaways: [
      'Size first: 4-6 um = Cryptosporidium, 8-10 um = Cyclospora, 25-30 um = Cystoisospora.',
      'Cyclospora variable staining (bright to ghost on same slide) + UV autofluorescence = Cyclospora.',
      'Cystoisospora: elongated oval, strongly acid-fast, single sporoblast (immature) or 2 sporocysts (mature).'
    ],
    remember: 'Size order: Crypto (4-6) < Cyclospora (8-10) < Cystoisospora (25-30). Cyclospora = variable AFB + UV autofluorescence. Cystoisospora = elongated + strongly AFB + single sporoblast.',
    relatedLearnSlug: 'intestinal-protozoa',
    divr: {
      detect: 'Fresh or fixed stool - modified acid-fast stain (Kinyoun cold method); UV fluorescence microscopy at 365 nm for Cyclospora confirmation; formalin-ethyl acetate concentration',
      identify: ['Cyclospora: round 8-10 um, variable acid-fast (bright to ghost), autofluorescent under UV 365 nm', 'Cystoisospora: elongated oval 25-30 um, strongly acid-fast, single sporoblast (immature) or 2 sporocysts', 'Size calibration essential - Cryptosporidium 4-6 um for comparison'],
      verify: 'UV autofluorescence (365 nm) confirms Cyclospora; PCR (molecular GI panel) offers highest sensitivity for all three coccidia',
      report: 'Report species with size estimate and staining pattern; Cyclospora = notify public health if outbreak setting; clinical correlation required'
    }
  },
  {
    slug: 'entamoeba-comparison-panel',
    title: 'Entamoeba Comparison Panel: E. histolytica/dispar, E. coli, E. hartmanni',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card comparison of the three most common Entamoeba species in stool: E. histolytica/dispar (pathogenic, 4-nucleated cyst, central karyosome, blunt chromatoids), E. coli (nonpathogenic, 8-nucleated cyst, eccentric karyosome, splintered chromatoids), and E. hartmanni (nonpathogenic, small <10 um).',
    boardTitle: 'Entamoeba species comparison: nuclear structure and cyst morphology',
    boardNote: 'E. histolytica/dispar: cyst <=4 nuclei, central karyosome, fine even peripheral chromatin, blunt chromatoid bars. E. coli: cyst up to 8 nuclei, eccentric karyosome, coarse irregular peripheral chromatin, splintered chromatoid bars. E. hartmanni: morphologically identical to histolytica/dispar but trophozoite <10 um, cyst <8 um.',
    ariaLabel: 'Illustrated comparison of Entamoeba histolytica/dispar 4-nucleated cyst with blunt chromatoids versus E. coli 8-nucleated cyst with eccentric karyosome',
    visualType: 'microscope-entamoeba-panel',
    tubes: [
      {
        id: 'A',
        label: 'E. histolytica/dispar',
        name: '<=4 nuclei, central karyosome, blunt chromatoid bars',
        colors: { slant: '#e8e0d0', butt: '#6878a8', base: '#283060' },
        note: 'Cyst: round, 10-20 um. Mature: 4 nuclei; immature: 1-2 (+ visible glycogen mass on iodine). Each nucleus: central karyosome + fine evenly distributed peripheral chromatin. Chromatoid bars: smooth, blunt, rounded ends - distinguishes from E. coli. Trophozoite 12-60 um; ingested RBCs = pathognomonic for E. histolytica (not E. dispar). Without RBCs: report as E. histolytica/dispar complex.'
      },
      {
        id: 'B',
        label: 'E. coli',
        name: 'Up to 8 nuclei, eccentric karyosome, splintered chromatoids',
        colors: { slant: '#e4dcc8', butt: '#7890a8', base: '#2c4058' },
        note: 'Cyst: round, 15-25 um (often larger than E. histolytica/dispar). Mature: up to 8 nuclei - >4 nuclei confirms E. coli. Each nucleus: eccentric (off-center) karyosome + coarse irregular peripheral chromatin. Chromatoid bars: splintered, pointed, irregular ends - distinguishes from E. histolytica/dispar blunt bars. E. coli is nonpathogenic; no treatment needed. Trophozoite 15-50 um; ingests bacteria and debris but NOT RBCs.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/entamoeba-trophozoite-rbc-trichrome-cdc-dpdx.jpg',
        alt: 'Entamoeba histolytica trophozoite on a trichrome-stained smear containing ingested red blood cells.',
        caption: 'E. histolytica trophozoite with red cells inside it. Ingested red cells are the one morphological finding that separates histolytica from dispar.',
        stageLabel: 'E. histolytica/dispar',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/amebiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/entamoeba-cyst-trichrome-cdc-dpdx.jpg',
        alt: 'Entamoeba histolytica cyst on a trichrome-stained smear showing nuclei with central karyosomes.',
        caption: 'The cyst. Up to four nuclei, each with a small central karyosome and evenly beaded peripheral chromatin.',
        stageLabel: 'E. histolytica/dispar',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/amebiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/entamoeba-coli-trophozoite-trichrome-cdc-dpdx.jpg',
        alt: 'Entamoeba coli trophozoite on a trichrome-stained smear with an eccentric karyosome and coarse peripheral chromatin.',
        caption: 'E. coli trophozoite. The karyosome is pushed off to one side and the chromatin around the rim is coarse and uneven - the opposite of histolytica on both counts.',
        stageLabel: 'E. coli',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/intestinalamebae/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/entamoeba-coli-cyst-trichrome-cdc-dpdx.jpg',
        alt: 'Mature Entamoeba coli cyst on a trichrome-stained smear with five nuclei visible in one focal plane.',
        caption: 'E. coli cyst. Count nuclei: a mature one holds up to eight, and more than four rules out histolytica outright.',
        stageLabel: 'E. coli',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/intestinalamebae/index.html'
      }
    ],
    readoutTitle: 'Nuclear structure and cyst count differentiation',
    readoutRows: [
      ['Cyst with <=4 nuclei, central karyosome, fine even chromatin', 'E. histolytica/dispar', 'Maximum 4 nuclei in mature cyst; central karyosome is the key nuclear-level ID clue'],
      ['Cyst with up to 8 nuclei, eccentric karyosome', 'E. coli - nonpathogenic', 'Finding >4 nuclei confirms E. coli; eccentric karyosome (off-center dot) vs. central karyosome in histolytica'],
      ['Chromatoid bars: smooth, blunt, rounded ends', 'E. histolytica/dispar cyst', 'Blunt ends = E. histolytica/dispar; most reliable cyst-level feature when nuclear count is borderline (immature cyst)'],
      ['Chromatoid bars: splintered, pointed, irregular ends', 'E. coli cyst', 'Splinter-like ends = E. coli; compare bar end morphology at oil immersion on trichrome stain'],
      ['Trophozoite <10 um, cyst <8 um, same nuclear pattern as histolytica/dispar', 'E. hartmanni - nonpathogenic', 'Size (<10 um trophozoite, <8 um cyst) is the only feature separating E. hartmanni from E. histolytica/dispar; nuclear structure and chromatoids identical'],
      ['Trophozoite with ingested RBCs', 'E. histolytica (pathogenic, not E. dispar)', 'Erythrophagocytosis is pathognomonic and the only morphologic proof of pathogenicity; no other Entamoeba species ingests RBCs']
    ],
    trapTitle: 'E. coli is the most common nonpathogenic Entamoeba - do not treat',
    trapBody: 'E. coli is the most frequently encountered Entamoeba species in clinical stool and is completely nonpathogenic. The nuclear structure and chromatoid bar morphology are the reliable differentiators from E. histolytica/dispar. Reporting E. coli as E. histolytica leads to unnecessary antiparasitic treatment. Always report the species and note that E. coli requires no treatment.',
    trapBullets: [
      'E. hartmanni requires a calibrated ocular micrometer to separate from E. histolytica/dispar - size is the only distinguishing feature.',
      'Immature cysts with 1-2 nuclei are common for all Entamoeba species - always scan multiple cysts before assigning nuclear count.',
      'Trichrome stain is required for reliable nuclear detail; iodine wet prep shows cysts but chromatoid bars and nuclear structure are poorly visible.'
    ],
    interpretationTitle: 'Entamoeba species differentiation guide',
    interpretationRows: [
      ['<=4 nuclei, central karyosome, blunt chromatoid bars', 'E. histolytica/dispar - confirm with EIA/PCR if no RBCs seen', 'Report as E. histolytica/dispar complex without molecular confirmation; if RBCs ingested = E. histolytica (treat)'],
      ['Up to 8 nuclei, eccentric karyosome, splintered chromatoid bars', 'E. coli - nonpathogenic; no treatment', 'Report as E. coli; inform clinician that no treatment is required; presence is a fecal-oral hygiene marker'],
      ['Same nuclear pattern as histolytica/dispar, trophozoite <10 um / cyst <8 um', 'E. hartmanni - nonpathogenic; no treatment', 'Size measurement is essential; report as E. hartmanni with size note; no treatment required']
    ],
    takeaways: [
      'Nuclear karyosome: central = E. histolytica/dispar + E. hartmanni; eccentric = E. coli.',
      'Chromatoid bar ends: blunt = E. histolytica/dispar; splintered/irregular = E. coli.',
      'E. hartmanni: morphologically identical to E. histolytica/dispar except trophozoite <10 um and cyst <8 um - always measure.'
    ],
    remember: 'Central karyosome + blunt chromatoids = histolytica/dispar. Eccentric karyosome + 8 nuclei + splintered chromatoids = E. coli. Tiny size (<10 um) = E. hartmanni.',
    relatedLearnSlug: 'intestinal-protozoa',
    divr: {
      detect: 'Stool O&P - trichrome stain (best for nuclear detail and chromatoids); iodine wet prep; formalin-ethyl acetate concentration; calibrated ocular micrometer for E. hartmanni',
      identify: ['E. histolytica/dispar: <=4 nuclei, central karyosome, fine even peripheral chromatin, blunt chromatoid bar ends', 'E. coli: up to 8 nuclei, eccentric karyosome, coarse irregular chromatin, splintered/pointed chromatoid bar ends', 'E. hartmanni: identical to E. histolytica/dispar but trophozoite <10 um, cyst <8 um'],
      verify: 'EIA antigen or PCR required to distinguish E. histolytica from E. dispar; cannot be separated morphologically without erythrophagocytosis',
      report: 'E. histolytica/dispar complex if no RBCs; E. histolytica if RBCs ingested; E. coli and E. hartmanni = nonpathogenic, report but no treatment; confirm per lab SOP'
    }
  },
  {
    slug: 'operculated-egg-comparison',
    title: 'Operculated Trematode Egg Comparison: Diphyllobothrium, Paragonimus, Fasciola, Clonorchis',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card comparison of the four common operculated helminth eggs: Diphyllobothrium latum (~65 um, abopercular knob), Paragonimus westermani (~90 um, shouldered operculum), Fasciola hepatica/Fasciolopsis buski (~140 um, largest, thin shell), and Clonorchis/Opisthorchis (~30 um, smallest, shoulder rim).',
    searchTitle: 'Operculated Eggs: Which Four, and How to Tell Them Apart',
    searchDescription:
      'Size orders them: Clonorchis near 30 microns, Diphyllobothrium near 65 with a knob, Paragonimus near 90 with shoulders, Fasciola near 140 and thin-shelled.',
    boardTitle: 'Operculated egg size ladder: Clonorchis < Diphyllobothrium < Paragonimus < Fasciola',
    boardNote: 'Size ladder (smallest to largest): Clonorchis/Opisthorchis ~30 um (tiny operculum, shoulder rim, abopercular knob) -> Diphyllobothrium latum ~65 um (oval, smooth rim with no shoulder, abopercular knob) -> Paragonimus westermani ~90 um (thick shell, shouldered operculum, golden-brown) -> Fasciola/Fasciolopsis ~140 um (largest, thin shell, indistinct operculum with no shoulder, yellow-brown). All pass in feces (Paragonimus also in sputum).',
    ariaLabel: 'Illustrated size comparison of four operculated helminth eggs from smallest Clonorchis at 30 um to largest Fasciola at 140 um',
    visualType: 'microscope-operculated-eggs',
    tubes: [
      {
        id: 'A',
        label: 'Size comparison (small to large)',
        name: 'Clonorchis ~30um - Diphyllobothrium ~65um - Paragonimus ~90um - Fasciola ~140um',
        colors: { slant: '#f0e8d0', butt: '#c49840', base: '#5c3810' },
        note: 'All four are operculated (have a lid at one pole). Size is the primary bench differentiator. Shoulders and knobs then separate them. Clonorchis: tiny (~30 um), flask-shaped, shoulder rim at opercular end, knob at abopercular end. Diphyllobothrium: oval (~65 um), smooth rim with no shoulder, abopercular knob. Paragonimus: thick golden-brown shell (~90 um), shouldered operculum. Fasciola/Fasciolopsis: large (~140 um), thin shell, yellow-brown, operculum less prominent, no shoulder.'
      },
      {
        id: 'B',
        label: 'Diagnostic clues by species',
        name: 'Operculum + shell thickness + abopercular knob pattern',
        colors: { slant: '#ece0c0', butt: '#a88040', base: '#503010' },
        note: 'Clonorchis sinensis/Opisthorchis: ~28-35 um, flask-shaped, prominent shoulder rim at opercular end, tiny knob at abopercular end - smallest common operculated egg. Diphyllobothrium latum: ~58-75 um, oval, smooth rim with no shoulder, prominent abopercular knob. Paragonimus westermani: ~80-100 um, thick shell, golden-brown color, shouldered operculum, thickened abopercular shell (no knob). Fasciola hepatica / Fasciolopsis buski: ~130-150 um (largest), thin shell, yellow-brown, no opercular shoulder - both essentially identical; clinical context differentiates (Fasciola: liver/bile ducts; Fasciolopsis: intestinal).'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/clonorchis-egg-opercular-shoulders-cdc-dpdx.jpg',
        alt: 'Clonorchis sinensis egg, around 30 micrometres, the smallest of the operculated eggs.',
        caption: 'Smallest rung. At about 30 um a Clonorchis egg is barely larger than a white cell, and is routinely missed at scanning power.',
        stageLabel: 'Clonorchis ~30 um',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/clonorchiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/diphyllobothrium-egg-operculum-cdc-dpdx.jpg',
        alt: 'Diphyllobothrium egg, around 65 micrometres, oval with a smooth flush operculum.',
        caption: 'About twice that. Smooth oval, lid seated flush with no shoulders, small knob at the far end.',
        stageLabel: 'Diphyllobothrium ~65 um',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/diphyllobothriasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/paragonimus-egg-operculum-cdc-dpdx.jpg',
        alt: 'Paragonimus westermani egg, around 90 micrometres, golden brown with a shouldered operculum.',
        caption: 'Larger again, and now the colour helps: golden brown rather than pale. Shoulders present, shell thickened opposite the lid.',
        stageLabel: 'Paragonimus ~90 um',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/paragonimiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/fasciola-hepatica-egg-cdc-dpdx.jpg',
        alt: 'Fasciola hepatica egg, around 140 micrometres, the largest of the common operculated eggs.',
        caption: 'Largest rung, roughly four times the Clonorchis egg. Thin shelled and pale, with an operculum that is easy to miss.',
        stageLabel: 'Fasciola ~140 um',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/fascioliasis/index.html'
      }
    ],
    readoutTitle: 'Operculated egg identification by size and features',
    readoutRows: [
      ['~28-35 um, flask-shaped, shoulder rim at opercular end, tiny abopercular knob', 'Clonorchis sinensis / Opisthorchis spp.', 'Smallest; bile-stained, clustered in bile ducts; East/Southeast Asia exposure; bile-stained yellow-brown'],
      ['~58-75 um, oval, smooth rim with no shoulder, prominent abopercular knob, yellow-brown', 'Diphyllobothrium latum', 'Abopercular knob is the most distinctive feature; found in raw freshwater fish consumers; cecum-like undeveloped embryo inside'],
      ['~80-100 um, thick golden-brown shell, shouldered operculum, thickened abopercular shell', 'Paragonimus westermani', 'Thick shell + golden-brown color + shouldered operculum; may be found in stool OR sputum (pulmonary paragonimiasis)'],
      ['~130-150 um, thin shell, yellow-brown, no opercular shoulder, no prominent knob', 'Fasciola hepatica (liver fluke) or Fasciolopsis buski (intestinal)', 'Largest operculated egg; thin shell distinguishes from Paragonimus; clinical context differentiates species (Fasciola: liver disease + eosinophilia; Fasciolopsis: Asia, intestinal)'],
      ['Operculum visible at one pole of egg', 'Trematode (fluke) or Diphyllobothrium (cestode)', 'All these eggs have a functional operculum (lid) at one pole; size + shape + shell thickness = primary ID features'],
      ['Egg in sputum (not stool)', 'Paragonimus westermani - pulmonary paragonimiasis', 'Paragonimus eggs are shed in sputum when lung cysts rupture; may also be found in stool from swallowed sputum']
    ],
    trapTitle: 'Fasciola and Fasciolopsis eggs are morphologically indistinguishable',
    trapBody: 'Fasciola hepatica and Fasciolopsis buski eggs are essentially identical in size (~140 um), shape, shell thickness, and opercular morphology. Species differentiation requires clinical and epidemiological context: Fasciola causes liver/biliary disease with eosinophilia in watercress-eating endemic areas; Fasciolopsis causes intestinal disease in Southeast Asia. Never report species from morphology alone without clinical context.',
    trapBullets: [
      'Always measure eggs with a calibrated ocular micrometer - overlapping size ranges mean accurate measurement is essential for the Clonorchis/Diphyllobothrium differentiation.',
      'Paragonimus eggs in sputum are diagnostic for pulmonary paragonimiasis; request sputum AFB (or direct smear) when hemoptysis occurs in someone from an endemic region.',
      'Diphyllobothrium latum causes vitamin B₁₂ deficiency (megaloblastic anemia) from competitive uptake in the terminal ileum - check CBC when diagnosing fish tapeworm.'
    ],
    interpretationTitle: 'Operculated egg clinical differentiation guide',
    interpretationRows: [
      ['Tiny flask egg ~30 um, shoulder rim, abopercular knob', 'Clonorchis/Opisthorchis - biliary trematode', 'Report with size; exposure to raw/undercooked freshwater fish in Asia; risk factor for cholangiocarcinoma with chronic infection'],
      ['Oval egg ~65 um, prominent abopercular knob', 'Diphyllobothrium latum - fish tapeworm', 'Report; praziquantel treatment; check B₁₂ levels; raw/undercooked freshwater fish exposure'],
      ['Thick-shelled ~90 um, golden-brown, shouldered operculum', 'Paragonimus westermani - pulmonary fluke', 'Report; also check sputum; praziquantel treatment; crustacean (crab, crayfish) exposure'],
      ['Large ~140 um, thin shell, yellow-brown', 'Fasciola hepatica or Fasciolopsis buski - requires clinical context', 'Report as large operculated egg consistent with Fasciola/Fasciolopsis; differentiate by clinical presentation and exposure history']
    ],
    takeaways: [
      'Size ladder: Clonorchis (~30 um) < Diphyllobothrium (~65 um) < Paragonimus (~90 um) < Fasciola (~140 um).',
      'Diphyllobothrium: abopercular knob + smooth rim. Paragonimus: thick golden-brown shell + shouldered operculum. Clonorchis: tiny + shoulder rim + tiny knob.',
      'Fasciola and Fasciolopsis are morphologically identical - differentiate by clinical/epidemiological context, never by morphology alone.'
    ],
    remember: 'Size is the primary operculated egg ID tool. Clonorchis: tiny flask. Diphyllobothrium: knob + smooth rim. Paragonimus: thick + golden-brown + in sputum too. Fasciola: largest + thin shell.',
    relatedLearnSlug: 'helminths',
    divr: {
      detect: 'Stool O&P for all four; also examine sputum (digested or direct) for Paragonimus; formalin-ethyl acetate concentration; calibrated ocular micrometer essential',
      identify: ['Clonorchis/Opisthorchis: ~30 um, flask-shaped, shoulder rim at opercular end, tiny abopercular knob', 'Diphyllobothrium latum: ~65 um oval, smooth rim with no shoulder, prominent abopercular knob', 'Paragonimus westermani: ~90 um, thick golden-brown shell, shouldered operculum', 'Fasciola/Fasciolopsis: ~140 um, thin shell, no shoulder - largest common operculated egg'],
      verify: 'Serology (ELISA) for Fasciola and Paragonimus when egg counts are low; clinical and exposure history essential for species differentiation',
      report: 'Report operculated egg with measured size and morphologic features; include clinical context for species; confirm per lab SOP'
    }
  },
  {
    slug: 'blastocystis-hominis-forms',
    title: 'Blastocystis hominis: Central Body, Granular, and Ameboid Forms',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for recognizing Blastocystis hominis in stool: the dominant central body form (large central vacuole, peripheral nuclei), granular form, and ameboid form; size range 6-40 um; clinical significance and report context.',
    alsoCalled: ['Blastocystis sp.'],
    boardTitle: 'Blastocystis hominis: central body form and granular form',
    boardNote: 'Central body form (most common in stool): large central vacuole (takes up most of cell), 1-4 peripheral nuclei at the margin. Granular form: central vacuole filled with granules. Ameboid form: rare, irregular pseudopods. Size highly variable: 6-40 um. Modified trichrome or Giemsa for best detail. Clinical significance remains controversial - often considered commensal; treat only with clinical correlation.',
    ariaLabel: 'Illustrated Blastocystis hominis central body form showing large central vacuole with peripheral nuclei, and granular form with granule-filled center',
    visualType: 'microscope-blastocystis',
    tubes: [
      {
        id: 'A',
        label: 'Central body form',
        name: 'Large central vacuole, peripheral nuclei (1-4)',
        colors: { slant: '#e8e4d0', butt: '#8898a0', base: '#304050' },
        note: 'Most common form in clinical stool samples. Large central vacuole occupies ~90% of the cell. 1-4 nuclei arranged at the periphery (pushed to the margins by the vacuole). Size: 6-40 um (highly variable). Modified trichrome: nuclei stain red-purple at periphery. iodine wet prep: central vacuole appears yellowish. Commonly found in stool but clinical significance uncertain - many infected individuals are asymptomatic.'
      },
      {
        id: 'B',
        label: 'Granular form',
        name: 'Central vacuole filled with metabolic or lipid granules',
        colors: { slant: '#e0dcc8', butt: '#788088', base: '#283040' },
        note: 'Central vacuole filled with granules (metabolic, lipid, or reproductive). Peripheral cytoplasm with 1-4 nuclei still visible at margins. May appear darker or denser than the classic central body form. Ameboid form (not shown): rare, irregular pseudopods, seen predominantly in immunocompromised hosts, may be associated with pathogenicity. Cyst form (not shown): small, ~3-10 um, thick wall, environmentally resistant - the infective stage.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/blastocystis-vacuolar-trichrome-cdc-dpdx.jpg',
        alt: 'Blastocystis vacuolar forms on a trichrome-stained stool smear, with nuclei pushed to a thin peripheral rim.',
        caption: 'Trichrome smear. The large central body fills the cell and pushes the nuclei out to a thin rim at the edge, where they stain purple. Permanent stain beats a wet mount here, because debris mimics this shape well.',
        stageLabel: 'Vacuolar form, trichrome',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/blastocystis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/blastocystis-vacuolar-iodine-cdc-dpdx.jpg',
        alt: 'Several Blastocystis vacuolar forms of differing sizes in an iodine-stained wet mount.',
        caption: 'Iodine wet mount. Several forms in one field, varying widely in size. That variation within a single specimen is normal for Blastocystis and is not evidence of more than one organism.',
        stageLabel: 'Vacuolar form, iodine wet mount',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/blastocystis/index.html'
      }
    ],
    readoutTitle: 'Blastocystis form recognition guide',
    readoutRows: [
      ['Large central vacuole (~90% of cell), peripheral nuclei', 'Central body form - most common', 'Key feature: vacuole is the dominant structure; nuclei are pushed to the margins'],
      ['Granule-filled central vacuole, peripheral nuclei', 'Granular form', 'Dense center due to granules; peripheral nuclei still identifiable with Giemsa or trichrome'],
      ['Irregular pseudopods, no prominent central vacuole', 'Ameboid form', 'Rare; associated with immunocompromised hosts; may be more pathogenic; look for pseudopodal extensions'],
      ['Small ~3-10 um, thick-walled, dense', 'Cyst form (environmentally resistant)', 'Infective stage; may resemble other protozoan cysts; size and wall thickness differentiate'],
      ['Highly variable size 6-40 um on same slide', 'Blastocystis - size variability is expected', 'Size variation does not indicate different species; B. hominis shows extreme pleomorphism within a single specimen'],
      ['Modified trichrome: peripheral red-purple dots', 'Peripheral nuclei of central body form', 'Staining pattern helps distinguish from debris or yeast; compare to Iodine prep for vacuole visualization']
    ],
    trapTitle: 'Clinical significance of Blastocystis is uncertain - do not over-report as pathogen',
    trapBody: 'Blastocystis hominis is frequently found in stool and is considered by many authorities to be a commensal protist rather than a pathogen. Its role in irritable bowel-like symptoms is debated. Reporting Blastocystis as a pathogen may lead to unnecessary treatment. Most labs report with a note that clinical significance is uncertain; treatment decisions require physician clinical correlation. Treatment (metronidazole, TMP-SMX) is reserved for symptomatic patients with no other identified cause.',
    trapBullets: [
      'Blastocystis is extremely common worldwide - some surveys find it in >20% of the population in endemic areas.',
      'The taxonomy of Blastocystis has changed significantly; it is now classified as a stramenopile, not a protozoan or fungus.',
      'Molecular subtyping (18S rRNA subtypes) correlates with virulence potential in research settings but is not clinically available in most labs.'
    ],
    interpretationTitle: 'Blastocystis hominis identification and reporting guide',
    interpretationRows: [
      ['Large central vacuole, peripheral nuclei, 6-40 um', 'Blastocystis hominis - central body form', 'Report with note on uncertain clinical significance; physician clinical correlation required for treatment decision'],
      ['Granule-filled vacuole, peripheral nuclei', 'Blastocystis hominis - granular form', 'Report as Blastocystis hominis with form noted; treatment indicated only with clinical symptoms and no other etiology found'],
      ['Small cysts, irregular ameboid forms', 'Blastocystis hominis - other forms', 'Report; note form type; ameboid form in immunocompromised may be more clinically relevant']
    ],
    takeaways: [
      'Central body form = large central vacuole + peripheral nuclei pushed to margins. Most common form in stool.',
      'Size highly variable (6-40 um) - extreme pleomorphism is a Blastocystis feature, not a classification issue.',
      'Report as Blastocystis hominis with a note that clinical significance is uncertain; treatment requires physician clinical correlation.'
    ],
    remember: 'Central vacuole takes up ~90% of the cell; nuclei pushed to periphery = Blastocystis central body form. Very common; controversial pathogenicity; always add clinical significance note in report.',
    relatedLearnSlug: 'intestinal-protozoa',
    divr: {
      detect: 'Fresh or PVA-fixed stool - trichrome stain (best for nuclear detail); iodine wet prep (vacuole visualization); Giemsa; formalin-ethyl acetate concentration',
      identify: ['Central body form: large central vacuole ~90% of cell, 1-4 peripheral nuclei at margins, size 6-40 um', 'Granular form: central vacuole filled with granules, peripheral nuclei', 'Ameboid form: irregular pseudopods, rare - associated with immunocompromised patients'],
      verify: 'PCR for subtyping (research setting); no routine confirmatory test; diagnosis is morphologic; clinical correlation determines significance',
      report: 'Report as Blastocystis hominis with form and note that clinical significance is uncertain; treatment decision requires physician clinical correlation; confirm per lab SOP'
    }
  },
  {
    slug: 'dientamoeba-fragilis-trophozoite',
    title: 'Dientamoeba fragilis: Binucleate Trophozoite',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for recognizing Dientamoeba fragilis trophozoite: binucleate (80% of organisms), fragmented chromatin within nucleus, cysts rarely reported, delicate cytoplasm, and association with Enterobius co-infection.',
    boardTitle: 'Dientamoeba fragilis: binucleate trophozoite morphology',
    boardNote: 'Trophozoite is the diagnostic form - cysts are rarely reported. ~7-12 um. 80% of organisms are binucleate (2 nuclei). Each nucleus: fragmented chromatin (4-8 granules, no membrane karyosome) - "chromatin fragment" pattern. Cytoplasm: granular, may contain ingested bacteria. Associated with Enterobius vermicularis co-infection (proposed route of transmission via pinworm eggs). Must use permanent stain (trichrome or iron-hematoxylin) - invisible on wet prep.',
    ariaLabel: 'Illustrated Dientamoeba fragilis trophozoite showing two nuclei with fragmented chromatin, with cysts marked as rarely reported',
    visualType: 'microscope-dientamoeba',
    tubes: [
      {
        id: 'A',
        label: 'Binucleate trophozoite',
        name: '2 nuclei, fragmented chromatin (no karyosome)',
        colors: { slant: '#dce8d8', butt: '#5888a0', base: '#1c4060' },
        note: '7-12 um. Two nuclei present in ~80% of organisms (uninucleate in ~20%). Each nucleus: 4-8 chromatin granules arranged in a clump or tetrad - NO central karyosome and NO peripheral chromatin ring (distinguishes from all other Entamoeba). Cytoplasm is granular, pseudopods broad and leaf-like. Trophozoite is labile - PVA fixation (polyvinyl alcohol) immediately after collection is required; organisms rapidly disintegrate in formalin or unfixed specimens.'
      },
      {
        id: 'B',
        label: 'Cysts rarely reported',
        name: 'Look for trophozoites - a cyst usually points to another species',
        colors: { slant: '#d4e0cc', butt: '#487888', base: '#183050' },
        note: 'Dientamoeba fragilis cysts are rarely reported in human stool, so the trophozoite is the form to look for. If cysts are seen in the same specimen, they usually belong to another organism (Giardia, Entamoeba, etc.). Finding only trophozoites and no cysts is consistent with Dientamoeba diagnosis. Transmission is not fully understood but proposed to involve Enterobius eggs as a protective vehicle. Recommend co-examination for Enterobius (perianal tape prep) when Dientamoeba is found.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/dientamoeba-binucleate-trichrome-cdc-dpdx.jpg',
        alt: 'A pale-staining binucleate Dientamoeba fragilis trophozoite on a trichrome-stained smear, each karyosome fragmented into granules.',
        caption: 'Trichrome smear. Note how pale it is: that is what makes D. fragilis easy to scan straight past. Two nuclei, each karyosome broken into separate chromatin granules rather than one solid dot.',
        stageLabel: 'Binucleate trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/dientamoeba/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/dientamoeba-uninucleate-trichrome-cdc-dpdx.jpg',
        alt: 'A uninucleate Dientamoeba fragilis trophozoite on a trichrome-stained smear.',
        caption: 'Trichrome smear. Most trophozoites are binucleate, but a single nucleus is common and does not rule it out. Cysts are rarely reported, so do not count on concentration methods to find this organism.',
        stageLabel: 'Uninucleate trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/dientamoeba/index.html'
      }
    ],
    readoutTitle: 'Dientamoeba fragilis trophozoite recognition guide',
    readoutRows: [
      ['Binucleate (2 nuclei visible), fragmented chromatin granules', 'Dientamoeba fragilis - definitive', 'Two nuclei with granular chromatin fragments (4-8 granules each) is the hallmark feature; seen in ~80% of organisms'],
      ['No central karyosome, no peripheral chromatin ring', 'Dientamoeba nuclear pattern', 'Distinguished from all Entamoeba species (which have karyosomes); nuclear structure alone separates D. fragilis'],
      ['Uninucleate trophozoite with same nuclear pattern', 'Dientamoeba fragilis (~20% of organisms)', 'Do not exclude Dientamoeba based on single nucleus; report if binucleate forms are found elsewhere on the slide'],
      ['No cysts found', 'Expected for D. fragilis', 'Cysts are rarely reported; absence of cysts with presence of binucleate trophozoites supports Dientamoeba diagnosis'],
      ['Co-detection with Enterobius eggs (pinworm)', 'Supports Dientamoeba diagnosis', 'Proposed transmission via Enterobius eggs; recommend perianal tape prep when D. fragilis is identified'],
      ['Organism disintegrates rapidly in unfixed specimen', 'D. fragilis - fixation-dependent diagnosis', 'PVA fixation immediately at collection is essential; routine formalin preservation loses this organism']
    ],
    trapTitle: 'Dientamoeba is invisible on wet prep - permanent stain is required',
    trapBody: 'Dientamoeba fragilis trophozoites are transparent and essentially invisible on saline or iodine wet preparations. Permanent staining (trichrome or iron-hematoxylin) is required for identification. The organism also rapidly disintegrates in unfixed specimens - PVA fixation at the time of collection is essential. Many cases are missed due to inadequate fixation or lack of permanent staining, leading to under-diagnosis.',
    trapBullets: [
      'D. fragilis is now classified as a trichomonad (related to Trichomonas) based on molecular data, not a true amoeba - the name is historical.',
      'Co-infection with Enterobius is common enough to warrant a perianal tape prep when D. fragilis is found in stool.',
      'Treatment with iodoquinol, paromomycin, or metronidazole is effective; treat when symptomatic (diarrhea, abdominal pain).'
    ],
    interpretationTitle: 'Dientamoeba fragilis identification and reporting guide',
    interpretationRows: [
      ['Binucleate trophozoite ~7-12 um, fragmented chromatin, no karyosome', 'Dientamoeba fragilis - positive', 'Report; recommend Enterobius tape prep; treat if symptomatic; use iodoquinol or paromomycin'],
      ['Uninucleate trophozoite with fragmented chromatin, same slide as binucleate forms', 'Dientamoeba fragilis uninucleate form', 'Report as D. fragilis if binucleate forms present elsewhere; uninucleate form alone is insufficient for diagnosis'],
      ['Granular trophozoite, unfixed specimen, no definitive nuclear detail', 'Suspicious but non-diagnostic', 'PVA fixation required; repeat O&P with proper fixation; do not report D. fragilis from wet prep or poor fixation alone']
    ],
    takeaways: [
      'Binucleate + fragmented chromatin (no karyosome) = D. fragilis. ~80% of organisms are binucleate.',
      'Cysts are rarely reported: a cyst in the specimen usually belongs to another organism. Invisible on wet prep - permanent stain mandatory.',
      'Co-infection with Enterobius is common; recommend perianal tape prep when D. fragilis is found.'
    ],
    remember: 'Two nuclei + chromatin fragments (no karyosome) + no cysts seen = Dientamoeba fragilis. Invisible on wet prep. PVA fixation at collection is essential.',
    relatedLearnSlug: 'intestinal-protozoa',
    divr: {
      detect: 'PVA-fixed stool - trichrome stain (preferred) or iron-hematoxylin; permanent stain is required; organism not identifiable on wet prep; formalin fixation loses this organism',
      identify: ['Binucleate trophozoite ~7-12 um (80% of organisms are binucleate)', 'Each nucleus: 4-8 chromatin granules (fragmented, no karyosome, no peripheral chromatin ring)', 'Cysts rarely reported - if cysts are present, they usually belong to another species'],
      verify: 'Molecular PCR (GI panels) is more sensitive and is the preferred method in high-resource settings; morphology on trichrome is the classical method',
      report: 'Report as Dientamoeba fragilis trophozoites detected; recommend Enterobius tape prep; treat if symptomatic; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'clonorchis-opisthorchis-egg',
    title: 'Clonorchis sinensis / Opisthorchis spp.: Operculated Biliary Fluke Egg',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for recognizing Clonorchis sinensis and Opisthorchis spp. eggs: the smallest common operculated helminth egg (~28-35 um), flask or vase shape, prominent shoulder rim at the opercular end, tiny knob at the abopercular end, and bile-staining.',
    searchTitle: 'Clonorchis Egg: Shoulder Rim and Abopercular Knob',
    searchDescription:
      'At 28 to 35 microns it is the smallest common operculated egg: flask-shaped, bile-stained, with a shoulder rim at the lid and a tiny knob at the far end.',
    boardTitle: 'Clonorchis / Opisthorchis egg: flask-shaped, opercular shoulder, abopercular knob',
    boardNote: 'Clonorchis sinensis (Chinese liver fluke) and Opisthorchis spp. eggs are morphologically identical. ~28-35 um - the smallest common operculated egg (smaller than Diphyllobothrium ~65 um). Flask/vase shape. Prominent shoulder rim (thickening) at the opercular end where the operculum sits. Tiny knob or protuberance at the abopercular (non-opercular) end. Bile-stained golden-brown. Fully embryonated (miracidium inside) when shed in feces.',
    ariaLabel: 'Illustrated Clonorchis sinensis egg showing flask shape with opercular shoulder rim and tiny abopercular knob, approximately 30 um',
    visualType: 'microscope-clonorchis',
    tubes: [
      {
        id: 'A',
        label: 'Clonorchis / Opisthorchis egg',
        name: '~30 um flask-shaped, shoulder rim, abopercular knob',
        colors: { slant: '#f4e8c8', butt: '#b87828', base: '#5c3010' },
        note: '28-35 um. Flask or vase shape (narrow at the opercular end, wider toward the abopercular end). Prominent shoulder rim thickening at the opercular end - the operculum fits into this raised rim. Tiny knob or protuberance at the wider (abopercular) end. Bile-stained golden-brown. Fully embryonated miracidium visible inside some preparations. Morphologically identical for C. sinensis, O. viverrini, and O. felineus - species differentiation requires geographic/exposure history or PCR.'
      },
      {
        id: 'B',
        label: 'Size and context comparator',
        name: 'Smallest operculated egg: ~30 um vs. Diphyllobothrium ~65 um',
        colors: { slant: '#ece0b8', butt: '#a06820', base: '#4c2808' },
        note: 'Clonorchis egg at ~30 um is the smallest of the four common operculated eggs. Diphyllobothrium latum (~65 um) is more than twice the size and has a more prominent abopercular knob. Heterophyes heterophyes and Metagonimus yokogawai eggs (~30 um) mimic Clonorchis in size but lack the shoulder rim and have a less prominent knob - differentiation requires careful morphology at oil immersion. Clinical context: East/Southeast Asian fish consumption; chronic infection is a risk factor for cholangiocarcinoma (especially O. viverrini).'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/clonorchis-egg-opercular-shoulders-cdc-dpdx.jpg',
        alt: 'Clonorchis sinensis egg in a wet mount at 400x, flask shaped with the operculum resting on distinct shoulders.',
        caption: 'The smallest operculated egg you will meet, and the most distinctive: a flask shape with the lid seated on clear shoulders, like a jar with its stopper in.',
        stageLabel: 'Clonorchis/Opisthorchis egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/clonorchiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/clonorchis-egg-abopercular-knob-cdc-dpdx.jpg',
        alt: 'Clonorchis sinensis egg in a wet mount with a small knob visible at the abopercular end.',
        caption: 'The same egg with the other end in focus, where a small knob sits opposite the operculum. Shoulders at one end, knob at the other.',
        stageLabel: 'Clonorchis/Opisthorchis egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/clonorchiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/opisthorchis-viverrini-egg-cdc-dpdx.jpg',
        alt: 'Opisthorchis viverrini egg in an unstained wet mount of concentrated stool at 400x magnification.',
        caption: 'This one is Opisthorchis, not Clonorchis - and you cannot tell from the egg. They are reported together for exactly this reason; travel history is what separates them.',
        stageLabel: 'Clonorchis/Opisthorchis egg',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/opisthorchiasis/index.html'
      }
    ],
    readoutTitle: 'Clonorchis/Opisthorchis egg recognition guide',
    readoutRows: [
      ['Flask/vase shape, ~28-35 um, prominent opercular shoulder rim', 'Clonorchis sinensis or Opisthorchis spp.', 'Shoulder rim distinguishes from Heterophyes/Metagonimus which lack this thickening'],
      ['Tiny knob at the wider (abopercular) end', 'Clonorchis/Opisthorchis - supportive feature', 'Knob is small but visible at oil immersion; Diphyllobothrium knob is larger and more prominent'],
      ['Bile-stained golden-brown, fully embryonated', 'Clonorchis/Opisthorchis - eggs shed embryonated', 'Miracidium visible inside well-preserved eggs; contrast with Diphyllobothrium (undeveloped embryo)'],
      ['~28-35 um - smallest common operculated egg', 'Size anchors the identification', 'Measure with calibrated micrometer; size overlaps with Heterophyes at lower end; shoulder rim is the differentiator'],
      ['East/Southeast Asia exposure + raw freshwater fish history', 'Epidemiology supports Clonorchis/Opisthorchis', 'Endemic in China, Korea, Vietnam, Thailand; raw or undercooked cyprinid fish; cholangiocarcinoma risk with long-term infection'],
      ['Morphologically identical to O. viverrini, O. felineus', 'Species cannot be distinguished by morphology', 'Geographic exposure + PCR or serology required for species-level differentiation; C. sinensis (East Asia) vs. O. viverrini (Southeast Asia)']
    ],
    trapTitle: 'Heterophyes and Metagonimus eggs mimic Clonorchis - opercular shoulder is the key differentiator',
    trapBody: 'Heterophyes heterophyes and Metagonimus yokogawai eggs overlap with Clonorchis in size (~28-30 um). The key differentiator is the opercular shoulder: Clonorchis/Opisthorchis have a prominent thickened shoulder rim that is absent or much less defined in Heterophyes/Metagonimus. Careful oil-immersion examination is required when the eggs are on the small end of the Clonorchis range.',
    trapBullets: [
      'Chronic Clonorchis/Opisthorchis infection (especially O. viverrini in Southeast Asia) is a Group 1 IARC carcinogen and a major risk factor for cholangiocarcinoma.',
      'Praziquantel is highly effective and is the treatment of choice for all liver fluke infections.',
      'Stool O&P is the primary diagnostic method; serologic tests (ELISA) are available for population surveys but have cross-reactivity with other trematodes.'
    ],
    interpretationTitle: 'Clonorchis/Opisthorchis identification and reporting guide',
    interpretationRows: [
      ['Flask-shaped ~30 um egg, opercular shoulder rim, tiny abopercular knob', 'Clonorchis sinensis / Opisthorchis spp. - positive', 'Report as liver fluke egg consistent with Clonorchis/Opisthorchis; praziquantel treatment; liver imaging for cholangiopathy'],
      ['Similar-sized egg ~30 um, no prominent shoulder rim', 'Heterophyes/Metagonimus - consider alternative', 'Shoulder rim absence or minimal = Heterophyes or Metagonimus; report with morphologic notes; geographic context'],
      ['Equivocal morphology at size limit', 'Confirm with repeat prep, PCR, or serology', 'If species differentiation is clinically important, request PCR or reference lab confirmation; clinical context guides']
    ],
    takeaways: [
      'Smallest common operculated egg ~28-35 um: flask shape + opercular shoulder rim + tiny abopercular knob = Clonorchis/Opisthorchis.',
      'Shoulder rim at opercular end is the key differentiator from Heterophyes/Metagonimus (which lack this rim at the same size).',
      'Chronic infection (especially O. viverrini) = major cholangiocarcinoma risk; always note exposure history when reporting.'
    ],
    remember: 'Clonorchis = smallest operculated egg (~30 um). Flask shape. Shoulder rim at opercular end. Tiny abopercular knob. Bile-stained. Cholangiocarcinoma risk.',
    relatedLearnSlug: 'helminths',
    divr: {
      detect: 'Stool O&P - iodine wet prep or formalin-ethyl acetate sedimentation; calibrated ocular micrometer for size; oil immersion for opercular shoulder detail',
      identify: ['Flask-shaped ~28-35 um, prominent shoulder rim (thickening) at opercular end', 'Tiny knob at the wider (abopercular) end', 'Bile-stained golden-brown, fully embryonated; C. sinensis and Opisthorchis spp. morphologically identical'],
      verify: 'PCR or serology (ELISA) for species differentiation; geographic/exposure history essential; liver ultrasound for cholangiopathy',
      report: 'Report as liver fluke egg consistent with Clonorchis/Opisthorchis; note species indistinguishable by morphology; treatment: praziquantel; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'fasciolopsis-fasciola-comparison',
    title: 'Fasciola hepatica vs. Fasciolopsis buski: Large Operculated Egg Comparison',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card comparison of the two largest operculated helminth eggs: Fasciola hepatica (liver fluke, ~130-150 um, thin shell, biliary disease) and Fasciolopsis buski (intestinal giant fluke, ~130-140 um, thin shell) - morphologically essentially identical, differentiated by clinical context and geographic exposure.',
    boardTitle: 'Fasciola hepatica vs. Fasciolopsis buski: identical morphology, different clinical disease',
    boardNote: 'Both eggs: ~130-150 um (largest common operculated egg), oval, yellow-brown, thin shell, small operculum with no shoulder. Morphologically indistinguishable by microscopy. Fasciola hepatica: liver/bile duct disease, eosinophilia, transmitted via aquatic vegetation (watercress). Fasciolopsis buski: intestinal disease, Southeast Asia, transmitted via aquatic plants (water caltrops, water chestnuts). Clinical and geographic context is mandatory for species-level differentiation.',
    ariaLabel: 'Illustrated large operculated egg approximately 140 um representing Fasciola hepatica and Fasciolopsis buski, showing thin shell and a small operculum with no shoulder',
    visualType: 'microscope-fasciola',
    tubes: [
      {
        id: 'A',
        label: 'Fasciola hepatica (liver fluke)',
        name: '~130-150 um, thin shell, biliary/hepatic disease',
        colors: { slant: '#f0e8c0', butt: '#c8a040', base: '#604810' },
        note: '130-150 um, oval. Thin shell (thinner than Paragonimus, Diphyllobothrium). Yellow-brown (bile-stained). No opercular shoulder - operculum is relatively inconspicuous compared to smaller operculated eggs. Interior contains undeveloped egg cell and vitelline cells when freshly passed; embryonates in water. Fasciola: hepatic phase (liver migration, acute eosinophilic hepatitis) + biliary phase (biliary obstruction, cholangitis). Worldwide distribution where freshwater snails and aquatic vegetation co-exist. Transmitted by eating raw watercress or drinking contaminated water.'
      },
      {
        id: 'B',
        label: 'Fasciolopsis buski (intestinal fluke)',
        name: '~130-140 um, thin shell, intestinal disease (same morphology)',
        colors: { slant: '#ece4b8', butt: '#c09838', base: '#584010' },
        note: '130-140 um, oval. Morphologically essentially identical to Fasciola hepatica - same size range, same thin shell, same yellow-brown bile staining, same small operculum with no shoulder. Disease context is the ONLY differentiator: Fasciolopsis causes intestinal disease (diarrhea, malabsorption, edema in heavy infections) in Southeast/East Asia. Transmitted by eating raw aquatic plants (water caltrops, lotus roots, water chestnuts) in pig-raising endemic regions. No hepatic phase - worm lives in the small intestine attached to the mucosa. Treatment: praziquantel (both species).'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/fasciola-hepatica-egg-cdc-dpdx.jpg',
        alt: 'Fasciola hepatica egg in an unstained wet mount at 400x with the operculum lifted at one end.',
        caption: 'Large, oval and thin shelled, with the operculum lifted at the upper end so you can see it is a lid. Around 140 um - the largest egg in routine stool work.',
        stageLabel: 'Fasciola hepatica (liver fluke)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/fascioliasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/fasciola-hepatica-egg-operculum-cdc-dpdx.jpg',
        alt: 'Fasciola hepatica egg in an unstained wet mount with the operculum closed and difficult to see.',
        caption: 'The same species with the lid shut, which is the usual presentation. The operculum is now almost invisible - do not rule out a fluke egg because you cannot find one.',
        stageLabel: 'Fasciola hepatica (liver fluke)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/fascioliasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/fasciolopsis-buski-egg-cdc-dpdx.jpg',
        alt: 'Fasciolopsis buski egg in an unstained wet mount, large and oval with a thin shell.',
        caption: 'Fasciolopsis buski. Same size, same shape, same thin shell, same faint operculum. Put it beside the Fasciola frames above and look for a difference - there is not one.',
        stageLabel: 'Fasciolopsis buski (intestinal fluke)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/fasciolopsiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/fasciolopsis-buski-egg-400x-cdc-dpdx.jpg',
        alt: 'Fasciolopsis buski egg in an unstained wet mount of stool at 400x magnification.',
        caption: 'At 400x the shell detail is clearer and the point still holds. These two are separated by where the adult lives and what the patient has, not by the egg.',
        stageLabel: 'Fasciolopsis buski (intestinal fluke)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/fasciolopsiasis/index.html'
      }
    ],
    readoutTitle: 'Fasciola vs. Fasciolopsis morphology and differentiation',
    readoutRows: [
      ['Large oval egg ~130-150 um, thin shell, no opercular shoulder', 'Fasciola hepatica or Fasciolopsis buski - morphologically identical', 'Size and morphology alone cannot differentiate - clinical/geographic context is mandatory'],
      ['Biliary disease, eosinophilia, hepatomegaly, jaundice', 'Fasciola hepatica - clinical clue', 'Hepatic migration phase: RUQ pain, fever, eosinophilia; biliary phase: obstructive jaundice, cholangitis'],
      ['Intestinal diarrhea, malabsorption, Southeast/East Asia exposure', 'Fasciolopsis buski - clinical clue', 'No hepatic phase; worm lives in intestine; Southeast/East Asian exposure + aquatic plant ingestion'],
      ['Aquatic vegetation (watercress, freshwater plants) consumption', 'Fasciola hepatica transmission route', 'Watercress grown in endemic areas is the classic vehicle; contaminated water source also possible'],
      ['Water caltrops, lotus root, water chestnuts', 'Fasciolopsis buski transmission route', 'Aquatic plants in Southeast Asia where pigs act as reservoir hosts; cercariae encyst on plant surfaces'],
      ['Largest common operculated egg on smear', 'Fasciola or Fasciolopsis - size anchors ID', 'No other common intestinal helminth produces an operculated egg ~130-150 um; size rules out Diphyllobothrium (~65 um) and Paragonimus (~90 um)']
    ],
    trapTitle: 'Do not report species from morphology alone - they are identical under the microscope',
    trapBody: 'Fasciola hepatica and Fasciolopsis buski eggs are morphologically indistinguishable by standard light microscopy. Reporting a specific species from egg morphology alone is an error that can mislead clinical management. The distinction requires clinical presentation (hepatic vs. intestinal symptoms), imaging (hepatic lesions for Fasciola), geographic exposure, and reservoir host context. Always report as "large operculated egg consistent with Fasciola hepatica / Fasciolopsis buski" with a clinical correlation note.',
    trapBullets: [
      'Fasciola hepatica also infects cattle (zoonosis) - veterinary and food exposure history is relevant in non-endemic areas.',
      'Serology (ELISA for Fasciola antigen) is more sensitive than stool O&P for Fasciola in the acute hepatic phase when eggs are not yet being shed.',
      'Both are treated with triclabendazole (Fasciola preferred agent - more active than praziquantel against Fasciola) or praziquantel (Fasciolopsis).'
    ],
    interpretationTitle: 'Large operculated egg clinical differentiation guide',
    interpretationRows: [
      ['Large ~130-150 um operculated egg, hepatic/biliary disease, eosinophilia', 'Fasciola hepatica - report and treat with triclabendazole', 'Liver imaging; ELISA serology; triclabendazole preferred over praziquantel for Fasciola'],
      ['Large ~130-150 um operculated egg, intestinal disease, Southeast Asia', 'Fasciolopsis buski - report and treat with praziquantel', 'Praziquantel effective; aquatic plant exposure history; no hepatic involvement'],
      ['Large ~130-150 um operculated egg, unclear clinical context', 'Large operculated egg - report with differential', 'Report as large operculated egg consistent with Fasciola hepatica/Fasciolopsis buski; request clinical details for species differentiation']
    ],
    takeaways: [
      'Fasciola and Fasciolopsis produce morphologically identical eggs (~130-150 um, thin shell, no opercular shoulder) - they cannot be distinguished by microscopy.',
      'Clinical differentiation: Fasciola = hepatic/biliary disease + eosinophilia (liver fluke); Fasciolopsis = intestinal disease in Southeast Asia (intestinal fluke).',
      'Largest common operculated egg - larger than Paragonimus (~90 um) and much larger than Diphyllobothrium (~65 um).'
    ],
    remember: 'Fasciola ≈ Fasciolopsis by egg morphology. Largest operculated egg. Hepatic disease = Fasciola (triclabendazole). Intestinal disease + Southeast Asia = Fasciolopsis (praziquantel).',
    relatedLearnSlug: 'helminths',
    divr: {
      detect: 'Stool O&P - sedimentation (formalin-ethyl acetate); calibrated micrometer; serology (ELISA) for Fasciola when eggs not yet shed (acute hepatic phase)',
      identify: ['Large operculated egg ~130-150 um, thin shell, yellow-brown, no opercular shoulder - Fasciola and Fasciolopsis morphologically identical', 'Species differentiation requires: clinical presentation (hepatic vs. intestinal), geographic exposure, imaging'],
      verify: 'Fasciola serology (ELISA) for hepatic phase; liver imaging (CT/MRI); PCR in specialized labs; stool O&P for biliary/intestinal phases',
      report: 'Report as large operculated egg consistent with Fasciola hepatica/Fasciolopsis buski; note species indistinguishable by morphology; require clinical context for species; confirm per lab SOP'
    }
  },
  {
    slug: 'dipylidium-caninum-egg-packet',
    title: 'Dipylidium caninum: Egg Packets and Cucumber-Seed Proglottids',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card visuals for Dipylidium caninum (dog/cat tapeworm): egg capsules/packets (5-30 oncospheres per capsule), cucumber-seed shaped proglottids, and flea/louse transmission - the most common tapeworm of dogs and cats, occasional human infections in children.',
    boardTitle: 'Dipylidium caninum: egg packets and proglottid morphology',
    boardNote: 'Egg packets (capsules): each contains 5-30 round oncospheres (20-40 um each), enclosed in a thin outer membrane. Found in stool or on perianal skin when proglottid ruptures. Proglottid: cucumber-seed or rice-grain shape (~1-3 cm), with two lateral genital pores (one on each side) - double genital pore is unique to D. caninum among common tapeworms. Transmission: humans (usually children) accidentally swallow infected dog or cat fleas; flea larvae ingest tapeworm eggs.',
    ariaLabel: 'Illustrated Dipylidium caninum egg packet showing multiple round oncospheres within a membrane capsule, and cucumber-seed shaped proglottid with double lateral genital pores',
    visualType: 'microscope-dipylidium',
    tubes: [
      {
        id: 'A',
        label: 'Egg packet (egg capsule)',
        name: '5-30 round oncospheres in a membrane capsule',
        colors: { slant: '#f0e8c8', butt: '#a08848', base: '#4c3810' },
        note: 'Egg capsule (packet): thin outer membrane containing 5-30 round oncospheres (20-40 um each, with 3 pairs of hooklets inside). Packets released when gravid proglottids disintegrate in stool or on perianal skin. The egg packet - not individual oncospheres - is the diagnostic unit in stool exam. Individual oncospheres resemble Hymenolepis nana eggs but lack the characteristic polar filaments; egg-capsule context is essential. Found in stool or on perianal skin (proglottids migrate out and rupture spontaneously).'
      },
      {
        id: 'B',
        label: 'Cucumber-seed proglottid',
        name: 'Double genital pores - unique to Dipylidium',
        colors: { slant: '#ece0b8', butt: '#907840', base: '#403008' },
        note: 'Proglottid: ~1-3 cm, elongated oval - resembles a cucumber seed or rice grain. Double genital pores (one on each lateral side) is the single most diagnostic feature of D. caninum - no other common tapeworm has two functional genital pores. Proglottids may be passed intact in stool or observed migrating perianally (patients may report "moving seeds" in their underwear or on pets). Gravid proglottids are filled with egg capsules. Scolex: ~0.5 mm, 4 suckers + rostellum with multiple rows of rose-thorn hooks.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/dipylidium-egg-packet-cdc-dpdx.jpg',
        alt: 'Dipylidium caninum egg packet in a wet mount containing eight round eggs inside a single membrane.',
        caption: 'Eight round eggs held together inside one thin membrane. A packet, not a clump - the membrane is what makes this Dipylidium rather than debris.',
        stageLabel: 'Egg packet (egg capsule)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/dipylidium/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/dipylidium-eggs-hooklets-cdc-dpdx.jpg',
        alt: 'Dipylidium caninum eggs clumped together in a wet mount at 400x with hooklets visible inside several of the eggs.',
        caption: 'At 400x the oncosphere hooklets show inside several of the eggs. Packets also break open, so loose clusters of round hooked eggs count too.',
        stageLabel: 'Egg packet (egg capsule)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/dipylidium/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/dipylidium-proglottid-genital-pores-cdc-dpdx.jpg',
        alt: 'Carmine-stained Dipylidium caninum proglottid with an arrow published by the source marking a genital pore on the lateral margin.',
        caption: 'The arrow is the source\'s own, pointing at a genital pore on the side of the segment. There is a second one on the opposite margin, and two pores on one proglottid is unique to Dipylidium.',
        stageLabel: 'Cucumber-seed proglottid',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/dipylidium/index.html'
      }
    ],
    readoutTitle: 'Dipylidium caninum diagnostic recognition guide',
    readoutRows: [
      ['Egg capsule (packet) containing 5-30 round oncospheres', 'Dipylidium caninum eggs', 'The packet itself is diagnostic; do not confuse individual oncospheres with other tapeworm eggs without packet context'],
      ['Double genital pores (one each side of proglottid)', 'Dipylidium caninum - unique feature', 'No other common tapeworm has bilateral genital pores; single pore = Taenia; presence of two pores confirms D. caninum'],
      ['Cucumber-seed or rice-grain shaped proglottid', 'D. caninum or other tapeworm (shape alone)', 'Shape is suggestive; confirm species by double genital pores; Taenia segments are flatter and wider-proportioned'],
      ['Round oncospheres, 20-40 um, 3 hooklet pairs', 'D. caninum oncosphere', 'Similar to H. nana oncosphere but without the polar filaments; egg-packet context distinguishes from free H. nana eggs'],
      ['Child with pruritus ani, contact with dogs or cats, fleas on pet', 'Dipylidium caninum - transmission clue', 'Children are the primary human hosts due to accidental flea ingestion during play; ask about pet flea status'],
      ['Moving white segments in stool or on perianal skin', 'Proglottids migrating - behavioral clue', 'Gravid proglottids actively migrate; "moving rice grains" in stool or underwear is a classic patient complaint for D. caninum and Taenia']
    ],
    trapTitle: 'Egg capsules (packets) are the diagnostic form - individual oncospheres are non-specific',
    trapBody: 'When Dipylidium egg capsules rupture (in stool processing or specimen handling), the individual round oncospheres released look similar to other tapeworm oncospheres. An individual 20-40 um oncosphere without packet context cannot be reliably identified as D. caninum. Always look for intact egg capsules, and ask about proglottid passage and pet flea history to anchor the identification.',
    trapBullets: [
      'Treat the pet (dog or cat) for fleas simultaneously with treating the human host - re-infection will occur without environmental flea control.',
      'Praziquantel (single dose) is highly effective for D. caninum; niclosamide is an alternative.',
      'Dipylidium is the most common tapeworm of dogs and cats worldwide; human infection is incidental and primarily occurs in children under 2 years old who have close contact with infested pets.'
    ],
    interpretationTitle: 'Dipylidium caninum identification and reporting guide',
    interpretationRows: [
      ['Egg capsule with 5-30 round oncospheres in membrane packet', 'Dipylidium caninum - positive', 'Report; praziquantel treatment; recommend pet flea treatment to prevent re-infection'],
      ['Cucumber-seed proglottid with double lateral genital pores', 'Dipylidium caninum - proglottid confirmed', 'Double genital pores confirm D. caninum; report as tapeworm proglottid; praziquantel treatment'],
      ['Individual round oncospheres without egg capsule context', 'Oncospheres - confirm species with clinical context', 'Cannot confirm D. caninum from oncospheres alone; look for intact capsules; ask about proglottid passage and pet fleas']
    ],
    takeaways: [
      'Egg capsule (packet) with 5-30 oncospheres is the diagnostic unit - look for intact packets, not individual oncospheres.',
      'Double genital pores (one each lateral side) on the cucumber-seed proglottid = Dipylidium caninum exclusively.',
      'Transmission: accidental swallowing of infected dog/cat fleas - always recommend flea treatment for the pet.'
    ],
    remember: 'Egg packet (5-30 oncospheres in capsule) = Dipylidium. Double genital pores on cucumber-seed proglottid = confirmed D. caninum. Flea-transmitted. Treat pet too.',
    relatedLearnSlug: 'helminths',
    divr: {
      detect: 'Stool O&P - sedimentation or zinc sulfate flotation for egg capsules; direct examination of proglottids in stool or perianal specimens; tape prep for proglottids on perianal skin',
      identify: ['Egg capsule: 5-30 round oncospheres (20-40 um each with 3 hooklet pairs) in thin membrane packet', 'Proglottid: cucumber-seed shaped, double lateral genital pores (unique to D. caninum)', 'Scolex: 4 suckers + rostellum with multiple rows of rose-thorn hooks'],
      verify: 'Double genital pores on proglottid are pathognomonic; egg capsule context confirms oncosphere identity; pet flea history supports diagnosis',
      report: 'Report as Dipylidium caninum egg capsules/proglottids detected; recommend praziquantel treatment; advise pet flea treatment; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'taenia-scolex-comparison',
    title: 'Taenia Scolex Comparison: T. solium vs. T. saginata',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Bench-card comparison of Taenia solium (pork tapeworm) and T. saginata (beef tapeworm) scoleces: T. solium has 4 suckers + rostellum with 2 rows of hooks (armed); T. saginata has 4 suckers only, NO rostellum, NO hooks (unarmed). Critical distinction for cysticercosis risk assessment.',
    boardTitle: 'Taenia scolex: T. solium (armed, rostellum + hooks) vs. T. saginata (unarmed, no rostellum)',
    boardNote: 'T. solium (armed tapeworm): scolex ~1 mm, 4 suckers + rostellum (rounded projection) with 2 alternating rows of hooks (large and small, 22-32 total). T. saginata (unarmed tapeworm): scolex ~1-2 mm, 4 suckers only - NO rostellum, NO hooks. Scolex examination distinguishes species when segments are passed but eggs are unavailable. T. solium infection carries cysticercosis risk (larval migration to tissues); T. saginata does not.',
    ariaLabel: 'Illustrated comparison of Taenia solium scolex showing rostellum with 2 rows of hooks versus T. saginata scolex showing 4 suckers with no rostellum',
    visualType: 'microscope-taenia-scolex',
    tubes: [
      {
        id: 'A',
        label: 'T. solium (armed)',
        name: '4 suckers + rostellum with 2 rows of hooks',
        colors: { slant: '#f0e8d8', butt: '#906840', base: '#3c2010' },
        note: '~1 mm scolex. 4 cup-shaped suckers arranged symmetrically around the scolex. Rostellum: rounded projection at the apex, armed with 22-32 hooks in 2 alternating rows (large hooks ~180 um + small hooks ~130 um). The hooks are visible at low power as a double crown at the apex. T. solium also carries cysticercosis risk (Taenia solium cysticercosis, NCC) from accidental ingestion of T. solium eggs - can cause cysts in brain, muscle, eye. Eggs of T. solium and T. saginata are morphologically identical; scolex examination is required for species differentiation.'
      },
      {
        id: 'B',
        label: 'T. saginata (unarmed)',
        name: '4 suckers only, NO rostellum, NO hooks',
        colors: { slant: '#ece4d0', butt: '#806030', base: '#381808' },
        note: '~1-2 mm scolex (slightly larger than T. solium). 4 prominent suckers arranged symmetrically. NO rostellum - apex is rounded and smooth. NO hooks - completely absent. The "unarmed" tapeworm. Gravid proglottids: 15-30 uterine branches per side (T. solium: 7-13 branches per side) - proglottid branch counting is an alternative species ID method when scolex is unavailable. T. saginata does NOT cause cysticercosis - humans are the only definitive host for the adult worm; cattle are the intermediate host (cysticerci in muscle).'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/taenia-solium-scolex-cdc-dpdx.jpg',
        alt: 'Scolex of Taenia solium showing four large suckers and a rostellum bearing two rows of hooks.',
        caption: 'Four suckers, and at the apex a raised rostellum ringed with hooks. Armed. This is the species that carries the cysticercosis risk.',
        stageLabel: 'T. solium (armed)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/taeniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/taenia-saginata-scolex-cdc-dpdx.jpg',
        alt: 'Scolex of Taenia saginata showing four large suckers and no rostellum or hooks.',
        caption: 'The same four suckers, but the apex is bare - no rostellum, no hooks. Unarmed. Compare the two tips side by side and the distinction is obvious.',
        stageLabel: 'T. saginata (unarmed)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/taeniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/taenia-solium-proglottid-cdc-dpdx.jpg',
        alt: 'Mature proglottid of Taenia solium stained with carmine, showing the primary lateral uterine branches.',
        caption: 'When no scolex is passed, the proglottid decides it. Count the primary branches running off the central stem on one side: T. solium stays under about 13.',
        stageLabel: 'T. solium (armed)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/taeniasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/taenia-saginata-proglottid-cdc-dpdx.jpg',
        alt: 'Mature proglottid of Taenia saginata stained with carmine, showing more than twelve primary lateral uterine branches.',
        caption: 'The same count in T. saginata runs higher, over about 13 a side. Count primary branches only - the ones leaving the stem - not every fork further out.',
        stageLabel: 'T. saginata (unarmed)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/taeniasis/index.html'
      }
    ],
    readoutTitle: 'Taenia scolex and proglottid species differentiation',
    readoutRows: [
      ['Rostellum with 2 rows of hooks at apex', 'T. solium (armed) - cysticercosis risk', 'Presence of hooks confirms T. solium; report immediately to assess cysticercosis risk in patient and contacts'],
      ['No rostellum, smooth rounded apex, 4 suckers only', 'T. saginata (unarmed) - no cysticercosis risk', 'Absence of rostellum/hooks = T. saginata; no cysticercosis concern'],
      ['Proglottid with 15-30 uterine branches per side', 'T. saginata gravid proglottid', 'Count uterine branches in fixed/pressed proglottid; 15-30 = saginata; 7-13 = solium; Indian ink injection helps visualization'],
      ['Proglottid with 7-13 uterine branches per side', 'T. solium gravid proglottid', 'Fewer branches than T. saginata; confirm with Indian ink injection and microsopy; scolex ID is more definitive'],
      ['Taenia eggs (radially striated shell, 30-40 um, oncosphere with 3 hooklet pairs)', 'Taenia spp. - species cannot be determined from egg', 'T. solium and T. saginata eggs are morphologically identical; report as Taenia spp.; require scolex or proglottid for species ID'],
      ['T. solium egg ingested by human (not pork ingestion)', 'Risk of cysticercosis - NCC', 'Human becomes accidental intermediate host when T. solium eggs are ingested; cysticerci develop in tissues including brain']
    ],
    trapTitle: 'Taenia eggs cannot be used to distinguish T. solium from T. saginata',
    trapBody: 'Taenia solium and T. saginata produce morphologically identical eggs (radially striated outer shell, ~30-40 um, oncosphere with 3 hooklet pairs inside). Species identification requires either scolex examination (hooks vs. no hooks) or gravid proglottid uterine branch counting (7-13 = solium vs. 15-30 = saginata). Reporting "Taenia spp." from egg morphology alone is correct and appropriate - do not speculate on species without scolex or proglottid evidence.',
    trapBullets: [
      'Taenia solium cysticercosis (neurocysticercosis, NCC) is the most common cause of acquired epilepsy in many developing countries - a finding of T. solium should prompt NCC investigation.',
      'When T. solium adult tapeworm is found, assess household contacts for egg exposure - cysticercosis can be transmitted from person to person via fecal-oral route (T. solium eggs in human stool).',
      'Cysticercosis is NOT caused by eating pork - it results from ingesting T. solium eggs (from contaminated food/water or human carriers). Eating infected pork gives the adult tapeworm, not cysticercosis.'
    ],
    interpretationTitle: 'Taenia species differentiation and reporting guide',
    interpretationRows: [
      ['Scolex with rostellum + 2 rows of hooks', 'Taenia solium - armed tapeworm; cysticercosis risk assessment required', 'Report immediately; CNS imaging for NCC; praziquantel for intestinal tapeworm; albendazole + corticosteroids for NCC'],
      ['Scolex with 4 suckers, no rostellum, no hooks', 'Taenia saginata - unarmed tapeworm; no cysticercosis risk', 'Report; praziquantel treatment; no NCC concern; beef exposure history'],
      ['Taenia eggs only, no scolex or proglottid', 'Taenia spp. - species indeterminate', 'Report as Taenia spp. egg; request scolex or proglottid for species ID; inform physician of cysticercosis risk potential until T. solium excluded']
    ],
    takeaways: [
      'T. solium (armed): rostellum + 2 rows of hooks + 4 suckers = cysticercosis risk. T. saginata (unarmed): 4 suckers only, no rostellum/hooks = no cysticercosis.',
      'Taenia eggs are identical for both species - scolex or proglottid required for species identification.',
      'Proglottid uterine branches: 7-13 = T. solium; 15-30 = T. saginata - use Indian ink injection for visibility.'
    ],
    remember: 'Armed (hooks + rostellum) = T. solium = cysticercosis risk. Unarmed (no hooks) = T. saginata = no cysticercosis. Eggs identical. Never speculate species from egg alone.',
    relatedLearnSlug: 'helminths',
    divr: {
      detect: 'Stool examination for scolex (after anthelmintic treatment, scolex may be expelled - examine thoroughly); proglottid examination (direct or Indian ink injection); stool O&P for eggs',
      identify: ['T. solium scolex: 4 suckers + rostellum with 2 rows of hooks (22-32 hooks total, ~180 um large + ~130 um small)', 'T. saginata scolex: 4 suckers + NO rostellum + NO hooks', 'Proglottid branches: T. solium 7-13 lateral branches; T. saginata 15-30 lateral branches (Indian ink); Taenia eggs morphologically identical'],
      verify: 'Species ID requires scolex or proglottid morphology; PCR from proglottid or stool for definitive species ID; imaging (CT/MRI) when T. solium found to evaluate for NCC',
      report: 'Report species if scolex/proglottid available; Taenia spp. if egg only; T. solium = urgent NCC risk assessment; clinical correlation required; confirm per lab SOP'
    }
  },
  {
    slug: 'balantioides-coli-trophozoite-cyst',
    title: 'Balantioides coli (Balantidium coli): Ciliated Trophozoite and Cyst',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Balantioides coli, formerly Balantidium coli, in stool: a very large ciliated trophozoite with a kidney-shaped macronucleus, and a round thick-walled cyst.',
    boardTitle: 'Balantioides coli: ciliated trophozoite and thick-walled cyst',
    boardNote: 'The largest protozoan found in human stool and the only ciliate that causes human disease. Trophozoite: about 40-200 um, oval, covered in short cilia, with a kidney-shaped macronucleus. Cyst: about 50-70 um, round, thick wall, macronucleus still visible. Size and cilia do most of the work, so start on low power with a wet mount.',
    ariaLabel: 'Illustrated Balantioides coli ciliated trophozoite with kidney-shaped macronucleus beside a round thick-walled cyst',
    visualType: 'microscope-balantidium',
    tubes: [
      {
        id: 'A',
        label: 'Trophozoite',
        name: 'Large, ciliated, kidney-shaped macronucleus',
        colors: { slant: '#eef0dc', butt: '#8a9a5c', base: '#3c4a1c' },
        note: 'About 40-200 um, oval, with rows of short cilia over the whole surface. A funnel-like cytostome sits at the narrower anterior end. The large kidney-shaped macronucleus is the easy nuclear clue; the small micronucleus beside it is often not seen. Fresh trophozoites show a rotating, boring motility.'
      },
      {
        id: 'B',
        label: 'Cyst',
        name: 'Round, thick wall, macronucleus visible',
        colors: { slant: '#ece8d0', butt: '#9a8a50', base: '#4a3c14' },
        note: 'About 50-70 um, round to slightly oval, with a thick refractile wall. The macronucleus remains visible. Cilia may be seen inside young cysts but are lost in older ones. The cyst is the infective stage and is passed mostly in formed stool.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/balantioides-trophozoite-cilia-cdc-dpdx.jpg',
        alt: 'Balantioides coli trophozoite in a wet mount at 500x with cilia visible on the cell surface.',
        caption: 'Enormous by protozoan standards, and covered in cilia. Nothing else in a stool prep is this big - that alone usually makes the call.',
        stageLabel: 'Trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/balantidiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/balantioides-cyst-wetmount-cdc-dpdx.jpg',
        alt: 'Unstained Balantioides coli cyst in a wet mount, round with a thick wall.',
        caption: 'The cyst: round, thick walled, still very large. The bean-shaped macronucleus inside may or may not be visible depending on focus.',
        stageLabel: 'Cyst',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/balantidiasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/balantioides-trophozoites-colon-he-cdc-dpdx.jpg',
        alt: 'Balantioides coli trophozoites in colon tissue stained with hematoxylin and eosin at 200x.',
        caption: 'Colon tissue, H&E. This organism invades the bowel wall, so biopsy is a legitimate route to the diagnosis when stool is negative.',
        stageLabel: 'Trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/balantidiasis/index.html'
      }
    ],
    readoutTitle: 'What to look for in stool',
    readoutRows: [
      ['Very large oval organism on low power', 'Think Balantioides coli', 'No other intestinal protozoan reaches this size'],
      ['Cilia covering the surface', 'Ciliate, not an amoeba or flagellate', 'The only ciliate that infects humans'],
      ['Kidney-shaped macronucleus', 'B. coli nuclear clue', 'Seen in both the trophozoite and the cyst'],
      ['Rotating, boring motility', 'Live trophozoite in fresh stool', 'Motility is lost quickly, so examine liquid stool promptly'],
      ['Round thick-walled body with one large nucleus', 'B. coli cyst', 'Compare with helminth eggs of similar size before reporting']
    ],
    trapTitle: 'Permanent stains can hide this organism',
    trapBody: 'Because the organism is so thick, it stains very dark on trichrome and can be passed over as debris or mistaken for a helminth egg. Wet mounts and concentration sediment are the better preparations for recognition.',
    trapBullets: [
      'Pigs are the main reservoir; ask about exposure to swine or water contaminated by them.',
      'The name changed from Balantidium coli to Balantioides coli (also published as Neobalantidium coli). Students should recognize both names.',
      'Free-living ciliates from contaminated water can appear in stool or urine containers. Confirm size, shape, and macronucleus before calling it.'
    ],
    interpretationTitle: 'Balantioides coli identification guide',
    interpretationRows: [
      ['Large ciliated trophozoite with kidney-shaped macronucleus', 'Balantioides coli trophozoite', 'Report per lab SOP, giving the current and former name if your lab does so'],
      ['Round thick-walled cyst, 50-70 um, macronucleus visible', 'Balantioides coli cyst', 'Measure with a calibrated ocular micrometer and compare with helminth eggs'],
      ['Dark, featureless oval body on trichrome only', 'Not enough to report', 'Go back to the wet mount or concentrate to confirm cilia and nucleus']
    ],
    takeaways: [
      'Largest intestinal protozoan and the only ciliate pathogenic to humans.',
      'Cilia plus a kidney-shaped macronucleus identify it; the micronucleus is rarely seen.',
      'Use wet mounts and concentrates. Permanent stains are too dark to be reliable for this organism.'
    ],
    remember: 'Huge, ciliated, kidney-shaped macronucleus = Balantioides coli. Recognize it on the wet mount.',
    divr: {
      detect: 'Fresh liquid stool wet mount for motile trophozoites; formalin concentrate sediment for cysts',
      identify: ['Trophozoite about 40-200 um, uniformly ciliated, cytostome at the anterior end', 'Kidney-shaped macronucleus in both stages', 'Cyst about 50-70 um, round, thick-walled'],
      verify: 'Measure the organism and confirm cilia and macronucleus; exclude helminth eggs and free-living ciliates from contaminated containers',
      report: 'Report as Balantioides coli (Balantidium coli) with the stage seen, following your lab SOP'
    }
  },
  {
    slug: 'free-living-amoebae-naegleria-acanthamoeba',
    title: 'Free-Living Amoebae: Naegleria fowleri and Acanthamoeba',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for the free-living amoebae a lab must not miss: Naegleria fowleri trophozoites in CSF, and Acanthamoeba trophozoites and double-walled cysts in corneal or tissue specimens.',
    boardTitle: 'Naegleria fowleri and Acanthamoeba: trophozoites, flagellate form, and cyst',
    boardNote: 'Naegleria fowleri: trophozoites about 10-35 um with blunt, eruptive pseudopodia and a nucleus with one large central karyosome; no cysts are seen in CSF. Acanthamoeba: trophozoites about 15-45 um with thin spine-like acanthopodia; cysts about 10-25 um with a wrinkled outer wall and a polygonal inner wall. Suspected Naegleria in CSF is urgent. Examine the specimen warm and promptly, and do not refrigerate it.',
    ariaLabel: 'Illustrated Naegleria fowleri trophozoite and flagellate form compared with an Acanthamoeba trophozoite with spiny pseudopodia and a double-walled cyst',
    visualType: 'microscope-free-living-amoebae',
    tubes: [
      {
        id: 'A',
        label: 'Naegleria trophozoite',
        name: 'Blunt eruptive pseudopod, large karyosome',
        colors: { slant: '#e6f0f4', butt: '#7ea6b8', base: '#234a5c' },
        note: 'About 10-35 um. Moves quickly in one direction with blunt, bulging pseudopodia (lobopodia). The nucleus has one large, dense central karyosome and no peripheral chromatin. In CSF these are easily mistaken for white blood cells, especially in a counting chamber.'
      },
      {
        id: 'B',
        label: 'Naegleria flagellate',
        name: 'Temporary pear-shaped form with two flagella',
        colors: { slant: '#e8f2f0', butt: '#7fb0a4', base: '#1f4c44' },
        note: 'Trophozoites placed in distilled water can change into a temporary pear-shaped form with two flagella. Acanthamoeba does not do this, so the test separates the two genera. It is a supplemental test and never a reason to delay reporting motile amoebae in CSF.'
      },
      {
        id: 'C',
        label: 'Acanthamoeba trophozoite',
        name: 'Spine-like acanthopodia, slow movement',
        colors: { slant: '#eef0e4', butt: '#9aa86c', base: '#3e4a1e' },
        note: 'About 15-45 um. Thin, spine-like pseudopodia (acanthopodia) project from the surface, and movement is slow. The nucleus has the same large central karyosome as Naegleria, so the pseudopodia and specimen source matter more than the nucleus.'
      },
      {
        id: 'D',
        label: 'Acanthamoeba cyst',
        name: 'Double wall: wrinkled outer, polygonal inner',
        colors: { slant: '#f0ecdc', butt: '#a89460', base: '#4a3a12' },
        note: 'About 10-25 um. The outer wall is wrinkled and the inner wall is polygonal or star-shaped. Cysts are found in tissue and corneal specimens and are very resistant to drying and disinfectants. Calcofluor white stains the cyst wall.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/naegleria-trophozoite-csf-cdc-dpdx.jpg',
        alt: 'Naegleria fowleri trophozoite in cerebrospinal fluid surrounded by white blood cells.',
        caption: 'CSF. The large pale cell in the middle, among the white cells, is the amoeba - and finding one here is a medical emergency, not a routine report.',
        stageLabel: 'Naegleria trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/freelivingamebic/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/naegleria-flagellate-form-cdc-dpdx.jpg',
        alt: 'Naegleria fowleri ameboflagellate trophozoite with two anterior flagella.',
        caption: 'The flagellate form, which Naegleria switches into in water and only rarely shows in CSF. Acanthamoeba never does this at all.',
        stageLabel: 'Naegleria flagellate',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/freelivingamebic/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/acanthamoeba-trophozoite-acanthapodia-cdc-dpdx.jpg',
        alt: 'Acanthamoeba trophozoite from culture showing slender spine-like acanthapodia.',
        caption: 'Acanthamoeba trophozoite. The fine spines radiating off it are acanthapodia, and they are what the genus is named for.',
        stageLabel: 'Acanthamoeba trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/freelivingamebic/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/acanthamoeba-cysts-double-wall-cdc-dpdx.jpg',
        alt: 'Acanthamoeba cysts in culture showing the double wall with a wrinkled outer layer.',
        caption: 'The cysts have two walls: a wrinkled outer one and a polygonal inner one. Naegleria cysts are smooth and single walled, and are not formed in human tissue.',
        stageLabel: 'Acanthamoeba cyst',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/freelivingamebic/index.html'
      }
    ],
    readoutTitle: 'Source and morphology anchors',
    readoutRows: [
      ['Motile amoebae in CSF, recent warm freshwater exposure', 'Naegleria fowleri until proven otherwise', 'Primary amebic meningoencephalitis; notify immediately'],
      ['Blunt lobopodia, fast directional movement', 'Naegleria pattern', 'Warm the slide slightly; cold slows the organism'],
      ['Spine-like acanthopodia, sluggish movement', 'Acanthamoeba pattern', 'Think corneal scraping, contact lens case, or tissue'],
      ['Double-walled cyst with polygonal inner wall', 'Acanthamoeba cyst', 'Naegleria does not form cysts in human tissue or CSF'],
      ['Flagellate form after distilled water', 'Naegleria', 'Acanthamoeba and Balamuthia have no flagellate stage']
    ],
    trapTitle: 'Amoebae in CSF look like white blood cells',
    trapBody: 'On a hemocytometer or a Gram stain, Naegleria trophozoites are easily counted as leukocytes. A purulent CSF with no bacteria on Gram stain should prompt a careful wet mount for motile amoebae, plus Giemsa or trichrome stain on a smear.',
    trapBullets: [
      'Do not refrigerate or freeze CSF when free-living amoebae are suspected. Cold kills the trophozoites or stops their motility.',
      'Culture uses non-nutrient agar seeded with a lawn of Escherichia coli or another Gram-negative rod. The amoebae feed on the bacteria and leave tracks.',
      'Balamuthia mandrillaris also causes granulomatous encephalitis but does not grow on bacteria-seeded agar; it needs cell culture or molecular testing.'
    ],
    interpretationTitle: 'Free-living amoebae study readout',
    interpretationRows: [
      ['CSF: motile trophozoites, lobopodia, no cysts', 'Presumptive Naegleria fowleri', 'Urgent call to the provider; follow the lab critical-value policy and reference testing'],
      ['Cornea: spiny trophozoites or double-walled cysts', 'Acanthamoeba', 'Keratitis linked to contact lens wear and poor lens hygiene'],
      ['Brain tissue: trophozoites and cysts, chronic course', 'Acanthamoeba or Balamuthia', 'Granulomatous amebic encephalitis; genus needs reference methods']
    ],
    takeaways: [
      'Naegleria: CSF, lobopodia, flagellate form, no cysts in the patient.',
      'Acanthamoeba: cornea or tissue, spiny acanthopodia, double-walled cysts.',
      'Keep the CSF at room temperature, examine it quickly, and treat motile amoebae in CSF as an urgent finding.'
    ],
    remember: 'Lobopodia in CSF = Naegleria. Spines and double-walled cysts = Acanthamoeba. Never refrigerate the specimen.',
    divr: {
      detect: 'Unrefrigerated CSF wet mount examined promptly; corneal scrapings or tissue for Acanthamoeba; Giemsa, trichrome, or calcofluor white on smears',
      identify: ['Naegleria: 10-35 um trophozoite, eruptive lobopodia, large central karyosome', 'Acanthamoeba: 15-45 um trophozoite with acanthopodia; 10-25 um double-walled cyst', 'Flagellation test positive only for Naegleria'],
      verify: 'Culture on non-nutrient agar with a bacterial lawn; send to a reference lab for molecular confirmation; do not confuse trophozoites with leukocytes',
      report: 'Report motile amoebae in CSF immediately as a critical result per lab policy; final identification follows reference confirmation'
    }
  },
  {
    slug: 'nonpathogenic-amoebae-cyst-comparison',
    title: 'Nonpathogenic Amoeba Cysts: Entamoeba coli, Endolimax nana, Iodamoeba butschlii',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original comparison visuals for the three commensal amoeba cysts students confuse with Entamoeba histolytica: Entamoeba coli with up to eight nuclei, tiny Endolimax nana with four blot-like karyosomes, and Iodamoeba butschlii with its large glycogen vacuole.',
    boardTitle: 'Commensal amoeba cysts: count the nuclei, read the karyosome, check for a vacuole',
    boardNote: 'Entamoeba coli: about 10-35 um, up to 8 nuclei when mature, eccentric karyosome, coarse uneven peripheral chromatin. Endolimax nana: about 5-10 um, oval, 4 nuclei with large blot-like karyosomes and no peripheral chromatin. Iodamoeba butschlii: about 5-20 um, one nucleus with a large karyosome and a large glycogen vacuole that turns brown in iodine. These are not pathogens, but most labs report them because they show fecal-oral exposure.',
    ariaLabel: 'Illustrated cysts of Entamoeba coli with eight nuclei, Endolimax nana with four blot-like karyosomes, and Iodamoeba butschlii with a large glycogen vacuole',
    visualType: 'microscope-commensal-amoebae',
    tubes: [
      {
        id: 'A',
        label: 'Entamoeba coli',
        name: 'Large cyst, up to 8 nuclei',
        colors: { slant: '#eee8d6', butt: '#9c8a5c', base: '#44381a' },
        note: 'About 10-35 um, round. A mature cyst has 8 nuclei, more than any Entamoeba histolytica cyst. Each nucleus has an eccentric karyosome and coarse, uneven peripheral chromatin. Chromatoid bodies, when present, are splinter-like with pointed ends.'
      },
      {
        id: 'B',
        label: 'Endolimax nana',
        name: 'Small oval cyst, 4 blot-like karyosomes',
        colors: { slant: '#eaeede', butt: '#8fa070', base: '#34421c' },
        note: 'About 5-10 um, usually oval. Four nuclei, each showing a large blot-like karyosome with no peripheral chromatin, so the nuclei look like four dark dots. One of the smallest amoeba cysts in stool.'
      },
      {
        id: 'C',
        label: 'Iodamoeba butschlii',
        name: 'One nucleus, large glycogen vacuole',
        colors: { slant: '#f0e6d0', butt: '#a88450', base: '#4c300e' },
        note: 'About 5-20 um, often irregular in shape. One nucleus with a large karyosome. The large, sharply outlined glycogen vacuole stains deep brown with iodine and appears as an empty space on trichrome.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/entamoeba-coli-cyst-wetmount-cdc-dpdx.jpg',
        alt: 'Entamoeba coli cyst in an unstained concentrated wet mount with six nuclei visible in one focal plane.',
        caption: 'Six nuclei in this plane alone. Rack the focus and more appear - up to eight in a mature cyst, which no pathogen in this group reaches.',
        stageLabel: 'Entamoeba coli',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/intestinalamebae/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/entamoeba-hartmanni-cyst-trichrome-cdc-dpdx.jpg',
        alt: 'Entamoeba hartmanni cyst on a trichrome-stained smear with blunt-ended chromatoid bodies.',
        caption: 'E. hartmanni: built like E. histolytica but under 10 um. Size alone separates them, so this is a call that needs a measured eyepiece, not an impression.',
        stageLabel: 'E. hartmanni (comparison)',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/intestinalamebae/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/endolimax-nana-cyst-trichrome-cdc-dpdx.jpg',
        alt: 'Endolimax nana cysts on a trichrome-stained smear, small and oval with large blot-like karyosomes.',
        caption: 'Endolimax nana cysts, small and oval. The karyosomes are large, irregular blots that fill much of each nucleus, and there is no peripheral chromatin at all.',
        stageLabel: 'Endolimax nana',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/intestinalamebae/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/endolimax-nana-trophozoite-trichrome-cdc-dpdx.jpg',
        alt: 'Endolimax nana trophozoite on a trichrome-stained smear with a single large irregular karyosome.',
        caption: 'The trophozoite, with that same blot-like karyosome. A nucleus with no rim of chromatin is the quickest way to rule Entamoeba out.',
        stageLabel: 'Endolimax nana',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/intestinalamebae/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/iodamoeba-butschlii-cyst-trichrome-cdc-dpdx.jpg',
        alt: 'Iodamoeba butschlii cyst on a trichrome-stained smear with a large glycogen vacuole occupying much of the cell.',
        caption: 'Iodamoeba butschlii. The dark mass taking up most of the cyst is a glycogen vacuole - large, single, and present in no other cyst here.',
        stageLabel: 'Iodamoeba butschlii',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/intestinalamebae/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/iodamoeba-butschlii-cyst-iodine-cdc-dpdx.jpg',
        alt: 'Iodamoeba butschlii cyst in an iodine-stained wet mount of concentrated stool.',
        caption: 'The same species in iodine, which is where the name comes from: iodine stains that glycogen mass a deep brown.',
        stageLabel: 'Iodamoeba butschlii',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/intestinalamebae/index.html'
      }
    ],
    readoutTitle: 'Cyst differential anchors',
    readoutRows: [
      ['More than 4 nuclei in an Entamoeba cyst', 'Entamoeba coli', 'E. histolytica/dispar cysts stop at 4'],
      ['Eccentric karyosome, coarse uneven chromatin', 'Entamoeba coli nucleus', 'E. histolytica: central karyosome, fine even chromatin'],
      ['Splinter-shaped chromatoid bodies', 'Entamoeba coli', 'E. histolytica chromatoid bodies have rounded ends'],
      ['Tiny oval cyst with 4 dark dots', 'Endolimax nana', 'No peripheral chromatin on the nuclear membrane'],
      ['Single large iodine-brown vacuole', 'Iodamoeba butschlii', 'Vacuole is clear and unstained on trichrome']
    ],
    trapTitle: 'An immature Entamoeba coli cyst can look like E. histolytica',
    trapBody: 'Young Entamoeba coli cysts may have only 1, 2, or 4 nuclei. Counting nuclei alone is not enough. Check the karyosome position, the peripheral chromatin, the chromatoid body ends, and the measured size before deciding.',
    trapBullets: [
      'Use a calibrated ocular micrometer. Size overlap is real and guessing by eye causes errors.',
      'The permanent stained smear is the best preparation for nuclear detail; the iodine wet mount is best for the Iodamoeba vacuole.',
      'Commensals are reported in most labs because their presence shows exposure to fecally contaminated food or water.'
    ],
    interpretationTitle: 'Commensal amoeba cyst readout',
    interpretationRows: [
      ['Cyst with 8 nuclei, eccentric karyosomes', 'Entamoeba coli', 'Nonpathogen; report per SOP and keep looking for pathogens'],
      ['Small oval cyst, 4 blot-like karyosomes', 'Endolimax nana', 'Nonpathogen; smallest common amoeba cyst'],
      ['Cyst with one nucleus and a large glycogen vacuole', 'Iodamoeba butschlii', 'Nonpathogen; iodine makes the vacuole obvious']
    ],
    takeaways: [
      'Eight nuclei rule out Entamoeba histolytica and point to Entamoeba coli.',
      'Endolimax nana and Iodamoeba butschlii have large karyosomes with no peripheral chromatin.',
      'Finding a commensal does not end the exam. Mixed infections with pathogens are common.'
    ],
    remember: '8 nuclei = E. coli. 4 dots in a tiny oval = E. nana. Big iodine-brown vacuole = Iodamoeba.',
    divr: {
      detect: 'Formalin concentrate with iodine wet mount, plus a permanent stained smear (trichrome or iron hematoxylin) for nuclear detail',
      identify: ['Entamoeba coli: 10-35 um, up to 8 nuclei, eccentric karyosome', 'Endolimax nana: 5-10 um oval, 4 blot-like karyosomes', 'Iodamoeba butschlii: one nucleus, large glycogen vacuole'],
      verify: 'Measure with a calibrated micrometer and compare nuclear detail against Entamoeba histolytica/dispar before reporting',
      report: 'Report each species seen and its stage per lab SOP; many labs add a comment that the organism is considered nonpathogenic'
    }
  },
  {
    slug: 'chilomastix-mesnili-cyst-trophozoite',
    title: 'Chilomastix mesnili: Lemon-Shaped Cyst and Trophozoite',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for Chilomastix mesnili, a nonpathogenic intestinal flagellate: a small lemon-shaped cyst with an anterior knob, and a pear-shaped trophozoite with a spiral groove and a prominent cytostome.',
    boardTitle: 'Chilomastix mesnili: lemon-shaped cyst and pear-shaped trophozoite',
    boardNote: 'Cyst: about 6-10 um, lemon or pear shaped with a clear anterior knob, one nucleus, and a curved cytostomal fibril often compared to a shepherd\'s crook. Trophozoite: about 6-24 um, pear shaped, one nucleus, a spiral groove along the body, and a large cytostome. The main job at the bench is separating it from Giardia.',
    ariaLabel: 'Illustrated Chilomastix mesnili lemon-shaped cyst with anterior knob and a pear-shaped trophozoite with spiral groove and cytostome',
    visualType: 'microscope-chilomastix',
    tubes: [
      {
        id: 'A',
        label: 'Cyst',
        name: 'Lemon shape with anterior knob',
        colors: { slant: '#eef0dc', butt: '#96a060', base: '#3a4418' },
        note: 'About 6-10 um. The clear knob at one end gives the lemon shape. One nucleus. On a permanent stain the curved cytostomal fibril beside the nucleus looks like a shepherd\'s crook or safety pin.'
      },
      {
        id: 'B',
        label: 'Trophozoite',
        name: 'Pear shape, spiral groove, cytostome',
        colors: { slant: '#e8f0e6', butt: '#80a48c', base: '#244a34' },
        note: 'About 6-24 um. Pear shaped with one anterior nucleus. Three free flagella at the front and one inside the cytostome. A spiral groove gives the body a twisted look, and motility in fresh stool is stiff and rotary.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/chilomastix-cyst-trichrome-cdc-dpdx.jpg',
        alt: 'Chilomastix mesnili cyst in a trichrome-stained stool specimen at 1000x, lemon shaped with an anterior nipple.',
        caption: 'Lemon shaped with a small nipple at one end. That outline is the whole identification - it looks like nothing else in stool.',
        stageLabel: 'Cyst',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/chilomastix/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/chilomastix-trophozoite-trichrome-cdc-dpdx.jpg',
        alt: 'Chilomastix mesnili trophozoite in a trichrome-stained stool specimen at 1000x showing the cytostome groove.',
        caption: 'The trophozoite, pear shaped with a spiral groove, the cytostome, cut into one side. Non-pathogenic, but it means the patient swallowed something they should not have.',
        stageLabel: 'Trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/chilomastix/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/chilomastix-cyst-and-trophozoite-cdc-dpdx.jpg',
        alt: 'Chilomastix mesnili cyst and trophozoite in the same trichrome-stained field.',
        caption: 'Both stages in one field, cyst below and trophozoite above, which is a useful size and shape comparison in a single frame.',
        stageLabel: 'Cyst',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/chilomastix/index.html'
      }
    ],
    readoutTitle: 'Chilomastix versus Giardia anchors',
    readoutRows: [
      ['Lemon-shaped cyst with a knob', 'Chilomastix mesnili cyst', 'Giardia cysts are oval with no knob'],
      ['One nucleus in the cyst', 'Chilomastix mesnili', 'A mature Giardia cyst has 4 nuclei'],
      ['Shepherd\'s crook fibril', 'Cytostome support in Chilomastix', 'Giardia shows axonemes and median bodies instead'],
      ['Pear-shaped trophozoite, one nucleus, spiral groove', 'Chilomastix trophozoite', 'Giardia has two nuclei and a sucking disk'],
      ['Stiff rotary motility', 'Chilomastix', 'Giardia is described as falling-leaf motility']
    ],
    trapTitle: 'Do not report every flagellate as Giardia',
    trapBody: 'Chilomastix is a commensal and Giardia is a pathogen, so the difference changes what the provider does. Count nuclei and look for the knob on the cyst before deciding. If the detail is unclear on the wet mount, go to the permanent stain.',
    trapBullets: [
      'The cyst is small. Use oil immersion on the permanent smear to see the nucleus and fibril.',
      'Trophozoites are found mostly in liquid stool and cysts in formed stool.',
      'Like the commensal amoebae, Chilomastix is usually reported because it shows fecal-oral exposure.'
    ],
    interpretationTitle: 'Chilomastix mesnili identification guide',
    interpretationRows: [
      ['Lemon-shaped cyst, 6-10 um, one nucleus', 'Chilomastix mesnili cyst', 'Nonpathogen; report per SOP'],
      ['Pear-shaped trophozoite, one nucleus, large cytostome', 'Chilomastix mesnili trophozoite', 'Confirm on permanent stain'],
      ['Oval cyst, 4 nuclei, axonemes', 'Giardia duodenalis', 'Pathogen; see the Giardia bench card']
    ],
    takeaways: [
      'The lemon-shaped cyst with an anterior knob is the classic picture.',
      'One nucleus and a large cytostome separate it from Giardia in both stages.',
      'It is a commensal, but it still tells you the patient was exposed to contaminated food or water.'
    ],
    remember: 'Lemon-shaped cyst + one nucleus + shepherd\'s crook = Chilomastix mesnili, not Giardia.',
    divr: {
      detect: 'Wet mount and formalin concentrate; permanent stained smear for the nucleus and cytostomal fibril',
      identify: ['Cyst 6-10 um, lemon shaped, anterior knob, one nucleus', 'Trophozoite 6-24 um, pear shaped, spiral groove, prominent cytostome', 'Stiff rotary motility in fresh liquid stool'],
      verify: 'Rule out Giardia by nuclear count, cyst shape, and absence of a sucking disk and median bodies',
      report: 'Report as Chilomastix mesnili with the stage seen; nonpathogen comment per lab SOP'
    }
  },
  {
    slug: 'plasmodium-vivax-smear',
    title: 'Plasmodium vivax: Thin Blood Smear',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Plasmodium vivax on a Giemsa-stained thin smear: enlarged red cells, Schuffner dots, ameboid trophozoites, schizonts with 12-24 merozoites, and round gametocytes.',
    boardTitle: 'Plasmodium vivax: enlarged RBC, Schuffner dots, ameboid trophozoite',
    boardNote: 'P. vivax prefers young red cells, so infected cells are enlarged, often up to 1.5-2 times normal. Schuffner dots (fine pink stippling) appear as the parasite grows. All stages circulate: ring, ameboid trophozoite, schizont with 12-24 merozoites, and round gametocyte. The red cell tells you as much as the parasite, so compare each infected cell with its neighbors.',
    ariaLabel: 'Illustrated Plasmodium vivax stages in enlarged red blood cells with Schuffner dots: ring, ameboid trophozoite, schizont, and gametocyte',
    visualType: 'microscope-plasmodium-vivax',
    tubes: [
      {
        id: 'A',
        label: 'Ring',
        name: 'Large ring, RBC starting to enlarge',
        colors: { slant: '#f6ece6', butt: '#d88a86', base: '#5a2c5c' },
        note: 'The ring is about one third of the red cell diameter with a single large chromatin dot. Early rings cannot be separated reliably from other species, so look for older stages on the same smear.'
      },
      {
        id: 'B',
        label: 'Ameboid trophozoite',
        name: 'Irregular cytoplasm, Schuffner dots',
        colors: { slant: '#f6ece6', butt: '#d88a86', base: '#5a2c5c' },
        note: 'The growing trophozoite has irregular, spread-out cytoplasm, described as ameboid. The red cell is clearly enlarged and shows fine pink Schuffner dots. Fine golden-brown pigment begins to appear.'
      },
      {
        id: 'C',
        label: 'Schizont',
        name: '12-24 merozoites',
        colors: { slant: '#f6ece6', butt: '#d88a86', base: '#5a2c5c' },
        note: 'A mature schizont holds 12-24 merozoites and nearly fills the enlarged cell, with clumped pigment. This count is higher than in P. malariae or P. ovale.'
      },
      {
        id: 'D',
        label: 'Gametocyte',
        name: 'Round to oval, fills the enlarged RBC',
        colors: { slant: '#f6ece6', butt: '#d88a86', base: '#5a2c5c' },
        note: 'Round to oval and filling most of the enlarged cell, with scattered pigment. Never banana shaped; a crescent gametocyte points to P. falciparum.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-vivax-rings-cdc-dpdx.jpg',
        alt: 'Plasmodium vivax ring forms on a Giemsa-stained thin blood film, in host cells larger and paler than the surrounding cells.',
        caption: 'Thin film, Giemsa. Large rings in cells already bigger and paler than their neighbours. The enlarged host cell is the first vivax clue, before you judge the parasite at all.',
        stageLabel: 'Ring forms',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-vivax-trophozoite-cdc-dpdx.jpg',
        alt: 'A Plasmodium vivax ameboid trophozoite in an enlarged red cell with Schuffner\'s stippling, Giemsa-stained thin film.',
        caption: 'Thin film. The trophozoite sprawls ameboid-fashion inside an enlarged cell, with fine Schuffner\'s stippling across the cytoplasm. Vivax invades young cells, which is why the host cell swells.',
        stageLabel: 'Ameboid trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-vivax-schizont-cdc-dpdx.jpg',
        alt: 'A mature Plasmodium vivax schizont packed with merozoites on a Giemsa-stained thin blood film.',
        caption: 'Thin film. A mature schizont crowded with merozoites, typically 12 to 24 of them. That is more than any other species you will meet on a routine film.',
        stageLabel: 'Mature schizont',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      }
    ],
    readoutTitle: 'Thin smear anchors',
    readoutRows: [
      ['Enlarged infected RBC', 'P. vivax or P. ovale', 'P. falciparum and P. malariae do not enlarge the cell'],
      ['Schuffner dots', 'P. vivax or P. ovale', 'Seen best when the stain buffer is near pH 7.0-7.2'],
      ['Ameboid trophozoite', 'P. vivax', 'P. ovale and P. malariae trophozoites are compact'],
      ['Schizont with 12-24 merozoites', 'P. vivax', 'P. ovale and P. malariae usually have 6-12'],
      ['All stages present in peripheral blood', 'Not typical P. falciparum', 'P. falciparum usually shows only rings and gametocytes']
    ],
    trapTitle: 'Stain pH can erase Schuffner dots',
    trapBody: 'Schuffner dots depend on staining conditions. With an acidic buffer, the stippling may not show, and an enlarged cell with a compact parasite can be misread. Read cell size and parasite shape as well, and check that the buffer pH is correct when stippling is missing on a suspected case.',
    trapBullets: [
      'P. vivax and P. ovale form dormant liver stages (hypnozoites) that cause relapse, which is why species identification matters for treatment.',
      'P. vivax uses the Duffy antigen to enter red cells, so Duffy-negative individuals are largely resistant.',
      'Always check for a mixed infection. Finding P. vivax does not rule out P. falciparum.'
    ],
    interpretationTitle: 'Plasmodium vivax study readout',
    interpretationRows: [
      ['Enlarged RBC, Schuffner dots, ameboid trophozoite', 'Plasmodium vivax', 'Report species and percent parasitemia per SOP'],
      ['Enlarged oval RBC with ragged edge, compact trophozoite', 'Consider Plasmodium ovale', 'Compare with the P. ovale bench card'],
      ['Rings only, normal-size RBC', 'Species not established', 'Search more fields for older stages; rule out P. falciparum first']
    ],
    takeaways: [
      'Enlarged red cell plus Schuffner dots narrows the choice to P. vivax or P. ovale.',
      'Ameboid trophozoites and 12-24 merozoites favor P. vivax.',
      'A positive malaria smear is a critical result. Species and parasitemia follow your lab policy.'
    ],
    remember: 'Big cell, pink dots, ameboid parasite, up to 24 merozoites = P. vivax.',
    divr: {
      detect: 'EDTA blood; thick film to detect parasites and thin film for species, Giemsa stain buffered near pH 7.0-7.2',
      identify: ['Infected RBC enlarged with Schuffner dots', 'Ameboid trophozoites; schizonts with 12-24 merozoites', 'Round gametocytes; all stages may be present'],
      verify: 'Rule out P. falciparum and mixed infection; separate from P. ovale by trophozoite shape, merozoite count, and red cell outline',
      report: 'Report as Plasmodium vivax with percent parasitemia; treat as a critical result per lab policy'
    }
  },
  {
    slug: 'plasmodium-malariae-band-form',
    title: 'Plasmodium malariae: Band Form and Rosette Schizont',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Plasmodium malariae on a thin smear: normal-size or small red cells, band-form trophozoites, rosette schizonts with 6-12 merozoites, and coarse dark pigment.',
    boardTitle: 'Plasmodium malariae: band trophozoite and rosette schizont in a normal-size RBC',
    boardNote: 'P. malariae prefers older red cells, so infected cells are normal in size or slightly small, with no Schuffner dots. The trophozoite is compact and may stretch across the cell as a band. The mature schizont has 6-12 merozoites, often arranged around central pigment like the petals of a daisy. Pigment is coarse and dark brown. Parasitemia is usually low.',
    ariaLabel: 'Illustrated Plasmodium malariae band-form trophozoite and rosette schizont in normal-sized red blood cells',
    visualType: 'microscope-plasmodium-malariae',
    tubes: [
      {
        id: 'A',
        label: 'Band form',
        name: 'Trophozoite stretched across the RBC',
        colors: { slant: '#f6ece6', butt: '#d88a86', base: '#4c2a60' },
        note: 'The compact trophozoite stretches from one side of the red cell to the other as a band, with coarse dark pigment along it. The red cell is not enlarged and has no stippling.'
      },
      {
        id: 'B',
        label: 'Rosette schizont',
        name: '6-12 merozoites around central pigment',
        colors: { slant: '#f6ece6', butt: '#d88a86', base: '#4c2a60' },
        note: 'The mature schizont has 6-12 merozoites, commonly about 8, arranged in a ring around a central clump of pigment. This daisy or rosette pattern is the classic picture.'
      },
      {
        id: 'C',
        label: 'Gametocyte',
        name: 'Round, fills a normal-size RBC',
        colors: { slant: '#f6ece6', butt: '#d88a86', base: '#4c2a60' },
        note: 'Round to oval, filling a red cell that stays normal in size. Abundant coarse dark pigment. It resembles a P. vivax gametocyte except that the host cell is not enlarged.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-malariae-band-form-cdc-dpdx.jpg',
        alt: 'A Plasmodium malariae band-form trophozoite stretched across a normal-sized red cell with coarse dark pigment, Giemsa-stained thin film.',
        caption: 'Thin film, Giemsa. The trophozoite stretched as a band straight across the cell, carrying coarse dark pigment. The host cell stays normal size or smaller, never enlarged.',
        stageLabel: 'Band form trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-malariae-basket-schizont-cdc-dpdx.jpg',
        alt: 'A Plasmodium malariae mature schizont with merozoites arranged around central pigment, Giemsa-stained thin film.',
        caption: 'Thin film. A mature schizont with the merozoites set around a clump of central pigment, the rosette or basket arrangement. The count is low, usually 6 to 12.',
        stageLabel: 'Basket schizont',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      }
    ],
    readoutTitle: 'Thin smear anchors',
    readoutRows: [
      ['Normal or small infected RBC, no stippling', 'P. malariae or P. falciparum', 'Enlargement points to P. vivax or P. ovale'],
      ['Band-form trophozoite', 'P. malariae', 'Also seen with P. knowlesi; check travel history'],
      ['Rosette schizont with 6-12 merozoites', 'P. malariae', 'P. vivax has 12-24'],
      ['Coarse dark brown pigment', 'P. malariae', 'Heavier pigment than the other species'],
      ['Low parasitemia, all stages present', 'Typical for P. malariae', 'Long 72-hour cycle, sometimes called quartan malaria']
    ],
    trapTitle: 'Plasmodium knowlesi can look like P. malariae',
    trapBody: 'P. knowlesi, acquired in parts of Southeast Asia, produces band forms that resemble P. malariae. Unlike P. malariae it has a 24-hour cycle and can reach high parasitemia quickly. Band forms with a high parasite count in a traveler from that region should raise the question, and molecular testing settles it.',
    trapBullets: [
      'P. malariae has no hypnozoites. Late recurrences come from persisting low-level blood infection (recrudescence), not relapse.',
      'Because parasitemia is low, examine the thick film carefully and scan many thin-film fields.',
      'Chronic infection is associated with nephrotic syndrome in the textbook picture.'
    ],
    interpretationTitle: 'Plasmodium malariae study readout',
    interpretationRows: [
      ['Band forms, rosette schizonts, normal-size RBC', 'Plasmodium malariae', 'Report species and percent parasitemia per SOP'],
      ['Band forms with high parasitemia, Southeast Asia travel', 'Consider Plasmodium knowlesi', 'Refer for molecular confirmation'],
      ['Rings only in normal-size RBC', 'Species not established', 'Rule out P. falciparum before anything else']
    ],
    takeaways: [
      'No cell enlargement and no Schuffner dots.',
      'Band-form trophozoites and rosette schizonts with 6-12 merozoites are the classic clues.',
      'A 72-hour cycle and low parasitemia fit P. malariae; high counts with band forms should make you think of P. knowlesi.'
    ],
    remember: 'Normal-size cell + band form + daisy-head schizont = P. malariae.',
    divr: {
      detect: 'EDTA blood; thick and thin Giemsa films, with extra attention to the thick film because parasitemia is low',
      identify: ['Infected RBC normal or small, no Schuffner dots', 'Compact or band-form trophozoites with coarse dark pigment', 'Rosette schizont with 6-12 merozoites'],
      verify: 'Rule out P. falciparum and mixed infection; consider P. knowlesi with relevant travel and high parasitemia',
      report: 'Report as Plasmodium malariae with percent parasitemia; critical result per lab policy'
    }
  },
  {
    slug: 'plasmodium-ovale-smear',
    title: 'Plasmodium ovale: Oval Fimbriated Red Cells',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing Plasmodium ovale on a thin smear: slightly enlarged oval red cells with ragged edges, early Schuffner dots, compact trophozoites, and schizonts with about 8 merozoites.',
    boardTitle: 'Plasmodium ovale: oval RBC with fimbriated edge and compact trophozoite',
    boardNote: 'P. ovale looks like P. vivax at first: the infected red cell is enlarged and shows Schuffner dots. The differences are that many infected cells are oval with a ragged (fimbriated) edge, the trophozoite stays compact, and the schizont has only 6-14 merozoites, commonly 8. Stippling appears early, even at the ring stage.',
    ariaLabel: 'Illustrated Plasmodium ovale trophozoite in an oval red blood cell with fimbriated edge and Schuffner dots beside a schizont with eight merozoites',
    visualType: 'microscope-plasmodium-ovale',
    tubes: [
      {
        id: 'A',
        label: 'Trophozoite',
        name: 'Compact parasite, oval ragged RBC',
        colors: { slant: '#f6ece6', butt: '#d88a86', base: '#5a2c5c' },
        note: 'The infected red cell is slightly enlarged, oval, and may have a ragged or fimbriated edge at one or both ends. The trophozoite is compact, not ameboid. Schuffner dots are prominent and appear early.'
      },
      {
        id: 'B',
        label: 'Schizont',
        name: '6-14 merozoites, commonly 8',
        colors: { slant: '#f6ece6', butt: '#d88a86', base: '#5a2c5c' },
        note: 'The mature schizont has 6-14 merozoites, most often about 8, with a central pigment clump. It does not fill the cell as completely as a P. vivax schizont.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-ovale-trophozoite-cdc-dpdx.jpg',
        alt: 'A compact Plasmodium ovale trophozoite in a slightly enlarged oval red cell with Schuffner\'s stippling, Giemsa-stained thin film.',
        caption: 'Thin film, Giemsa. A compact trophozoite, not sprawling like vivax, in a cell that is slightly enlarged and often oval with Schuffner\'s stippling. Watch the cell edge: ovale cells frequently have a ragged, fimbriated margin.',
        stageLabel: 'Trophozoite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/plasmodium-ovale-schizont-cdc-dpdx.jpg',
        alt: 'A mature Plasmodium ovale schizont with merozoites around a clump of pigment in an oval host cell, Giemsa-stained thin film.',
        caption: 'Thin film. Roughly 6 to 14 merozoites around a clump of pigment, in a host cell that is still oval. Fewer merozoites than vivax, in a cell that is less enlarged.',
        stageLabel: 'Mature schizont',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/malaria/index.html'
      }
    ],
    readoutTitle: 'P. ovale versus P. vivax anchors',
    readoutRows: [
      ['Oval RBC with fimbriated edge', 'P. ovale', 'Seen in a portion of infected cells, so look at many'],
      ['Compact trophozoite', 'P. ovale', 'P. vivax trophozoites are ameboid'],
      ['Schizont with about 8 merozoites', 'P. ovale', 'P. vivax has 12-24'],
      ['Schuffner dots at the ring stage', 'Favors P. ovale', 'Stippling appears earlier than in P. vivax'],
      ['Enlarged RBC with stippling', 'P. vivax or P. ovale', 'Both form hypnozoites and can relapse']
    ],
    trapTitle: 'Oval cells can be a smear artifact',
    trapBody: 'Red cells near the feathered edge or in thick areas of the smear can be distorted into oval shapes. Judge cell shape in the monolayer where cells barely touch, and do not call P. ovale on shape alone. The compact parasite and low merozoite count have to agree.',
    trapBullets: [
      'P. ovale is found mainly in West Africa and can infect Duffy-negative individuals, where P. vivax is uncommon.',
      'Hypnozoites mean relapse is possible, so separating P. ovale from P. malariae matters for treatment.',
      'When morphology cannot separate P. vivax from P. ovale, labs report what they can and refer for molecular testing.'
    ],
    interpretationTitle: 'Plasmodium ovale study readout',
    interpretationRows: [
      ['Oval fimbriated RBC, compact trophozoite, about 8 merozoites', 'Plasmodium ovale', 'Report species and percent parasitemia per SOP'],
      ['Enlarged round RBC, ameboid trophozoite, 12-24 merozoites', 'Plasmodium vivax', 'Compare with the P. vivax bench card'],
      ['Enlarged RBC with stippling, features mixed', 'P. vivax/P. ovale, not separated', 'Report per SOP and refer for confirmation']
    ],
    takeaways: [
      'P. ovale shares enlarged cells and Schuffner dots with P. vivax.',
      'Oval fimbriated cells, a compact trophozoite, and about 8 merozoites favor P. ovale.',
      'Read cell shape only in the thin monolayer area of the smear.'
    ],
    remember: 'Oval, ragged-edged cell + compact parasite + about 8 merozoites = P. ovale.',
    divr: {
      detect: 'EDTA blood; thick and thin Giemsa films, buffer near pH 7.0-7.2 to show stippling',
      identify: ['Slightly enlarged, oval RBC, sometimes fimbriated', 'Compact trophozoite with early Schuffner dots', 'Schizont with 6-14 merozoites, commonly 8'],
      verify: 'Compare against P. vivax in the monolayer; rule out P. falciparum and mixed infection; refer for molecular testing if unresolved',
      report: 'Report as Plasmodium ovale with percent parasitemia; critical result per lab policy'
    }
  },
  {
    slug: 'microsporidia-modified-trichrome',
    title: 'Microsporidia: Spores on Modified Trichrome Stain',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for recognizing microsporidia spores in stool on a modified trichrome stain: tiny pink-red oval spores, some with a belt-like stripe, compared with larger budding yeast.',
    boardTitle: 'Microsporidia spores: tiny, pink-red, some with a belt-like stripe',
    boardNote: 'Microsporidia spores are only about 1-4 um, close to the size of bacteria, so they are read under oil immersion. On a modified trichrome stain (high chromotrope 2R), spores stain pink-red against a green or blue background. Some show a pale belt-like stripe across the middle, which is a strong clue. A routine trichrome stain does not show them reliably.',
    ariaLabel: 'Illustrated microsporidia spores stained pink-red with belt-like stripes on modified trichrome, compared with larger budding yeast cells',
    visualType: 'microscope-microsporidia',
    tubes: [
      {
        id: 'A',
        label: 'Spores',
        name: '1-4 um, pink-red, belt-like stripe',
        colors: { slant: '#dcece4', butt: '#d8687c', base: '#7c1c38' },
        note: 'Oval spores about 1-4 um with a pink-red wall. Some show a horizontal or diagonal stripe, which is the coiled polar tubule seen through the wall. Enterocytozoon bieneusi spores are at the small end of the range and Encephalitozoon species are slightly larger.'
      },
      {
        id: 'B',
        label: 'Yeast (comparison)',
        name: 'Larger, budding, no stripe',
        colors: { slant: '#dcece4', butt: '#c87888', base: '#5c2438' },
        note: 'Yeast cells also take up the red stain but are larger, commonly 3-6 um or more, and show budding. They have no belt-like stripe. Bacteria may stain as well but are usually rod shaped or paler.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/microsporidia-spores-chromotrope-2r-cdc-dpdx.jpg',
        alt: 'Enterocytozoon bieneusi spores stained with Chromotrope 2R, small pink-red ovals against a pale background.',
        caption: 'Chromotrope 2R. The spores are tiny pink-red ovals, 1-3 um - near the limit of what light microscopy can resolve, which is why this stain exists.',
        stageLabel: 'Spores',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/microsporidiosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/microsporidia-spores-gram-chromotrope-cdc-dpdx.jpg',
        alt: 'Encephalitozoon cuniculi spores stained with Gram chromotrope, appearing as dark oval bodies.',
        caption: 'Gram chromotrope on the same kind of specimen, which darkens the spores and makes them easier to pick out of debris.',
        stageLabel: 'Spores',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/microsporidiosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/microsporidia-spores-unidentified-cdc-dpdx.jpg',
        alt: 'Unidentified microsporidia spores stained with Chromotrope 2R among fecal debris.',
        caption: 'Spores among debris, which is the realistic view. Look for the uniform size and the crisp oval outline; bacteria and yeast in the same field are neither.',
        stageLabel: 'Spores',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/microsporidiosis/index.html'
      }
    ],
    readoutTitle: 'Modified trichrome anchors',
    readoutRows: [
      ['Tiny oval pink-red bodies, 1-4 um', 'Possible microsporidia spores', 'Confirm with oil immersion and controls'],
      ['Belt-like stripe across the spore', 'Strong clue for microsporidia', 'Represents the polar tubule'],
      ['Budding cells, larger size', 'Yeast', 'Common in stool; do not report as spores'],
      ['Chronic watery diarrhea, immunocompromised patient', 'Clinical setting that raises suspicion', 'The stain must be requested or reflexed; the routine O&P misses it'],
      ['Bright spores with an optical brightener', 'Chitin wall stained', 'Sensitive but not specific; yeast fluoresces too']
    ],
    trapTitle: 'A routine ova and parasite exam does not rule out microsporidia',
    trapBody: 'The spores are too small and stain too poorly on routine trichrome to be detected. If the lab is not asked for microsporidia or does not reflex to a modified trichrome or optical brightener stain, the organism is missed. Always run a positive control slide with the modified stain.',
    trapBullets: [
      'Microsporidia are obligate intracellular spore-forming organisms now classified with the fungi, although they are still tested in the parasitology section.',
      'Stain a thin smear. Thick smears trap stain and make everything look pink-red.',
      'Species identification needs electron microscopy or molecular testing, and matters because treatment differs.'
    ],
    interpretationTitle: 'Microsporidia study readout',
    interpretationRows: [
      ['Pink-red oval spores, 1-4 um, some with a stripe; control acceptable', 'Microsporidia spores detected', 'Report per SOP; species requires reference methods'],
      ['Red-staining budding cells of larger size', 'Yeast, not microsporidia', 'Do not report as spores'],
      ['Brightener-positive small ovals only', 'Screen positive', 'Confirm with modified trichrome before reporting']
    ],
    takeaways: [
      'Spores are bacteria-sized, so oil immersion and a special stain are required.',
      'Pink-red oval spores with a belt-like stripe on modified trichrome are the classic finding.',
      'Size and budding separate yeast from microsporidia.'
    ],
    remember: 'Tiny pink-red ovals with a belt stripe on modified trichrome = microsporidia. Routine O&P will miss them.',
    divr: {
      detect: 'Thin smear of stool or other fluid stained with modified trichrome (chromotrope-based) or an optical brightener, read under oil immersion',
      identify: ['Oval spores 1-4 um with pink-red walls', 'Belt-like stripe in some spores', 'No budding'],
      verify: 'Run a positive control with each batch; separate from yeast and bacteria by size, budding, and stripe; confirm brightener screens with modified trichrome',
      report: 'Report as microsporidia spores detected; refer for species identification when clinically needed'
    }
  },
  {
    slug: 'sarcoptes-scabiei-skin-scraping',
    title: 'Sarcoptes scabiei: Mite, Eggs, and Scybala in Skin Scrapings',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original bench-card visuals for reading a skin scraping for scabies: the round eight-legged Sarcoptes scabiei mite, its oval eggs, and brown fecal pellets (scybala).',
    boardTitle: 'Scabies skin scraping: mite, eggs, and scybala',
    boardNote: 'Sarcoptes scabiei is a mite, so the adult has 8 legs. The adult female is about 0.3-0.45 mm, round to oval, with short stubby legs and spines on the back. Eggs are oval and about 0.10-0.15 mm. Scybala are small golden-brown fecal pellets. Finding any one of the three in a scraping confirms scabies. Scrapings are usually mounted in mineral oil and read on low power.',
    ariaLabel: 'Illustrated Sarcoptes scabiei mite with eight short legs beside oval eggs and brown fecal pellets from a skin scraping',
    visualType: 'microscope-sarcoptes',
    tubes: [
      {
        id: 'A',
        label: 'Adult mite',
        name: 'Round body, 8 short legs, dorsal spines',
        colors: { slant: '#f2ecdc', butt: '#b89c6c', base: '#4c3818' },
        note: 'About 0.3-0.45 mm for the adult female. Round, sac-like body with four pairs of short legs, two pairs toward the front and two toward the back. Spines and ridges cover the back. Larvae have only 6 legs.'
      },
      {
        id: 'B',
        label: 'Eggs and scybala',
        name: 'Oval eggs, brown fecal pellets',
        colors: { slant: '#f2ecdc', butt: '#c8ac74', base: '#6c4a14' },
        note: 'Eggs are oval, thin-shelled, and about 0.10-0.15 mm. Scybala are smaller, irregular, golden-brown pellets, often seen in groups. Either one is enough for a positive scraping even when no mite is found.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/sarcoptes-mite-skin-scraping-cdc-dpdx.jpg',
        alt: 'Sarcoptes scabiei mite in a skin scraping stained with lactophenol cotton blue.',
        caption: 'Skin scraping, lactophenol cotton blue. Round body, short stubby legs, no wings and no segmented abdomen - a mite, not an insect.',
        stageLabel: 'Adult mite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/scabies/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/sarcoptes-mite-lactophenol-cdc-dpdx.jpg',
        alt: 'Sarcoptes scabiei mite in a skin scraping stained with lactophenol cotton blue at higher magnification.',
        caption: 'Closer in. One mite in a scraping is a positive; the yield is low, so a negative scraping never rules scabies out.',
        stageLabel: 'Adult mite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/scabies/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/sarcoptes-mite-skin-biopsy-cdc-dpdx.jpg',
        alt: 'Sarcoptes scabiei mite within a burrow in a skin biopsy stained with hematoxylin and eosin.',
        caption: 'Skin biopsy, H&E, with the mite sitting inside its burrow in the stratum corneum. This is how it is found when the scraping was negative.',
        stageLabel: 'Adult mite',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/scabies/index.html'
      }
    ],
    readoutTitle: 'Skin scraping anchors',
    readoutRows: [
      ['Round mite with 8 short legs', 'Sarcoptes scabiei adult', 'Mites are arachnids; insects such as lice have 6 legs'],
      ['Oval thin-shelled eggs in skin debris', 'Scabies eggs', 'Diagnostic even without a mite'],
      ['Golden-brown pellets in clusters', 'Scybala (mite feces)', 'Diagnostic; mineral oil preserves them'],
      ['Elongated worm-like mite', 'Demodex, not Sarcoptes', 'Follicle mite; different clinical meaning'],
      ['Very many mites in thick crusts', 'Crusted (Norwegian) scabies', 'Highly contagious; seen in immunocompromised or debilitated patients']
    ],
    trapTitle: 'A negative scraping does not rule out scabies',
    trapBody: 'In ordinary scabies a patient may carry only a small number of mites, so one scraping can easily miss them. Scrape several fresh burrows, such as the finger webs and wrists, and report a negative result as what it is: no mites, eggs, or scybala seen in the material submitted.',
    trapBullets: [
      'Mineral oil is the usual mounting fluid because it keeps mites alive and moving and does not dissolve scybala. Potassium hydroxide clears skin but dissolves the fecal pellets.',
      'Air bubbles, fibers, and plant material are common look-alikes. Look for legs or a defined eggshell.',
      'Follow contact precautions for suspected crusted scabies specimens per facility policy.'
    ],
    interpretationTitle: 'Scabies scraping readout',
    interpretationRows: [
      ['Mite, eggs, or scybala seen', 'Positive for Sarcoptes scabiei', 'Any one of the three is sufficient'],
      ['Elongated follicle mite only', 'Demodex species', 'Report per SOP; not scabies'],
      ['Skin cells and debris only', 'No mites, eggs, or scybala seen', 'Does not exclude scabies; recollection may be needed']
    ],
    takeaways: [
      'Adult Sarcoptes has a round body and 8 short legs; larvae have 6.',
      'Mites, eggs, or scybala each confirm the diagnosis.',
      'Mineral oil mounts are preferred, and a single negative scraping has limited value.'
    ],
    remember: 'Round 8-legged mite, oval eggs, or brown scybala in a scraping = scabies.',
    divr: {
      detect: 'Skin scraping from fresh burrows mounted in mineral oil, examined at low power',
      identify: ['Adult female about 0.3-0.45 mm, round, 8 short legs, dorsal spines', 'Oval eggs about 0.10-0.15 mm', 'Golden-brown scybala'],
      verify: 'Separate from Demodex by body shape; exclude bubbles and fibers; scrape multiple sites when the first is negative',
      report: 'Report as Sarcoptes scabiei detected, listing mites, eggs, or scybala as seen; follow infection prevention notification policy'
    }
  },
  {
    slug: 'lice-pediculus-phthirus-comparison',
    title: 'Human Lice: Pediculus humanus and Phthirus pubis',
    eyebrow: 'Visual Atlas / Parasitology',
    summary: 'Original comparison visuals for identifying human lice submitted to the lab: the elongated head or body louse, the broad crab louse with enlarged claws, and a nit cemented to a hair shaft.',
    boardTitle: 'Lice: elongated Pediculus, crab-shaped Phthirus, and a nit on hair',
    boardNote: 'Lice are insects, so adults have 6 legs. Pediculus humanus (head and body lice) is elongated, about 2-4 mm, with legs of similar size. Phthirus pubis (crab louse) is shorter and wider, about 1-2 mm, with large claws on the second and third pairs of legs. A nit is an oval egg about 0.8 mm long glued to a hair shaft, with a cap at the free end.',
    ariaLabel: 'Illustrated elongated Pediculus louse, broad crab-shaped Phthirus pubis with large claws, and a nit attached to a hair shaft',
    visualType: 'microscope-lice',
    tubes: [
      {
        id: 'A',
        label: 'Pediculus humanus',
        name: 'Elongated body, 6 similar legs',
        colors: { slant: '#f0ece0', butt: '#a8946c', base: '#44361a' },
        note: 'About 2-4 mm. The body is longer than it is wide, with a distinct head, thorax, and segmented abdomen. All three pairs of legs are similar in size and end in claws. Head lice and body lice look alike; the site of collection separates them.'
      },
      {
        id: 'B',
        label: 'Phthirus pubis',
        name: 'Broad crab shape, enlarged claws',
        colors: { slant: '#f0ece0', butt: '#b09868', base: '#4a3814' },
        note: 'About 1-2 mm. The body is nearly as wide as it is long, which gives the crab appearance. The second and third pairs of legs carry large, heavy claws for gripping coarse hair. Found on pubic hair and sometimes eyelashes.'
      },
      {
        id: 'C',
        label: 'Nit',
        name: 'Oval egg cemented to a hair shaft',
        colors: { slant: '#f0ece0', butt: '#d8cca4', base: '#5c4a20' },
        note: 'An oval egg about 0.8 mm long, attached at an angle to the hair by a cement sheath, with a cap (operculum) at the free end. It does not slide along the hair. Hair casts and dandruff slide off easily.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/parasitology/pediculus-humanus-adult-cdc-dpdx.jpg',
        alt: 'Adult Pediculus humanus capitis louse, elongated with a narrow body and legs of similar size.',
        caption: 'Pediculus: long and narrow, roughly three times as long as wide, with six similar legs. Head and body lice look the same - the site decides which it is.',
        stageLabel: 'Pediculus humanus',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/pediculosis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/phthirus-pubis-female-cdc-dpdx.jpg',
        alt: 'Adult female Phthirus pubis louse, short and broad with large grasping claws on the rear legs.',
        caption: 'Phthirus: short, broad and crab-like, almost as wide as it is long. The back two pairs of legs end in heavy claws built to grip a thick hair.',
        stageLabel: 'Phthirus pubis',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/pthiriasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/phthirus-pubis-on-hair-shaft-cdc-dpdx.jpg',
        alt: 'Three Phthirus pubis specimens gripping a hair shaft.',
        caption: 'Three of them holding a hair. Seen like this the shape difference needs no measuring, and the claws make obvious sense.',
        stageLabel: 'Phthirus pubis',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/pthiriasis/index.html'
      },
      {
        src: '/visual-atlas/photos/parasitology/pediculus-nit-hatching-cdc-dpdx.jpg',
        alt: 'Egg or nit of Pediculus humanus capitis cemented to a hair shaft with a first-instar nymph beginning to hatch.',
        caption: 'A nit cemented to the hair shaft, with the nymph coming out of the lid. Nits within 6 mm of the scalp suggest active infestation; further out they are old.',
        stageLabel: 'Nit',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/pediculosis/index.html'
      }
    ],
    readoutTitle: 'Louse identification anchors',
    readoutRows: [
      ['6 legs, wingless, flattened top to bottom', 'Louse (insect)', 'Mites and ticks have 8 legs as adults'],
      ['Elongated body, legs similar in size', 'Pediculus humanus', 'Head louse or body louse by site'],
      ['Wide body, large claws on legs 2 and 3', 'Phthirus pubis', 'Crab louse'],
      ['Oval capped egg fixed to hair', 'Nit', 'Empty nits remain after hatching'],
      ['Flake that slides freely along the hair', 'Hair cast or dandruff', 'Not a nit']
    ],
    trapTitle: 'Only the body louse is a major disease vector',
    trapBody: 'Students often assign vector status to all lice. The body louse is the one linked to epidemic typhus (Rickettsia prowazekii), trench fever (Bartonella quintana), and louse-borne relapsing fever (Borrelia recurrentis). Head lice and crab lice are mainly a nuisance and a source of itching and secondary infection.',
    trapBullets: [
      'Body lice live and lay eggs in clothing seams and move to the skin to feed, so the specimen may be clothing, not hair.',
      'A nit close to the scalp suggests active infestation; nits far out on the hair may be old and empty.',
      'Use a dissecting microscope or low power. Do not crush the specimen under a coverslip.'
    ],
    interpretationTitle: 'Louse study readout',
    interpretationRows: [
      ['Elongated louse from scalp hair', 'Pediculus humanus capitis', 'Head louse'],
      ['Elongated louse from clothing seams', 'Pediculus humanus humanus', 'Body louse; vector of several bacterial diseases'],
      ['Broad louse with large claws from pubic hair', 'Phthirus pubis', 'Crab louse']
    ],
    takeaways: [
      'Lice have 6 legs; body shape and claw size separate the two genera.',
      'A true nit is cemented to the hair and has a cap.',
      'Body lice are the vectors for epidemic typhus, trench fever, and louse-borne relapsing fever.'
    ],
    remember: 'Long body = Pediculus. Crab body with big claws = Phthirus. Stuck to the hair with a cap = nit.',
    divr: {
      detect: 'Whole arthropod, hair, or clothing fibers examined under a dissecting microscope or low power',
      identify: ['Pediculus: 2-4 mm, elongated, legs similar', 'Phthirus: 1-2 mm, crab shaped, enlarged claws on legs 2 and 3', 'Nit: about 0.8 mm, operculated, cemented to hair'],
      verify: 'Confirm 6 legs to exclude mites and ticks; test whether a suspected nit slides on the hair',
      report: 'Report genus and species per SOP with the stage seen, for example adult louse or nits'
    }
  },
  {
    slug: 'pneumocystis-jirovecii-gms',
    title: 'Pneumocystis jirovecii: Cysts on GMS and Trophic Forms on Giemsa',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visuals for recognizing Pneumocystis jirovecii in respiratory specimens: cup-shaped and crescent cysts on silver stain, and clusters of trophic forms in foamy material on Giemsa.',
    boardTitle: 'Pneumocystis jirovecii: silver-stained cysts and Giemsa-stained clusters',
    boardNote: 'Pneumocystis jirovecii is a fungus that cannot be grown in routine culture, so diagnosis depends on stains, immunofluorescence, or molecular testing of respiratory specimens such as bronchoalveolar lavage or induced sputum. On Gomori methenamine silver (GMS), cysts are about 4-7 um, round, cup shaped, or crescent shaped, and do not bud. Giemsa-type stains do not stain the cyst wall but show the small trophic forms and intracystic bodies.',
    ariaLabel: 'Illustrated Pneumocystis jirovecii cysts on silver stain showing round, cup-shaped and crescent forms, beside a foamy cluster of trophic forms on Giemsa stain',
    visualType: 'mycology-pneumocystis',
    tubes: [
      {
        id: 'A',
        label: 'GMS cysts',
        name: 'Round, cup, and crescent forms, no budding',
        colors: { slant: '#dfeee6', butt: '#3c3c3c', base: '#16302a' },
        note: 'Cysts are about 4-7 um with a dark brown-black wall on a green background. Collapsed cysts look like cups, crescents, or crushed ping-pong balls. Many show a dark comma or parenthesis-shaped thickening inside. They occur in clusters and never bud.'
      },
      {
        id: 'B',
        label: 'Giemsa cluster',
        name: 'Foamy material, small dots, unstained cyst walls',
        colors: { slant: '#ece6f0', butt: '#9a84b8', base: '#3c2460' },
        note: 'Giemsa or a rapid Giemsa-type stain shows clusters of trophic forms about 1-4 um, with small purple nuclei in pale blue cytoplasm, set in foamy material. Cyst walls do not stain and appear as clear circles containing up to 8 intracystic bodies.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/pneumocystis-cysts-gms-cdc-dpdx.jpg',
        alt: 'Lung tissue stained with methenamine silver, with Pneumocystis jirovecii cyst walls appearing black against pink alveolar exudate.',
        caption: 'Methenamine silver turns the cyst wall black and leaves everything else pink. Look for round, cup-shaped and crescent outlines, some collapsed - and never a bud, because this organism does not bud.',
        stageLabel: 'GMS cysts',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/pneumocystis/index.html'
      },
      {
        src: '/visual-atlas/photos/mycology/pneumocystis-cysts-gms-field-cdc-dpdx.jpg',
        alt: 'A second methenamine silver stained lung section with Pneumocystis jirovecii cysts filling the alveolar spaces.',
        caption: 'A wider field. The cysts sit inside the frothy alveolar exudate rather than in the tissue itself, which is where to look first on a low-power scan.',
        stageLabel: 'GMS cysts',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/pneumocystis/index.html'
      },
      {
        src: '/visual-atlas/photos/mycology/pneumocystis-trophozoites-bal-giemsa-cdc-dpdx.jpg',
        alt: 'Giemsa-stained bronchoalveolar lavage from an AIDS patient, with arrows published by the source marking Pneumocystis jirovecii trophozoites in foamy exudate.',
        caption: 'The arrows are the source\'s own. Giemsa stains the trophozoite nuclei as small dots inside a foamy mass and leaves the cyst wall unstained, so there is nothing with an outline to find - which is exactly why CDC marked them.',
        stageLabel: 'Giemsa cluster',
        credit: 'Source: CDC / DPDx',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://www.cdc.gov/dpdx/pneumocystis/index.html'
      }
    ],
    readoutTitle: 'Stain anchors',
    readoutRows: [
      ['Cup or crescent black cysts on GMS', 'Pneumocystis jirovecii cysts', 'Collapsed cyst shapes are the classic picture'],
      ['No budding', 'Pneumocystis, not a yeast', 'Histoplasma and Candida bud'],
      ['Foamy clusters on Giemsa', 'Trophic forms and intracystic bodies', 'The cyst wall itself is unstained'],
      ['Apple-green cysts with fluorescent antibody', 'Direct fluorescent antibody positive', 'More sensitive than GMS or Giemsa'],
      ['Positive PCR, negative stain', 'Detected at low level', 'Infection versus colonization needs clinical judgment']
    ],
    trapTitle: 'Small yeasts can be mistaken for Pneumocystis',
    trapBody: 'Histoplasma capsulatum and small Candida cells are in the same size range on GMS. Look for budding, which Pneumocystis never shows, and for the cup and crescent shapes and internal comma-like thickening that yeasts lack. Overstained red cells can also mimic cysts.',
    trapBullets: [
      'Bronchoalveolar lavage has a higher yield than induced sputum; expectorated sputum is a poor specimen.',
      'Pneumocystis was once classified as a protozoan. The human species is P. jirovecii; P. carinii refers to the species in rats.',
      'Run a positive control with every GMS and fluorescent antibody batch, and read the control first.'
    ],
    interpretationTitle: 'Pneumocystis study readout',
    interpretationRows: [
      ['Clustered non-budding cysts, cup and crescent forms on GMS', 'Pneumocystis jirovecii detected', 'Report per SOP; this is a significant result in an immunocompromised patient'],
      ['Budding oval cells of similar size', 'Yeast, not Pneumocystis', 'Consider Histoplasma or Candida; correlate with culture and antigen tests'],
      ['No cysts in an adequate lavage specimen', 'No Pneumocystis seen', 'A negative stain does not exclude infection; PCR may be requested']
    ],
    takeaways: [
      'Pneumocystis is a fungus that is not recovered in routine culture.',
      'GMS stains the cyst wall; Giemsa stains the trophic forms and intracystic bodies.',
      'No budding plus cup and crescent shapes separates it from small yeasts.'
    ],
    remember: 'Cup-shaped, non-budding black cysts on GMS in a lavage = Pneumocystis jirovecii.',
    divr: {
      detect: 'Bronchoalveolar lavage or induced sputum; GMS, Giemsa-type stain, calcofluor white, direct fluorescent antibody, or PCR',
      identify: ['GMS: 4-7 um round, cup, or crescent cysts in clusters, no budding', 'Giemsa: trophic forms 1-4 um in foamy material; up to 8 intracystic bodies', 'Fluorescent antibody: apple-green cysts'],
      verify: 'Read the positive control first; exclude small budding yeasts and overstained red cells',
      report: 'Report as Pneumocystis jirovecii detected or not detected by the method used, per lab SOP'
    }
  },
  {
    slug: 'candida-cornmeal-agar-morphology',
    title: 'Candida on Cornmeal Agar: Species Morphology Comparison',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original comparison visuals for reading yeast morphology on cornmeal agar with Tween 80: Candida albicans chlamydospores, Candida tropicalis blastoconidia along long pseudohyphae, Candida parapsilosis fine curved pseudohyphae, and Candida glabrata with yeast cells only.',
    boardTitle: 'Cornmeal agar (Dalmau) morphology: four Candida patterns',
    boardNote: 'The yeast is streaked and cut into cornmeal agar with Tween 80, covered with a coverslip, incubated at room temperature for 48-72 hours, and read through the coverslip on low and high dry power. Look for three things in order: are there pseudohyphae, where do the blastoconidia sit, and are there chlamydospores. Morphology supports identification but is confirmed by biochemical or proteomic methods.',
    ariaLabel: 'Illustrated cornmeal agar morphology of Candida albicans with terminal chlamydospores, Candida tropicalis, Candida parapsilosis, and Candida glabrata yeast cells without pseudohyphae',
    visualType: 'mycology-candida-cornmeal',
    tubes: [
      {
        id: 'A',
        label: 'C. albicans',
        name: 'Terminal chlamydospores, clustered blastoconidia',
        colors: { slant: '#eef2e6', butt: '#8aa080', base: '#2c4830' },
        note: 'Pseudohyphae and true hyphae with dense round clusters of blastoconidia at the septa, plus large, round, thick-walled chlamydospores at the tips. Chlamydospores are the key finding. Candida dubliniensis also forms them and is germ tube positive.'
      },
      {
        id: 'B',
        label: 'C. tropicalis',
        name: 'Long pseudohyphae, sparse blastoconidia',
        colors: { slant: '#eef2e6', butt: '#8aa080', base: '#2c4830' },
        note: 'Abundant long pseudohyphae with blastoconidia placed singly or in small groups anywhere along them, not in tight clusters. No chlamydospores in the usual picture.'
      },
      {
        id: 'C',
        label: 'C. parapsilosis',
        name: 'Fine, short, curved pseudohyphae',
        colors: { slant: '#eef2e6', butt: '#8aa080', base: '#2c4830' },
        note: 'Thin, short, curved pseudohyphae that branch off the streak line, often described as sagebrush or spider-like. Occasional large, wide pseudohyphal cells called giant cells may be present.'
      },
      {
        id: 'D',
        label: 'C. glabrata',
        name: 'Small yeast cells only, no pseudohyphae',
        colors: { slant: '#eef2e6', butt: '#8aa080', base: '#2c4830' },
        note: 'Small oval budding yeast cells, about 2-4 um, with no pseudohyphae and no chlamydospores. Now also published as Nakaseomyces glabratus. Cryptococcus also lacks pseudohyphae but has larger round cells and is urease positive.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/candida-albicans-chlamydospores-cornmeal-cdc-phil.jpg',
        alt: 'Candida albicans on cornmeal agar at 475x with round thick-walled chlamydospores along the pseudohyphae and clusters of blastoconidia.',
        caption: 'Cornmeal agar at 475x. The large round thick-walled bodies at the ends of the pseudohyphae are chlamydospores, and clusters of small blastoconidia sit at the joints. Only C. albicans and C. dubliniensis make these.',
        stageLabel: 'C. albicans',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26603'
      },
      {
        src: '/visual-atlas/photos/mycology/candida-tropicalis-cornmeal-cdc-phil.jpg',
        alt: 'Candida tropicalis on cornmeal Tween 80 agar with long pseudohyphae bearing sparse blastoconidia.',
        caption: 'Long branching pseudohyphae running across the field with blastoconidia scattered singly or in small groups rather than in tight clusters. No chlamydospores anywhere.',
        stageLabel: 'C. tropicalis',
        credit: 'Source: CDC / PHIL - Dr. Hilliard F. Hardin',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=23607'
      },
      {
        src: '/visual-atlas/photos/mycology/candida-parapsilosis-cornmeal-cdc-phil.jpg',
        alt: 'Candida parapsilosis on cornmeal Tween 80 agar, with fine pseudohyphae projecting from two microcolonies and blastoconidia along their length.',
        caption: 'Two microcolonies with fine pseudohyphae spraying out from the edge, curved and short. Compare the delicacy against the C. tropicalis frame: same structure, very different build.',
        stageLabel: 'C. parapsilosis',
        credit: 'Source: CDC / PHIL - Dr. Hilliard F. Hardin',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24274'
      }
    ],
    readoutTitle: 'Cornmeal agar anchors',
    readoutRows: [
      ['Terminal thick-walled chlamydospores', 'C. albicans or C. dubliniensis', 'Pair with a germ tube test'],
      ['Blastoconidia in tight clusters at septa', 'C. albicans pattern', 'Looks like grape bunches at regular intervals'],
      ['Blastoconidia scattered singly along long pseudohyphae', 'C. tropicalis pattern', 'No chlamydospores'],
      ['Fine curved pseudohyphae, giant cells', 'C. parapsilosis pattern', 'Sagebrush or spider-like growth'],
      ['Small yeast only, no pseudohyphae', 'C. glabrata pattern', 'Rule out Cryptococcus with urease']
    ],
    trapTitle: 'Candida tropicalis can give a false germ tube',
    trapBody: 'In the germ tube test, C. tropicalis may form early pseudohyphae that are pinched at the point where they leave the mother cell. A true germ tube from C. albicans has parallel sides and no constriction at its origin. Reading the constriction correctly prevents a wrong C. albicans call, and cornmeal morphology backs it up.',
    trapBullets: [
      'Incubate cornmeal agar at room temperature, about 25-30 C. Chlamydospore production is poor at 35-37 C.',
      'Candida krusei (Pichia kudriavzevii) shows elongated cells in a crossed-matchstick or tree-like arrangement and is intrinsically resistant to fluconazole.',
      'Morphology is supporting evidence. Report the species from your lab\'s validated identification method.'
    ],
    interpretationTitle: 'Cornmeal morphology study readout',
    interpretationRows: [
      ['Chlamydospores present, germ tube positive', 'Candida albicans (or C. dubliniensis)', 'Most labs report C. albicans by rapid tests and confirm when needed'],
      ['Pseudohyphae present, no chlamydospores', 'Non-albicans Candida', 'Read blastoconidia arrangement and continue identification'],
      ['Yeast cells only', 'C. glabrata, Cryptococcus, or another non-filamenting yeast', 'Urease and further testing separate them']
    ],
    takeaways: [
      'Read cornmeal agar in order: pseudohyphae, blastoconidia arrangement, chlamydospores.',
      'Chlamydospores point to C. albicans; yeast cells alone point to C. glabrata.',
      'A true germ tube has no constriction at its origin.'
    ],
    remember: 'Chlamydospores = C. albicans. No pseudohyphae at all = think C. glabrata.',
    divr: {
      detect: 'Yeast isolate cut into cornmeal agar with Tween 80 under a coverslip (Dalmau method), 25-30 C for 48-72 hours',
      identify: ['C. albicans: chlamydospores and clustered blastoconidia', 'C. tropicalis: long pseudohyphae with sparse blastoconidia', 'C. parapsilosis: fine curved pseudohyphae; C. glabrata: yeast only'],
      verify: 'Correlate with germ tube, urease, and the lab\'s validated identification system; include a known C. albicans control',
      report: 'Report species from the validated identification method; cornmeal morphology is supporting evidence'
    }
  },
  {
    slug: 'malassezia-furfur-koh',
    title: 'Malassezia furfur: Spaghetti and Meatballs on KOH',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visuals for recognizing Malassezia in skin scrapings and culture: short curved hyphae with clusters of round yeast cells on a KOH preparation, and small bottle-shaped yeast with a collarette.',
    boardTitle: 'Malassezia: short hyphae with round yeast clusters, and bottle-shaped budding cells',
    boardNote: 'Malassezia is a lipid-loving yeast that lives on normal skin and causes pityriasis (tinea) versicolor. In skin scales cleared with KOH, the classic pattern is short, curved hyphae mixed with clusters of round yeast cells, described as spaghetti and meatballs. In culture the yeast is small, about 3-8 um, and bottle shaped, budding from one end on a broad base with a small collar. Most species need added lipid to grow.',
    ariaLabel: 'Illustrated Malassezia skin scraping with short curved hyphae and clusters of round yeast, beside bottle-shaped budding yeast cells with collarettes',
    visualType: 'mycology-malassezia',
    tubes: [
      {
        id: 'A',
        label: 'KOH skin scales',
        name: 'Short curved hyphae plus round yeast clusters',
        colors: { slant: '#eef0e8', butt: '#94a47c', base: '#30421c' },
        note: 'Short, stubby, curved hyphae lie among grape-like clusters of round, thick-walled yeast cells. Both forms together make the diagnosis from a direct preparation. Calcofluor white makes the pattern easier to see.'
      },
      {
        id: 'B',
        label: 'Yeast from culture',
        name: 'Bottle shape, single broad-based bud, collarette',
        colors: { slant: '#eef0e8', butt: '#94a47c', base: '#30421c' },
        note: 'Small yeast cells about 3-8 um. Each buds repeatedly from the same end through a broad base, leaving a small collar, so the cell looks like a bottle or bowling pin. No pseudohyphae are formed in routine culture.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/malassezia-yeast-hyphae-lpcb-cdc-phil.jpg',
        alt: 'Lactophenol cotton blue stained skin scraping at 970x from a case of tinea versicolor, with clusters of round Malassezia yeast cells and short pseudohyphal elements among debris.',
        caption: 'A skin scraping at 970x. Round yeast cells in clusters with short curved hyphal pieces scattered between them - the spaghetti and meatballs pattern. Both elements together make the call; neither alone does.',
        stageLabel: 'KOH skin scales',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24943'
      }
    ],
    readoutTitle: 'Malassezia anchors',
    readoutRows: [
      ['Short hyphae plus round yeast clusters in skin scales', 'Malassezia, pityriasis versicolor pattern', 'Direct exam is usually enough; culture is rarely needed'],
      ['Bottle-shaped yeast with a collarette', 'Malassezia yeast form', 'Budding from one pole on a broad base'],
      ['No growth on routine fungal media', 'Lipid requirement not met', 'Overlay the agar with sterile olive oil'],
      ['Yeast in a blood culture from an infant on lipid infusion', 'Consider Malassezia', 'Subculture needs lipid supplementation'],
      ['Yellow-gold fluorescence of skin under a Wood lamp', 'Supports pityriasis versicolor', 'A clinical clue, not a lab identification']
    ],
    trapTitle: 'A lipid-dependent yeast will not grow on a plain plate',
    trapBody: 'When yeast is seen in a smear but routine subcultures show no growth, think about a lipid requirement before calling it nonviable. Overlaying Sabouraud agar with a thin layer of sterile olive oil supplies the long-chain fatty acids most Malassezia species need.',
    trapBullets: [
      'Malassezia pachydermatis is the exception and grows without added lipid.',
      'Catheter-related bloodstream infection occurs mainly in patients, often neonates, receiving intravenous lipid nutrition.',
      'The hyphae are short and fragmented. Long branching septate hyphae in skin scales suggest a dermatophyte instead.'
    ],
    interpretationTitle: 'Malassezia study readout',
    interpretationRows: [
      ['Short hyphae and yeast clusters on KOH of skin scales', 'Consistent with Malassezia', 'Report the direct exam finding per SOP'],
      ['Long branching septate hyphae, no yeast clusters', 'Dermatophyte pattern', 'Culture on dermatophyte media'],
      ['Small bottle-shaped yeast growing only with oil overlay', 'Lipid-dependent Malassezia', 'Report per the lab\'s identification method']
    ],
    takeaways: [
      'Spaghetti and meatballs on KOH is the classic direct exam picture.',
      'The yeast is bottle shaped with a collarette and a broad-based bud.',
      'Add lipid, such as an olive oil overlay, when culture is required.'
    ],
    remember: 'Short hyphae + round yeast clusters on KOH = Malassezia. Needs lipid to grow.',
    divr: {
      detect: 'Skin scrapings or tape preparation cleared with KOH, with or without calcofluor white; blood culture in patients on lipid infusions',
      identify: ['Short curved hyphae with clusters of round yeast in skin scales', 'Culture: 3-8 um bottle-shaped yeast, unipolar broad-based budding, collarette', 'Growth depends on added lipid for most species'],
      verify: 'Separate from dermatophytes by hyphal length and the presence of yeast clusters; confirm lipid dependence with an oil overlay',
      report: 'Report direct exam findings as consistent with Malassezia; culture identification per lab method'
    }
  },
  {
    slug: 'mucorales-genus-comparison',
    title: 'Mucorales Comparison: Rhizopus, Mucor, and Lichtheimia',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original comparison visuals for separating the common Mucorales genera in culture by one feature students can see on a tease or tape preparation: whether rhizoids are present and where they sit.',
    boardTitle: 'Mucorales genera: find the rhizoids, then find the sporangiophore',
    boardNote: 'All three genera have broad, ribbon-like hyphae with few septa and grow fast, filling the plate with cottony growth. The genus comes from the rhizoids. Rhizopus: rhizoids directly at the base of the sporangiophores (nodal). Mucor: no rhizoids. Lichtheimia, formerly Absidia: rhizoids on the stolon between the sporangiophores (internodal), with pear-shaped sporangia sitting on a funnel-shaped apophysis. Handle mold cultures in a biological safety cabinet.',
    ariaLabel: 'Illustrated comparison of Rhizopus with nodal rhizoids, Mucor without rhizoids, and Lichtheimia with internodal rhizoids and pear-shaped sporangia',
    visualType: 'mycology-mucorales-comparison',
    tubes: [
      {
        id: 'A',
        label: 'Rhizopus',
        name: 'Rhizoids directly below sporangiophores',
        colors: { slant: '#e6eef0', butt: '#5c6c64', base: '#1f3f3b' },
        note: 'Unbranched sporangiophores rise in groups from a point on the stolon, and root-like rhizoids grow from the same point. Sporangia are large and round. After the sporangium breaks, the columella collapses into an umbrella shape.'
      },
      {
        id: 'B',
        label: 'Mucor',
        name: 'No rhizoids',
        colors: { slant: '#e6eef0', butt: '#5c6c64', base: '#1f3f3b' },
        note: 'Sporangiophores arise singly or branch, and no rhizoids are found after a careful search. Sporangia are round. A small collar may remain at the base of the columella when the sporangial wall dissolves.'
      },
      {
        id: 'C',
        label: 'Lichtheimia',
        name: 'Rhizoids between sporangiophores, pear-shaped sporangium',
        colors: { slant: '#e6eef0', butt: '#5c6c64', base: '#1f3f3b' },
        note: 'Branched sporangiophores arise from the stolon between the rhizoids, not above them. The sporangium is smaller and pear shaped because it sits on a funnel-shaped swelling called the apophysis.'
      }
    ],
    readoutTitle: 'Genus anchors',
    readoutRows: [
      ['Rhizoids at the base of the sporangiophore', 'Rhizopus', 'Nodal rhizoids'],
      ['No rhizoids anywhere', 'Mucor', 'Search several fields before deciding'],
      ['Rhizoids between sporangiophores', 'Lichtheimia', 'Internodal rhizoids'],
      ['Pear-shaped sporangium with funnel-shaped apophysis', 'Lichtheimia', 'Rhizopus and Mucor sporangia are round'],
      ['Broad ribbon-like hyphae with few septa', 'Mucorales as a group', 'Shared by all three; not genus specific']
    ],
    trapTitle: 'Rhizoids are easy to tear off',
    trapBody: 'A rough tease preparation can separate sporangiophores from their rhizoids and make Rhizopus look like Mucor. Use a gentle tape preparation or a slide culture where permitted, and look near the agar surface where rhizoids anchor. Call Mucor only after a real search.',
    trapBullets: [
      'Grinding tissue can destroy these fragile, sparsely septate hyphae and give a false-negative culture. Mince tissue instead.',
      'These molds grow rapidly and may lift the plate lid, which is why they are nicknamed lid lifters.',
      'Genus-level names are changing with molecular work. Report according to your lab\'s validated method.'
    ],
    interpretationTitle: 'Mucorales genus study readout',
    interpretationRows: [
      ['Nodal rhizoids, round sporangia, unbranched sporangiophores', 'Rhizopus species', 'Most common agent of mucormycosis'],
      ['No rhizoids, round sporangia', 'Mucor species', 'Confirm absence in several fields'],
      ['Internodal rhizoids, pear-shaped sporangia with apophysis', 'Lichtheimia species', 'Formerly Absidia']
    ],
    takeaways: [
      'Hyphae tell you it is a Mucorales mold; rhizoids tell you the genus.',
      'Nodal = Rhizopus, none = Mucor, internodal = Lichtheimia.',
      'Mince, do not grind, tissue submitted for suspected mucormycosis.'
    ],
    remember: 'Rhizoids under the stalk = Rhizopus. None = Mucor. Between the stalks = Lichtheimia.',
    divr: {
      detect: 'Rapidly growing cottony mold; tape or tease preparation in lactophenol cotton blue, prepared in a biological safety cabinet',
      identify: ['Rhizopus: nodal rhizoids, unbranched sporangiophores, round sporangia', 'Mucor: no rhizoids', 'Lichtheimia: internodal rhizoids, pear-shaped sporangia with apophysis'],
      verify: 'Search several fields near the agar surface for rhizoids before calling Mucor; correlate with the lab\'s validated identification method',
      report: 'Report genus per SOP; notify promptly when a Mucorales mold is recovered from tissue or a sterile site'
    }
  },
  {
    slug: 'arthroconidia-comparison-geotrichum-coccidioides-trichosporon',
    title: 'Arthroconidia Comparison: Coccidioides, Geotrichum, and Trichosporon',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original comparison visuals for three fungi that form arthroconidia: Coccidioides with alternating barrel-shaped cells, Geotrichum with consecutive rectangular cells, and Trichosporon with arthroconidia plus budding blastoconidia.',
    boardTitle: 'Arthroconidia: alternating, consecutive, or mixed with budding cells',
    boardNote: 'Arthroconidia form when a hypha breaks into individual cells. Three patterns matter. Coccidioides: barrel-shaped arthroconidia alternate with empty cells. Geotrichum: rectangular arthroconidia in a continuous row with no empty cells between them, and no budding cells. Trichosporon: rectangular arthroconidia together with budding blastoconidia. A white mold with alternating arthroconidia is treated as Coccidioides until excluded and is never set up as a slide culture.',
    ariaLabel: 'Illustrated comparison of Coccidioides alternating barrel-shaped arthroconidia, Geotrichum consecutive rectangular arthroconidia, and Trichosporon arthroconidia with blastoconidia',
    visualType: 'mycology-arthroconidia-comparison',
    tubes: [
      {
        id: 'A',
        label: 'Coccidioides',
        name: 'Alternating barrel-shaped arthroconidia',
        colors: { slant: '#eef0e6', butt: '#a09868', base: '#3c3814' },
        note: 'Thick-walled, barrel-shaped arthroconidia alternate with thin, empty disjunctor cells. When the chain breaks, pieces of the empty cell wall stay attached to each end. These arthroconidia are highly infectious by inhalation.'
      },
      {
        id: 'B',
        label: 'Geotrichum',
        name: 'Consecutive rectangular arthroconidia, no buds',
        colors: { slant: '#eef0e6', butt: '#98a080', base: '#2c4020' },
        note: 'Hyphae break into rectangular arthroconidia one after another with no empty cells between. A germ tube growing from one corner gives a hockey-stick shape. No blastoconidia are formed. Urease negative.'
      },
      {
        id: 'C',
        label: 'Trichosporon',
        name: 'Arthroconidia plus blastoconidia',
        colors: { slant: '#eef0e6', butt: '#98a080', base: '#2c4020' },
        note: 'Rectangular arthroconidia are present together with budding blastoconidia, and pseudohyphae may be seen. The mixture separates it from Geotrichum. Urease positive.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/coccidioides-barrel-arthroconidia-cdc-phil.jpg',
        alt: 'Coccidioides immitis at 500x with chains of barrel-shaped arthroconidia separated by collapsed empty cells.',
        caption: 'Barrel-shaped, and crucially alternating: every other cell has collapsed and emptied, leaving gaps along the chain. That alternation is unique here, and this is the one of the three that is a biosafety emergency.',
        stageLabel: 'Coccidioides',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=29018'
      },
      {
        src: '/visual-atlas/photos/mycology/geotrichum-rectangular-arthroconidia-cdc-phil.jpg',
        alt: 'Geotrichum candidum at 970x with hyphae fragmenting into chains of unicellular rectangular arthroconidia.',
        caption: 'Rectangular and consecutive - every cell in the chain is present, none collapsed, and nothing buds off anywhere. Square corners end to end with no gaps.',
        stageLabel: 'Geotrichum',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=28056'
      },
      {
        src: '/visual-atlas/photos/mycology/trichosporon-rectangular-arthroconidia-cdc-phil.jpg',
        alt: 'Cutaneotrichosporon cutaneum at 1200x with rectangular arthroconidia and blastoconidia on the same hyphae.',
        caption: 'Rectangular arthroconidia like Geotrichum, but look for buds as well - round blastoconidia budding off the same filament. Doing both is what separates it from Geotrichum.',
        stageLabel: 'Trichosporon',
        credit: 'Source: CDC / PHIL - Dr. William Kaplan',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=28129'
      }
    ],
    readoutTitle: 'Arthroconidia anchors',
    readoutRows: [
      ['Alternating arthroconidia with empty cells', 'Coccidioides pattern', 'Stop open-bench work; use the biosafety level required by your lab'],
      ['Consecutive rectangular arthroconidia only', 'Geotrichum', 'Hockey-stick germination from a corner'],
      ['Arthroconidia plus budding cells', 'Trichosporon', 'Urease positive'],
      ['Urease result', 'Trichosporon positive, Geotrichum negative', 'Useful when buds are hard to find'],
      ['White mold, alternating arthroconidia, no travel history given', 'Still handle as possible Coccidioides', 'Malbranchea is a look-alike but is excluded by confirmatory testing']
    ],
    trapTitle: 'Never make a slide culture of a possible Coccidioides',
    trapBody: 'Coccidioides arthroconidia become airborne very easily and cause laboratory-acquired infection. If a white to tan mold shows alternating arthroconidia, seal the plate, move work into the appropriate containment, and confirm by a validated method such as a nucleic acid probe or molecular test. Do not sniff plates or prepare slide cultures.',
    trapBullets: [
      'Malbranchea and some other environmental molds also produce alternating arthroconidia, so morphology alone does not confirm Coccidioides.',
      'In tissue Coccidioides appears as spherules with endospores, not as arthroconidia.',
      'Young cultures may show few arthroconidia. Absence early in growth does not clear the plate.'
    ],
    interpretationTitle: 'Arthroconidia study readout',
    interpretationRows: [
      ['Alternating barrel-shaped arthroconidia in a white mold', 'Presumptive Coccidioides', 'Containment, confirmatory testing, and notification per policy'],
      ['Consecutive arthroconidia, no blastoconidia, urease negative', 'Geotrichum', 'Yeast-like colony; often of limited clinical significance'],
      ['Arthroconidia with blastoconidia, urease positive', 'Trichosporon', 'Can cause invasive infection in immunocompromised patients']
    ],
    takeaways: [
      'Alternating arthroconidia with empty cells between them means think Coccidioides and think safety.',
      'Geotrichum has consecutive arthroconidia and no buds.',
      'Trichosporon has both arthroconidia and blastoconidia and is urease positive.'
    ],
    remember: 'Alternating = Coccidioides. Consecutive only = Geotrichum. Consecutive plus buds = Trichosporon.',
    divr: {
      detect: 'Mold or yeast-like colony; tape or tease preparation made in a biological safety cabinet',
      identify: ['Coccidioides: alternating barrel-shaped arthroconidia with disjunctor cells', 'Geotrichum: consecutive rectangular arthroconidia, no blastoconidia', 'Trichosporon: arthroconidia plus blastoconidia'],
      verify: 'Urease separates Trichosporon from Geotrichum; confirm suspected Coccidioides with a validated probe or molecular method under proper containment',
      report: 'Report per SOP; suspected Coccidioides triggers safety and notification procedures'
    }
  },
  {
    slug: 'tissue-yeast-size-comparison',
    title: 'Yeast Forms in Tissue: Size and Budding Comparison',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original comparison visuals for the systemic fungi as they appear in tissue and body fluids: small intracellular Histoplasma, encapsulated Cryptococcus, broad-based budding Blastomyces, and the large Coccidioides spherule.',
    boardTitle: 'Tissue forms compared: size first, then how the cell buds',
    boardNote: 'In a direct smear or tissue section, two questions separate most systemic fungi: how big is the cell, and how does it bud. Histoplasma capsulatum: 2-4 um, inside macrophages, narrow-based bud. Cryptococcus: 4-10 um with wide size variation, narrow-based bud, capsule. Blastomyces: 8-15 um, thick wall, one broad-based bud. Coccidioides: spherule about 10-100 um filled with endospores, no budding. Drawings share one scale so the size difference is visible.',
    ariaLabel: 'Illustrated size comparison of Histoplasma yeast inside a macrophage, encapsulated Cryptococcus, broad-based budding Blastomyces, and a Coccidioides spherule with endospores',
    visualType: 'mycology-tissue-yeast-comparison',
    tubes: [
      {
        id: 'A',
        label: 'Histoplasma',
        name: '2-4 um, intracellular, narrow-based bud',
        colors: { slant: '#f0ece8', butt: '#b08898', base: '#4a2440' },
        note: 'Small oval yeast cells packed inside a macrophage. A clear halo around each cell is a staining artifact and not a true capsule. Budding is on a narrow base.'
      },
      {
        id: 'B',
        label: 'Cryptococcus',
        name: '4-10 um, variable size, capsule',
        colors: { slant: '#f0ece8', butt: '#b08898', base: '#4a2440' },
        note: 'Round yeast cells that vary a lot in size within one field. Narrow-based budding. The polysaccharide capsule shows as a clear zone on India ink and stains with mucicarmine.'
      },
      {
        id: 'C',
        label: 'Blastomyces',
        name: '8-15 um, thick wall, broad-based bud',
        colors: { slant: '#f0ece8', butt: '#b08898', base: '#4a2440' },
        note: 'Large round yeast with a thick, double-contoured wall and a single bud attached by a wide base. The bud stays attached until it is nearly the size of the mother cell.'
      },
      {
        id: 'D',
        label: 'Coccidioides',
        name: 'Spherule with endospores, no budding',
        colors: { slant: '#f0ece8', butt: '#b08898', base: '#4a2440' },
        note: 'A thick-walled spherule, commonly 30-60 um and up to about 100 um, filled with endospores 2-5 um across. It does not bud. A ruptured spherule releases endospores that can be mistaken for small yeasts.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/histoplasma-yeasts-in-histiocyte-cdc-phil.jpg',
        alt: 'Gridley-stained tissue smear with macrophages filled with small oval Histoplasma capsulatum yeast cells.',
        caption: 'Smallest, at 2-4 um, and almost always inside a host cell. If you are looking at free yeasts in the open field, you are probably not looking at Histoplasma.',
        stageLabel: 'Histoplasma',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26843'
      },
      {
        src: '/visual-atlas/photos/mycology/cryptococcus-india-ink-capsule-cdc-phil.jpg',
        alt: 'India ink preparation with round Cryptococcus neoformans cells surrounded by clear capsular halos.',
        caption: 'Next up at 4-10 um, and the only one on this card with a capsule. Cell size varies a lot within one field, which none of the others do.',
        stageLabel: 'Cryptococcus',
        credit: 'Source: CDC / PHIL - Sherry A. Brinkman',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24018'
      },
      {
        src: '/visual-atlas/photos/mycology/blastomyces-yeasts-in-pus-cdc-phil.jpg',
        alt: 'Pus specimen with large round thick-walled Blastomyces dermatitidis yeasts, several budding.',
        caption: 'Larger again at 8-15 um, with a wall thick enough to read as a double line and buds joined across a broad neck. Size plus wall thickness plus the broad bud, in that order.',
        stageLabel: 'Blastomyces',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26849'
      },
      {
        src: '/visual-atlas/photos/mycology/coccidioides-single-spherule-cdc-phil.jpg',
        alt: 'A single round thick-walled Coccidioides immitis spherule containing granular endospores.',
        caption: 'Not a yeast at all. A spherule reaches 20-60 um or more and is filled with endospores, and it never buds - so if you cannot find a bud anywhere, stop and measure.',
        stageLabel: 'Coccidioides',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=29013'
      }
    ],
    readoutTitle: 'Tissue form anchors',
    readoutRows: [
      ['2-4 um yeasts inside macrophages', 'Histoplasma capsulatum', 'Bone marrow, blood buffy coat, lung, or lymph node'],
      ['Round yeasts of mixed sizes with a capsule', 'Cryptococcus', 'CSF India ink; cryptococcal antigen is more sensitive'],
      ['Thick-walled yeast with one broad-based bud', 'Blastomyces', 'Figure-eight appearance'],
      ['Large spherule with endospores', 'Coccidioides', 'No budding at any stage'],
      ['Large cell with many narrow-based buds around it', 'Paracoccidioides', 'Mariner\'s wheel; see its bench card']
    ],
    trapTitle: 'Small yeasts are the hardest to separate',
    trapBody: 'Histoplasma, small Candida glabrata cells, released Coccidioides endospores, and Pneumocystis cysts overlap in size. Location and budding do the sorting: Histoplasma is intracellular with a narrow-based bud, Candida glabrata is usually extracellular, endospores come with spherule fragments, and Pneumocystis does not bud.',
    trapBullets: [
      'Talaromyces marneffei is also small and intracellular but divides by a central cross-wall instead of budding.',
      'These tissue forms are the 35-37 C phase. The mold phase at room temperature is the infectious hazard in the lab.',
      'A direct exam gives a presumptive answer. Culture, antigen, or molecular testing confirms it.'
    ],
    interpretationTitle: 'Tissue yeast study readout',
    interpretationRows: [
      ['Small intracellular yeasts, narrow-based budding', 'Consistent with Histoplasma capsulatum', 'Correlate with antigen testing and culture'],
      ['Encapsulated yeasts, variable size', 'Consistent with Cryptococcus', 'Correlate with cryptococcal antigen'],
      ['Broad-based budding yeasts or spherules with endospores', 'Consistent with Blastomyces or Coccidioides', 'Notify per policy; cultures need containment']
    ],
    takeaways: [
      'Size and budding pattern separate the systemic fungi in direct specimens.',
      'Narrow base: Histoplasma and Cryptococcus. Broad base: Blastomyces. No budding: Coccidioides.',
      'Report direct findings as consistent with an organism and confirm by another method.'
    ],
    remember: 'Small and intracellular = Histoplasma. Capsule = Cryptococcus. Broad base = Blastomyces. Spherule = Coccidioides.',
    divr: {
      detect: 'Direct smear or tissue section with calcofluor white, GMS, PAS, Giemsa, or India ink as appropriate for the specimen',
      identify: ['Histoplasma: 2-4 um intracellular yeast', 'Cryptococcus: 4-10 um encapsulated yeast, narrow-based bud', 'Blastomyces: 8-15 um, broad-based bud; Coccidioides: spherule with endospores'],
      verify: 'Measure the cells and confirm the budding pattern; correlate with antigen, culture, or molecular results',
      report: 'Report as yeast forms or spherules consistent with the organism, per lab SOP, pending confirmation'
    }
  },
  {
    slug: 'trichophyton-species-comparison',
    title: 'Trichophyton Comparison: T. rubrum, T. mentagrophytes, T. tonsurans',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original comparison visuals for the three Trichophyton species most often asked about: teardrop microconidia along the hyphae in T. rubrum, grape-like clusters and spiral hyphae in T. mentagrophytes, and microconidia of mixed sizes in T. tonsurans.',
    boardTitle: 'Trichophyton species: read the microconidia',
    boardNote: 'In Trichophyton, microconidia are numerous and macroconidia are few, so the microconidia carry the identification. T. rubrum: teardrop-shaped microconidia placed singly along the sides of the hyphae. T. mentagrophytes: round microconidia in grape-like clusters, with spiral hyphae. T. tonsurans: microconidia of many sizes and shapes, including enlarged balloon forms. Urease and hair perforation tests back up the microscopy.',
    ariaLabel: 'Illustrated comparison of Trichophyton rubrum teardrop microconidia along hyphae, Trichophyton mentagrophytes grape-like clusters with spiral hyphae, and Trichophyton tonsurans variable microconidia',
    visualType: 'mycology-trichophyton-comparison',
    tubes: [
      {
        id: 'A',
        label: 'T. rubrum',
        name: 'Teardrop microconidia along the hyphae',
        colors: { slant: '#f2ece8', butt: '#a88478', base: '#5c2420' },
        note: 'Small teardrop or club-shaped microconidia sit one by one along both sides of the hyphae, often compared to birds on a wire. Macroconidia are rare, thin, and pencil shaped. The colony is white and fluffy with a deep red reverse.'
      },
      {
        id: 'B',
        label: 'T. mentagrophytes',
        name: 'Grape-like clusters, spiral hyphae',
        colors: { slant: '#f2ece8', butt: '#a89878', base: '#4c3a18' },
        note: 'Round microconidia gather in dense grape-like clusters. Coiled spiral hyphae are often present. Macroconidia, when found, are thin-walled and cigar shaped. The colony is commonly powdery to granular.'
      },
      {
        id: 'C',
        label: 'T. tonsurans',
        name: 'Microconidia of mixed size and shape',
        colors: { slant: '#f2ece8', butt: '#a89070', base: '#4c3418' },
        note: 'Microconidia vary within one field: teardrop, club, and large swollen balloon forms, some on short stalks. Growth is improved by thiamine. This species is a leading cause of scalp ringworm with infection inside the hair shaft.'
      }
    ],
    readoutTitle: 'Trichophyton anchors',
    readoutRows: [
      ['Teardrop microconidia singly along hyphae', 'T. rubrum', 'Red reverse supports it'],
      ['Round microconidia in clusters, spiral hyphae', 'T. mentagrophytes', 'Cigar-shaped macroconidia'],
      ['Mixed microconidia with balloon forms', 'T. tonsurans', 'Thiamine improves growth'],
      ['Urease positive within a few days', 'T. mentagrophytes', 'T. rubrum is usually negative or slow'],
      ['Hair perforation test positive', 'T. mentagrophytes', 'T. rubrum is negative']
    ],
    trapTitle: 'Red pigment is not always there',
    trapBody: 'Some T. rubrum isolates make little red pigment on routine Sabouraud agar, and some T. mentagrophytes isolates show a reddish-brown reverse. Subculture to cornmeal dextrose or potato dextrose agar to bring out the red pigment of T. rubrum, and rely on microconidia arrangement, urease, and hair perforation together.',
    trapBullets: [
      'Trichophyton: many microconidia, few smooth thin-walled macroconidia. Microsporum: many rough thick-walled macroconidia. Epidermophyton: club-shaped macroconidia and no microconidia.',
      'Names within the T. mentagrophytes group are being revised. Report according to your lab\'s validated method.',
      'Dermatophytes are slow. Hold cultures for the full time in your SOP before reporting no growth.'
    ],
    interpretationTitle: 'Trichophyton species study readout',
    interpretationRows: [
      ['Teardrop microconidia along hyphae, red reverse, urease negative, hair perforation negative', 'Trichophyton rubrum', 'Common cause of athlete\'s foot and nail infection'],
      ['Clustered round microconidia, spiral hyphae, urease positive, hair perforation positive', 'Trichophyton mentagrophytes complex', 'Report per the lab\'s naming convention'],
      ['Variable microconidia with balloon forms, better growth with thiamine', 'Trichophyton tonsurans', 'Scalp ringworm with infection inside the hair']
    ],
    takeaways: [
      'In Trichophyton, read the microconidia first.',
      'Urease and hair perforation are positive for T. mentagrophytes and negative for T. rubrum.',
      'T. tonsurans shows microconidia of many shapes and benefits from thiamine.'
    ],
    remember: 'Birds on a wire + red reverse = T. rubrum. Grape clusters + spirals + urease positive = T. mentagrophytes.',
    divr: {
      detect: 'Skin, hair, or nail on dermatophyte media at 25-30 C; tape preparation in lactophenol cotton blue',
      identify: ['T. rubrum: teardrop microconidia singly along hyphae, red reverse', 'T. mentagrophytes: clustered round microconidia, spiral hyphae', 'T. tonsurans: variable microconidia, balloon forms'],
      verify: 'Urease and hair perforation tests; pigment on cornmeal dextrose or potato dextrose agar; thiamine response for T. tonsurans',
      report: 'Report species or species complex per the lab\'s validated method'
    }
  },
  {
    slug: 'hair-invasion-ectothrix-endothrix',
    title: 'Dermatophyte Hair Invasion: Ectothrix, Endothrix, and Favus',
    eyebrow: 'Visual Atlas / Mycology',
    summary: 'Original bench-card visuals for reading a KOH preparation of an infected hair: arthroconidia forming a sheath outside the shaft (ectothrix), arthroconidia packed inside the shaft (endothrix), and hyphae with air spaces (favus).',
    boardTitle: 'Hair invasion patterns: outside the shaft, inside the shaft, or hyphae with air spaces',
    boardNote: 'Pluck hairs with the root attached, clear them in KOH, and look at where the fungal elements sit. Ectothrix: arthroconidia coat the outside of the shaft and the cuticle is damaged; typical of Microsporum canis and Microsporum audouinii, which fluoresce yellow-green under a Wood lamp. Endothrix: arthroconidia fill the inside of the shaft and the cuticle stays intact; typical of Trichophyton tonsurans and Trichophyton violaceum, with no fluorescence. Favus: hyphae and air spaces inside the shaft; Trichophyton schoenleinii.',
    ariaLabel: 'Illustrated hair shafts showing ectothrix arthroconidia on the outside, endothrix arthroconidia inside the shaft, and favus-type hyphae with air spaces',
    visualType: 'mycology-hair-invasion',
    tubes: [
      {
        id: 'A',
        label: 'Ectothrix',
        name: 'Arthroconidia sheath outside the shaft',
        colors: { slant: '#f2eee0', butt: '#b89c64', base: '#4c3a14' },
        note: 'Small arthroconidia form a mosaic sheath around the outside of the hair, and the cuticle is broken down. Microsporum canis and M. audouinii give this pattern and fluoresce yellow-green under a Wood lamp. Some Trichophyton species produce a larger-spored ectothrix without that fluorescence.'
      },
      {
        id: 'B',
        label: 'Endothrix',
        name: 'Arthroconidia packed inside the shaft',
        colors: { slant: '#f2eee0', butt: '#b89c64', base: '#4c3a14' },
        note: 'Arthroconidia fill the inside of the hair shaft in chains while the cuticle remains intact. The weakened hair snaps at the scalp surface, leaving black dots. Trichophyton tonsurans and T. violaceum give this pattern. No Wood lamp fluorescence.'
      },
      {
        id: 'C',
        label: 'Favus',
        name: 'Hyphae and air spaces in the shaft',
        colors: { slant: '#f2eee0', butt: '#b89c64', base: '#4c3a14' },
        note: 'Loose hyphae run along the inside of the shaft with air spaces or bubbles where hyphae have broken down. Arthroconidia are few. Caused by Trichophyton schoenleinii, with cup-shaped crusts on the scalp and a dull fluorescence.'
      }
    ],
    photoReferences: [
      {
        src: '/visual-atlas/photos/mycology/hair-ectothrix-microsporum-cdc-phil.jpg',
        alt: 'Methylene blue stained hair shaft with Microsporum canis arthroconidia forming a dense sheath on the outside of the shaft.',
        caption: 'The spores form a sleeve on the outside of the shaft and the shaft itself stays clear. Ectothrix, and in Microsporum infections this is also where the Wood lamp fluorescence comes from.',
        stageLabel: 'Ectothrix',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=26618'
      },
      {
        src: '/visual-atlas/photos/mycology/hair-endothrix-trichophyton-cdc-phil.jpg',
        alt: 'Hair shaft at 475x with Trichophyton arthroconidia packed inside the shaft rather than coating its surface.',
        caption: 'The same question answered the other way at 475x: the spores are inside the shaft, filling it, and the outer surface is bare. Endothrix. The hair breaks at the scalp because the shaft has been hollowed out.',
        stageLabel: 'Endothrix',
        credit: 'Source: CDC / PHIL - Dr. Lucille K. Georg',
        license: 'Public domain (U.S. federal government work)',
        sourceUrl: 'https://phil.cdc.gov/Details.aspx?pid=24385'
      }
    ],
    readoutTitle: 'Hair invasion anchors',
    readoutRows: [
      ['Conidia outside the shaft, cuticle damaged', 'Ectothrix', 'Microsporum canis, M. audouinii, and others'],
      ['Conidia inside the shaft, cuticle intact', 'Endothrix', 'Trichophyton tonsurans, T. violaceum'],
      ['Hyphae and air spaces inside the shaft', 'Favus', 'Trichophyton schoenleinii'],
      ['Yellow-green fluorescence under a Wood lamp', 'Microsporum canis or M. audouinii', 'A negative lamp does not rule out ringworm'],
      ['Black dots at the scalp surface', 'Endothrix infection', 'Hairs break at the follicle opening']
    ],
    trapTitle: 'A negative Wood lamp does not exclude tinea capitis',
    trapBody: 'Trichophyton tonsurans, a leading cause of scalp ringworm, does not fluoresce. If collection relies on the lamp to choose hairs, the infection is missed. Collect broken hairs and scale from the edge of the lesion whether or not anything fluoresces.',
    trapBullets: [
      'Cut hair has no value for this exam. The root end is where invasion is seen.',
      'Give KOH time to clear the hair, with gentle warming if your SOP allows, before reading.',
      'The hair invasion pattern suggests a group of organisms. Culture provides the species.'
    ],
    interpretationTitle: 'Hair invasion study readout',
    interpretationRows: [
      ['Ectothrix pattern, fluorescent hairs', 'Suggests Microsporum canis or M. audouinii', 'Culture confirms'],
      ['Endothrix pattern, no fluorescence', 'Suggests Trichophyton tonsurans or T. violaceum', 'Culture confirms'],
      ['Hyphae with air spaces', 'Favus pattern, Trichophyton schoenleinii', 'Culture confirms']
    ],
    takeaways: [
      'Ectothrix means outside the shaft; endothrix means inside the shaft.',
      'Fluorescence under a Wood lamp points to certain Microsporum species only.',
      'The direct hair exam narrows the list and culture names the species.'
    ],
    remember: 'Outside = ectothrix (Microsporum, fluoresces). Inside = endothrix (T. tonsurans, no fluorescence).',
    divr: {
      detect: 'Plucked hairs with roots, cleared in KOH with or without calcofluor white',
      identify: ['Ectothrix: arthroconidia sheath outside the shaft', 'Endothrix: arthroconidia chains inside the shaft, cuticle intact', 'Favus: hyphae and air spaces inside the shaft'],
      verify: 'Correlate with Wood lamp findings and culture on dermatophyte media',
      report: 'Report fungal elements seen and the invasion pattern per SOP; species from culture'
    }
  }
];
