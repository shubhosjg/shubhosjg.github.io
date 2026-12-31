const fs = require('fs');
const d = require('docx');
const { Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  AlignmentType, LevelFormat, VerticalAlign, ShadingType, TabStopType } = d;

const F = 'Poppins';
const NAVY = '192444', ACC = '2E6BE6', INK = '2B2F38', MUTE = '6B7280', PANEL = 'F3F5FA', LINE = 'DCE1EC';
const pt = n => Math.round(n * 20);
const px = n => Math.round(n * 96 / 72);
const NB = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };
const LS = 220;
const MAIN_W = 345.5, GAP = 16, SIDE_W = 166;

const r = (text, o = {}) => new TextRun({ text, font: F, size: o.size || 16, bold: o.bold, color: o.color || INK, characterSpacing: o.cs });
const p = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [children],
  spacing: { before: o.before || 0, after: o.after || 0, line: o.line || LS }, keepNext: o.keepNext, ...(o.extra || {}) });

// bold-aware run builder: text with **bold** segments
// **bold** and [[link text|https://url]] segments
const rich = (t, size = 16) => t.split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/).filter(Boolean).map(s => {
  if (s.startsWith('**')) return r(s.slice(2, -2), { size, bold: true, color: NAVY });
  if (s.startsWith('[[')) { const [txt, url] = s.slice(2, -2).split('|');
    return new d.ExternalHyperlink({ link: url, children: [new TextRun({ text: txt, font: F, size, color: ACC })] }); }
  return r(s, { size }); });

const h2 = (text, rule = true, before = 0) => new Paragraph({
  children: [r(text.toUpperCase(), { size: 19, bold: true, color: NAVY, cs: 26 })],
  spacing: { before, after: 110, line: LS }, keepNext: true,
  border: rule ? { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 3 } } : undefined });
const bullet = (t, sub) => new Paragraph({ children: rich(t), numbering: { reference: sub ? 'sub' : 'dot', level: 0 },
  spacing: { before: 0, after: 25, line: LS } });
const group = t => p(r(t.toUpperCase(), { size: 13, bold: true, color: MUTE, cs: 20 }), { before: 70, after: 10, keepNext: true });

// Company logos (assets/), shown before the company name, 11pt tall
const LOGOS = {
  ssl: { file: 'logo-sslcommerz.png', ratio: 1019 / 200 },
  bdapps: { file: 'logo-bdapps.png', ratio: 654 / 192 },
};
const logoRun = key => { const l = LOGOS[key]; const h = px(11);
  return new ImageRun({ type: 'png', data: fs.readFileSync(__dirname + '/../assets/' + l.file), transformation: { width: Math.round(h * l.ratio), height: h } }); };
function jobHead(co, extra, dates, role, logo, url) {
  const name = r(co, { size: 19, bold: true, color: NAVY });
  return [
    // logo on its own line, above the company name
    ...(logo ? [new Paragraph({ keepNext: true, spacing: { before: 120, after: 30 }, children: [logoRun(logo)] })] : []),
    new Paragraph({ keepNext: true, spacing: { before: logo ? 0 : 120, after: 0, line: LS },
      tabStops: [{ type: TabStopType.RIGHT, position: pt(MAIN_W) }],
      children: [
        url ? new d.ExternalHyperlink({ link: url, children: [name] }) : name, ...(extra ? [r(' ' + extra, { size: 16, color: MUTE })] : []),
        r('\t' + dates, { size: 15, color: MUTE })] }),
    p(r(role, { size: 16, color: ACC }), { after: 40, keepNext: true }),
  ];
}
function timeline(stages) {
  const colW = MAIN_W / 4, full = [0, 1, 2, 3].map(i => stages[i]);
  const cells = row => full.map((s, i) => new TableCell({
    width: { size: pt(colW), type: WidthType.DXA }, margins: { top: row ? 20 : 0, bottom: 0, left: 0, right: 40 },
    borders: { top: NB, left: NB, right: NB,
      bottom: row === 0 && s && i < stages.length - 1 ? { style: BorderStyle.SINGLE, size: 10, color: LINE } : NB },
    children: row === 0 ? [p(s ? r(s.cur ? '●' : '○', { size: 15, bold: true, color: ACC }) : r(''), { line: 170 })]
      : s ? [p(r(s.role, { size: 14, bold: true, color: NAVY }), { line: 220 }), p(r(s.when, { size: 13, color: MUTE }), { line: 220 })] : [p(r(''))] }));
  return new Table({ width: { size: pt(MAIN_W), type: WidthType.DXA }, columnWidths: full.map(() => pt(colW)), borders: noB,
    rows: [new TableRow({ children: cells(0) }), new TableRow({ children: cells(1) })] });
}

