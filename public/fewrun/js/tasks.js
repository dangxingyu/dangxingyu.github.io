// Names, short descriptions and thumbnails of the ten tasks.
const S = (body) => `<svg viewBox="0 0 64 44" aria-hidden="true">${body}</svg>`;
const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const B = 'var(--blue)', O = 'var(--orange)', G = '#c4c7c5', K = '#3c4043';
const dot = (x, y, c, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const ln = (a, b, c, d, s = G, w = 1.5) => `<path d="M${a} ${b}L${c} ${d}" stroke="${s}" stroke-width="${w}" fill="none"/>`;
const LATIN = [0, 1, 2, 3, 1, 3, 0, 2, 2, 0, 3, 1, 3, 2, 1, 0];
const GLYPH = ['0110', '1001', '0010', '0100'], GLYPH2 = ['1000', '1110', '0010', '0011'];
const px = (g, x0) => g.map((r, y) => [...r].map((c, x) => (c === '1' ? `<rect x="${x0 + x * 5}" y="${12 + y * 5}" width="5" height="5" fill="${K}"/>` : '')).join('')).join('');

export const TRACKS = {
  A: ['Finding the rules', '找出规则'],
  B: ['Choosing experiments', '主动实验'],
  C: ['Language and perception', '语言与感知'],
};

export const TASKS = [
  { id: 'a1', track: 'A', en: 'Variant Othello', zh: '变异黑白棋', unit: ['moves', '步操作'],
    icon: S(`<rect x="12" y="2" width="40" height="40" fill="#f1f3f4"/>${each(3, (i) => ln(12, 12 + i * 10, 52, 12 + i * 10, '#fff') + ln(22 + i * 10, 2, 22 + i * 10, 42, '#fff'))}${dot(27, 17, O)}${dot(37, 17, B)}${dot(27, 27, B)}${dot(37, 27, O)}${dot(47, 27, O)}`),
    d: ['A 6×6 Othello board whose edge wrapping, capture directions and scoring change from world to world. The solver has to learn from play which moves are legal and what wins.',
      '6×6 的黑白棋盘，边界是否回绕、翻子方向和计分方式随世界改变。求解器只能在对局中弄清哪些落子合法、怎样才算赢。'] },
  { id: 'a2', track: 'A', en: 'Alien Algebra', zh: '外星代数', unit: ['queries', '次查询'],
    icon: S(each(16, (i) => `<rect x="${13 + (i % 4) * 10}" y="${3 + Math.floor(i / 4) * 10}" width="8" height="8" rx="1" fill="${['#d3e3fd', '#7cacf8', B, O][LATIN[i]]}"/>`)),
    d: ['Four secret operators on eight symbols, each a Latin square. Queries can only reach expressions one or two operators deep. The test asks for expressions four or five deep.',
      '八个符号上的四个秘密运算，每个都是一张拉丁方。查询只能触及一到两层的表达式，测试要求算出四到五层的表达式。'] },
  { id: 'a3', track: 'A', en: 'Mutant Stack DSL', zh: '变异栈语言', unit: ['queries', '次查询'],
    icon: S(`<rect x="20" y="30" width="24" height="9" rx="2" fill="${G}"/><rect x="20" y="19" width="24" height="9" rx="2" fill="#7cacf8"/><rect x="20" y="8" width="24" height="9" rx="2" fill="${B}"/><path d="M52 6v14m-4-4 4 4 4-4" stroke="${O}" stroke-width="2" fill="none"/>`),
    d: ['A small stack machine with eight instructions of unknown meaning and a secret offset whenever a result overflows. The solver may run programs of two or three instructions and must predict programs of five to seven.',
      '一台小型栈机器，八条指令含义未知，结果溢出时还会加上一个秘密偏移量。求解器可以运行两到三条指令的程序，测试要预测五到七条指令的程序。'] },
  { id: 'b1', track: 'B', en: 'Alchemy Tech Tree', zh: '炼金科技树', unit: ['steps', '步操作'],
    icon: S(ln(14, 9, 32, 15) + ln(14, 22, 32, 15) + ln(14, 22, 32, 30) + ln(14, 36, 32, 30) + ln(32, 15, 50, 22, B) + ln(32, 30, 50, 22, B) + dot(14, 9, G) + dot(14, 22, G) + dot(14, 36, G) + dot(32, 15, '#7cacf8') + dot(32, 30, '#7cacf8') + dot(50, 22, O, 5)),
    d: ['Sixteen invented items combine through a hidden recipe tree, and a wrong combination destroys its ingredients. The test includes top-tier items that were never requested during learning.',
      '十六种虚构物品按隐藏的配方树合成，配错会毁掉原料。测试会要求合成学习阶段从未点名过的最高级物品。'] },
  { id: 'b2', track: 'B', en: 'Causal Lab', zh: '因果实验室', unit: ['interventions', '次干预'],
    icon: S(ln(14, 12, 34, 10) + ln(14, 32, 34, 34) + ln(14, 12, 34, 34) + ln(34, 10, 52, 22, B) + ln(34, 34, 52, 22, B) + dot(14, 12, G) + dot(14, 32, G) + dot(34, 10, '#7cacf8') + `<circle cx="34" cy="34" r="4.5" fill="#fff" stroke="${O}" stroke-width="2"/>` + dot(52, 22, B, 5)),
    d: ['Twelve binary variables linked by noisy logic gates. The solver intervenes on variables and watches the outcome. The test sets three or four variables at once, including cases where plain correlation gives the wrong answer.',
      '十二个二值变量由带噪声的逻辑门相连，求解器可以干预变量并观察结果。测试同时固定三到四个变量，其中包括只看相关性会答错的情形。'] },
  { id: 'b3', track: 'B', en: 'Diagnostic Lab', zh: '诊断实验室', unit: ['steps', '步操作'],
    icon: S(ln(32, 7, 20, 21, B) + ln(32, 7, 44, 21) + ln(20, 21, 13, 36) + ln(20, 21, 27, 36, B) + ln(44, 21, 37, 36) + ln(44, 21, 51, 36) + dot(32, 7, B) + dot(20, 21, B) + dot(44, 21, G) + dot(13, 36, G) + dot(27, 36, O) + dot(37, 36, G) + dot(51, 36, G)),
    d: ['Sixteen diseases sit at the leaves of a hidden decision tree. Real tests are occasionally wrong and five decoy tests are coin flips. The solver learns which tests matter and then diagnoses new patients.',
      '十六种疾病位于一棵隐藏决策树的叶子上。真实检测偶尔出错，另有五项诱饵检测等同抛硬币。求解器要学会哪些检测有用，再为新病人做诊断。'] },
  { id: 'b4', track: 'B', en: 'Delayed Assembly', zh: '延迟装配', unit: ['steps', '步操作'],
    icon: S(each(5, (i) => `<rect x="${7 + i * 10.5}" y="12" width="8" height="12" rx="1.5" fill="${['#7cacf8', B, '#7cacf8', B, B][i]}"/>`) + ln(6, 30, 58, 30) + `<rect x="24" y="33" width="16" height="7" rx="3.5" fill="${O}"/>`),
    d: ['Each part needs a yes or no choice that depends on the part before it. During learning, five choices earn one total and nothing says which were right. The test needs all eight choices correct.',
      '每个零件都要做一次二选一，正确选择取决于前一个零件。学习时五次选择只返回一个总分，不会告诉你哪几次对了。测试要求连续八次全部选对。'] },
  { id: 'c1', track: 'C', en: 'Hidden Judge', zh: '隐藏评审', unit: ['labelled pairs', '个标注对'],
    icon: S(`<rect x="8" y="6" width="22" height="32" rx="2" fill="#d3e3fd"/><rect x="34" y="6" width="22" height="32" rx="2" fill="#f1f3f4"/>${each(4, (i) => ln(12, 13 + i * 6, i === 3 ? 20 : 26, 13 + i * 6, B) + ln(38, 13 + i * 6, i === 3 ? 48 : 52, 13 + i * 6, '#9aa0a6'))}`),
    d: ['A judge with hidden preferences chooses between two written proposals. The solver learns those preferences from labelled pairs. The test uses synonyms and negations that never appear in training.',
      '一位偏好未知的评审在两份文字方案中做选择，求解器要从标注好的方案对里学出偏好。测试使用训练中从未出现的同义词和否定句式。'] },
  { id: 'c2', track: 'C', en: 'Folded Manifold', zh: '折叠流形', unit: ['examples', '个样本'],
    icon: S(`<circle cx="32" cy="22" r="19" fill="#fdeadb"/><circle cx="32" cy="22" r="12" fill="#d3e3fd" stroke="#fff" stroke-width="2"/>${dot(28, 18, B, 2)}${dot(36, 20, B, 2)}${dot(31, 27, B, 2)}${dot(17, 17, O, 2)}${dot(46, 30, O, 2)}${dot(42, 9, O, 2)}`),
    d: ['Sixty-four noisy sensor readings hide an eight-dimensional state whose label follows a curved boundary. Training points lie near the centre. Test points lie in a shell farther out.',
      '六十四路带噪声的传感器读数背后是一个八维状态，标签由一条弯曲的边界决定。训练点靠近中心，测试点位于更外层的球壳。'] },
  { id: 'c3', track: 'C', en: 'Glyph Machine', zh: '字形机器', unit: ['examples', '个样本'],
    icon: S(px(GLYPH, 4) + `<path d="M28 22h8m-4-4v8" stroke="${O}" stroke-width="2"/>` + px(GLYPH2, 40)),
    d: ['Eight glyphs stand for the numbers 0 to 7 and two symbols stand for addition and subtraction modulo 8. The images are noisy and shifted. The test uses only glyph pairs that training leaves out.',
      '八个字形分别代表 0 到 7，两个符号代表模 8 的加法和减法，图像带有噪声和平移。测试只使用训练中没有出现过的字形对。'] },
];
