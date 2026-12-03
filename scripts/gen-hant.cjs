/* 生成繁体中文转换表：把源码里用到的简体字词按 OpenCC s2twp（台湾正体 + 台湾用语）转好，写回目标文件的 crisp-hant 标记之间。
   和 Crisp Pulse / Tempo 同一套做法。改了任何中文文案都要重跑一次（npm run hant），测试会比对指纹提醒。
   需要 opencc-js（devDependency）。只在生成时用到，插件运行时不依赖它。

   位置写在 package.json 的 "crispHant"：{ "target": 放表的文件, "sources": [扫描的文件或目录] }。
   表分两段，和 OpenCC 的转换顺序一致：s 是简→繁的字和词，t 是台湾用语和异体字（键是繁体）。
   每段只收文案里实际出现的条目，运行时按最长匹配替换，对源码里的文案和 OpenCC 结果逐字一致。
   `node scripts/gen-hant.cjs --dump` 列出每段文案的转换结果，供人工抽查。 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const BEGIN = '/* crisp-hant:begin */';
const END = '/* crisp-hant:end */';
const ROOT = path.join(__dirname, '..');
const CONFIG = require(path.join(ROOT, 'package.json')).crispHant || {};
const TARGET = path.join(ROOT, CONFIG.target || 'main.js');
const SOURCES = (CONFIG.sources || [CONFIG.target || 'main.js']).map((p) => path.join(ROOT, p));

/* OpenCC 在这些词上不合台湾习惯或会转错，按这里的写法出（键简体、值最终繁体）。
   新增文案里遇到别扭的转换就加在这里，再跑 npm run hant。 */
const OVERRIDES = {
  复盘: '復盤', // OpenCC 转成「覆盤」
  番茄钟: '番茄鐘', // 钟单字转「鍾」
  复选框: '核取方塊', // OpenCC 转成「覈取方塊」
  权限: '權限', // OpenCC twp 转成「許可權」
  质量: '品質', // 台湾「質量」指物理质量
  控制台: '主控台',
  后台: '後台',
  像素: '像素', // twp 转成「畫素」，台湾也常用像素
  台: '台', // 量词「3 台设备」，台湾写台不写臺
  访问: '存取', // 只用于访问文件系统
  未通过: '未通過', // 「通过」在这几处是通过校验，不是 twp 的「透過」（经由）
  校验通过: '校驗通過',
  验签通过: '驗簽通過',
  全局: '全域', // twp 转成「全域性」
  自定义: '自訂', // 台湾界面惯用「自訂」
  下划线: '底線', // twp 转成「下劃線」
  全屏: '全螢幕',
  标题栏: '標題列',
  工具栏: '工具列',
  实时: '即時', // twp 转成香港用法「實時」
  移动端: '行動端',
  类型: '類型', // twp 转成程序术语「型別」
  面板: '面板', // 「空白面板」会被转成「空白麵板」
  验证通过: '驗證通過',
  反馈: '回饋',
  设置文件: '設定檔',
  连接线: '連接線', // 否则成「連線線」
  发布: '發布', // twp 的「釋出」指软件发行
  平台: '平台', // 否则成「平臺」
  工作台: '工作台',
  运营: '營運',
  脚本: '腳本', // twp 转成「指令碼」
  验签: '驗簽', // 否则成「驗籤」
  账号: '帳號',
  账户: '帳戶',
  十六进制: '十六進位',
  二维码: '二維條碼',
  克制: '克制', // 否则成「剋制」
  制卡: '製卡',
  文档: '文檔', // 转成「文件」再转一次会变「檔案」
  ...(CONFIG.overrides || {}),
};

/** 去掉整行注释和生成的表，剩下代码里的汉字串。注释里的中文不显示给用户，不进表。
    只去掉从行首开始的注释：字符串里的「profiles/*.yaml」「a // b」不会被当成注释吞掉后面的文案；
    跟在代码后面的注释留着，只是让表多几条。 */
function hanRuns(source) {
  const start = source.indexOf(BEGIN), end = source.indexOf(END);
  const body = start >= 0 && end > start ? source.slice(0, start) + source.slice(end + END.length) : source;
  const code = body.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, '').replace(/^[ \t]*\/\/.*$/gm, '');
  return [...new Set(code.match(/\p{Script=Han}+/gu) || [])].sort();
}