// ---------- header ----------
const photo = new ImageRun({ type: 'png', data: fs.readFileSync(__dirname + '/photo_ring.png'), transformation: { width: 91, height: 91 } });
const contact = [['✉', 'shubhosjg@gmail.com'], ['✆', '+88 01811 135 224'], ['⌂', 'Aftabnagar, Dhaka 1212'], ['in', 'linkedin.com/in/shubhosjg']]
  .flatMap(([ic, t], i) => [...(i ? [r('     ', { size: 15 })] : []), r(ic + ' ', { size: 15, bold: true, color: ACC }), r(t, { size: 15 })]);
const HEAD_PHOTO = 84;
const header = new Table({ width: { size: pt(MAIN_W + GAP + SIDE_W), type: WidthType.DXA },
  columnWidths: [pt(HEAD_PHOTO), pt(MAIN_W + GAP + SIDE_W - HEAD_PHOTO)], borders: noB,
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: pt(HEAD_PHOTO), type: WidthType.DXA }, borders: noB, verticalAlign: VerticalAlign.CENTER,
      margins: { left: 0, right: 0, top: 0, bottom: pt(10) }, children: [new Paragraph({ children: [photo] })] }),
    new TableCell({ width: { size: pt(MAIN_W + GAP + SIDE_W - HEAD_PHOTO), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
      borders: noB, margins: { left: 0, right: 0, top: 0, bottom: pt(10) }, children: [
        p(r('Shubhojit Ghosh', { size: 46, bold: true, color: NAVY }), { line: 240 }),
        p(r('Deputy Manager, Key Account Management  |  FinTech & Digital Payments', { size: 19, color: ACC }), { after: 80 }),
        p(contact)] })] })] });
const rule = new Paragraph({ children: [r('', { size: 2 })], spacing: { before: 0, after: 140, line: 40, lineRule: 'exact' },
  border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: LINE, space: 1 } } });

// ---------- main ----------
const M = [];
M.push(h2('Profile'));
M.push(p(r('FinTech and sales professional with 8+ years in business development, key account management and revenue growth. Promoted three times at SSLCOMMERZ, from Executive to Deputy Manager, while managing a 250+ merchant portfolio and consistently exceeding KPI targets. Known for consultative selling, cross-functional leadership and partnerships with embassies, NGOs, banks and MFS providers.', { size: 16 }), { after: 200, line: 245 }));
M.push(h2('Experience'));
M.push(...jobHead('SSLCOMMERZ Limited', '', 'Feb 2020 – Present · 6 yrs 11 mos', 'Deputy Manager & Business Service Lead', 'ssl', 'https://www.sslcommerz.com'));
M.push(timeline([{ role: 'Executive', when: 'Feb 2020' }, { role: 'Senior Executive', when: '2023' },
  { role: 'Assistant Manager', when: '2025' }, { role: 'Deputy Manager', when: '2026 – Present', cur: true }]));
M.push(group('Performance'));
['Achieved **116%** of revenue target, generating **BDT 38,055,309**.',
 'Generated an additional **BDT 1,624,310** through cross-selling.',
 'Grew total portfolio transaction volume by **145%**, and drove **135%** growth across the 50 lowest-growth merchants.',
 'Earned performance incentives **every quarter** since joining.'].forEach(t => M.push(bullet(t)));
