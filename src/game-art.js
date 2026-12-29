(function (global) {
  // Route early colour swatches and text-only tiles to illustrations in this build.
  // Keep every item ID (and the original files) intact. Remove a line when its art is ready.
  const illustrations = {
    "scenario-avengers-new-york": "roster-hero-avengers",
    "scenario-batman-v-superman": "roster-hero-justice-dawn",
    "scenario-fullmetal-alchemist-finale": "system-encounter-fma-price",
    "source-cover-fullmetal-alchemist": "roster-hero-fullmetal-alchemist",

    // A motif represents the missing portrait, without substituting another hero's face.
    "character-roy-mustang": "skill-flame-breathing-unknown-fire",
    "character-van-hohenheim": "skill-nioh-onmyo-slow-talisman",
    "character-alphonse-elric": "skill-iron-guard",
    "character-riza-hawkeye": "equipment-anti-materiel-rifle",
    "character-scar-ishvalan": "skill-yuji-black-flash-core",
    "character-izumi-curtis": "skill-jjk-divergent-fist",

    "skill-roy-flame-alchemy": "skill-brahma-fire-wheel",
    "skill-alphonse-soul-armor-guard": "skill-soul-anchor",
    "skill-izumi-curtis-counter": "skill-shield-hero-counter-wall",
    "skill-hohenheim-sage-circle": "system-encounter-fma-rescue",
    "skill-scar-deconstruction-array": "skill-curse-drain",
    "skill-riza-sniper-cover": "skill-sniper-line",
    "skill-fma-alkahestry-rebuild": "skill-jjk-reverse-cursed-technique",
    "skill-fma-ground-spike": "skill-shion-hyper-guard",
    "skill-fma-deconstruction-touch": "skill-demolition-charge",
    "skill-fma-flame-burst": "skill-er-blasphemous-flame",
    "skill-fma-transmutation-wall": "skill-albedo-impregnable-wall",

    "enemy-fma-gold-toothed-doctor": "enemy-sakamoto-lab-assassin",
    "enemy-fma-pride-shadow": "enemy-fd-death-shadow",
    "enemy-fma-father-eclipse": "enemy-black-flame-shard",
    "enemy-fma-mannequin-soldier": "enemy-fire-white-clad-raider",
    "enemy-fma-king-bradley": "skill-yanyun-jiefu-blade",
    "enemy-chitauri-gunner": "skill-suppressive-fire",
    "enemy-chitauri-scout": "skill-mark-seven-repulsor-barrage",
    "enemy-chitauri-captain": "skill-focus-fire",
    "enemy-tesseract-portal-core": "system-encounter-avengers-price",
    "enemy-chitauri-leviathan": "enemy-leviathan-core",
    "enemy-loki-scepter": "equipment-azur-glintstone-staff",
    "enemy-armored-batman-duel": "character-bruce-wayne-batman",
    "enemy-lex-luthor-genesis": "skill-player-profiler-weakpoint-mark",
    "enemy-kryptonite-militia": "skill-bvs-kryptonite-gas-grenade",
    "enemy-lexcorp-mercenary": "enemy-liberation-army",
    "enemy-doomsday-abomination": "skill-colossal-transformation-blast",

    "equipment-automail-right-arm": "equipment-rudo-jinki-gloves",
    "equipment-flame-alchemy-gloves": "skill-buddha-lotus-flame",
    "equipment-scar-brother-notes": "equipment-onmyo-talisman-case",
    "equipment-philosopher-stone-shard": "system-encounter-fma-price",
    "equipment-mjolnir-fragment": "skill-avengers-mjolnir-lightning",
    "equipment-hawkeye-quiver": "skill-avengers-hawkeye-trick-arrow",
    "equipment-vibranium-shield": "skill-avengers-shield-throw",
    "equipment-widow-bite-gauntlets": "skill-avengers-widow-bite",
    "equipment-arc-reactor-core": "skill-avengers-repulsor-burst",
    "equipment-batwing-remote": "skill-bvs-batmobile-ram",
    "equipment-armored-batsuit": "character-bruce-wayne-batman",
    "equipment-kryptonite-spear": "skill-batman-kryptonite-trap",
    "equipment-amazonian-shield": "skill-bvs-amazon-sword-break",
    "equipment-shinsengumi-uniform": "skill-gintama-shinsengumi-breach",
    "equipment-hyakka-kunai-belt": "skill-gintama-hyakka-kunai-net",
    "equipment-toya-lake-bokuto": "skill-gintama-wooden-sword-swing",
    "equipment-yato-umbrella": "skill-gintama-yato-umbrella-shot",
    "equipment-shoyo-wooden-tag": "skill-gintama-joy4-rally",
    "equipment-bmw-celestial-tablet": "equipment-adeptus-talisman",
    "equipment-bmw-thunder-flame-seal": "skill-bmw-red-boy-samadhi-fire"
  };

  function path(key) {
    return `./src/assets/generated/${illustrations[key] || key}.webp`;
  }

  // Imported runs can carry either edition's filename. Resolve its key
  // against the artwork and format shipped with the current edition.
  function resolve(src) {
    const match = /^\.\/src\/assets\/generated\/([a-z0-9-]+)\.(?:png|webp)$/i.exec(src);
    return match ? path(match[1]) : src;
  }

  // Some packed sheets retain gutters or the next panel. These are display-only views.
  const frames = new Map();
  function frame(insets, names) {
    for (const key of names.trim().split(/\s+/)) frames.set(key, insets);
  }

  frame("12%", `
    character-hajime-umemiya character-haruka-sakura character-hayato-suo character-maki-oze
    character-rin-okumura character-shiemi-moriyama character-yukio-okumura enemy-blue-exorcist-imp-pack
    enemy-four-knights-arthur-chaos enemy-four-knights-camelot-knight enemy-four-knights-prophecy-hunter
    enemy-mashle-innocent-zero-core enemy-mashle-magia-lupus enemy-mashle-orca-student
    enemy-slime-clayman-awakened enemy-slime-majin-officer enemy-slime-orc-remnant enemy-wind-keel-grunts
    equipment-anti-magic-grimoire equipment-asaemon-execution-blade equipment-black-bull-robe
    equipment-camelot-map equipment-celestial-key-ring equipment-dragon-slayer-scarf equipment-hope-fragment
    equipment-lycagon-mark equipment-slf-vorpal-blades equipment-tanden-elixir-vial
    scenario-blue-exorcist-blue-night scenario-wind-breaker-keel-brawl skill-benimaru-black-flame
    skill-clover-anti-magic-rush skill-clover-mana-zone-guard skill-erza-requip-cleave
    skill-fairy-tail-guild-rush skill-fairy-tail-star-dress-line skill-four-knights-hope-rush
    skill-four-knights-prophecy-guard skill-hells-ninpo-fireline skill-hells-tanden-breath
    skill-lance-gravity-lock skill-lancelot-fairy-shot skill-mash-muscle-burst skill-noelle-sea-dragon
    skill-pencilgon-meta-trap skill-percival-hope-burst skill-rimuru-predator-gluttony
    skill-slf-critical-route skill-slf-meta-map skill-tristan-dual-light skill-yuzuriha-poison-thread
  `);
  frame("19% 7% 2%", `
    roster-hero-my-hero-academia source-cover-my-hero-academia
  `);
  frame("2% 13% 19% 7%", `
    skill-shinra-devil-footprint
  `);
  frame("2% 13% 21% 7%", `
    enemy-blue-exorcist-satan-gate
  `);
  frame("2% 13% 24% 7%", `
    enemy-blue-exorcist-geister skill-rin-blue-flame-draw skill-sakura-street-counter
  `);
  frame("2% 13% 33% 7%", `
    equipment-adolla-link-fragment
  `);
  frame("2% 13% 42% 7%", `
    equipment-bofurin-jacket equipment-kurikara-blade skill-exorcist-seal-circle
  `);
  frame("2% 19% 2% 7%", `
    roster-hero-black-clover
  `);
  frame("2% 7% 19%", `
    enemy-fire-demon-infernal enemy-fire-evangelist-cataclysm enemy-fire-white-clad-raider
    enemy-sakamoto-lab-assassin enemy-sakamoto-order-rogue enemy-sakamoto-slur-network
    equipment-raphtalia-vassal-katana equipment-wrath-shield-core skill-arthur-excalibur-plasma
    skill-filo-spiral-kick skill-sakamoto-shop-counter skill-shield-hero-counter-wall
    skill-shield-hero-wave-break skill-shin-esp-counter
  `);
  frame("2% 7% 21%", `
    enemy-blue-exorcist-possessed-knight skill-yukio-exorcist-shot
  `);
  frame("2% 7% 24%", `
    enemy-wind-keel-captain enemy-wind-shishitoren-vanguard enemy-wind-street-war-boss
    equipment-cream-puff-box equipment-mashle-training-weights skill-dot-explosion-line
    skill-mashle-gravity-feint skill-mashle-muscle-uppercut skill-umemiya-rooftop-command
  `);
  frame("2% 7% 33%", `
    equipment-special-fire-coat skill-fire-force-company-eight-line skill-fire-force-flame-rescue
    skill-maki-fireball-control
  `);
  frame("2% 7% 39%", `
    equipment-great-sage-core equipment-tempest-coat roster-hero-fire-force skill-shion-hyper-guard
    skill-slime-predator-devour skill-slime-tempest-alliance source-cover-fire-force
  `);
  frame("2% 7% 42%", `
    equipment-sakamoto-apron-armor equipment-suo-eye-patch equipment-true-cross-badge skill-lu-drunken-counter
    skill-sakamoto-order-feint skill-shiemi-greenman-heal skill-suo-gentle-feint skill-wind-breaker-brawl-rush
    skill-wind-breaker-protect-line
  `);
  frame("24% 7% 2%", `
    enemy-mha-all-for-one-echo enemy-mha-shigaraki-core enemy-mha-villain-front skill-bakugo-howitzer-impact
    skill-deku-gearshift-smash
  `);
  frame("30% 13% 2% 7%", `
    roster-hero-blue-exorcist
  `);
  frame("30% 7% 2%", `
    source-cover-blue-exorcist
  `);
  frame("33% 7% 2%", `
    roster-hero-slime roster-hero-wind-breaker source-cover-slime source-cover-wind-breaker
  `);
  frame("36% 7% 2%", `
    equipment-one-for-all-ember equipment-ua-hero-comms skill-mha-hero-combo-rush skill-mha-rescue-line-hold
    skill-shoto-phosphor-wall
  `);
  frame("42% 7% 2%", `
    roster-hero-mashle source-cover-mashle
  `);
  frame("45% 7% 2%", `
    roster-hero-sakamoto-days source-cover-sakamoto-days
  `);
  frame("5%", `
    enemy-fr-bullet-farmer enemy-fr-buzzard-spike-cars enemy-fr-immortan-joe-war-party
    enemy-fr-polecat-boarders enemy-fr-war-boy-raiders enemy-pr-kaiju-spawn enemy-pr-knifehead
    enemy-pr-leatherback enemy-pr-otachi enemy-pr-slattern equipment-mistsplitter-reforged
    equipment-omamori-yae equipment-thundering-pulse equipment-vision-shell skill-edgerunners-crew-cover
    skill-edgerunners-icebath-breach skill-edgerunners-sandevistan-slash skill-genshin-inazuma-firework-signal
    skill-genshin-inazuma-iai skill-genshin-inazuma-resistance-plan skill-genshin-inazuma-vision-echo
  `);
  frame("66% 13% 2% 7%", `
    skill-blue-flame-slash
  `);
  frame("66% 7% 2%", `
    equipment-shin-esp-headset skill-sakamoto-family-rule
  `);
  frame("7%", `
    character-ainz-ooal-gown character-arthur-pencilgon character-benimaru-kijin character-cha-hae-in
    character-dot-barrett character-lance-crown character-lu-shaotang character-mash-burnedead
    character-okarun-turbo character-rimuru-tempest character-shalltear-valkyrie character-shinra-kusakabe
    character-shion-ogre character-sunraku-lycagon-mark character-taro-sakamoto enemy-clover-dark-disciple
    enemy-clover-dark-triad-echo enemy-clover-lucifero-gate enemy-dandadan-alien-ghost-fusion
    enemy-dandadan-evil-eye-core enemy-dandadan-turbo-granny-echo enemy-fairy-tail-aldoron-core
    enemy-fairy-tail-dragon-god-echo enemy-fairy-tail-white-mage-cult enemy-frieren-aura-scale
    enemy-frieren-exam-golem enemy-frieren-undead-knight enemy-hells-rien-flower-core
    enemy-hells-soshin-monster enemy-hells-tensen-disciple enemy-kaiju-honju-raid enemy-kaiju-no-10-fortress
    enemy-kaiju-no-9-cell enemy-mashle-magic-police enemy-overlord-jaldabaoth-mask
    enemy-overlord-remedios-order enemy-overlord-wrath-demon enemy-shield-church-knight
    enemy-shield-spirit-tortoise-familiar enemy-shield-wave-apostle enemy-slf-lycagon-night
    enemy-slf-redcap-band enemy-slf-unique-shadow enemy-slime-clayman-doll enemy-solo-ant-king-beru
    enemy-solo-jeju-elite-ant equipment-defense-force-battle-suit equipment-frieren-grimoire
    equipment-momo-spirit-phone equipment-nazarick-ring equipment-number-eight-core-sample
    equipment-staff-of-ainz equipment-stark-axe equipment-turbo-granny-charm roster-hero-dandadan
    roster-hero-four-knights roster-hero-overlord roster-hero-shangri-la-frontier
    scenario-fairy-tail-100-years-quest scenario-mashle-divine-visionary scenario-shield-hero-qten-lo
    scenario-slime-walpurgis-clash scenario-solo-leveling-jeju-raid skill-ainz-fallen-down
    skill-albedo-impregnable-wall skill-asta-demon-slasher skill-dandadan-occult-sprint
    skill-dandadan-psychic-bind skill-fern-rapid-zoltraak skill-frieren-mana-analysis
    skill-frieren-ordinary-shot skill-frieren-zoltraak skill-gabimaru-ninpo-blaze skill-igris-knight-charge
    skill-jiji-evil-eye-break skill-kafka-kaiju-core-smash skill-kaiju-defense-force-volley
    skill-kaiju-suit-release skill-kikoru-axe-weapon-release skill-lucy-star-dress
    skill-mina-heavy-cannon-line skill-momo-psychokinesis-crush skill-naofumi-wrath-shield
    skill-natsu-fire-dragon-king skill-okarun-turbo-full-throttle skill-overlord-guardian-command
    skill-overlord-super-tier-seal skill-psyger-zero-heavy-cleave skill-raphtalia-illusion-blade
    skill-sagiri-execution-draw skill-shalltear-blood-lance skill-solo-hunter-raid-command
    skill-stark-axe-cleave skill-sunraku-critical-dodge skill-yuno-spirit-storm source-cover-four-knights
    source-cover-shield-hero source-cover-solo-leveling
  `);

  function framing(src) {
    const key = src.split("/").pop().replace(/\.(?:png|webp)$/i, "");
    const inset = /^(character|skill)-player-/.test(key) ? "3%" : frames.get(key);
    return inset ? ` style="object-view-box:inset(${inset})"` : "";
  }

  global.MainGodArt = { path, resolve, illustrations, framing, frames };
})(globalThis);
