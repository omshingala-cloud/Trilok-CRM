import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // ── Clean all tables (order matters for FK constraints) ──────────────────────
  console.log('Cleaning existing data...');
  await prisma.activityLog.deleteMany();
  await prisma.aiAgentConfig.deleteMany();
  await prisma.notificationPref.deleteMany();
  await prisma.companyProfile.deleteMany();
  await prisma.dispatch.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.quotation.deleteMany();
  await prisma.task.deleteMany();
  await prisma.leadProduct.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.product.deleteMany();
  await prisma.leadStage.deleteMany();
  await prisma.salesTeamMember.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.user.deleteMany();

  // ── 1. Users ─────────────────────────────────────────────────────────────────
  console.log('Seeding users...');
  const adminUser = await prisma.user.create({
    data: {
      username: 'admin',
      password: bcrypt.hashSync('admin123', 10),
      role: 'admin',
      salesId: null,
      displayName: 'Admin',
    },
  });

  const prashantUser = await prisma.user.create({
    data: {
      username: 'prashant',
      password: bcrypt.hashSync('prashant123', 10),
      role: 'sales',
      salesId: 'prashant',
      displayName: 'Prashant Bhai',
    },
  });

  const mayurUser = await prisma.user.create({
    data: {
      username: 'mayur',
      password: bcrypt.hashSync('mayur123', 10),
      role: 'sales',
      salesId: 'mayur',
      displayName: 'Mayur Bhai',
    },
  });

  const rahulUser = await prisma.user.create({
    data: {
      username: 'rahul',
      password: bcrypt.hashSync('rahul123', 10),
      role: 'sales',
      salesId: 'rahul',
      displayName: 'Rahul Bhai',
    },
  });

  const deepakUser = await prisma.user.create({
    data: {
      username: 'deepak',
      password: bcrypt.hashSync('deepak123', 10),
      role: 'sales',
      salesId: 'deepak',
      displayName: 'Deepak Bhai',
    },
  });

  const kiranUser = await prisma.user.create({
    data: {
      username: 'kiran',
      password: bcrypt.hashSync('kiran123', 10),
      role: 'sales',
      salesId: 'kiran',
      displayName: 'Kiran Bhai',
    },
  });

  // ── 2. Permissions ───────────────────────────────────────────────────────────
  console.log('Seeding permissions...');
  const ALL_PAGES = [
    'dashboard', 'leads', 'tasks', 'products', 'quotations', 'payments',
    'dispatch', 'reports', 'agents', 'elevenlabs', 'salesteam', 'indiamart', 'meta',
  ];

  const adminViewPages = [...ALL_PAGES, 'activity', 'settings'];
  const adminEditPages = [...ALL_PAGES, 'activity', 'settings'];

  const salesViewPages = [
    'dashboard', 'leads', 'tasks', 'products', 'quotations', 'dispatch', 'salesteam', 'activity',
  ];
  const salesEditPages = ['leads', 'tasks', 'dispatch'];

  await prisma.permission.create({
    data: {
      userId: adminUser.id,
      viewPages: JSON.stringify(adminViewPages),
      editPages: JSON.stringify(adminEditPages),
      canExport: true,
    },
  });

  const salesUsers = [prashantUser, mayurUser, rahulUser, deepakUser, kiranUser];
  for (const user of salesUsers) {
    await prisma.permission.create({
      data: {
        userId: user.id,
        viewPages: JSON.stringify(salesViewPages),
        editPages: JSON.stringify(salesEditPages),
        canExport: false,
      },
    });
  }

  // ── 3. Sales Team ────────────────────────────────────────────────────────────
  console.log('Seeding sales team...');
  await prisma.salesTeamMember.createMany({
    data: [
      {
        id: 'prashant',
        name: 'Prashant Bhai',
        phone: '+91 98765 00001',
        email: 'prashant@trilokinfratech.com',
        avatar: 'PB',
        color: '#1a8cff',
        regions: JSON.stringify(['surat', 'south gujarat', 'valsad', 'navsari', 'bharuch', 'ankleshwar', 'hazira', 'olpad']),
        states: JSON.stringify(['gujarat']),
      },
      {
        id: 'mayur',
        name: 'Mayur Bhai',
        phone: '+91 98765 00002',
        email: 'mayur@trilokinfratech.com',
        avatar: 'MB',
        color: '#00d97e',
        regions: JSON.stringify(['delhi', 'new delhi', 'gurugram', 'gurgaon', 'noida', 'faridabad', 'ghaziabad', 'chandigarh', 'jaipur', 'jodhpur', 'lucknow', 'agra', 'kanpur', 'meerut']),
        states: JSON.stringify(['delhi', 'haryana', 'rajasthan', 'uttar pradesh', 'up', 'punjab', 'himachal pradesh', 'uttarakhand']),
      },
      {
        id: 'rahul',
        name: 'Rahul Bhai',
        phone: '+91 98765 00003',
        email: 'rahul@trilokinfratech.com',
        avatar: 'RB',
        color: '#9b5de5',
        regions: JSON.stringify(['mumbai', 'pune', 'nashik', 'nagpur', 'navi mumbai', 'thane', 'aurangabad', 'kolhapur']),
        states: JSON.stringify(['maharashtra', 'goa']),
      },
      {
        id: 'deepak',
        name: 'Deepak Bhai',
        phone: '+91 98765 00004',
        email: 'deepak@trilokinfratech.com',
        avatar: 'DB',
        color: '#ff8c00',
        regions: JSON.stringify(['bhopal', 'indore', 'jabalpur', 'raipur', 'bilaspur', 'hyderabad', 'secunderabad', 'vijayawada', 'visakhapatnam']),
        states: JSON.stringify(['madhya pradesh', 'mp', 'chhattisgarh', 'andhra pradesh', 'telangana']),
      },
      {
        id: 'kiran',
        name: 'Kiran Bhai',
        phone: '+91 98765 00005',
        email: 'kiran@trilokinfratech.com',
        avatar: 'KB',
        color: '#ff4d4d',
        regions: JSON.stringify(['bengaluru', 'bangalore', 'chennai', 'coimbatore', 'madurai', 'kochi', 'thiruvananthapuram', 'mysuru']),
        states: JSON.stringify(['karnataka', 'tamil nadu', 'kerala']),
      },
    ],
  });

  // ── 4. Lead Stages ───────────────────────────────────────────────────────────
  console.log('Seeding lead stages...');
  await prisma.leadStage.createMany({
    data: [
      { name: 'Inquiry / Lead', color: '#3b9eff', sortOrder: 0 },
      { name: 'Quotation Sent', color: '#ff8c00', sortOrder: 1 },
      { name: 'Negotiation', color: '#ff6b35', sortOrder: 2 },
      { name: 'Order Confirmed', color: '#00d97e', sortOrder: 3 },
      { name: 'Production', color: '#9b5de5', sortOrder: 4 },
      { name: 'Delivery', color: '#00c8e0', sortOrder: 5 },
      { name: 'Payment Collected', color: '#10e09a', sortOrder: 6 },
    ],
  });

  // ── 5. Products (315 items) ──────────────────────────────────────────────────
  console.log('Seeding products...');
  const productList: [string, string, string, string][] = [
    ["U Shape Drain 300x300mm (Light)", "T6-Light duty", "RMTR", "PRO58"],
    ["Drain Cover 300x300mm (Light)", "Drain Cover", "RMTR", "PRO60"],
    ["U Shape Drain 300x400mm (Light)", "T6-Light duty", "RMTR", "PRO61"],
    ["U Shape Drain 450x450mm (Light)", "T6-Light duty", "RMTR", "PRO62"],
    ["Drain Cover 450x450mm (Light)", "Drain Cover", "RMTR", "PRO63"],
    ["U Shape Drain 450x450mm (Light New)", "T6-Light duty", "RMTR", "PRO64"],
    ["Drain Cover 450x450mm (Light New)", "Drain Cover", "RMTR", "PRO65"],
    ["U Shape Drain 600x600mm (Light)", "T6-Light duty", "RMTR", "PRO66"],
    ["U Shape Drain 600x500mm (Light)", "T6-Light duty", "RMTR", "PRO67"],
    ["U Shape Drain 600x400mm (Light)", "T6-Light duty", "RMTR", "PRO68"],
    ["U Shape Drain 600x300mm (Light)", "T6-Light duty", "RMTR", "PRO69"],
    ["Drain Cover 600x600mm (Light)", "Drain Cover", "RMTR", "PRO70"],
    ["U Shape Drain 750x750mm (Light)", "T6-Light duty", "RMTR", "PRO71"],
    ["Drain Cover 750x750mm (Light)", "Drain Cover", "RMTR", "PRO72"],
    ["U Shape Drain 300x300mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO73"],
    ["Drain Cover 300x300mm (Heavy)", "Drain Cover", "RMTR", "PRO74"],
    ["U Shape Drain 300x450mm (Heavy) CUSTOMIZED", "T25 Heavy duty Drain", "RMTR", "PRO75"],
    ["Drain Cover 450x450mm (Heavy)", "Drain Cover", "RMTR", "PRO76"],
    ["U Shape Drain 600x600mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO77"],
    ["Drain Cover 600x600mm (Heavy)", "Drain Cover", "RMTR", "PRO78"],
    ["U Shape Drain 750x750mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO79"],
    ["Drain Cover 750x750mm (Heavy)", "Drain Cover", "RMTR", "PRO80"],
    ["U Shape Drain 800x800mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO81"],
    ["Drain Cover 800 (Heavy)", "Drain Cover", "RMTR", "PRO82"],
    ["U Shape Drain 900x900mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO83"],
    ["Drain Cover 900x900mm (Heavy)", "Drain Cover", "RMTR", "PRO84"],
    ["U Shape Drain 800x1000mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO85"],
    ["Drain Cover 800 (Heavy)", "Drain Cover", "RMTR", "PRO86"],
    ["U Shape Drain 1000x1000mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO87"],
    ["Drain Cover 1000 (Heavy)", "Drain Cover", "RMTR", "PRO88"],
    ["U Shape Drain 1100x1100mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO89"],
    ["Drain Cover 1100 (Heavy)", "Drain Cover", "RMTR", "PRO90"],
    ["U Shape Drain 1200x1200mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO91"],
    ["Drain Cover 1200x1200mm (Heavy)", "Drain Cover", "RMTR", "PRO92"],
    ["U Shape Drain 1500x1500mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO93"],
    ["Drain Cover 1500 (Heavy)", "Drain Cover", "RMTR", "PRO94"],
    ["FT Drain 900x900mm", "FT Flume", "RMTR", "PRO95"],
    ["FT Drain Cover 900mm", "Drain Cover", "RMTR", "PRO96"],
    ["FT Drain 1300x1300mm", "FT Flume", "RMTR", "PRO99"],
    ["FT Drain Cover 1300mm", "Drain Cover", "RMTR", "PRO100"],
    ["FT Drain 1300x1200mm", "FT Flume", "RMTR", "PRO101"],
    ["FT Drain 1200x1400mm", "FT Flume", "RMTR", "PRO103"],
    ["FT Drain Cover 1200", "Drain Cover", "RMTR", "PRO104"],
    ["FT Drain 1200x900mm", "FT Flume", "RMTR", "PRO105"],
    ["FT Drain 600x1000mm", "FT Flume", "RMTR", "PRO106"],
    ["FT Drain 600x900mm", "FT Flume", "RMTR", "PRO107"],
    ["FT Drain 600x800mm", "FT Flume", "RMTR", "PRO108"],
    ["FT Drain Cover 600mm", "Drain Cover", "RMTR", "PRO109"],
    ["FT Drain 800x1000mm", "FT Flume", "RMTR", "PRO110"],
    ["FT Drain Cover 800mm", "Drain Cover", "RMTR", "PRO111"],
    ["FT Drain 800x1200mm", "FT Flume", "RMTR", "PRO112"],
    ["FT Drain 800x1300mm", "FT Flume", "RMTR", "PRO113"],
    ["FT Drain 800x1500mm", "FT Flume", "RMTR", "PRO114"],
    ["FT Drain 1500x800mm", "FT Flume", "RMTR", "PRO115"],
    ["FT Drain 1500x900mm", "FT Flume", "RMTR", "PRO116"],
    ["FT Drain 1500x1000mm", "FT Flume", "RMTR", "PRO117"],
    ["FT Drain 1500x1200mm", "FT Flume", "RMTR", "PRO118"],
    ["FT Drain 1500x1300mm", "FT Flume", "RMTR", "PRO119"],
    ["FT Drain Cover 1500mm", "Lid Cover", "RMTR", "PRO120"],
    ["FT Drain 2000x2000mm", "FT Flume", "RMTR", "PRO121"],
    ["FT Drain Cover 2000mm", "FT Flume", "RMTR", "PRO122"],
    ["FT Drain 1800x2000mm", "FT Flume", "RMTR", "PRO123"],
    ["Box Culvert 300x300mm", "Box Culvert", "RMTR", "PRO124"],
    ["Box Culvert 500x500mm", "Box Culvert", "RMTR", "PRO125"],
    ["Box Culvert 600x600mm", "Box Culvert", "RMTR", "PRO126"],
    ["Box Culvert 900x900mm", "Box Culvert", "RMTR", "PRO127"],
    ["Box Culvert 1000x1000mm", "Box Culvert", "RMTR", "PRO128"],
    ["Box Culvert 1000x600mm", "Box Culvert", "RMTR", "PRO129"],
    ["Box Culvert 1200x1200mm", "Box Culvert", "RMTR", "PRO130"],
    ["Box Culvert 1500x1500mm", "Box Culvert", "RMTR", "PRO131"],
    ["Box Culvert 2000x2000mm", "Box Culvert", "RMTR", "PRO132"],
    ["Box Culvert 2000x2000 (70R)", "Box Culvert", "RMTR", "PRO133"],
    ["Box Culvert 2000x2000 (70R)(200mm Thickness)", "Box Culvert", "RMTR", "PRO134"],
    ["Box Culvert 1500x2000mm", "Box Culvert", "RMTR", "PRO135"],
    ["Box Culvert 1000x1500mm", "Box Culvert", "RMTR", "PRO136"],
    ["Box Culvert 2000x1200 (70R)", "Box Culvert", "RMTR", "PRO137"],
    ["Box Culvert 2500x2500mm", "Box Culvert", "RMTR", "PRO138"],
    ["Box Culvert 3000x3000 (70R)", "Box Culvert", "RMTR", "PRO139"],
    ["Retaining Wall H 3000mm", "Retaining wall", "RMTR", "PRO140"],
    ["Retaining Wall H 2000mm", "Retaining wall", "RMTR", "PRO141"],
    ["Retaining Wall H 1000mm", "Retaining wall", "RMTR", "PRO142"],
    ["FT Drain 900x800mm", "FT Flume", "RMTR", "PRO143"],
    ["FT Flume Drain Cover 1000x1200mm", "FT Flume", "RMTR", "PRO144"],
    ["FT Drain Cover 1000mm", "Drain Cover", "RMTR", "PRO145"],
    ["U Shape Drain 450x450 (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO146"],
    ["Transport", "Other", "RMTR", "PRO147"],
    ["Box Culvert 2500x1500mm", "Box Culvert", "RMTR", "PRO148"],
    ["Retaining Wall H 2500mm", "Retaining wall", "RMTR", "PRO149"],
    ["Perforated Drain Cover 300x300mm (Heavy)", "Drain Cover", "Quantity", "PRO150"],
    ["Box Culvert 600x1000mm", "Box Culvert", "Quantity", "PRO151"],
    ["Box Culvert 900x1000mm", "Box Culvert", "Quantity", "PRO152"],
    ["Box Culvert 800x800mm", "Box Culvert", "RMTR", "PRO153"],
    ["FT Drain 800x900mm", "FT Flume", "RMTR", "PRO154"],
    ["FT Drain 2000x1800mm", "FT Flume", "RMTR", "PRO155"],
    ["FT Drain Cover 1800mm", "Drain Cover", "RMTR", "PRO156"],
    ["FT Flume Drain 1500x1500mm", "FT Flume", "RMTR", "PRO157"],
    ["FT Flume Drain 1200x1200mm", "FT Flume", "RMTR", "PRO158"],
    ["FT Drain Cover 1200mm", "Drain Cover", "RMTR", "PRO159"],
    ["FT Drain 600x1200mm", "FT Flume", "RMTR", "PRO160"],
    ["Box Culvert 2000x2500mm", "Box Culvert", "RMTR", "PRO161"],
    ["FT Drain 1000x1000mm", "FT Flume", "RMTR", "PRO162"],
    ["FT Drain 1000x900mm", "FT Flume", "RMTR", "PRO163"],
    ["FT Drain 900x1000mm", "FT Flume", "RMTR", "PRO164"],
    ["FT Drain 900x1200mm", "FT Flume", "RMTR", "PRO166"],
    ["FT Drain 1000x1200mm", "FT Flume", "RMTR", "PRO167"],
    ["U Shape Drain 5500x3500mm", "T25 Heavy duty Drain", "RMTR", "PRO168"],
    ["U Shape Drain 5500x3300mm", "T25 Heavy duty Drain", "RMTR", "PRO169"],
    ["Drain Cover 5500x3300mm", "Drain Cover", "RMTR", "PRO170"],
    ["Drain Cover 5500x3500mm", "Drain Cover", "RMTR", "PRO171"],
    ["FT Drain Cover 800mm", "Drain Cover", "RMTR", "PRO172"],
    ["Box Culvert 2000x1000mm", "Box Culvert", "Quantity", "PRO173"],
    ["Box Culvert 3000x2500mm", "Box Culvert", "Quantity", "PRO174"],
    ["Box Culvert 2000x1500mm", "Box Culvert", "RMTR", "PRO175"],
    ["Box Culvert 3000x1000mm", "Box Culvert", "Quantity", "PRO176"],
    ["Box Culvert 3000x1250mm", "Box Culvert", "Quantity", "PRO177"],
    ["Box Culvert 3000x1500mm", "Box Culvert", "Quantity", "PRO178"],
    ["Box Culvert 3000x2000mm (70R)", "Box Culvert", "RMTR", "PRO179"],
    ["Chamber 1000x1000x800", "Boundary wall", "RMTR", "PRO180"],
    ["Railway Platform Retaining Wall", "Retaining wall", "RMTR", "PRO181"],
    ["Retaining Wall H 1600mm", "Retaining wall", "RMTR", "PRO182"],
    ["Box Culvert 1400x1400mm", "Box Culvert", "Quantity", "PRO183"],
    ["Box Culvert 1500x1400mm", "Box Culvert", "Quantity", "PRO184"],
    ["Box Culvert 2000x1800mm", "Box Culvert", "Quantity", "PRO185"],
    ["FT Drain 800x800mm", "FT Flume", "RMTR", "PRO186"],
    ["Box Culvert 1000x900mm", "Box Culvert", "Quantity", "PRO187"],
    ["Retaining Wall H 4000mm", "Retaining wall", "RMTR", "PRO188"],
    ["Retaining Wall H 3500mm", "Retaining wall", "RMTR", "PRO189"],
    ["FT Drain Cover", "FT Flume", "RMTR", "PRO190"],
    ["Stair", "Other", "RMTR", "PRO191"],
    ["U Shape Drain 750x500mm (Light)", "T6-Light duty", "RMTR", "PRO192"],
    ["U Shape Drain 750x300mm (Light)", "T6-Light duty", "RMTR", "PRO193"],
    ["U Shape Drain 750x950mm (Light)", "T6-Light duty", "RMTR", "PRO194"],
    ["FT Drain 1200x1800mm", "FT Flume", "RMTR", "PRO195"],
    ["U Shape Drain 200x175mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO196"],
    ["Wall Panel", "Retaining wall", "Cubic meter", "PRO197"],
    ["Retaining Wall H 3250mm", "Retaining wall", "RMTR", "PRO198"],
    ["Box Culvert 600x800mm", "Box Culvert", "RMTR", "PRO199"],
    ["Box Culvert 900x1200mm", "Box Culvert", "RMTR", "PRO200"],
    ["Box Culvert 1200x1200mm", "Box Culvert", "RMTR", "PRO201"],
    ["FT Drain 900x1400mm", "FT Flume", "RMTR", "PRO202"],
    ["Box Culvert 900x1400mm", "Box Culvert", "Quantity", "PRO203"],
    ["Retaining Wall H 4500mm", "Retaining wall", "RMTR", "PRO204"],
    ["Retaining Wall 2700x1390x200mm", "Retaining wall", "RMTR", "PRO205"],
    ["Boundary Wall H1800mm", "Boundary wall", "RMTR", "PRO206"],
    ["Retaining Wall 2400x1250x200mm", "Retaining wall", "RMTR", "PRO207"],
    ["Retaining Wall 3300x1850x200mm", "Retaining wall", "RMTR", "PRO208"],
    ["Retaining Wall 1500x1250x150mm", "Retaining wall", "RMTR", "PRO209"],
    ["Jersey cum Flower Pot 1500x610x830mm", "Drain Cover", "RMTR", "PRO210"],
    ["Chamber 1000x1000x1200mm", "Other", "NOS", "PRO211"],
    ["Chamber 1000mm Cover", "Other", "NOS", "PRO212"],
    ["FT Drain 1300x1600mm", "FT Flume", "RMTR", "PRO213"],
    ["FT Drain 1300x1500mm", "FT Flume", "RMTR", "PRO214"],
    ["FT Drain 1300x1400mm", "FT Flume", "RMTR", "PRO215"],
    ["FT Drain 1300x1300mm", "FT Flume", "RMTR", "PRO216"],
    ["FT Drain 1200x1300mm", "FT Flume", "RMTR", "PRO217"],
    ["FT Drain 1300x1000mm", "FT Flume", "RMTR", "PRO218"],
    ["FT Drain 1300x900mm", "FT Flume", "RMTR", "PRO219"],
    ["FT Drain 1300x800mm", "FT Flume", "RMTR", "PRO220"],
    ["FT Drain 1370x800mm", "FT Flume", "RMTR", "PRO221"],
    ["FT Drain 1370x900mm", "FT Flume", "RMTR", "PRO222"],
    ["FT Drain 1370x1000mm", "FT Flume", "RMTR", "PRO223"],
    ["FT Drain 1370x1200mm", "FT Flume", "RMTR", "PRO224"],
    ["FT Drain 1370x1300mm", "FT Flume", "RMTR", "PRO225"],
    ["FT Drain 1370x1400mm", "FT Flume", "RMTR", "PRO226"],
    ["FT Drain 1370x1500mm", "FT Flume", "RMTR", "PRO227"],
    ["FT Drain 1370x1600mm", "FT Flume", "RMTR", "PRO228"],
    ["FT Drain Cover 1370mm", "FT Flume", "RMTR", "PRO229"],
    ["Section 1-1", "Other", "RMTR", "PRO230"],
    ["Section 2A-2A (1300x800mm FT)", "FT Flume", "RMTR", "PRO231"],
    ["Section 2-2 (1000x800mm FT)", "FT Flume", "RMTR", "PRO232"],
    ["Section 3-3 (750x600mm T6)", "T6-Light duty", "RMTR", "PRO233"],
    ["Section 4-4 (450x450mm T6)", "T6-Light duty", "RMTR", "PRO234"],
    ["Section A-A (450x450mm T6)", "T6-Light duty", "RMTR", "PRO235"],
    ["Section A-A 300x400mm U Shape Drain", "Other", "RMTR", "PRO236"],
    ["Section B-B (600x600mm T6)", "T6-Light duty", "RMTR", "PRO237"],
    ["Section C-C (600x900mm T6)", "T6-Light duty", "RMTR", "PRO238"],
    ["Section C-C 600x1200mm U Shape Drain", "Other", "RMTR", "PRO239"],
    ["Section D-D (800x1200mm FT)", "FT Flume", "RMTR", "PRO240"],
    ["Section D-D 750x1500mm U Shape Drain", "Other", "RMTR", "PRO241"],
    ["FT Drain 1500x1800mm", "FT Flume", "RMTR", "PRO242"],
    ["FT Drain 1800x1800mm", "FT Flume", "RMTR", "PRO243"],
    ["FT Drain Cover 800x600mm", "Drain Cover", "RMTR", "PRO244"],
    ["RCC Hume Pipe NP2 Class 150mm Dia", "Other", "RMTR", "PRO245"],
    ["RCC Hume Pipe NP2 Class 200mm Dia", "Other", "RMTR", "PRO246"],
    ["RCC Hume Pipe NP2 Class 300mm Dia", "Other", "RMTR", "PRO247"],
    ["RCC Hume Pipe NP2 Class 400mm Dia", "Other", "RMTR", "PRO248"],
    ["Water Tank 4000KL", "Other", "Pieces", "PRO249"],
    ["Box Culvert 6000x3000mm", "Box Culvert", "Quantity", "PRO250"],
    ["Drain Cover 1500x600mm (Heavy)", "Drain Cover", "RMTR", "PRO251"],
    ["1765W x 1000L x 130T mm", "FT Flume", "RMTR", "PRO252"],
    ["1080W x 1000L x 90T mm", "FT Flume", "RMTR", "PRO253"],
    ["790W x 1000L x 90T mm", "FT Flume", "RMTR", "PRO254"],
    ["FT Drain 900x1300mm", "FT Flume", "RMTR", "PRO255"],
    ["FT Drain 900x1500mm", "FT Flume", "RMTR", "PRO256"],
    ["FT Drain 900x1600mm", "FT Flume", "RMTR", "PRO257"],
    ["FT Drain 900x1800mm", "FT Flume", "RMTR", "PRO258"],
    ["Retaining Wall H 2750mm", "Retaining wall", "RMTR", "PRO259"],
    ["Retaining Wall H 3750mm", "Retaining wall", "RMTR", "PRO260"],
    ["Width 1400mm Cover", "FT Flume", "RMTR", "PRO261"],
    ["Bunker", "Other", "RMTR", "PRO262"],
    ["FT Drain 1500x1400mm", "FT Flume", "RMTR", "PRO263"],
    ["FT Drain 1800x1400mm", "FT Flume", "RMTR", "PRO264"],
    ["FT Flume Drain 1200x1000mm", "FT Flume", "RMTR", "PRO265"],
    ["Column C1 530x530x3600mm", "Other", "NOS", "PRO267"],
    ["Column C3 530x530x3600mm", "Other", "NOS", "PRO268"],
    ["Panel 2820x1000x80mm", "Other", "NOS", "PRO269"],
    ["Column C2 350x530x3600mm", "Other", "NOS", "PRO270"],
    ["720W x 500L x 80H mm", "T25 Heavy duty Drain", "RMTR", "PRO271"],
    ["1080W x 1000L x 100H mm", "FT Flume", "RMTR", "PRO272"],
    ["1600W x 1000L x 130H mm", "FT Flume", "RMTR", "PRO273"],
    ["2200W x 1000L x 130H mm", "FT Flume", "RMTR", "PRO274"],
    ["FT Drain 1200x800mm", "FT Flume", "RMTR", "PRO275"],
    ["1000x1500x150mm Precast Cover", "Other", "NOS", "PRO276"],
    ["Cover 500x410x110mm (For 300x450mm Drain)", "Drain Cover", "RMTR", "PRO277"],
    ["Cover 500x565x130mm (For 450x600mm Drain)", "Drain Cover", "RMTR", "PRO278"],
    ["Flight", "Other", "Cubic meter", "PRO279"],
    ["Landing", "Other", "Cubic meter", "PRO280"],
    ["Wall", "Other", "Cubic meter", "PRO281"],
    ["Panel 3800x2750x100mm", "Other", "Cubic meter", "PRO282"],
    ["Panel 3100x1000x100mm", "Other", "Cubic meter", "PRO283"],
    ["Panel 3800x2750x150mm", "Other", "Cubic meter", "PRO284"],
    ["Panel 3100x1000x150mm", "Other", "Cubic meter", "PRO285"],
    ["Box Culvert 2000x1000x1000mm", "Box Culvert", "Quantity", "PRO286"],
    ["Box Culvert 2000x1500x1000mm", "Box Culvert", "Quantity", "PRO287"],
    ["Box Culvert 2000x2000x1000mm", "Box Culvert", "Quantity", "PRO288"],
    ["Box Culvert 2000x2500x1000mm", "Box Culvert", "Quantity", "PRO289"],
    ["Box Culvert 2500x1500x1000mm", "Box Culvert", "Quantity", "PRO290"],
    ["Box Culvert 3000x1000x1000mm", "Box Culvert", "Quantity", "PRO291"],
    ["Box Culvert 3000x1250x1000mm", "Box Culvert", "Quantity", "PRO292"],
    ["Box Culvert 3000x1500x1000mm", "Box Culvert", "Quantity", "PRO293"],
    ["Box Culvert 3000x2000x1000mm", "Box Culvert", "Quantity", "PRO294"],
    ["Box Culvert 3000x2500x1000mm", "Box Culvert", "Quantity", "PRO295"],
    ["Double Box Culvert 2000x1000x1000mm", "Box Culvert", "Quantity", "PRO296"],
    ["Double Box Culvert 2000x1500x1000mm", "Box Culvert", "Quantity", "PRO297"],
    ["Double Box Culvert 2000x2000x1000mm", "Box Culvert", "Quantity", "PRO298"],
    ["Double Box Culvert 2000x2500x1000mm", "Box Culvert", "Quantity", "PRO299"],
    ["Double Box Culvert 2500x1500x1000mm", "Box Culvert", "Quantity", "PRO300"],
    ["Double Box Culvert 3000x1000x1000mm", "Box Culvert", "Quantity", "PRO301"],
    ["Double Box Culvert 3000x1250x1000mm", "Box Culvert", "Quantity", "PRO302"],
    ["Double Box Culvert 3000x1500x1000mm", "Box Culvert", "Quantity", "PRO303"],
    ["Double Box Culvert 3000x2000x1000mm", "Box Culvert", "Quantity", "PRO304"],
    ["Double Box Culvert 3000x2500x1000mm", "Box Culvert", "Quantity", "PRO305"],
    ["FT Drain 1000x800mm", "FT Flume", "RMTR", "PRO306"],
    ["FT Drain 1800x1200mm", "FT Flume", "RMTR", "PRO307"],
    ["Drain Cover 450x600mm (Heavy)", "Drain Cover", "RMTR", "PRO308"],
    ["Slab 7x1x0.3M", "Other", "NOS", "PRO309"],
    ["Slab 6x1x0.3M", "Other", "NOS", "PRO310"],
    ["Double Box Culvert 1500x1500mm", "Box Culvert", "Quantity", "PRO311"],
    ["Road Slab", "Other", "NOS", "PRO312"],
    ["Side Wall", "Other", "NOS", "PRO313"],
    ["Retaining Wall H 2710mm", "Retaining wall", "RMTR", "PRO314"],
    ["Retaining Wall H 3210mm", "Retaining wall", "RMTR", "PRO315"],
    ["Retaining Wall H 4100mm", "Retaining wall", "RMTR", "PRO316"],
    ["Retaining Wall H 3160mm", "Retaining wall", "RMTR", "PRO317"],
    ["Cover 1100x900x150mm", "Drain Cover", "RMTR", "PRO318"],
    ["Cover 1100x900x100mm", "Drain Cover", "RMTR", "PRO319"],
    ["Chamber 1000x1000x1400mm", "Other", "NOS", "PRO320"],
    ["U Shape Drain 600x750mm (Heavy)", "Drain Cover", "RMTR", "PRO321"],
    ["Roadside Median", "Other", "RMTR", "PRO322"],
    ["Water Tank 5000 Liter", "Other", "NOS", "PRO323"],
    ["FT Drain 1000x1800mm", "FT Flume", "RMTR", "PRO324"],
    ["FT Drain 1400x1400mm", "FT Flume", "RMTR", "PRO325"],
    ["FT Drain Cover 700mm", "Drain Cover", "RMTR", "PRO326"],
    ["FT Drain 1500x1600mm", "FT Flume", "RMTR", "PRO327"],
    ["Box Culvert 1500x1000mm", "Box Culvert", "Quantity", "PRO328"],
    ["Box Culvert 1400x900mm", "Box Culvert", "Quantity", "PRO329"],
    ["Box Culvert 1800x1400mm", "Box Culvert", "Quantity", "PRO330"],
    ["Jersey Barrier 3045x840x610mm", "Other", "Quantity", "PRO331"],
    ["Box Culvert 1200x1000mm", "Box Culvert", "RMTR", "PRO332"],
    ["Section A-A", "Other", "RMTR", "PRO333"],
    ["Section B-B", "Other", "RMTR", "PRO334"],
    ["Section C-C", "Other", "RMTR", "PRO335"],
    ["Section D-D", "Other", "RMTR", "PRO336"],
    ["Box Culvert 1000x1200mm", "Box Culvert", "RMTR", "PRO337"],
    ["Retaining Wall H 1500mm", "Retaining wall", "RMTR", "PRO338"],
    ["Retaining Wall H 1200mm", "Retaining wall", "RMTR", "PRO339"],
    ["Retaining Wall H 1800mm", "Retaining wall", "RMTR", "PRO340"],
    ["FT Drain 2000x1200mm", "FT Flume", "RMTR", "PRO341"],
    ["FT Drain 800x1400mm", "FT Flume", "RMTR", "PRO342"],
    ["FT Flume Drain 1000x1300mm", "FT Flume", "RMTR", "PRO343"],
    ["FT Flume Drain 1200x1600mm", "FT Flume", "RMTR", "PRO344"],
    ["FT Flume Drain 700x1200mm", "FT Flume", "RMTR", "PRO345"],
    ["FT Flume Drain 1000x1500mm", "FT Flume", "RMTR", "PRO346"],
    ["Cover 410x500x110mm", "Drain Cover", "RMTR", "PRO347"],
    ["Cover 440x500x60mm", "Drain Cover", "RMTR", "PRO348"],
    ["Box Culvert 3200x3200mm", "Box Culvert", "RMTR", "PRO349"],
    ["100mm Thickness Precast Wall", "Other", "SQM", "PRO350"],
    ["FT Flume Drain 1400x1200mm", "FT Flume", "RMTR", "PRO351"],
    ["Box Culvert 1400x1200mm", "Box Culvert", "RMTR", "PRO352"],
    ["FT Flume Drain 1200x1200mm", "FT Flume", "RMTR", "PRO353"],
    ["FT Flume Drain Cover 1200x1200mm", "Drain Cover", "RMTR", "PRO355"],
    ["Box Culvert 3000x3000", "Box Culvert", "RMTR", "PRO356"],
    ["U Shape Drain 450x600mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO357"],
    ["Slab (Steel 100 Kg)", "Other", "NOS", "PRO358"],
    ["Column Beam (Steel 210 Kg)", "Other", "NOS", "PRO359"],
    ["Staircase (Steel 110 Kg)", "Other", "NOS", "PRO360"],
    ["Supply of Fittings and Furnishings", "Other", "NOS", "PRO361"],
    ["M50 Precast Modular Bunker (3mx3mx3m)", "Other", "NOS", "PRO362"],
    ["Retaining Wall 2500x3400x1000mm", "Retaining wall", "RMTR", "PRO363"],
    ["Retaining Wall 2500x2300x1000mm", "Retaining wall", "RMTR", "PRO364"],
    ["FT Drain 2000x1500mm", "FT Flume", "RMTR", "PRO365"],
    ["FT Drain 1000x1400mm", "FT Flume", "RMTR", "PRO366"],
    ["Box Culvert 1000x1400mm", "Box Culvert", "RMTR", "PRO367"],
    ["U Shape Drain 300x600mm (Light)", "T6-Light duty", "RMTR", "PRO368"],
    ["Retaining Wall H 800mm", "Retaining wall", "RMTR", "PRO369"],
    ["Retaining Wall H 2250mm", "Retaining wall", "RMTR", "PRO370"],
    ["U Shape Drain 1500x1200mm (Heavy)", "T25 Heavy duty Drain", "RMTR", "PRO371"],
    ["FT Drain 1600x900mm", "FT Flume", "RMTR", "PRO372"],
    ["FT Drain Cover 1600mm", "Drain Cover", "RMTR", "PRO373"],
    ["FT Flume Drain Cover 700x900mm", "Drain Cover", "RMTR", "PRO374"],
    ["FT Flume Drain Cover 1600x1400mm", "Drain Cover", "RMTR", "PRO375"],
    ["LID 1800x400x200mm", "Lid Cover", "RMTR", "PRO376"],
    ["LID 900x450x200mm", "Lid Cover", "RMTR", "PRO377"],
    ["LID 1500x600x200mm", "Lid Cover", "RMTR", "PRO378"],
    ["FT Drain 1800x900mm", "FT Flume", "RMTR", "PRO379"],
  ];

  // Use a Set to skip any duplicate productCodes
  const seenCodes = new Set<string>();
  const uniqueProducts = productList.filter(([_name, _cat, _unit, code]) => {
    if (seenCodes.has(code)) return false;
    seenCodes.add(code);
    return true;
  });

  await prisma.product.createMany({
    data: uniqueProducts.map(([name, category, unit, productCode]) => ({
      name,
      category,
      unit,
      productCode,
    })),
  });
  console.log(`  Seeded ${uniqueProducts.length} products`);

  // ── 6. Leads with LeadProducts ───────────────────────────────────────────────
  console.log('Seeding leads...');

  const lead1 = await prisma.lead.create({
    data: {
      company: 'NHAI - NH48 Project',
      contact: 'Dir. R.K. Verma',
      phone: '+91 11234 56789',
      email: 'rk.verma@nhai.gov.in',
      type: 'hot',
      stage: 'Negotiation',
      value: 34000000,
      location: 'Delhi / Rajasthan',
      lastContact: '2026-02-28',
      nextFollowUp: '2026-03-03',
      notes: 'Price negotiation ongoing. Decision by next week.',
      customerType: 'Government / Municipality',
      source: 'direct',
      assignedTo: 'mayur',
      createdDate: '2026-02-15',
      quotationSentDate: '2026-02-18',
      products: {
        create: [{ product: 'FT Flume', qty: 850 }],
      },
    },
  });

  const lead2 = await prisma.lead.create({
    data: {
      company: 'L&T Construction',
      contact: 'Kavita Patel',
      phone: '+91 22987 65432',
      email: 'kavita.p@lntecc.com',
      type: 'hot',
      stage: 'Production',
      value: 15200000,
      location: 'Pune',
      lastContact: '2026-02-27',
      nextFollowUp: '2026-03-04',
      notes: 'Production 60% complete. On schedule.',
      customerType: 'Contractors & Builders',
      source: 'reference',
      assignedTo: 'rahul',
      createdDate: '2026-02-01',
      quotationSentDate: '2026-02-08',
      products: {
        create: [{ product: 'Precast Box Culvert', qty: 300 }],
      },
    },
  });

  const lead3 = await prisma.lead.create({
    data: {
      company: 'Reliance Industries - Jamnagar',
      contact: 'Vivek Mishra',
      phone: '+91 22567 89123',
      email: 'vivek.m@ril.com',
      type: 'hot',
      stage: 'Delivery',
      value: 7600000,
      location: 'Jamnagar, Gujarat',
      lastContact: '2026-02-28',
      nextFollowUp: '2026-03-01',
      notes: 'Final batch dispatch tomorrow.',
      customerType: 'Large Manufacturing Industry',
      source: 'direct',
      assignedTo: 'prashant',
      createdDate: '2026-01-28',
      quotationSentDate: '2026-02-05',
      products: {
        create: [{ product: 'U Shape Drain (Heavy)', qty: 1200 }],
      },
    },
  });

  const lead4 = await prisma.lead.create({
    data: {
      company: 'Surat Municipal Corporation',
      contact: 'IAS Priya Sharma',
      phone: '+91 261 000 1234',
      email: 'priya.s@suratmunicipal.gov.in',
      type: 'warm',
      stage: 'Quotation Sent',
      value: 12500000,
      location: 'Surat, Gujarat',
      lastContact: '2026-02-25',
      nextFollowUp: '2026-03-05',
      notes: 'Government drainage project. Awaiting approval.',
      customerType: 'Government / Municipality',
      source: 'indiamart',
      assignedTo: 'prashant',
      createdDate: '2026-02-18',
      quotationSentDate: '2026-02-20',
      products: {
        create: [{ product: 'U Shape Drain (Light)', qty: 2200 }],
      },
    },
  });

  const lead5 = await prisma.lead.create({
    data: {
      company: 'Adani Wilmar - Mundra',
      contact: 'Sanjay Joshi',
      phone: '+91 79456 78901',
      email: 's.joshi@adaniwilmar.com',
      type: 'warm',
      stage: 'Inquiry / Lead',
      value: 6300000,
      location: 'Mundra, Gujarat',
      lastContact: '2026-02-20',
      nextFollowUp: '2026-03-06',
      notes: 'Plant boundary wall requirement. Site visit planned.',
      customerType: 'Large Manufacturing Industry',
      source: 'meta',
      assignedTo: 'prashant',
      createdDate: '2026-02-18',
      quotationSentDate: null,
      products: {
        create: [{ product: 'Earth Retaining Wall', qty: 500 }],
      },
    },
  });

  const lead6 = await prisma.lead.create({
    data: {
      company: 'Vikram Solar',
      contact: 'Anand Mehta',
      phone: '+91 79234 56789',
      email: 'anand@vikramsolar.com',
      type: 'warm',
      stage: 'Negotiation',
      value: 4800000,
      location: 'Rajkot, Gujarat',
      lastContact: '2026-02-22',
      nextFollowUp: '2026-03-07',
      notes: 'Solar farm compound wall. Competitive pricing needed.',
      customerType: 'Large Manufacturing Industry',
      source: 'justdial',
      assignedTo: 'prashant',
      createdDate: '2026-02-16',
      quotationSentDate: '2026-02-22',
      products: {
        create: [{ product: 'Compound Wall (RCC Prestressed)', qty: 1200 }],
      },
    },
  });

  const lead7 = await prisma.lead.create({
    data: {
      company: 'NTPC - Power Project',
      contact: 'Dir. S. Kumar',
      phone: '+91 11456 78901',
      email: 's.kumar@ntpc.co.in',
      type: 'warm',
      stage: 'Quotation Sent',
      value: 18900000,
      location: 'Bhopal, Madhya Pradesh',
      lastContact: '2026-02-19',
      nextFollowUp: '2026-03-08',
      notes: 'Custom sizes needed. Engineer meeting on 10 Mar.',
      customerType: 'Government / Municipality',
      source: 'direct',
      assignedTo: 'deepak',
      createdDate: '2026-02-10',
      quotationSentDate: '2026-02-15',
      products: {
        create: [{ product: 'Precast Box Culvert', qty: 400 }],
      },
    },
  });

  const lead8 = await prisma.lead.create({
    data: {
      company: 'Tata Motors - Sanand Plant',
      contact: 'Rohan Shah',
      phone: '+91 79345 67890',
      email: 'r.shah@tatamotors.com',
      type: 'cold',
      stage: 'Inquiry / Lead',
      value: 3200000,
      location: 'Sanand, Gujarat',
      lastContact: '2026-02-10',
      nextFollowUp: '2026-03-12',
      notes: 'Not responding. Re-engage with updated catalogue.',
      customerType: 'Large Manufacturing Industry',
      source: 'indiamart',
      assignedTo: 'prashant',
      createdDate: '2026-02-05',
      quotationSentDate: null,
      products: {
        create: [{ product: 'U Shape Drain (Heavy)', qty: 600 }],
      },
    },
  });

  const lead9 = await prisma.lead.create({
    data: {
      company: 'NHSRCL (Bullet Train)',
      contact: 'Project Head V. Rao',
      phone: '+91 79123 45678',
      email: 'v.rao@nhsrcl.in',
      type: 'hot',
      stage: 'Order Confirmed',
      value: 48000000,
      location: 'Surat, Gujarat',
      lastContact: '2026-02-26',
      nextFollowUp: '2026-03-03',
      notes: 'Major NHSRCL order. PO received. Production planning in progress.',
      customerType: 'Government / Municipality',
      source: 'direct',
      assignedTo: 'prashant',
      createdDate: '2026-02-01',
      quotationSentDate: '2026-02-10',
      products: {
        create: [{ product: 'FT Flume', qty: 1800 }],
      },
    },
  });

  const lead10 = await prisma.lead.create({
    data: {
      company: 'Godrej & Boyce - Plant',
      contact: 'Deepa Nair',
      phone: '+91 22456 78012',
      email: 'deepa@godrejboyce.com',
      type: 'cold',
      stage: 'Quotation Sent',
      value: 2100000,
      location: 'Mumbai, Maharashtra',
      lastContact: '2026-02-05',
      nextFollowUp: '2026-03-15',
      notes: 'Comparing with local competitors.',
      customerType: 'Contractors & Builders',
      source: 'meta',
      assignedTo: 'rahul',
      createdDate: '2026-01-28',
      quotationSentDate: '2026-02-08',
      products: {
        create: [{ product: 'Compound Wall (RCC Prestressed)', qty: 800 }],
      },
    },
  });

  const lead11 = await prisma.lead.create({
    data: {
      company: 'Dedicated Freight Corridor',
      contact: 'Eng. Rajesh Mistry',
      phone: '+91 11567 89012',
      email: 'rmistry@dfccil.com',
      type: 'hot',
      stage: 'Payment Collected',
      value: 9500000,
      location: 'Gujarat Section',
      lastContact: '2026-02-15',
      nextFollowUp: '',
      notes: 'Project completed. Final payment received.',
      customerType: 'Government / Municipality',
      source: 'direct',
      assignedTo: 'prashant',
      createdDate: '2026-01-05',
      quotationSentDate: '2026-01-10',
      products: {
        create: [{ product: 'Precast Box Culvert', qty: 180 }],
      },
    },
  });

  console.log(`  Seeded 11 leads with products`);

  // ── 7. Tasks ─────────────────────────────────────────────────────────────────
  console.log('Seeding tasks...');
  await prisma.task.createMany({
    data: [
      {
        title: 'Follow up with Surat Municipal Corp on drainage quotation',
        dueDate: '2026-03-05',
        priority: 'high',
        done: false,
        company: 'Surat Municipal Corporation',
      },
      {
        title: 'Send L&T production progress report (60% complete)',
        dueDate: '2026-03-04',
        priority: 'high',
        done: false,
        company: 'L&T Construction',
      },
      {
        title: 'Prepare revised pricing for NHAI negotiation',
        dueDate: '2026-03-03',
        priority: 'high',
        done: false,
        company: 'NHAI - NH48 Project',
      },
      {
        title: 'Schedule NTPC engineer meeting - custom box culvert sizes',
        dueDate: '2026-03-08',
        priority: 'high',
        done: false,
        company: 'NTPC - Power Project',
      },
      {
        title: 'Confirm Reliance final delivery batch dispatch',
        dueDate: '2026-03-01',
        priority: 'high',
        done: false,
        company: 'Reliance Industries - Jamnagar',
      },
      {
        title: 'NHSRCL - Initiate production planning for 1800 FT Flumes',
        dueDate: '2026-03-03',
        priority: 'high',
        done: false,
        company: 'NHSRCL (Bullet Train)',
      },
      {
        title: 'Site visit to Adani Wilmar - Earth Retaining Wall requirement',
        dueDate: '2026-03-06',
        priority: 'medium',
        done: false,
        company: 'Adani Wilmar - Mundra',
      },
      {
        title: 'Re-engage Tata Motors Sanand - send updated brochure',
        dueDate: '2026-03-12',
        priority: 'medium',
        done: false,
        company: 'Tata Motors - Sanand Plant',
      },
      {
        title: 'Send Vikram Solar competitive compound wall pricing',
        dueDate: '2026-03-07',
        priority: 'medium',
        done: false,
        company: 'Vikram Solar',
      },
      {
        title: 'Send project completion certificate to DFC',
        dueDate: '2026-03-10',
        priority: 'low',
        done: true,
        company: 'Dedicated Freight Corridor',
      },
    ],
  });

  // ── 8. Quotations ────────────────────────────────────────────────────────────
  console.log('Seeding quotations...');
  await prisma.quotation.createMany({
    data: [
      {
        id: 'TI-Q-2026-001',
        company: 'NHAI - NH48 Project',
        product: 'FT Flume',
        size: 'H:1200',
        qty: 850,
        rate: 40000,
        total: 34000000,
        status: 'Negotiating',
        date: '2026-02-18',
        validTill: '2026-03-18',
      },
      {
        id: 'TI-Q-2026-002',
        company: 'Surat Municipal Corporation',
        product: 'U Shape Drain (Light)',
        size: '600\u00d7300',
        qty: 2200,
        rate: 5682,
        total: 12500000,
        status: 'Pending',
        date: '2026-02-20',
        validTill: '2026-03-20',
      },
      {
        id: 'TI-Q-2026-003',
        company: 'NTPC - Power Project',
        product: 'Precast Box Culvert',
        size: 'Custom',
        qty: 400,
        rate: 47250,
        total: 18900000,
        status: 'Under Review',
        date: '2026-02-15',
        validTill: '2026-03-15',
      },
      {
        id: 'TI-Q-2026-004',
        company: 'NHSRCL (Bullet Train)',
        product: 'FT Flume',
        size: 'H:1500',
        qty: 1800,
        rate: 26667,
        total: 48000000,
        status: 'Accepted',
        date: '2026-02-10',
        validTill: '2026-03-10',
      },
      {
        id: 'TI-Q-2026-005',
        company: 'Vikram Solar',
        product: 'Compound Wall (RCC Prestressed)',
        size: 'H:2400',
        qty: 1200,
        rate: 4000,
        total: 4800000,
        status: 'Negotiating',
        date: '2026-02-22',
        validTill: '2026-03-22',
      },
      {
        id: 'TI-Q-2026-006',
        company: 'Godrej & Boyce - Plant',
        product: 'Compound Wall (RCC Prestressed)',
        size: 'H:2100',
        qty: 800,
        rate: 2625,
        total: 2100000,
        status: 'Pending',
        date: '2026-02-08',
        validTill: '2026-03-08',
      },
      {
        id: 'TI-Q-2026-007',
        company: 'Dedicated Freight Corridor',
        product: 'Precast Box Culvert',
        size: '1000\u00d71000',
        qty: 180,
        rate: 52778,
        total: 9500000,
        status: 'Accepted',
        date: '2026-01-10',
        validTill: '2026-02-10',
      },
    ],
  });

  // ── 9. Payments ──────────────────────────────────────────────────────────────
  console.log('Seeding payments...');
  await prisma.payment.createMany({
    data: [
      {
        id: 'TI-INV-001',
        company: 'NHSRCL (Bullet Train)',
        amount: 24000000,
        type: 'Advance (50%)',
        status: 'Received',
        date: '2026-02-12',
        dueDate: '2026-02-12',
      },
      {
        id: 'TI-INV-002',
        company: 'L&T Construction',
        amount: 7600000,
        type: 'Advance (50%)',
        status: 'Received',
        date: '2026-02-10',
        dueDate: '2026-02-10',
      },
      {
        id: 'TI-INV-003',
        company: 'Reliance Industries - Jamnagar',
        amount: 7600000,
        type: 'Full Payment',
        status: 'Received',
        date: '2026-02-20',
        dueDate: '2026-02-20',
      },
      {
        id: 'TI-INV-004',
        company: 'Dedicated Freight Corridor',
        amount: 9500000,
        type: 'Full Payment',
        status: 'Received',
        date: '2026-02-15',
        dueDate: '2026-02-15',
      },
      {
        id: 'TI-INV-005',
        company: 'NHSRCL (Bullet Train)',
        amount: 24000000,
        type: 'Balance (50%)',
        status: 'Pending',
        date: null,
        dueDate: '2026-05-01',
      },
      {
        id: 'TI-INV-006',
        company: 'L&T Construction',
        amount: 7600000,
        type: 'Balance (50%)',
        status: 'Pending',
        date: null,
        dueDate: '2026-04-01',
      },
      {
        id: 'TI-INV-007',
        company: 'NHAI - NH48 Project',
        amount: 17000000,
        type: 'Advance (50%)',
        status: 'Awaiting PO',
        date: null,
        dueDate: '2026-03-25',
      },
    ],
  });

  // ── 10. Dispatches ───────────────────────────────────────────────────────────
  console.log('Seeding dispatches...');
  await prisma.dispatch.createMany({
    data: [
      {
        leadId: lead2.id,
        qty: 100,
        dispatchDate: '2026-02-15',
        transporter: 'Shree Maruti Transport',
        vehicleNo: 'GJ-05-CX-4521',
        driverName: 'Ramesh Patel',
        driverPhone: '+91 98765 43210',
        challanNo: 'DC-2026-001',
        notes: 'First batch - 100 box culverts',
      },
      {
        leadId: lead2.id,
        qty: 80,
        dispatchDate: '2026-02-22',
        transporter: 'VRL Logistics',
        vehicleNo: 'GJ-05-AZ-7832',
        driverName: 'Suresh Kumar',
        driverPhone: '+91 97654 32109',
        challanNo: 'DC-2026-002',
        notes: 'Second batch - 80 box culverts',
      },
      {
        leadId: lead3.id,
        qty: 300,
        dispatchDate: '2026-02-10',
        transporter: 'Navkar Transport',
        vehicleNo: 'GJ-21-BN-1245',
        driverName: 'Kamlesh Solanki',
        driverPhone: '+91 96543 21098',
        challanNo: 'DC-2026-003',
        notes: 'Batch 1 - heavy drains 600\u00d7600',
      },
      {
        leadId: lead3.id,
        qty: 250,
        dispatchDate: '2026-02-18',
        transporter: 'Navkar Transport',
        vehicleNo: 'GJ-21-BN-1245',
        driverName: 'Kamlesh Solanki',
        driverPhone: '+91 96543 21098',
        challanNo: 'DC-2026-004',
        notes: 'Batch 2 - heavy drains 600\u00d7600',
      },
      {
        leadId: lead3.id,
        qty: 250,
        dispatchDate: '2026-02-25',
        transporter: 'Shree Maruti Transport',
        vehicleNo: 'GJ-05-DX-9988',
        driverName: 'Bhavesh Rathod',
        driverPhone: '+91 95432 10987',
        challanNo: 'DC-2026-005',
        notes: 'Batch 3 - heavy drains 600\u00d7600',
      },
      {
        leadId: lead11.id,
        qty: 100,
        dispatchDate: '2026-01-20',
        transporter: 'VRL Logistics',
        vehicleNo: 'GJ-05-AZ-7832',
        driverName: 'Suresh Kumar',
        driverPhone: '+91 97654 32109',
        challanNo: 'DC-2026-006',
        notes: 'DFC Phase 1 delivery',
      },
      {
        leadId: lead11.id,
        qty: 80,
        dispatchDate: '2026-02-05',
        transporter: 'Gati Transport',
        vehicleNo: 'GJ-06-KP-3344',
        driverName: 'Vijay Parmar',
        driverPhone: '+91 94321 09876',
        challanNo: 'DC-2026-007',
        notes: 'DFC final batch - project complete',
      },
    ],
  });

  // ── 11. Company Profile ──────────────────────────────────────────────────────
  console.log('Seeding company profile...');
  await prisma.companyProfile.create({
    data: {
      id: 1,
      name: 'Trilok Infratech',
      address: 'Survey No. 123, GIDC Industrial Estate',
      city: 'Surat',
      state: 'Gujarat',
      gst: '',
      phone: '+91 97265 81000',
      email: 'info@trilokinfratech.com',
      logoUrl: '',
    },
  });

  // ── 12. Notification Preferences ─────────────────────────────────────────────
  console.log('Seeding notification preferences...');
  await prisma.notificationPref.create({
    data: {
      id: 1,
      followUpReminder: true,
      overdueAlert: true,
      emailNotifications: false,
      reminderDaysBefore: 1,
    },
  });

  console.log('Seeding complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