M.push(group('Portfolio & Clients'));
['Manage **250+ key accounts** across Embassy, Retail, Restaurant, NGO and Business Services segments.',
 'Sole Account Manager for the Embassy & NGO segment, including the Thai, Russian and Indonesian Embassies and VFS Global.',
 'Onboarded **45+ merchants** from 5 segments and retained high-value accounts.'].forEach(t => M.push(bullet(t)));
M.push(group('Leadership & Projects'));
["Designed and launched SSLCOMMERZ's **e-ticketing platform**, first introduced as **Ticketo** ([[saas-ticketing.sslwireless.com|https://saas-ticketing.sslwireless.com/]]).",
 'Lead the NGO Marketplace (ngo.sslcommerz.com), E-Ticketing and building management projects.',
 'Launched a specialised NGO campaign with multiple banks and MFS providers.',
 'Coordinate Operations, Finance, Campaigns, Projects, Technology and Customer Service teams to ensure seamless merchant service delivery.'].forEach(t => M.push(bullet(t)));
M.push(...jobHead('bdapps', '(An Initiative by Robi Axiata Ltd.)', 'Feb 2018 – Dec 2019 · 1 yr 11 mos', 'Senior Coordinator', 'bdapps', 'https://bdapps.com/appstore-v4-consumer/'));
M.push(timeline([{ role: 'Coordinator', when: 'Feb 2018' }, { role: 'Senior Coordinator', when: '2019', cur: true }]));
M.push(p(r(''), { line: 80, extra: { spacing: { before: 0, after: 0, line: 80, lineRule: 'exact' } } }));
['Spearheaded a nationwide university activation campaign, leading a team of two to onboard and manage **400+ app developers** across **60 universities**.',
 'Drove app acquisition, developer engagement and revenue growth, achieving 84% of the annual revenue target while ensuring KPI compliance.',
 "Played an instrumental role in the campaign that led to bdapps' recognition as the **National App Store of Bangladesh**.",
 'Helped build a digital entrepreneurship ecosystem that has since grown to:'].forEach(t => M.push(bullet(t)));
['120K+ young developers hosting 125K+ mobile apps', '22% female developer participation, advancing digital inclusion',
 'BDT 280+ crore in cumulative earnings for app developers'].forEach(t => M.push(bullet(t, true)));
M.push(...jobHead('Asian Global Ventures', '', 'Jan 2017 – May 2017', 'Brand Executive'));
['Launched the "Shobar Jonno Web" campaign: 100+ new leads, 5% YoY sales growth.'].forEach(t => M.push(bullet(t)));

// ---------- sidebar ----------
const S = [];
const sideList = items => items.map(t => new Paragraph({ children: [r('▪', { size: 15, color: ACC }), r('\u00A0\u00A0' + t, { size: 15, color: NAVY })],
  indent: { left: 150, hanging: 150 }, spacing: { before: 0, after: 30, line: LS } }));
S.push(h2('Core Skills', false));
S.push(...sideList(['Key Account Management', 'B2B Sales & Business Development', 'Merchant Acquisition & Retention',
  'Consultative Selling', 'Payment Gateway Solutions', 'Stakeholder Management', 'Cross-functional Leadership',
  'Campaign Management', 'Revenue Growth']));
S.push(h2('Tools', false, 200));
S.push(...sideList(['Salesforce CRM', 'HubSpot CRM', 'Microsoft Office', 'Adobe Photoshop & Lightroom']));
S.push(h2('Education', false, 200));
[['MBA, Marketing', 'American International University-Bangladesh (AIUB)', '2019 · CGPA 3.64'],
 ['BBA, Marketing', 'American International University-Bangladesh (AIUB)', '2017 · CGPA 3.34'],
 ['HSC, Business Studies', 'Comilla Residential College', 'GPA 3.50'], ['SSC, Business Studies', 'Comilla Modern High School', 'GPA 3.69']]
  .forEach(([a, b, c]) => { S.push(p(r(a, { size: 15, bold: true, color: NAVY }), { line: 220 }));
    if (b) S.push(p(r(b, { size: 14 }), { line: 220 }));
    S.push(p(r(c, { size: 14, color: MUTE }), { after: 110, line: 220 })); });
