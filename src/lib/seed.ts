import type Database from "better-sqlite3";
import bcrypt from "bcryptjs";

export function seedDatabase(db: Database.Database): void {
  const roleCount = db.prepare("SELECT COUNT(*) as c FROM roles").get() as { c: number };
  if (roleCount.c > 0) return;

  // 1. Roles
  db.prepare(
    `INSERT INTO roles (name, description, permissions_json) VALUES (?, ?, ?)`
  ).run("admin", "Full system administrator", JSON.stringify(["*"]));
  db.prepare(
    `INSERT INTO roles (name, description, permissions_json) VALUES (?, ?, ?)`
  ).run(
    "reporter",
    "News reporter with article creation and own-article editing rights",
    JSON.stringify(["create_news", "edit_own_news", "upload_media", "view_categories"])
  );

  const adminRole = db.prepare("SELECT id FROM roles WHERE name = 'admin'").get() as { id: number };
  const reporterRole = db.prepare("SELECT id FROM roles WHERE name = 'reporter'").get() as { id: number };

  // 2. Admin User
  const adminEmail = process.env.ADMIN_EMAIL || "admin@sikkolexpress.in";
  const adminPassword = process.env.ADMIN_PASSWORD || "SikkolAdmin@2026";
  const passwordHash = bcrypt.hashSync(adminPassword, 10);

  db.prepare(
    `INSERT INTO users (name, email, password_hash, role_id, is_active) VALUES (?, ?, ?, ?, 1)`
  ).run("Sikkol Admin", adminEmail, passwordHash, adminRole.id);

  // 3. Reporters (linked to users)
  const reporterPassHash = bcrypt.hashSync("Reporter@2026", 10);
  const deskUser = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role_id, is_active) VALUES (?, ?, ?, ?, 1)`
    )
    .run("Sikkol Express Desk", "desk@sikkolexpress.in", reporterPassHash, reporterRole.id);

  const r1 = db
    .prepare(
      `INSERT INTO reporters (user_id, name, email, phone, bio, profile_image, assigned_categories, permissions, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      Number(deskUser.lastInsertRowid),
      "Sikkol Express Desk",
      "desk@sikkolexpress.in",
      "9082645922",
      "Srikakulam & Andhra Pradesh Editorial Desk",
      "/images/sikkol-logo.svg",
      JSON.stringify(["politics", "crime", "agriculture", "weather", "jobs", "sports"]),
      JSON.stringify(["create_news", "edit_own_news", "publish_news"]),
    );

  const reporterId = Number(r1.lastInsertRowid);

  // 4. Categories (6 main categories from Scope of Work & screenshots)
  const categories = [
    {
      name: "Politics",
      name_te: "రాజకీయాలు",
      slug: "politics",
      icon: "landmark",
      description: "ఆంధ్రప్రదేశ్, శ్రీకాకుళం మరియు జాతీయ రాజకీయ వార్తలు, అసెంబ్లీ సమావేశాలు మరియు ప్రభుత్వ నిర్ణయాలు.",
      display_order: 1,
    },
    {
      name: "Crime",
      name_te: "క్రైమ్",
      slug: "crime",
      icon: "shield-alert",
      description: "నేర వార్తలు, పోలీసు దర్యాప్తు మరియు స్థానిక భద్రతా అప్డేట్స్.",
      display_order: 2,
    },
    {
      name: "Agriculture",
      name_te: "వ్యవసాయం",
      slug: "agriculture",
      icon: "sprout",
      description: "రైతులకు సంబంధించిన వార్తలు, పంటల ధరలు, ఎరువుల రాయితీలు మరియు సాగునీటి ప్రాజెక్టులు.",
      display_order: 3,
    },
    {
      name: "Weather",
      name_te: "వాతావరణం",
      slug: "weather",
      icon: "cloud-sun",
      description: "శ్రీకాకుళం, ఉత్తరాంధ్ర మరియు రాష్ట్ర వాతావరణ హెచ్చరికలు, వర్ష సూచనలు.",
      display_order: 4,
    },
    {
      name: "Jobs",
      name_te: "ఉద్యోగాలు",
      slug: "jobs",
      icon: "briefcase",
      description: "ప్రభుత్వ మరియు ప్రైవేట్ ఉద్యోగ నోటిఫికేషన్లు, యువతకు ఉపాధి అవకాశాలు.",
      display_order: 5,
    },
    {
      name: "Sports",
      name_te: "క్రీడలు",
      slug: "sports",
      icon: "trophy",
      description: "క్రికెట్, కబడ్డీ, స్థానిక క్రీడా పోటీలు మరియు అంతర్జాతీయ క్రీడా వార్తలు.",
      display_order: 6,
    },
  ];

  const insertCat = db.prepare(
    `INSERT INTO categories (name, name_te, slug, icon, description, display_order, is_active, show_in_nav, show_on_home, seo_title, seo_description)
     VALUES (?, ?, ?, ?, ?, ?, 1, 1, 1, ?, ?)`
  );

  const catIds: Record<string, number> = {};
  for (const c of categories) {
    const res = insertCat.run(
      c.name,
      c.name_te,
      c.slug,
      c.icon,
      c.description,
      c.display_order,
      `${c.name} (${c.name_te}) News - SIKKOL EXPRESS`,
      c.description
    );
    catIds[c.slug] = Number(res.lastInsertRowid);
  }

  // 5. News Articles
  const insertArticle = db.prepare(
    `INSERT INTO news_articles
     (title, slug, summary, content, featured_image, category_id, region, reporter_id, status, is_featured, is_breaking, views, seo_title, seo_description, seo_keywords, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?, ?)`
  );

  const now = Date.now();
  const minsAgo = (m: number) => new Date(now - m * 60000).toISOString();

  const articles = [
    {
      title: "శ్రీకాకుళం తీర ప్రాంతాల్లో పర్యాటక అభివృద్ధికి కొత్త ప్రణాళికలు",
      slug: "srikakulam-coastal-tourism-development-plan",
      summary: "సమగ్ర పర్యాటక అభివృద్ధి కోసం ప్రభుత్వం ప్రత్యేక చొరవ — మౌలిక సదుపాయాల బలోపేతం, బీచ్ సుందరీకరణ.",
      content: `<p>శ్రీకాకుళం జిల్లాలోని తీర ప్రాంతాల్లో పర్యాటక అభివృద్ధికి ప్రభుత్వం కొత్త ప్రణాళికలను సిద్ధం చేసింది. పర్యాటక మౌలిక సదుపాయాల బలోపేతం, బీచ్ సుందరీకరణ, పర్యాటకులకు మరిన్ని సౌకర్యాల కల్పనపై అధికారులు చర్యలు ప్రారంభించారు.</p>
<p>కళింగపట్నం, బారువ, భావనపాడు తీర ప్రాంతాలను అంతర్జాతీయ ప్రమాణాలతో తీర్చిదిద్దేందుకు ప్రత్యేక మాస్టర్ ప్లాన్ రూపొందించారు. దీని ద్వారా స్థానిక యువతకు ఉపాధి అవకాశాలు పెరుగుతాయని అధికారులు తెలిపారు.</p>
<p>రాబోయే ఆరు నెలల్లో మొదటి దశ పనులు ప్రారంభం కానున్నాయని జిల్లా పర్యాటక శాఖ వెల్లడించింది.</p>`,
      featured_image: "/images/news/coastal-srikakulam.jpg",
      category_id: catIds["politics"],
      region: "srikakulam",
      is_featured: 1,
      is_breaking: 1,
      views: 5820,
      published_at: minsAgo(10),
    },
    {
      title: "రాష్ట్రంలో నూతన అభివృద్ధి ప్రాజెక్టులకి శ్రీకారం",
      slug: "ap-new-development-projects-launch",
      summary: "రాష్ట్రవ్యాప్తంగా మౌలిక వసతుల కల్పన మరియు నూతన అభివృద్ధి ప్రాజెక్టులకు ప్రభుత్వం శ్రీకారం చుట్టింది.",
      content: `<p>రాష్ట్రంలో నూతన అభివృద్ధి ప్రాజెక్టులకు ప్రభుత్వం శ్రీకారం చుట్టింది. రహదారులు, తాగునీటి సరఫరా, మరియు గ్రామీణ మౌలిక సదుపాయాలపై ప్రత్యేక దృష్టి సారించారు.</p>
<p>సమీక్షా సమావేశంలో ముఖ్యమైన నిర్ణయాలు తీసుకుని త్వరితగతిన పనులు పూర్తి చేయాలని అధికారులను ఆదేశించారు.</p>`,
      featured_image: "/images/news/ap-politics.jpg",
      category_id: catIds["politics"],
      region: "andhra-pradesh",
      is_featured: 1,
      is_breaking: 0,
      views: 3240,
      published_at: minsAgo(12),
    },
    {
      title: "వాతావరణంలో మార్పు.. వచ్చే మూడు రోజులు వర్షాల సూచన",
      slug: "weather-change-rain-forecast-three-days",
      summary: "బంగాళాఖాతంలో ఏర్పడిన అల్పపీడన ప్రభావంతో ఉత్తరాంధ్ర మరియు తీర ప్రాంతాల్లో వర్షాలు కురిసే అవకాశం.",
      content: `<p>బంగాళాఖాతంలో ఏర్పడిన అల్పపీడనం కారణంగా వచ్చే మూడు రోజుల పాటు శ్రీకాకుళం, విజయనగరం, విశాఖపట్నం జిల్లాల్లో మోస్తరు నుండి భారీ వర్షాలు కురిసే అవకాశం ఉందని వాతావరణ శాఖ తెలిపింది.</p>
<p>మత్స్యకారులు సముద్రంలోకి వేటకు వెళ్లరాదని అధికారులు హెచ్చరికలు జారీ చేశారు. లోతట్టు ప్రాంతాల ప్రజలు అప్రమత్తంగా ఉండాలని సూచించారు.</p>`,
      featured_image: "/images/news/weather-rain.jpg",
      category_id: catIds["weather"],
      region: "srikakulam",
      is_featured: 1,
      is_breaking: 1,
      views: 4120,
      published_at: minsAgo(28),
    },
    {
      title: "రైతులకు శుభవార్త.. ఎరువులపై ప్రభుత్వం కీలక నిర్ణయం",
      slug: "good-news-for-farmers-fertilizer-decision",
      summary: "ఖరీఫ్ సీజన్ నేపథ్యంలో రైతులకు సబ్సిడీపై నాణ్యమైన ఎరువులు, విత్తనాలు అందించేందుకు ప్రభుత్వం కీలక చర్యలు.",
      content: `<p>రైతులకు శుభవార్త అందిస్తూ ప్రభుత్వం ఎరువుల సరఫరా మరియు సబ్సిడీపై కీలక నిర్ణయం తీసుకుంది. సహకార సంఘాల ద్వారా రైతులకు సకాలంలో ఎరువులు అందేలా ప్రత్యేక ఏర్పాట్లు చేశారు.</p>
<p>శ్రీకాకుళం జిల్లాలోని అన్ని రైతు భరోసా కేంద్రాల్లో అవసరమైన నిల్వలు అందుబాటులో ఉంచినట్లు వ్యవసాయ శాఖ అధికారులు పేర్కొన్నారు.</p>`,
      featured_image: "/images/news/agriculture-farmers.svg",
      category_id: catIds["agriculture"],
      region: "andhra-pradesh",
      is_featured: 0,
      is_breaking: 0,
      views: 2890,
      published_at: minsAgo(42),
    },
    {
      title: "శ్రీకాకుళం మత్స్యకారులకు కొత్త మద్దతు పథకం",
      slug: "srikakulam-fishermen-new-support-scheme",
      summary: "తీర ప్రాంత మత్స్యకారుల జీవనోపాధిని మెరుగుపరిచేందుకు ఆధునిక బోట్లు మరియు వలల కొనుగోలుకు ఆర్థిక సహాయం.",
      content: `<p>శ్రీకాకుళం తీర ప్రాంత మత్స్యకారుల సంక్షేమం కోసం ప్రభుత్వం కొత్త మద్దతు పథకాన్ని ప్రకటించింది. వేట నిషేధ సమయంలో భృతి పెంపుతో పాటు ఆధునిక ఫిషింగ్ పరికరాలపై రాయితీ కల్పించనున్నారు.</p>`,
      featured_image: "/images/news/fishermen-srikakulam.jpg",
      category_id: catIds["agriculture"],
      region: "srikakulam",
      is_featured: 1,
      is_breaking: 0,
      views: 3650,
      published_at: minsAgo(65),
    },
    {
      title: "జిల్లాలో రోడ్ల అభివృద్ధికి ₹200 కోట్లు మంజూరు",
      slug: "srikakulam-roads-development-200-crores",
      summary: "గ్రామీణ మరియు జాతీయ రహదారుల అనుసంధానం కోసం ₹200 కోట్ల నిధులతో కొత్త రోడ్ల నిర్మాణం.",
      content: `<p>శ్రీకాకుళం జిల్లాలో రహదారుల అభివృద్ధికి ₹200 కోట్లు మంజూరు చేసినట్లు రోడ్లు మరియు భవనాల శాఖ ప్రకటించింది. ప్రధాన రహదారుల విస్తరణతో పాటు దెబ్బతిన్న గ్రామీణ రోడ్ల మరమ్మతులు చేపట్టనున్నారు.</p>`,
      featured_image: "/images/news/roads-infra.jpg",
      category_id: catIds["politics"],
      region: "srikakulam",
      is_featured: 0,
      is_breaking: 0,
      views: 2150,
      published_at: minsAgo(95),
    },
    {
      title: "శ్రీకాకుళం యువతకు ఉపాధి అవకాశాలు.. పూర్తి వివరాలు",
      slug: "srikakulam-youth-employment-opportunities",
      summary: "జిల్లా ఉపాధి కల్పనా శాఖ ఆధ్వర్యంలో మెగా జాబ్ మేళా — ప్రముఖ కంపెనీల్లో 1,200కు పైగా ఉద్యోగాలు.",
      content: `<p>శ్రీకాకుళం జిల్లాలోని నిరుద్యోగ యువతకు శుభవార్త. ఈ నెలలో నిర్వహించనున్న మెగా జాబ్ మేళాలో ఐటీ, ఫార్మా, బ్యాంకింగ్ మరియు రిటైల్ రంగాలకు చెందిన ప్రముఖ కంపెనీలు పాల్గొననున్నాయి. డిగ్రీ, డిప్లొమా, ఐటీఐ అర్హత గల అభ్యర్థులు దరఖాస్తు చేసుకోవచ్చు.</p>`,
      featured_image: "/images/news/jobs-youth.svg",
      category_id: catIds["jobs"],
      region: "srikakulam",
      is_featured: 0,
      is_breaking: 1,
      views: 4980,
      published_at: minsAgo(120),
    },
    {
      title: "ఆంధ్రప్రదేశ్‌లో కొత్త పాలసీతో పారిశ్రామిక వృద్ధికి బాట",
      slug: "ap-new-industrial-policy-growth",
      summary: "రాష్ట్రంలో పెట్టుబడులను ఆకర్షించేందుకు నూతన పారిశ్రామిక పాలసీ — సింగిల్ విండో అనుమతులతో వేగవంతం.",
      content: `<p>ఆంధ్రప్రదేశ్‌లో పారిశ్రామిక వృద్ధిని వేగవంతం చేసేందుకు ప్రభుత్వం నూతన పారిశ్రామిక విధానాన్ని అమలులోకి తెచ్చింది. పెట్టుబడిదారులకు ప్రోత్సాహకాలు, మౌలిక సదుపాయాల కల్పన ద్వారా లక్షలాది ఉద్యోగాలు సృష్టించడమే లక్ష్యంగా పెట్టుకుంది.</p>`,
      featured_image: "/images/news/ap-secretariat.svg",
      category_id: catIds["politics"],
      region: "andhra-pradesh",
      is_featured: 0,
      is_breaking: 0,
      views: 3100,
      published_at: minsAgo(150),
    },
    {
      title: "జలసంరక్షణకు రాష్ట్ర ప్రభుత్వ ప్రత్యేక చర్యలు",
      slug: "ap-water-conservation-special-measures",
      summary: "చెరువుల పునరుద్ధరణ, కాలువల ఆధునీకరణతో సాగునీటి వనరుల సంరక్షణకు ప్రత్యేక ప్రణాళిక.",
      content: `<p>రాష్ట్రంలో భూగర్భ జలాల పెంపు మరియు సాగునీటి వనరుల సంరక్షణకు ప్రభుత్వం ప్రత్యేక చర్యలు చేపట్టింది. వంశధార, నాగావళి నదీ పరివాహక ప్రాంతాల్లో ప్రాజెక్టుల మరమ్మతులకు నిధులు విడుదల చేశారు.</p>`,
      featured_image: "/images/news/water-conservation.svg",
      category_id: catIds["agriculture"],
      region: "andhra-pradesh",
      is_featured: 0,
      is_breaking: 0,
      views: 1940,
      published_at: minsAgo(180),
    },
    {
      title: "AI, టెక్నాలజీలో ఆంధ్రప్రదేశ్ కొత్త ప్రణాళిక",
      slug: "ai-technology-andhra-pradesh-new-plan",
      summary: "విశాఖ, తిరుపతి నగరాల్లో ఏఐ హబ్‌ల ఏర్పాటుకు మరియు యువతకు నైపుణ్యాభివృద్ధి శిక్షణకు ఒప్పందాలు.",
      content: `<p>ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ మరియు ఆధునిక టెక్నాలజీ రంగాల్లో ఆంధ్రప్రదేశ్‌ను అగ్రగామిగా నిలిపేందుకు ప్రభుత్వం కొత్త ప్రణాళికను ప్రకటించింది. ఇంజనీరింగ్ విద్యార్థులకు ప్రత్యేక శిక్షణ కార్యక్రమాలు నిర్వహించనున్నారు.</p>`,
      featured_image: "/images/news/tech-ai.jpg",
      category_id: catIds["jobs"],
      region: "andhra-pradesh",
      is_featured: 0,
      is_breaking: 0,
      views: 2780,
      published_at: minsAgo(210),
    },
    {
      title: "దేశంలో కీలక బిల్లుకు పార్లమెంట్ ఆమోదం",
      slug: "parliament-approves-key-national-bill",
      summary: "ప్రజా ప్రయోజనాలకు సంబంధించిన కీలక బిల్లుపై సుదీర్ఘ చర్చ అనంతరం పార్లమెంట్ ఉభయ సభల ఆమోదం.",
      content: `<p>దేశవ్యాప్తంగా డిజిటల్ మౌలిక సదుపాయాలు మరియు పారదర్శక పాలనను బలోపేతం చేసే కీలక బిల్లుకు పార్లమెంట్ ఆమోదం తెలిపింది. విపక్షాల సూచనలను పరిగణనలోకి తీసుకుని సవరణలతో బిల్లును ఆమోదించారు.</p>`,
      featured_image: "/images/news/parliament-india.jpg",
      category_id: catIds["politics"],
      region: "national",
      is_featured: 0,
      is_breaking: 0,
      views: 5100,
      published_at: minsAgo(240),
    },
    {
      title: "ఇస్రో మరో కీలక చారిత్రక విజయం",
      slug: "isro-historic-space-mission-success",
      summary: "శ్రీహరికోట నుండి ప్రయోగించిన ఉపగ్రహం విజయవంతంగా కక్ష్యలోకి ప్రవేశం — శాస్త్రవేత్తలకు అభినందనలు.",
      content: `<p>భారత అంతరిక్ష పరిశోధనా సంస్థ (ఇస్రో) మరో చారిత్రక విజయాన్ని నమోదు చేసింది. శ్రీహరికోటలోని సతీష్ ధావన్ స్పేస్ సెంటర్ నుండి ప్రయోగించిన రాకెట్ విజయవంతంగా ఉపగ్రహాలను కక్ష్యలోకి ప్రవేశపెట్టింది.</p>`,
      featured_image: "/images/news/isro-launch.jpg",
      category_id: catIds["politics"],
      region: "national",
      is_featured: 0,
      is_breaking: 0,
      views: 6420,
      published_at: minsAgo(300),
    },
    {
      title: "భారత జట్టు తిరిగి విజయం.. సిరీస్‌లో ఆధిక్యం",
      slug: "team-india-victory-series-lead",
      summary: "ఉత్కంఠభరితంగా సాగిన మ్యాచ్‌లో భారత క్రికెట్ జట్టు ఘన విజయం సాధించి సిరీస్‌లో ఆధిక్యం సంపాదించింది.",
      content: `<p>భారత క్రికెట్ జట్టు అద్భుత ప్రదర్శనతో మరో విజయాన్ని ఖాతాలో వేసుకుంది. బ్యాటింగ్, బౌలింగ్ విభాగాల్లో సమష్టిగా రాణించి ప్రత్యర్థి జట్టుపై పైచేయి సాధించింది.</p>`,
      featured_image: "/images/news/cricket-sports.jpg",
      category_id: catIds["sports"],
      region: "national",
      is_featured: 0,
      is_breaking: 0,
      views: 4380,
      published_at: minsAgo(360),
    },
    {
      title: "శ్రీకాకుళం జిల్లాలో అక్రమ రవాణాపై పోలీసుల ప్రత్యేక దాడులు",
      slug: "srikakulam-police-special-raids-crime",
      summary: "జిల్లా సరిహద్దు చెక్‌పోస్టుల వద్ద తనిఖీలు ముమ్మరం — నిబంధనలు ఉల్లంఘించిన వారిపై కేసులు నమోదు.",
      content: `<p>శ్రీకాకుళం జిల్లాలో అక్రమ రవాణా మరియు నేరాల నియంత్రణకు పోలీసులు ప్రత్యేక దాడులు నిర్వహించారు. సరిహద్దు చెక్‌పోస్టుల వద్ద వాహన తనిఖీలను కఠినతరం చేసినట్లు ఎస్పీ కార్యాలయం తెలిపింది.</p>`,
      featured_image: "/images/news/crime-police.jpg",
      category_id: catIds["crime"],
      region: "srikakulam",
      is_featured: 0,
      is_breaking: 0,
      views: 2640,
      published_at: minsAgo(400),
    },
  ];

  const insertedArticleIds: number[] = [];
  for (const a of articles) {
    const res = insertArticle.run(
      a.title,
      a.slug,
      a.summary,
      a.content,
      a.featured_image,
      a.category_id,
      a.region,
      reporterId,
      a.is_featured,
      a.is_breaking,
      a.views,
      `${a.title} | SIKKOL EXPRESS`,
      a.summary,
      `Sikkol Express, Srikakulam, Andhra Pradesh, Telugu News, ${a.region}`,
      a.published_at
    );
    insertedArticleIds.push(Number(res.lastInsertRowid));
  }

  // 6. Breaking News Ticker
  const insertBreaking = db.prepare(
    `INSERT INTO breaking_news (headline, article_id, url, display_order, is_active) VALUES (?, ?, ?, ?, 1)`
  );
  insertBreaking.run(
    "శ్రీకాకుళం జిల్లాలో భారీ వర్షాలు.. పలు ప్రాంతాల్లో నీటి మునిగిన రోడ్లు",
    insertedArticleIds[2],
    "/news/weather-change-rain-forecast-three-days",
    1
  );
  insertBreaking.run(
    "ఆంధ్రప్రదేశ్‌లో కొత్త ఉపాధి అవకాశాలు.. పూర్తి వివరాలు ఇవే",
    insertedArticleIds[6],
    "/news/srikakulam-youth-employment-opportunities",
    2
  );
  insertBreaking.run(
    "శ్రీకాకుళం తీర ప్రాంతాల్లో పర్యాటక అభివృద్ధికి కొత్త ప్రణాళికలు",
    insertedArticleIds[0],
    "/news/srikakulam-coastal-tourism-development-plan",
    3
  );

  // 7. Videos (Video / UNCUT)
  const insertVideo = db.prepare(
    `INSERT INTO videos (title, slug, description, youtube_url, thumbnail_url, category_id, duration, is_featured, is_published, views, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
  );

  insertVideo.run(
    "UNCUT: శ్రీకాకుళం అభివృద్ధిపై ప్రత్యేక ఇంటర్వ్యూ",
    "uncut-srikakulam-development-special-interview",
    "శ్రీకాకుళం జిల్లా మౌలిక సదుపాయాలు, పర్యాటక అభివృద్ధి మరియు ఉపాధి అవకాశాలపై ప్రత్యేక UNCUT ఇంటర్వ్యూ.",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "/images/news/video-interview.svg",
    catIds["politics"],
    "10:24",
    1,
    58400,
    minsAgo(60)
  );
  insertVideo.run(
    "తీర ప్రాంత మత్స్యకారుల సమస్యలపై ప్రత్యేక కథనం",
    "coastal-fishermen-issues-special-story",
    "కళింగపట్నం, బారువ తీర ప్రాంత మత్స్యకారులు ఎదుర్కొంటున్న సమస్యలు మరియు ప్రభుత్వ సహాయంపై గ్రౌండ్ రిపోర్ట్.",
    "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    "/images/news/fishermen-srikakulam.jpg",
    catIds["agriculture"],
    "06:18",
    1,
    32100,
    minsAgo(180)
  );
  insertVideo.run(
    "వర్షాలు.. ప్రజలకు జాగ్రత్తలు తెలియజేస్తున్న అధికారులు",
    "rains-officials-public-safety-advisory",
    "వచ్చే మూడు రోజుల వర్ష సూచన నేపథ్యంలో విపత్తు నిర్వహణ శాఖ అధికారుల సూచనలు.",
    "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    "/images/news/weather-rain.jpg",
    catIds["weather"],
    "04:56",
    0,
    18900,
    minsAgo(320)
  );
  insertVideo.run(
    "ఆంధ్రప్రదేశ్ తాజా రాజకీయ పరిస్థితుల పై విశ్లేషణ",
    "andhra-pradesh-latest-political-analysis",
    "రాష్ట్ర రాజకీయాల్లో చోటుచేసుకుంటున్న తాజా పరిణామాలపై సీనియర్ జర్నలిస్టుల లోతైన విశ్లేషణ.",
    "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    "/images/news/parliament-india.jpg",
    catIds["politics"],
    "08:32",
    1,
    27500,
    minsAgo(480)
  );

  // 8. Advertisements
  const insertAd = db.prepare(
    `INSERT INTO advertisements (title, image_url, link_url, placement, display_order, is_active, start_date, end_date)
     VALUES (?, ?, ?, ?, ?, 1, '2026-01-01', '2027-12-31')`
  );
  insertAd.run(
    "Advertise With Us - Reach Thousands of Readers Daily",
    "/images/news/advertise-banner.jpg",
    "/advertise",
    "homepage",
    1
  );
  insertAd.run(
    "Sidebar Business Promotion - Sikkol Express",
    "/images/news/advertise-banner.jpg",
    "/advertise",
    "sidebar",
    1
  );

  // 9. Grievance Officer Details (matching screenshot + editable in admin)
  db.prepare(
    `INSERT INTO grievance_details (id, officer_name, designation, phone, email, address)
     VALUES (1, ?, ?, ?, ?, ?)`
  ).run(
    "Mr. Ramesh Kumar",
    "Grievance Redressal Officer",
    "+91 9082645922",
    "grievance@sikkolexpress.in",
    "Srikakulam, Andhra Pradesh - 532001"
  );

  // 10. Website Settings
  db.prepare(
    `INSERT INTO website_settings
     (id, site_name, tagline_te, logo_url, contact_phone, contact_email, advertise_email, website_url, location_label, footer_description, copyright_text, youtube_url, facebook_url, instagram_url, x_url, whatsapp_url, telegram_url, ticker_enabled)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(
    "SIKKOL EXPRESS",
    "అత్యంత వేగవంతమైన వార్తలు",
    "/images/sikkol-logo.svg",
    "9082645922",
    "contact@sikkolexpress.in",
    "advertise@sikkolexpress.in",
    "https://www.sikkolexpress.in",
    "Srikakulam, Andhra Pradesh",
    "A Digital News Platform for Srikakulam, Andhra Pradesh & Nationwide Updates.",
    "© 2026 Sikkol Express. All Rights Reserved.",
    "https://youtube.com",
    "https://facebook.com",
    "https://instagram.com",
    "https://x.com",
    "https://wa.me/919082645922",
    "https://t.me"
  );

  // 11. Informational Website Pages (editable from Admin Panel)
  const insertPage = db.prepare(
    `INSERT INTO website_pages (slug, title, title_te, content, seo_title, seo_description) VALUES (?, ?, ?, ?, ?, ?)`
  );
  insertPage.run(
    "about-us",
    "About Us",
    "మా గురించి",
    `<h2>About SIKKOL EXPRESS / UNCUT</h2>
<p>SIKKOL EXPRESS / UNCUT is a dedicated digital Telugu news platform focused on accurate, fast, and responsible journalism from Srikakulam, Andhra Pradesh, and across India.</p>
<p>Our mission is to bring ground-level regional reporting, state and national news, UNCUT video interviews, and real-time breaking news updates directly to readers on desktop and mobile devices.</p>
<p><em>Note: Editorial details and organization profile can be updated anytime from the Admin Panel &gt; Content Management.</em></p>`,
    "About Us - SIKKOL EXPRESS",
    "Learn about SIKKOL EXPRESS / UNCUT digital Telugu news portal."
  );
  insertPage.run(
    "contact-us",
    "Contact Us",
    "మమ్మల్ని సంప్రదించండి",
    `<h2>Contact SIKKOL EXPRESS</h2>
<p>For news tips, press releases, corrections, or general enquiries, reach out to our editorial desk:</p>
<ul>
  <li><strong>Phone:</strong> 9082645922</li>
  <li><strong>Editorial Email:</strong> contact@sikkolexpress.in</li>
  <li><strong>Advertising Email:</strong> advertise@sikkolexpress.in</li>
  <li><strong>Location:</strong> Srikakulam, Andhra Pradesh</li>
</ul>`,
    "Contact Us - SIKKOL EXPRESS",
    "Contact SIKKOL EXPRESS editorial desk and advertising team."
  );
  insertPage.run(
    "privacy-policy",
    "Privacy Policy",
    "గోప్యతా విధానం",
    `<h2>Privacy Policy</h2>
<p>SIKKOL EXPRESS respects the privacy of its readers and visitors. This page is editable from the Admin Panel so the publisher can maintain client-approved legal and privacy policy text.</p>
<p>Information submitted via our Contact or Advertise With Us enquiry forms (such as name, phone number, email, and business details) is used solely to respond to your enquiry.</p>`,
    "Privacy Policy - SIKKOL EXPRESS",
    "Privacy Policy for SIKKOL EXPRESS digital news website."
  );
  insertPage.run(
    "terms-and-conditions",
    "Terms and Conditions",
    "నియమ నిబంధనలు",
    `<h2>Terms and Conditions</h2>
<p>By accessing and using SIKKOL EXPRESS (www.sikkolexpress.in), you agree to comply with these terms of use. All news articles, videos, and graphics published on this platform are for informational purposes.</p>
<p>Client-approved legal terms and conditions can be updated directly from the Admin Panel &gt; Content Management.</p>`,
    "Terms and Conditions - SIKKOL EXPRESS",
    "Terms and Conditions for SIKKOL EXPRESS."
  );
  insertPage.run(
    "disclaimer",
    "Disclaimer",
    "నిరాకరణ",
    `<h2>Disclaimer</h2>
<p>SIKKOL EXPRESS strives to ensure the accuracy and timeliness of all published news reports and video coverage. Views expressed in UNCUT interviews or opinion pieces belong to the respective speakers.</p>
<p>Client-approved disclaimer text can be updated from the Admin Panel &gt; Content Management.</p>`,
    "Disclaimer - SIKKOL EXPRESS",
    "Editorial disclaimer for SIKKOL EXPRESS."
  );

  // 12. SEO Metadata
  const insertSeo = db.prepare(
    `INSERT INTO seo_metadata (page_key, meta_title, meta_description, meta_keywords, canonical_url) VALUES (?, ?, ?, ?, ?)`
  );
  insertSeo.run(
    "home",
    "SIKKOL EXPRESS / UNCUT - అత్యంత వేగవంతమైన తెలుగు వార్తలు | Srikakulam, AP & National News",
    "SIKKOL EXPRESS / UNCUT is a fast, reliable Telugu digital news portal covering Srikakulam, Andhra Pradesh, National news, Politics, Crime, Agriculture, Weather, Jobs, Sports and UNCUT Videos.",
    "Sikkol Express, Srikakulam News, Telugu News, Andhra Pradesh News, UNCUT Videos, Breaking News",
    "https://www.sikkolexpress.in"
  );
  insertSeo.run(
    "videos",
    "Video / UNCUT - SIKKOL EXPRESS",
    "Watch UNCUT interviews, exclusive ground coverage, and Telugu video news on SIKKOL EXPRESS.",
    "Sikkol Express Uncut, Telugu Video News, Srikakulam Interviews",
    "https://www.sikkolexpress.in/videos"
  );
  insertSeo.run(
    "advertise",
    "Advertise With Us - SIKKOL EXPRESS",
    "Promote your business on SIKKOL EXPRESS. Reach thousands of readers daily across Srikakulam and Andhra Pradesh.",
    "Advertise Sikkol Express, Srikakulam Advertising",
    "https://www.sikkolexpress.in/advertise"
  );

  // 13. Sample Enquiry
  db.prepare(
    `INSERT INTO enquiries (type, name, company_name, phone, email, ad_type, message, status)
     VALUES ('advertise', 'Sri Sai Enterprises', 'Sri Sai Jewellery Srikakulam', '9848012345', 'sales@srisai.example.com', 'Homepage Banner', 'Interested in 1-month homepage banner placement.', 'new')`
  ).run();
}
