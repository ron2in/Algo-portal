export const TOPICS = [
  {
    id: 'assignment-hungarian',
    title: 'Задача о назначениях (Венгерский алгоритм)',
    category: 'Паросочетания',
    difficulty: 'Продвинутый',
    isStub: false,
    engine: 'grid',
    customInputType: 'matrix',
    timeComplexity: 'O(n³)',
    spaceComplexity: 'O(n²)',
    summary:
      'Постановка: дана квадратная матрица стоимостей C = (c_{ij}) размера n × n (назначение n работников на n задач). Требуется выбрать перестановку π ∈ S_n, минимизирующую суммарную стоимость ∑ c_{i, π(i)} (паросочетание минимального веса в полном двудольном графе). Венгерский алгоритм использует редукцию строк/столбцов и метод потенциалов Джонсона (u_i + v_j ≤ c_{ij}), что эквивалентно поиску потока минимальной стоимости (Min-Cost Max-Flow) за O(n³).',
    pitfalls: [
      'Прямоугольная матрица (n ≠ m): дополните недостающие строки или столбцы нулями (или фиктивными значениями) до квадрата max(n, m) × max(n, m).',
      'Задача максимизации: замените все элементы матрицы на -c_{ij} (или M - c_{ij}) и запустите стандартную минимизацию.',
      'В классической реализации за O(n³) используется 1-индексация (индекс 0 служит фиктивным столбцом-истоком для увеличивающей цепи).'
    ],
    traceCode: [
      '// 1. Редукция строк: вычитаем минимум каждой строки',
      '// 2. Редукция столбцов: вычитаем минимум каждого столбца',
      'vector<int> u(n + 1), v(m + 1), p(m + 1), way(m + 1);',
      'for (int i = 1; i <= n; ++i) {',
      '    p[0] = i; int j0 = 0;',
      '    vector<int> minv(m + 1, INF); vector<bool> used(m + 1, false);',
      '    do { ... // обновление потенциалов u, v на delta } while (p[j0] != 0);',
      '    do { int j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);',
      '}'
    ],
    presets: [
      {
        id: 'm3x3',
        label: 'Матрица 3 × 3',
        data: {
          matrix: [
            [4, 1, 3],
            [2, 0, 5],
            [3, 2, 2]
          ]
        }
      },
      {
        id: 'm4x4',
        label: 'Матрица 4 × 4',
        data: {
          matrix: [
            [8, 4, 7, 3],
            [5, 2, 3, 6],
            [9, 4, 8, 5],
            [7, 6, 4, 2]
          ]
        }
      }
    ],
    generateFrames({ matrix }) {
      const n = matrix.length;
      const a = matrix.map((row) => [...row]);
      const rowHeaders = Array.from({ length: n }, (_, i) => `R${i + 1}`);
      const colHeaders = Array.from({ length: n }, (_, j) => `C${j + 1}`);
      const clone = (m) => m.map((r) => [...r]);
      const frames = [];

      frames.push({
        grid: clone(a),
        rowHeaders,
        colHeaders,
        currentCell: null,
        depCells: [],
        pathCells: [],
        arrows: [],
        line: 0,
        vars: { n, этап: 'Исходная матрица' },
        explanation: `Исходная матрица стоимостей ${n} × ${n}. Начинаем редукцию строк и столбцов.`
      });

      // Шаг 1: редукция строк
      for (let i = 0; i < n; i++) {
        const minRow = Math.min(...a[i]);
        const rowCells = Array.from({ length: n }, (_, j) => [i, j]);
        for (let j = 0; j < n; j++) a[i][j] -= minRow;
        frames.push({
          grid: clone(a),
          rowHeaders,
          colHeaders,
          currentCell: null,
          depCells: rowCells,
          pathCells: [],
          arrows: [],
          line: 0,
          vars: { строка: `R${i + 1}`, minRow },
          explanation: `Редукция строки R${i + 1}: вычитаем минимум ${minRow} из каждого элемента строки.`
        });
      }

      // Шаг 2: редукция столбцов
      for (let j = 0; j < n; j++) {
        let minCol = Infinity;
        for (let i = 0; i < n; i++) minCol = Math.min(minCol, a[i][j]);
        const colCells = Array.from({ length: n }, (_, i) => [i, j]);
        for (let i = 0; i < n; i++) a[i][j] -= minCol;
        frames.push({
          grid: clone(a),
          rowHeaders,
          colHeaders,
          currentCell: null,
          depCells: colCells,
          pathCells: [],
          arrows: [],
          line: 1,
          vars: { столбец: `C${j + 1}`, minCol },
          explanation: `Редукция столбца C${j + 1}: вычитаем минимум ${minCol} из каждого элемента столбца.`
        });
      }

      // Точный венгерский алгоритм O(n^3) для нахождения оптимального назначения
      const INF = 1e9;
      const u = new Array(n + 1).fill(0);
      const v = new Array(n + 1).fill(0);
      const p = new Array(n + 1).fill(0);
      const way = new Array(n + 1).fill(0);

      for (let i = 1; i <= n; i++) {
        p[0] = i;
        let j0 = 0;
        const minv = new Array(n + 1).fill(INF);
        const used = new Array(n + 1).fill(false);
        do {
          used[j0] = true;
          const i0 = p[j0];
          let delta = INF;
          let j1 = 0;
          for (let j = 1; j <= n; j++) {
            if (!used[j]) {
              const cur = matrix[i0 - 1][j - 1] - u[i0] - v[j];
              if (cur < minv[j]) {
                minv[j] = cur;
                way[j] = j0;
              }
              if (minv[j] < delta) {
                delta = minv[j];
                j1 = j;
              }
            }
          }
          for (let j = 0; j <= n; j++) {
            if (used[j]) {
              u[p[j]] += delta;
              v[j] -= delta;
            } else {
              minv[j] -= delta;
            }
          }
          j0 = j1;
        } while (p[j0] !== 0);
        do {
          const j1 = way[j0];
          p[j0] = p[j1];
          j0 = j1;
        } while (j0 !== 0);
      }

      const assignment = new Array(n).fill(-1);
      for (let j = 1; j <= n; j++) {
        if (p[j] >= 1 && p[j] <= n) assignment[p[j] - 1] = j - 1;
      }

      const zeroCells = [];
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (a[i][j] === 0) zeroCells.push([i, j]);
        }
      }

      frames.push({
        grid: clone(a),
        rowHeaders,
        colHeaders,
        currentCell: null,
        depCells: zeroCells,
        pathCells: [],
        arrows: [],
        line: 6,
        vars: { нулейВМатрице: zeroCells.length, этап: 'Поиск независимых нулей' },
        guess: {
          expected: `0,${assignment[0]}`,
          prompt: `Какая ячейка в первой строке R1 войдёт в оптимальное назначение? Кликните по ячейке.`
        },
        explanation: `Покрываем нули минимальным числом линий и находим независимое паросочетание из ${n} нулей.`
      });

      const optCells = assignment.map((col, row) => [row, col]);
      const totalCost = optCells.reduce((acc, [r, c]) => acc + matrix[r][c], 0);

      frames.push({
        grid: clone(matrix),
        rowHeaders,
        colHeaders,
        currentCell: null,
        depCells: [],
        pathCells: optCells,
        arrows: [],
        line: 8,
        vars: {
          назначение: optCells.map(([r, c]) => `R${r + 1}→C${c + 1}`).join(', '),
          minCost: totalCost
        },
        explanation: `Оптимальное назначение найдено: ${optCells.map(([r, c]) => `(${r + 1},${c + 1}:${matrix[r][c]})`).join(' + ')} = ${totalCost}.`
      });

      return frames;
    },
    code: {
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

// Венгерский алгоритм за O(n^3), 1-индексация матрицы a[1..n][1..m]
pair<long long, vector<int>> hungarian(const vector<vector<long long>>& a) {
    const long long INF = 1e18;
    int n = (int)a.size() - 1;
    int m = (int)a[0].size() - 1;
    vector<long long> u(n + 1), v(m + 1);
    vector<int> p(m + 1), way(m + 1);

    for (int i = 1; i <= n; ++i) {
        p[0] = i;
        int j0 = 0;
        vector<long long> minv(m + 1, INF);
        vector<char> used(m + 1, false);
        do {
            used[j0] = true;
            int i0 = p[j0], j1 = 0;
            long long delta = INF;
            for (int j = 1; j <= m; ++j) {
                if (!used[j]) {
                    long long cur = a[i0][j] - u[i0] - v[j];
                    if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
                    if (minv[j] < delta) { delta = minv[j]; j1 = j; }
                }
            }
            for (int j = 0; j <= m; ++j) {
                if (used[j]) { u[p[j]] += delta; v[j] -= delta; }
                else minv[j] -= delta;
            }
            j0 = j1;
        } while (p[j0] != 0);
        do {
            int j1 = way[j0];
            p[j0] = p[j1];
            j0 = j1;
        } while (j0);
    }

    vector<int> ans(n + 1);
    for (int j = 1; j <= m; ++j) ans[p[j]] = j;
    return {-v[0], ans};
}`,
      python: `def hungarian(a: list[list[int]]) -> tuple[int, list[int]]:
    """Венгерский алгоритм за O(n^3) для 0-индексированной матрицы n x n."""
    INF = 10**18
    n = len(a)
    u = [0] * (n + 1)
    v = [0] * (n + 1)
    p = [0] * (n + 1)
    way = [0] * (n + 1)

    for i in range(1, n + 1):
        p[0] = i
        j0 = 0
        minv = [INF] * (n + 1)
        used = [False] * (n + 1)
        while True:
            used[j0] = True
            i0 = p[j0]
            delta, j1 = INF, 0
            for j in range(1, n + 1):
                if not used[j]:
                    cur = a[i0 - 1][j - 1] - u[i0] - v[j]
                    if cur < minv[j]:
                        minv[j] = cur
                        way[j] = j0
                    if minv[j] < delta:
                        delta = minv[j]
                        j1 = j
            for j in range(n + 1):
                if used[j]:
                    u[p[j]] += delta
                    v[j] -= delta
                else:
                    minv[j] -= delta
            j0 = j1
            if p[j0] == 0:
                break
        while True:
            j1 = way[j0]
            p[j0] = p[j1]
            j0 = j1
            if j0 == 0:
                break

    ans = [0] * n
    for j in range(1, n + 1):
        ans[p[j] - 1] = j - 1
    return -v[0], ans`
    },
    problems: [
      {
        title: 'CSES: Task Assignment',
        platform: 'CSES',
        difficulty: 'Medium',
        url: 'https://cses.fi/problemset/task/2129'
      },
      {
        title: 'CF #277E: Binary Tree on Plane (Min-Cost)',
        platform: 'Codeforces',
        difficulty: 'Hard',
        url: 'https://codeforces.com/problemset/problem/277/E'
      },
      {
        title: 'ACMP #396: Задача о назначениях',
        platform: 'ACMP',
        difficulty: 'Hard',
        url: 'https://acmp.ru/asp/do/index.asp?main=task&id_course=2&id_section=21&id_topic=49&id_problem=639'
      }
    ],
    quiz: {
      snippet: `// Требуется найти назначение МАКСИМАЛЬНОЙ суммарной стоимости
// в матрице c[i][j] с помощью венгерского алгоритма минимизации.`,
      question: 'Как свести задачу максимизации суммы назначений к стандартному венгерскому алгоритму минимизации?',
      options: [
        'Заменить каждый элемент c[i][j] на -c[i][j] (или M - c[i][j])',
        'Взять обратные величины 1 / c[i][j]',
        'Отсортировать строки по убыванию',
        'Венгерский алгоритм не умеет решать задачу максимизации'
      ],
      answer: 'Заменить каждый элемент c[i][j] на -c[i][j] (или M - c[i][j])',
      explanation: 'Максимизация ∑ c[i, π(i)] эквивалентна минимизации ∑ (-c[i, π(i)]), а метод потенциалов корректно работает и с отрицательными числами.'
    }
  ,
    fillBlanks: [
      {
        "title": "Обновление потенциалов в Венгерском алгоритме (C++)",
        "lang": "cpp",
        "lines": [
          "for (int j = 0; j <= m; ++j) {",
          "    if (used[j]) {",
          {
            "blankId": "uupd",
            "indent": "        ",
            "placeholder": "обновите потенциал u[p[j]]",
            "hint": "u[p[j]] += delta;",
            "answers": [
              "u[p[j]] += delta;",
              "u[p[j]] = u[p[j]] + delta;"
            ]
          },
          {
            "blankId": "vupd",
            "indent": "        ",
            "placeholder": "обновите потенциал v[j]",
            "hint": "v[j] -= delta;",
            "answers": [
              "v[j] -= delta;",
              "v[j] = v[j] - delta;"
            ]
          },
          "    } else minv[j] -= delta;",
          "}"
        ]
      }
    ]
  },
  {
    id: 'kuhn',
    title: 'Алгоритм Куна (Максимальное паросочетание)',
    category: 'Паросочетания',
    difficulty: 'Средний',
    isStub: false,
    engine: 'graph',
    timeComplexity: 'O(V · E)',
    spaceComplexity: 'O(V + E)',
    summary:
      'Классический алгоритм поиска максимального паросочетания в двудольном графе (доли L и R) за счёт поиска увеличивающих (чередующихся) цепей из каждой вершины левой доли. Если правая вершина to свободна или её текущую пару mt[to] можно переназначить в другую вершину, увеличиваем паросочетание на 1.',
    pitfalls: [
      'Очистка used: массив used сбрасывается перед КАЖДЫМ запуском try_kuhn(v) из левой доли (или используйте счётчик итераций timer вместо memset).',
      'Оптимизация жадного старта: перед запуском DFS сразу сопоставьте очевидные свободные рёбра — это ускоряет алгоритм Куна на практике в разы.',
      'Для взвешенного паросочетания или графов произвольного (недвудольного) вида алгоритм Куна не подходит (нужен Венгерский алгоритм или алгоритм Эдмондса).'
    ],
    traceCode: [
      'bool try_kuhn(int v) {',
      '    if (used[v]) return false;',
      '    used[v] = true;',
      '    for (int to : g[v]) {',
      '        if (mt[to] == -1 || try_kuhn(mt[to])) {',
      '            mt[to] = v;',
      '            return true;',
      '        }',
      '    }',
      '    return false;',
      '}'
    ],
    presets: [
      {
        id: 'bip6',
        label: 'Двудольный граф (3 × 3)',
        data: {
          nodes: [
            { id: 0, x: 130, y: 55, label: 'L0' },
            { id: 1, x: 130, y: 130, label: 'L1' },
            { id: 2, x: 130, y: 205, label: 'L2' },
            { id: 3, x: 420, y: 55, label: 'R0' },
            { id: 4, x: 420, y: 130, label: 'R1' },
            { id: 5, x: 420, y: 205, label: 'R2' }
          ],
          edges: [
            { from: 0, to: 3 },
            { from: 0, to: 4 },
            { from: 1, to: 3 },
            { from: 2, to: 4 },
            { from: 2, to: 5 }
          ],
          leftCount: 3
        }
      },
      {
        id: 'augment',
        label: 'С переназначением цепи (3 × 3)',
        data: {
          nodes: [
            { id: 0, x: 130, y: 55, label: 'L0' },
            { id: 1, x: 130, y: 130, label: 'L1' },
            { id: 2, x: 130, y: 205, label: 'L2' },
            { id: 3, x: 420, y: 55, label: 'R0' },
            { id: 4, x: 420, y: 130, label: 'R1' },
            { id: 5, x: 420, y: 205, label: 'R2' }
          ],
          edges: [
            { from: 0, to: 3 },
            { from: 1, to: 3 },
            { from: 1, to: 4 },
            { from: 2, to: 4 },
            { from: 2, to: 5 }
          ],
          leftCount: 3
        }
      }
    ],
    generateFrames({ nodes, edges, leftCount }) {
      const L = leftCount ?? Math.floor(nodes.length / 2);
      const adj = new Map();
      nodes.forEach((n) => adj.set(n.id, []));
      edges.forEach((e) => {
        const u = Math.min(e.from, e.to);
        const v = Math.max(e.from, e.to);
        if (adj.has(u)) adj.get(u).push(v);
      });
      adj.forEach((list) => list.sort((a, b) => a - b));

      const mt = {};
      nodes.forEach((n) => {
        if (n.id >= L) mt[n.id] = -1;
      });

      const frames = [];
      const matchingEdges = () =>
        Object.entries(mt)
          .filter(([, lNode]) => lNode !== -1)
          .map(([rNode, lNode]) => [lNode, Number(rNode)]);

      const snap = (extra = {}) => ({
        nodes,
        edges,
        weighted: false,
        currentNode: null,
        visitedNodes: Object.entries(mt)
          .filter(([, lNode]) => lNode !== -1)
          .flatMap(([rNode, lNode]) => [lNode, Number(rNode)]),
        activeEdge: null,
        treeEdges: matchingEdges(),
        auxPanels: [
          {
            title: 'Паросочетание mt[R] (правая → левая)',
            value: Object.entries(mt)
              .map(([r, l]) => `R${r - L}:${l === -1 ? '—' : 'L' + l}`)
              .join('  '),
            color: 'var(--success)'
          },
          {
            title: 'Размер паросочетания',
            value: String(matchingEdges().length),
            color: 'var(--accent-light)'
          }
        ],
        ...extra
      });

      frames.push(
        snap({
          line: 0,
          vars: { леваяДоля: L, паросочетание: 0 },
          explanation: `Инициализация алгоритма Куна: все правые вершины свободны (mt[to] = -1).`
        })
      );

      for (let v = 0; v < L; v++) {
        const used = new Set();

        function tryKuhn(cur) {
          if (used.has(cur)) return false;
          used.add(cur);

          frames.push(
            snap({
              currentNode: cur,
              line: 2,
              vars: { v: cur, used: `{${[...used].join(',')}}` },
              explanation: `Запуск try_kuhn(${cur}): ищем свободную правую вершину или увеличивающую цепь.`
            })
          );

          for (const to of adj.get(cur) || []) {
            frames.push(
              snap({
                currentNode: cur,
                activeEdge: [cur, to],
                line: 4,
                vars: { cur, to, 'mt[to]': mt[to] === -1 ? 'свободна' : mt[to] },
                guess:
                  mt[to] === -1 && !frames.some((f) => f.guess)
                    ? {
                        expected: to,
                        prompt: `С какой свободной правой вершиной соединится L${cur}? Кликните по вершине.`
                      }
                    : undefined,
                explanation: `Проверяем ребро (L${cur} — R${to - L}): mt[${to}] = ${mt[to] === -1 ? '-1 (свободна)' : mt[to]}.`
              })
            );

            if (mt[to] === -1 || tryKuhn(mt[to])) {
              mt[to] = cur;
              frames.push(
                snap({
                  currentNode: to,
                  activeEdge: [cur, to],
                  line: 5,
                  vars: { [`mt[${to}]`]: cur, размер: matchingEdges().length },
                  explanation: `Назначаем пару mt[${to}] = ${cur}! Текущий размер паросочетания: ${matchingEdges().length}.`
                })
              );
              return true;
            }
          }
          return false;
        }

        tryKuhn(v);
      }

      frames.push(
        snap({
          line: 10,
          vars: { maxMatching: matchingEdges().length },
          explanation: `Алгоритм Куна завершён! Максимальное паросочетание содержит ${matchingEdges().length} рёбер.`
        })
      );

      return frames;
    },
    code: {
      cpp: `#include <vector>
using namespace std;

bool try_kuhn(int v, const vector<vector<int>>& g, vector<int>& mt, vector<char>& used) {
    if (used[v]) return false;
    used[v] = true;
    for (int to : g[v]) {
        if (mt[to] == -1 || try_kuhn(mt[to], g, mt, used)) {
            mt[to] = v;
            return true;
        }
    }
    return false;
}

int maxMatching(int nL, int nR, const vector<vector<int>>& g) {
    vector<int> mt(nR, -1);
    int ans = 0;
    for (int v = 0; v < nL; ++v) {
        vector<char> used(nL, false);
        if (try_kuhn(v, g, mt, used)) ++ans;
    }
    return ans;
}`,
      python: `def max_matching(n_l: int, n_r: int, g: list[list[int]]) -> int:
    mt = [-1] * n_r

    def try_kuhn(v: int, used: list[bool]) -> bool:
        if used[v]:
            return False
        used[v] = True
        for to in g[v]:
            if mt[to] == -1 or try_kuhn(mt[to], used):
                mt[to] = v
                return True
        return False

    ans = 0
    for v in range(n_l):
        if try_kuhn(v, [False] * n_l):
            ans += 1
    return ans`
    },
    problems: [
      { title: 'CSES: School Dance', platform: 'CSES', difficulty: 'Easy', url: 'https://cses.fi/problemset/task/1696' },
      { title: 'ACMP #1396: Паросочетание', platform: 'ACMP', difficulty: 'Medium', url: 'https://acmp.ru/asp/do/index.asp?main=task&id_course=2&id_section=30&id_topic=51&id_problem=654' },
      { title: 'CF #1423B: Valuable Paper', platform: 'Codeforces', difficulty: 'Medium', url: 'https://codeforces.com/problemset/problem/1423/B' }
    ],
    quiz: {
      snippet: `for (int v = 0; v < nL; ++v) {
    fill(used.begin(), used.end(), false);
    try_kuhn(v);
}`,
      question: 'Почему массив used нужно сбрасывать перед запуском try_kuhn для каждой вершины левой доли?',
      options: [
        'Увеличивающая цепь для новой вершины v может проходить через вершины, которые уже просматривались на прошлых шагах',
        'Чтобы обнулить массив паросочетаний mt',
        'Чтобы алгоритм работал за O(V + E)',
        'Сбрасывать used не обязательно'
      ],
      answer: 'Увеличивающая цепь для новой вершины v может проходить через вершины, которые уже просматривались на прошлых шагах',
      explanation: 'used защищает от циклов только внутри одного поиска увеличивающей цепи из текущей вершины v.'
    },
    fillBlanks: [
      {
        title: 'Поиск увеличивающей цепи в алгоритме Куна (C++)',
        lang: 'cpp',
        lines: [
          'for (int to : g[v]) {',
          { blankId: 'cond', indent: '    ', placeholder: 'условие свободной вершины или переназначения', hint: 'if (mt[to] == -1 || try_kuhn(mt[to])) {', answers: ['if (mt[to] == -1 || try_kuhn(mt[to])) {', 'if (mt[to] == -1 || try_kuhn(mt[to], g, mt, used)) {'] },
          '        mt[to] = v;',
          '        return true;',
          '    }',
          '}'
        ]
      }
    ]
  }
];