S.push(h2('Awards', false, 100));
[['Employee of the Month (twice)', 'SSLCOMMERZ · April 2024 & February 2021'], ['Top Performer', 'bdapps · 2019']]
  .forEach(([a, b]) => { S.push(p(r(a, { size: 15, bold: true, color: NAVY }), { line: 220 })); S.push(p(r(b, { size: 14, color: MUTE }), { after: 100, line: 220 })); });
S.push(h2('References', false, 100));
// References: only when REFS_JSON points to a local (never committed) file
const REFS = process.env.REFS_JSON && fs.existsSync(process.env.REFS_JSON) ? JSON.parse(fs.readFileSync(process.env.REFS_JSON, 'utf8')) : null;
if (REFS) REFS.forEach(x => { S.push(p(r(x.name, { size: 15, bold: true, color: NAVY }), { line: 220 })); S.push(p(r(x.role, { size: 14 }), { line: 220 }));
  S.push(p(r(x.phone + ' · ' + x.email, { size: 14, color: MUTE }), { after: 100, line: 220 })); });
else S.push(p(r('Available upon request', { size: 14, color: MUTE })));

const body = new Table({ width: { size: pt(MAIN_W + GAP + SIDE_W), type: WidthType.DXA },
  columnWidths: [pt(MAIN_W), pt(GAP), pt(SIDE_W)], borders: noB,
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: pt(MAIN_W), type: WidthType.DXA }, borders: noB, margins: { left: 0, right: 0, top: 0, bottom: 0 }, children: M }),
    new TableCell({ width: { size: pt(GAP), type: WidthType.DXA }, borders: noB, children: [p(r(''))] }),
    new TableCell({ width: { size: pt(SIDE_W), type: WidthType.DXA }, borders: noB,
      shading: { type: ShadingType.CLEAR, fill: PANEL, color: 'auto' },
      margins: { left: pt(11), right: pt(9), top: pt(12), bottom: pt(12) }, children: S })] })] });

const doc = new Document({
  creator: 'Shubhojit Ghosh', title: 'Shubhojit Ghosh – CV',
  fonts: [{ name: 'Poppins', data: fs.readFileSync('/usr/share/fonts/truetype/google-fonts/Poppins-Regular.ttf'), characterSet: d.CharacterSet.ANSI },
          { name: 'Poppins', data: fs.readFileSync('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'), characterSet: d.CharacterSet.ANSI }],
  styles: { default: { document: { run: { font: F, size: 16, color: INK } } } },
  numbering: { config: [
    { reference: 'dot', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
      style: { run: { color: ACC }, paragraph: { indent: { left: 200, hanging: 170 } } } }] },
    { reference: 'sub', levels: [{ level: 0, format: LevelFormat.BULLET, text: '◦', alignment: AlignmentType.LEFT,
      style: { run: { color: ACC }, paragraph: { indent: { left: 400, hanging: 170 } } } }] },
    { reference: 'chip', levels: [{ level: 0, format: LevelFormat.BULLET, text: '▪', alignment: AlignmentType.LEFT,
      style: { run: { color: ACC }, paragraph: { indent: { left: 170, hanging: 170 } } } }] }] },
  sections: [{ properties: { page: { size: { width: pt(595.5), height: pt(842.25) },
      margin: { top: pt(26), bottom: pt(20), left: pt(34), right: pt(34), header: 0, footer: 0 } } },
    children: [header, rule, body, new Paragraph({ children: [r('', { size: 2 })], spacing: { before: 0, after: 0, line: 20, lineRule: 'exact' } })] }],
});
Packer.toBuffer(doc).then(b => fs.writeFileSync(process.env.OUT || 'cv.docx', b));