/** 扫描范围内的源码拼在一起（生成的表本身由 hanRuns 去掉）。 */
function readSources(entries = SOURCES) {
  const parts = [];
  for (const full of entries) {
    if (!fs.existsSync(full)) continue;
    if (fs.statSync(full).isDirectory()) {
      const children = fs.readdirSync(full, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
      parts.push(readSources(children.filter((c) => c.isDirectory() || /\.(m?[jt]sx?)$/.test(c.name)).map((c) => path.join(full, c.name))));
    } else parts.push(fs.readFileSync(full, 'utf8'));
  }
  return parts.join('\n');
}

/** 文案指纹：汉字串集合变了（新增、删改中文）就会变。 */
function fingerprint(source) {
  return crypto.createHash('sha256').update(hanRuns(source).join('\n')).digest('hex').slice(0, 16);
}

/** 运行时用的同一套最长匹配。 */
function convertWith(map, text) {
  const max = Math.max(1, ...Object.keys(map).map(k => k.length));
  let out = '';
  for (let i = 0; i < text.length;) {
    let hit = 0;
    for (let n = Math.min(max, text.length - i); n > 0; n--) {
      if (Object.prototype.hasOwnProperty.call(map, text.substr(i, n))) { hit = n; break; }
    }
    if (hit) { out += map[text.substr(i, hit)]; i += hit; } else { out += text[i]; i++; }
  }
  return out;
}

function parseDicts(group) {
  const entries = [];
  for (const d of group) for (const line of d.split('|')) { const [k, v] = line.split(' '); if (k && v) entries.push([k, v]); }
  return entries;
}

/** 某段字典里在 corpus 中出现过的条目。不改字的词也要留，它们挡住更短的匹配；不改字的单字没用，丢掉。 */
function pick(entries, corpus) {
  const map = {};
  for (const [k, v] of entries) if (/^\p{Script=Han}+$/u.test(k) && corpus.includes(k)) map[k] = v;
  for (const [k, v] of Object.entries(map)) if (k === v && k.length === 1) delete map[k];
  return map;
}

const serialize = (map) => Object.keys(map).sort().map(k => `${k} ${map[k]}`).join('|');

/** 繁体再转一次不能变（t() 里常嵌套 t()，插值进来的文案已经转过）：把会被再次匹配的结果补成不改字的词。 */
function protect(map) {
  for (const v of Object.values({ ...map })) {
    if (!/^\p{Script=Han}+$/u.test(v) || v.length < 2) continue;
    if (Object.keys(map).some(k => k !== v && v.includes(k))) map[v] = v;
  }
  return map;
}

function build() {
  // 回归：字符串里的「/*」「//」不能吞掉后面的文案（12-03 Launchpad 因「profiles/*.yaml」漏转一大段）
  const probe = hanRuns('const g = "profiles/*.yaml";\nt("文案甲", "x");\nconst u = "a // b"; t("文案乙", "y");\n// 注释丙\n/* 注释丁 */\n');
  if (!probe.includes('文案甲') || !probe.includes('文案乙') || probe.includes('注释丙') || probe.includes('注释丁')) throw new Error('hanRuns 自检失败');
  const OpenCC = require('opencc-js');
  const { from, to } = require('opencc-js/preset');
  const source = readSources();
  const runs = hanRuns(source);
  const corpus = runs.join('\n');
  const overrides = Object.entries(OVERRIDES).map(([k, v]) => `${k} ${v}`).join('|');
  const sEntries = [...parseDicts(from.cn), ...parseDicts([overrides])];
  const tEntries = [...parseDicts(to.twp), ...Object.values(OVERRIDES).map(v => [v, v])];
  const s = pick(sEntries, corpus);
  const stage1 = runs.map(r => convertWith(s, r));
  const t = pick(tEntries, stage1.join('\n'));
  const reference = OpenCC.ConverterFactory([...from.cn, overrides], [...to.twp, Object.values(OVERRIDES).map(v => `${v} ${v}`).join('|')]);
  const convert = (text) => convertWith(t, convertWith(s, text));
  const wrong = runs.filter((r) => convert(r) !== reference(r));
  if (wrong.length) throw new Error(`和 OpenCC 结果不一致：${wrong.slice(0, 10).join('、')}`);
  const hant = runs.map(convert);
  protect(s); protect(t);
  const unstable = hant.filter((v, i) => convert(v) !== v || convert(runs[i]) !== v);
  if (unstable.length) throw new Error(`再转一次会变：${unstable.slice(0, 10).join('、')}`);
  return { source, runs, hant, s, t };
}

function generate(file = TARGET) {
  const target = fs.readFileSync(file, 'utf8');
  if (!target.includes(BEGIN) || !target.includes(END)) throw new Error(`${file} 里没有 crisp-hant 标记`);
  const { source, runs, s, t } = build();
  const table = JSON.stringify({ fp: fingerprint(source), s: serialize(s), t: serialize(t) });
  const start = target.indexOf(BEGIN) + BEGIN.length;
  fs.writeFileSync(file, target.slice(0, start) + table + target.slice(target.indexOf(END)));
  return { runs: runs.length, s: Object.keys(s).length, t: Object.keys(t).length };
}

/** 运行时读表：和插件里的 toHant 一样的两段最长匹配，测试用它核对。 */
function tableConverter(table) {
  const stages = [table.s, table.t].map((packed) => {
    const map = {};
    for (const entry of String(packed || '').split('|')) { const [k, v] = entry.split(' '); if (k && v) map[k] = v; }
    return map;
  });
  return (text) => stages.reduce((acc, map) => convertWith(map, acc), text);
}

/** 从目标文件里读出生成的表。 */
function readTable(file = TARGET) {
  const text = fs.readFileSync(file, 'utf8');
  return JSON.parse(text.slice(text.indexOf(BEGIN) + BEGIN.length, text.indexOf(END)));
}

module.exports = { hanRuns, fingerprint, convertWith, readSources, readTable, tableConverter, TARGET, BEGIN, END };

if (require.main === module) {
  if (process.argv.includes('--dump')) {
    const { runs, hant } = build();
    runs.forEach((r, i) => { if (r !== hant[i]) console.log(`${r}\t${hant[i]}`); });
  } else {
    const stats = generate();
    console.log(`已更新 ${path.relative(ROOT, TARGET)}：${stats.runs} 段文案，简→繁 ${stats.s} 条，台湾用语 ${stats.t} 条`);
  }
}
