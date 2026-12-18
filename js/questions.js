// 题库：每题 {id, subject, chapter, difficulty(1-3), question, options[4], answer(0-3), explanation}
// 新增题目照此格式往数组里加即可，id 保持唯一。
const QUESTION_BANK = [
  // ===== 数学二 · 函数极限连续 =====
  {id:"m-lim-01",subject:"数学二",chapter:"函数极限连续",difficulty:1,question:"lim(x→0) sin3x / x = ?",options:["0","1","3","不存在"],answer:2,explanation:"sin3x ~ 3x（x→0），所以原式 = lim 3x/x = 3。等价无穷小 sin u ~ u。"},
  {id:"m-lim-02",subject:"数学二",chapter:"函数极限连续",difficulty:1,question:"lim(x→1) (x²−1)/(x−1) = ?",options:["0","1","2","不存在"],answer:2,explanation:"因式分解 x²−1=(x−1)(x+1)，约去 (x−1) 得 lim(x+1)=2。"},
  {id:"m-lim-03",subject:"数学二",chapter:"函数极限连续",difficulty:1,question:"lim(x→0) (1−cos x)/x² = ?",options:["0","1/2","1","2"],answer:1,explanation:"1−cos x ~ x²/2，所以极限为 1/2。这是必背等价无穷小。"},
  {id:"m-lim-04",subject:"数学二",chapter:"函数极限连续",difficulty:2,question:"lim(x→∞) (1+2/x)ˣ = ?",options:["1","e","e²","不存在"],answer:2,explanation:"凑重要极限：(1+2/x)ˣ = [(1+2/x)^(x/2)]² → e²。"},
  {id:"m-lim-05",subject:"数学二",chapter:"函数极限连续",difficulty:2,question:"lim(x→0) (eˣ−1−x)/x² = ?",options:["0","1/2","1","不存在"],answer:1,explanation:"泰勒展开 eˣ=1+x+x²/2+o(x²)，分子 ~ x²/2，极限 1/2。"},
  {id:"m-lim-06",subject:"数学二",chapter:"函数极限连续",difficulty:1,question:"lim(x→0) ln(1+x)/x = ?",options:["0","1","e","不存在"],answer:1,explanation:"ln(1+x) ~ x，极限为 1。"},
  {id:"m-lim-07",subject:"数学二",chapter:"函数极限连续",difficulty:2,question:"lim(x→0) tan x − sin x 与 x³ 相比是？",options:["高阶无穷小","同阶无穷小","低阶无穷小","等价无穷小"],answer:1,explanation:"tan x−sin x = sin x(1−cos x)/cos x ~ x·(x²/2)=x³/2，与 x³ 同阶。注意：差的等价无穷小不能直接替换。"},
  {id:"m-lim-08",subject:"数学二",chapter:"函数极限连续",difficulty:2,question:"f(x)=x·sin(1/x)（x≠0），f(0)=0，则 f 在 x=0 处？",options:["不连续","连续但不可导","可导","极限不存在"],answer:1,explanation:"|x·sin(1/x)|≤|x|→0，连续；差商 sin(1/x) 无极限，不可导。"},
  {id:"m-lim-09",subject:"数学二",chapter:"函数极限连续",difficulty:3,question:"lim(x→0) (sin x − x)/x³ = ?",options:["0","−1/6","1/6","−1/2"],answer:1,explanation:"sin x = x − x³/6 + o(x³)，分子 ~ −x³/6，极限 −1/6。"},
  {id:"m-lim-10",subject:"数学二",chapter:"函数极限连续",difficulty:2,question:"lim(x→∞) (x²+3x)/(2x²−1) = ?",options:["0","1/2","1","∞"],answer:1,explanation:"分子分母同除 x²，得 (1+3/x)/(2−1/x²) → 1/2。抓大头。"},
  {id:"m-lim-11",subject:"数学二",chapter:"函数极限连续",difficulty:3,question:"lim(x→0) (1+x)^(1/x) 的值是？",options:["1","e","e²","不存在"],answer:1,explanation:"重要极限 lim(1+x)^(1/x)=e（x→0）。"},
  {id:"m-lim-12",subject:"数学二",chapter:"函数极限连续",difficulty:2,question:"x→0 时，与 x 等价的无穷小是？",options:["1−cos x","eˣ−1","x²+x³ 中的 x² 项","ln(1+x²)"],answer:1,explanation:"eˣ−1 ~ x。1−cos x ~ x²/2，ln(1+x²) ~ x²，都是 x 的高阶无穷小。"},
  // ===== 数学二 · 导数与微分 =====
  {id:"m-der-01",subject:"数学二",chapter:"导数与微分",difficulty:1,question:"(x³·sin x)' = ?",options:["3x²·cos x","3x²·sin x + x³·cos x","3x²·sin x − x³·cos x","x³·cos x"],answer:1,explanation:"乘积求导：(uv)'=u'v+uv'，得 3x²sin x + x³cos x。"},
  {id:"m-der-02",subject:"数学二",chapter:"导数与微分",difficulty:1,question:"y=ln(x²+1)，y' = ?",options:["1/(x²+1)","2x/(x²+1)","2x","x/(x²+1)"],answer:1,explanation:"链式法则：[1/(x²+1)]·(x²+1)' = 2x/(x²+1)。"},
  {id:"m-der-03",subject:"数学二",chapter:"导数与微分",difficulty:2,question:"f(x)=|x| 在 x=0 处？",options:["可导且导数为0","左导数−1、右导数1，不可导","不连续","导数为1"],answer:1,explanation:"左导数 −1 ≠ 右导数 1，不可导；但函数连续。"},
  {id:"m-der-04",subject:"数学二",chapter:"导数与微分",difficulty:2,question:"y=xˣ（x>0），y' = ?",options:["x·x^(x−1)","xˣ·ln x","xˣ(ln x + 1)","xˣ"],answer:2,explanation:"取对数 ln y = x ln x，两边求导 y'/y = ln x + 1，故 y'=xˣ(ln x+1)。"},
  {id:"m-der-05",subject:"数学二",chapter:"导数与微分",difficulty:2,question:"f 在 [a,b] 连续、(a,b) 可导且 f(a)=f(b)，则？",options:["f 恒为常数","存在 ξ∈(a,b) 使 f'(ξ)=0","f'(a)=f'(b)","f 在 (a,b) 有最大值"],answer:1,explanation:"罗尔定理：至少存在一点 ξ 使 f'(ξ)=0。"},
  {id:"m-der-06",subject:"数学二",chapter:"导数与微分",difficulty:3,question:"y=arctan x，dy = ?",options:["dx/(1+x²)","dx/√(1−x²)","−dx/(1+x²)","dx/(1−x²)"],answer:0,explanation:"(arctan x)' = 1/(1+x²)，故 dy = dx/(1+x²)。"},
  // ===== 数学二 · 积分 =====
  {id:"m-int-01",subject:"数学二",chapter:"积分",difficulty:1,question:"∫x·eˣ dx = ?",options:["eˣ(x−1)+C","eˣ(x+1)+C","x·eˣ+C","eˣ+C"],answer:0,explanation:"分部积分：∫x eˣdx = x eˣ − ∫eˣdx = eˣ(x−1)+C。"},
  {id:"m-int-02",subject:"数学二",chapter:"积分",difficulty:1,question:"∫₀¹ x² dx = ?",options:["1/2","1/3","1","2/3"],answer:1,explanation:"原函数 x³/3，代入上下限得 1/3。"},
  {id:"m-int-03",subject:"数学二",chapter:"积分",difficulty:2,question:"d/dx ∫₀^(x²) sin t dt = ?",options:["sin(x²)","2x·sin(x²)","cos(x²)","2x·cos(x²)"],answer:1,explanation:"变限积分求导：被积函数代上限再乘上限导数，sin(x²)·2x。"},
  {id:"m-int-04",subject:"数学二",chapter:"积分",difficulty:2,question:"∫ dx/(1+x²) = ?",options:["ln(1+x²)+C","arctan x + C","arcsin x + C","1/(1+x²)+C"],answer:1,explanation:"基本积分表：∫dx/(1+x²)=arctan x + C。"},
  {id:"m-int-05",subject:"数学二",chapter:"积分",difficulty:2,question:"∫₋₁¹ x³ dx = ?",options:["1/2","0","1/4","2"],answer:1,explanation:"x³ 是奇函数，对称区间积分 = 0。"},
  {id:"m-int-06",subject:"数学二",chapter:"积分",difficulty:3,question:"∫₀^(π/2) sin²x dx = ?",options:["π/2","π/4","1/2","π"],answer:1,explanation:"sin²x=(1−cos2x)/2，积分 = [x/2 − sin2x/4]₀^(π/2) = π/4。"},
  // ===== 408 · 数据结构 =====
  {id:"c-ds-01",subject:"408",chapter:"数据结构",difficulty:1,question:"在长度为 n 的顺序表中插入一个元素，平均移动元素个数为？",options:["n/2","n","(n+1)/2","n−1"],answer:0,explanation:"插入位置等概率时平均移动 n/2 个元素。"},
  {id:"c-ds-02",subject:"408",chapter:"数据结构",difficulty:1,question:"栈的插入和删除操作在？",options:["栈底","栈顶","任意位置","栈中间"],answer:1,explanation:"栈是后进先出（LIFO），插入删除都在栈顶。"},
  {id:"c-ds-03",subject:"408",chapter:"数据结构",difficulty:2,question:"循环队列用数组 A[0..m−1]，front、rear 分别指向队头、队尾下一位置，判空条件是？",options:["front==rear","(rear+1)%m==front","rear==m−1","front==0"],answer:0,explanation:"front==rear 为空；(rear+1)%m==front 为满（牺牲一个存储单元的约定）。"},
  {id:"c-ds-04",subject:"408",chapter:"数据结构",difficulty:2,question:"一棵二叉树前序遍历为 ABDECF，中序为 DBEAFC，则后序为？",options:["DEBFCA","DEFBCA","EDBFCA","DEBCFA"],answer:0,explanation:"根 A，左子树 BDE（中序 DBE），右子树 CF（中序 FC）。后序：左 DEB + 右 FCA + 根 A = DEBFCA。"},
  {id:"c-ds-05",subject:"408",chapter:"数据结构",difficulty:2,question:"n 个结点的完全二叉树，叶子结点个数为？",options:["⌈n/2⌉","⌊n/2⌋","⌈(n+1)/2⌉","n/2"],answer:0,explanation:"n0 = n2 + 1，结合 n = n0+n1+n2 得 n0 = ⌈n/2⌉。"},
  {id:"c-ds-06",subject:"408",chapter:"数据结构",difficulty:2,question:"快速排序在最坏情况下的时间复杂度是？",options:["O(n log n)","O(n²)","O(n)","O(log n)"],answer:1,explanation:"每次划分极不平衡（如已排序且选首元素为枢轴）时退化为 O(n²)。"},
  {id:"c-ds-07",subject:"408",chapter:"数据结构",difficulty:1,question:"下列排序算法中，稳定的是？",options:["快速排序","堆排序","归并排序","希尔排序"],answer:2,explanation:"归并排序稳定；快排、堆排、希尔排序都不稳定。"},
  {id:"c-ds-08",subject:"408",chapter:"数据结构",difficulty:3,question:"对关键字序列 (46,79,56,38,40,84) 用堆排序建初始大顶堆，堆顶元素是？",options:["46","79","84","56"],answer:2,explanation:"大顶堆堆顶为最大值 84。"},
  {id:"c-ds-09",subject:"408",chapter:"数据结构",difficulty:2,question:"折半查找长度为 n 的有序表，平均查找长度约为？",options:["O(n)","O(log₂n)","O(n log n)","O(√n)"],answer:1,explanation:"折半查找判定树高度约 log₂(n+1)，平均查找长度 O(log n)。"},
  {id:"c-ds-10",subject:"408",chapter:"数据结构",difficulty:3,question:"无向图有 n 个顶点、e 条边，用邻接表存储时边结点总数为？",options:["e","2e","n+e","n·e"],answer:1,explanation:"无向图每条边在邻接表中出现两次，共 2e 个边结点。"},
  {id:"c-ds-11",subject:"408",chapter:"数据结构",difficulty:2,question:"KMP 算法中，模式串 'abab' 的 next 数组（next[0]=−1 约定）为？",options:["[−1,0,0,1]","[−1,0,1,2]","[0,1,2,3]","[−1,1,1,2]"],answer:0,explanation:"逐位算最长相等前后缀：a→−1（约定），ab→0，aba→0，abab→1（前缀 a = 后缀 a）。"},
  {id:"c-ds-12",subject:"408",chapter:"数据结构",difficulty:2,question:"Dijkstra 算法不能处理的情况是？",options:["无向图","带负权边的图","稠密图","带权图"],answer:1,explanation:"Dijkstra 要求边权非负；有负权边要用 Bellman-Ford。"},
];
if (typeof module !== "undefined") module.exports = QUESTION_BANK;
