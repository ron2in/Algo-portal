export const TOPICS = [
  {
    id: 'bfs',
    title: 'Поиск в ширину (BFS)',
    category: 'Кратчайшие пути',
    difficulty: 'Базовый',
    isStub: false,
    engine: 'graph',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    summary:
      'Поиск в ширину (Breadth-First Search) обходит граф слоями в порядке удаления от стартовой вершины. В невзвешенном графе BFS гарантированно находит кратчайшие пути от стартовой вершины до всех достижимых.',
    pitfalls: [
      'Пометка visited/dist должна происходить при добавлении в очередь, а НЕ при извлечении из неё — иначе одна вершина попадёт в очередь многократно.',
      'В несвязном графе недостижимые вершины сохраняют расстояние ∞ (или -1).',
      'Для графов с разными весами рёбер BFS не подходит — нужен алгоритм Дейкстры или 0-1 BFS.'
    ],
    traceCode: [
      'dist.assign(n, INF);',
      'dist[start] = 0; q.push(start);',
      'while (!q.empty()) {',
      '    int u = q.front(); q.pop();',
      '    for (int v : adj[u]) {',
      '        if (dist[v] == INF) {',
      '            dist[v] = dist[u] + 1;',
      '            q.push(v);',
      '        }',
      '    }',
      '}'
    ],
    presets: [
      {
        id: 'connected',
        label: 'Связный граф (6 вершин)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 90, y: 130 },
            { id: 1, x: 210, y: 60 },
            { id: 2, x: 210, y: 200 },
            { id: 3, x: 350, y: 60 },
            { id: 4, x: 350, y: 200 },
            { id: 5, x: 470, y: 130 }
          ],
          edges: [
            { from: 0, to: 1 },
            { from: 0, to: 2 },
            { from: 1, to: 3 },
            { from: 1, to: 2 },
            { from: 2, to: 4 },
            { from: 3, to: 5 },
            { from: 4, to: 5 }
          ]
        }
      },
      {
        id: 'disconnected',
        label: '2 компоненты связности',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 90, y: 70 },
            { id: 1, x: 220, y: 70 },
            { id: 2, x: 155, y: 185 },
            { id: 3, x: 360, y: 80 },
            { id: 4, x: 470, y: 80 },
            { id: 5, x: 415, y: 185 }
          ],
          edges: [
            { from: 0, to: 1 },
            { from: 1, to: 2 },
            { from: 0, to: 2 },
            { from: 3, to: 4 },
            { from: 4, to: 5 }
          ]
        }
      }
    ],
    generateFrames({ nodes, edges, startNode }) {
      const adj = new Map();
      nodes.forEach((n) => adj.set(n.id, []));
      edges.forEach((e) => {
        if (adj.has(e.from) && adj.has(e.to)) {
          adj.get(e.from).push(e.to);
          adj.get(e.to).push(e.from);
        }
      });
      adj.forEach((list) => list.sort((a, b) => a - b));

      const dist = {};
      nodes.forEach((n) => {
        dist[n.id] = Infinity;
      });

      const frames = [];
      const queue = [];
      const visited = new Set();
      const treeEdges = [];

      const snap = (extra = {}) => ({
        nodes,
        edges,
        weighted: false,
        currentNode: null,
        queuedNodes: [...queue],
        visitedNodes: [...visited],
        activeEdge: null,
        treeEdges: treeEdges.map((e) => [...e]),
        queue: [...queue],
        dist: { ...dist },
        ...extra
      });

      frames.push(
        snap({
          line: 0,
          vars: { start: startNode, queue: '[]' },
          explanation: `Инициализируем расстояния dist[v] = ∞ для всех вершин.`
        })
      );

      dist[startNode] = 0;
      queue.push(startNode);

      frames.push(
        snap({
          currentNode: startNode,
          line: 1,
          vars: { start: startNode, 'dist[start]': 0, queue: `[${queue.join(', ')}]` },
          explanation: `Задаём dist[${startNode}] = 0 и помещаем стартовую вершину ${startNode} в очередь.`
        })
      );

      while (queue.length > 0) {
        const u = queue.shift();
        visited.add(u);

        frames.push(
          snap({
            currentNode: u,
            line: 3,
            vars: { u, 'dist[u]': dist[u], queue: `[${queue.join(', ')}]` },
            explanation: `Извлекаем вершину u = ${u} из начала очереди. Начинаем просмотр её соседей.`
          })
        );

        const neighbors = adj.get(u) || [];
        for (const v of neighbors) {
          frames.push(
            snap({
              currentNode: u,
              activeEdge: [u, v],
              line: 5,
              vars: { u, v, 'dist[v]': dist[v] === Infinity ? '∞' : dist[v] },
              explanation: `Проверяем соседа v = ${v} по ребру (${u}, ${v}).`
            })
          );

          if (dist[v] === Infinity) {
            dist[v] = dist[u] + 1;
            queue.push(v);
            treeEdges.push([u, v]);

            frames.push(
              snap({
                currentNode: u,
                activeEdge: [u, v],
                line: 7,
                vars: {
                  u,
                  v,
                  'dist[v]': dist[v],
                  queue: `[${queue.join(', ')}]`
                },
                guess: {
                  expected: v,
                  prompt: `Какая непосещённая вершина будет добавлена в очередь из вершины ${u}? Кликните по вершине на графе.`
                },
                explanation: `Вершина ${v} ещё не посещена! Устанавливаем dist[${v}] = dist[${u}] + 1 = ${dist[v]} и добавляем ${v} в очередь.`
              })
            );
          }
        }
      }

      frames.push(
        snap({
          line: 10,
          vars: { queue: '[]', visited: visited.size },
          explanation: `Очередь пуста — обход BFS завершён! Все достижимые вершины получили кратчайшие расстояния.`
        })
      );

      return frames;
    },
    code: {
      cpp: `#include <vector>
#include <queue>
using namespace std;

vector<int> bfs(int start, const vector<vector<int>>& adj) {
    const int INF = 1e9;
    int n = (int)adj.size();
    vector<int> dist(n, INF);
    queue<int> q;

    dist[start] = 0;
    q.push(start);

    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == INF) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    return dist;
}`,
      python: `from collections import deque

def bfs(start: int, adj: list[list[int]]) -> list[int]:
    inf = float('inf')
    dist = [inf] * len(adj)
    q = deque([start])
    dist[start] = 0

    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] == inf:
                dist[v] = dist[u] + 1
                q.append(v)
    return dist`
    },
    problems: [
      {
        title: 'CSES: Message Route',
        platform: 'CSES',
        difficulty: 'Easy',
        url: 'https://cses.fi/problemset/task/1667'
      },
      {
        title: 'CSES: Labyrinth',
        platform: 'CSES',
        difficulty: 'Medium',
        url: 'https://cses.fi/problemset/task/1193'
      },
      {
        title: 'ACMP #127: Путь',
        platform: 'ACMP',
        difficulty: 'Easy',
        url: 'https://acmp.ru/index.asp?main=task&id_task=127'
      }
    ],
    quiz: {
      snippet: `// Граф задан матрицей смежности n x n
queue<int> q;
q.push(start);
while (!q.empty()) {
    int u = q.front(); q.pop();
    for (int v = 0; v < n; ++v)
        if (g[u][v] && dist[v] == INF) { ... }
}`,
      question: 'Какова временная сложность BFS при использовании матрицы смежности?',
      options: ['O(V + E)', 'O(V²)', 'O(E log V)', 'O(V · E)'],
      answer: 'O(V²)',
      explanation: 'Для каждой из V вершин цикл по v проходит все V столбцов матрицы смежности, что даёт O(V²).'
    }
  ,
    fillBlanks: [
      {
        "title": "Пометка и добавление соседа в очередь (C++)",
        "lang": "cpp",
        "lines": [
          "while (!q.empty()) {",
          "    int u = q.front(); q.pop();",
          "    for (int v : adj[u]) {",
          {
            "blankId": "cond",
            "indent": "        ",
            "placeholder": "проверка, что вершина v не посещена",
            "hint": "if (dist[v] == INF) {",
            "answers": [
              "if (dist[v] == INF) {",
              "if (dist[v] == -1) {"
            ]
          },
          {
            "blankId": "upd",
            "indent": "            ",
            "placeholder": "обновите dist[v]",
            "hint": "dist[v] = dist[u] + 1;",
            "answers": [
              "dist[v] = dist[u] + 1;"
            ]
          },
          "            q.push(v);",
          "        }",
          "    }",
          "}"
        ]
      }
    ]
  },
  {
    id: 'dijkstra',
    title: 'Алгоритм Дейкстры',
    category: 'Кратчайшие пути',
    difficulty: 'Средний',
    isStub: false,
    engine: 'graph',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    summary:
      'Жадный алгоритм нахождения кратчайших путей от одной стартовой вершины до всех остальных во взвешенном графе с неотрицательными весами рёбер. На каждом шаге извлекается вершина с минимальным текущим расстоянием и выполняются релаксации исходящих рёбер.',
    pitfalls: [
      'Отрицательные веса рёбер ломают жадный инвариант: уже зафиксированная вершина может получить более короткий путь позже (в таких случаях нужен Беллман–Форд).',
      'Ленивое удаление в priority_queue: при извлечении пары (d, u) обязательно проверяйте if (d > dist[u]) continue;, иначе асимптотика ухудшится.',
      'Переполнение int: при весах до 10^9 сумма расстояний легко превышает 2·10^9 — используйте long long и INF = 1e18.'
    ],
    traceCode: [
      'dist.assign(n, INF); dist[start] = 0;',
      'pq.push({0, start});',
      'while (!pq.empty()) {',
      '    auto [d, u] = pq.top(); pq.pop();',
      '    if (d > dist[u]) continue;',
      '    for (auto [v, w] : adj[u]) {',
      '        if (dist[u] + w < dist[v]) {',
      '            dist[v] = dist[u] + w;',
      '            pq.push({dist[v], v});',
      '        }',
      '    }',
      '}'
    ],
    presets: [
      {
        id: 'classic',
        label: 'Классический граф (6 вершин)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 80, y: 130 },
            { id: 1, x: 205, y: 55 },
            { id: 2, x: 205, y: 205 },
            { id: 3, x: 355, y: 55 },
            { id: 4, x: 355, y: 205 },
            { id: 5, x: 480, y: 130 }
          ],
          edges: [
            { from: 0, to: 1, weight: 4 },
            { from: 0, to: 2, weight: 2 },
            { from: 1, to: 2, weight: 1 },
            { from: 1, to: 3, weight: 5 },
            { from: 2, to: 4, weight: 8 },
            { from: 2, to: 3, weight: 7 },
            { from: 3, to: 4, weight: 2 },
            { from: 3, to: 5, weight: 3 },
            { from: 4, to: 5, weight: 1 }
          ]
        }
      },
      {
        id: 'shortcut',
        label: 'Обходной путь короче прямого',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 90, y: 130 },
            { id: 1, x: 240, y: 55 },
            { id: 2, x: 390, y: 130 },
            { id: 3, x: 240, y: 205 }
          ],
          edges: [
            { from: 0, to: 2, weight: 12 },
            { from: 0, to: 1, weight: 2 },
            { from: 1, to: 2, weight: 3 },
            { from: 0, to: 3, weight: 6 },
            { from: 3, to: 2, weight: 4 }
          ]
        }
      },
      {
        id: 'disconnected',
        label: 'Крайний случай: недостижимые вершины',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 95, y: 80 },
            { id: 1, x: 225, y: 80 },
            { id: 2, x: 160, y: 190 },
            { id: 3, x: 380, y: 80 },
            { id: 4, x: 480, y: 180 }
          ],
          edges: [
            { from: 0, to: 1, weight: 3 },
            { from: 1, to: 2, weight: 5 },
            { from: 0, to: 2, weight: 10 },
            { from: 3, to: 4, weight: 2 }
          ]
        }
      }
    ],
    generateFrames({ nodes, edges, startNode }) {
      const adj = new Map();
      nodes.forEach((n) => adj.set(n.id, []));
      edges.forEach((e) => {
        const w = e.weight ?? 1;
        if (adj.has(e.from) && adj.has(e.to)) {
          adj.get(e.from).push({ to: e.to, weight: w });
          adj.get(e.to).push({ to: e.from, weight: w });
        }
      });
      adj.forEach((list) => list.sort((a, b) => a.to - b.to));

      const dist = {};
      const parentEdge = {};
      nodes.forEach((n) => {
        dist[n.id] = Infinity;
      });

      const frames = [];
      const pq = []; // [{ d, u }]
      const visited = new Set();

      const formatPQ = () =>
        pq
          .slice()
          .sort((a, b) => a.d - b.d || a.u - b.u)
          .map((item) => `(${item.d}, v${item.u})`);

      const snap = (extra = {}) => {
        const pqItems = formatPQ();
        const distEntries = nodes.map(
          (n) => `${n.id}:${dist[n.id] === Infinity || dist[n.id] === undefined ? '∞' : dist[n.id]}`
        );
        return {
          nodes,
          edges: edges.map((e) => ({ ...e, weight: e.weight ?? 1 })),
          weighted: true,
          currentNode: null,
          queuedNodes: [...new Set(pq.map((item) => item.u).filter((id) => !visited.has(id)))],
          visitedNodes: [...visited],
          activeEdge: null,
          treeEdges: Object.values(parentEdge),
          queue: pqItems,
          dist: { ...dist },
          auxPanels: [
            {
              title: 'Приоритетная очередь (priority_queue)',
              value: `[${pqItems.length ? pqItems.join(', ') : 'пусто'}]`,
              color: 'var(--info)'
            },
            {
              title: 'Массив расстояний (dist)',
              value: distEntries.join('  '),
              color: 'var(--accent-light)'
            }
          ],
          ...extra
        };
      };

      dist[startNode] = 0;
      frames.push(
        snap({
          currentNode: startNode,
          line: 0,
          vars: { start: startNode, 'dist[start]': 0 },
          explanation: `Инициализация: dist[v] = ∞ для всех вершин, кроме стартовой dist[${startNode}] = 0.`
        })
      );

      pq.push({ d: 0, u: startNode });
      frames.push(
        snap({
          currentNode: startNode,
          line: 1,
          vars: { start: startNode, pq: formatPQ().join(' ') },
          explanation: `Помещаем стартовую пару (0, ${startNode}) в очередь с приоритетом.`
        })
      );

      while (pq.length > 0) {
        pq.sort((a, b) => a.d - b.d || a.u - b.u);
        const { d, u } = pq.shift();

        frames.push(
          snap({
            currentNode: u,
            line: 3,
            vars: { d, u, 'dist[u]': dist[u] },
            guess:
              !visited.has(u) && u !== startNode
                ? {
                    expected: u,
                    prompt: `Какая вершина с минимальным расстоянием будет извлечена из очереди следующей? Кликните по вершине.`
                  }
                : undefined,
            explanation: `Извлекаем из очереди вершину u = ${u} с расстоянием d = ${d}.`
          })
        );

        if (d > dist[u]) {
          frames.push(
            snap({
              currentNode: u,
              line: 4,
              vars: { d, u, 'dist[u]': dist[u] },
              explanation: `Устаревшая запись: d (${d}) > dist[${u}] (${dist[u]}), пропускаем её.`
            })
          );
          continue;
        }

        visited.add(u);
        const neighbors = adj.get(u) || [];

        for (const { to: v, weight: w } of neighbors) {
          frames.push(
            snap({
              currentNode: u,
              activeEdge: [u, v],
              line: 6,
              vars: {
                u,
                v,
                w,
                'dist[u]+w': dist[u] + w,
                'dist[v]': dist[v] === Infinity ? '∞' : dist[v]
              },
              explanation: `Проверяем ребро (${u}, ${v}) весом ${w}: можно ли улучшить путь до ${v} (${dist[u]} + ${w} < ${dist[v] === Infinity ? '∞' : dist[v]})?`
            })
          );

          if (dist[u] + w < dist[v]) {
            dist[v] = dist[u] + w;
            parentEdge[v] = [u, v];
            pq.push({ d: dist[v], u: v });

            frames.push(
              snap({
                currentNode: u,
                activeEdge: [u, v],
                line: 8,
                vars: {
                  u,
                  v,
                  'dist[v]': dist[v],
                  pq: formatPQ().join(' ')
                },
                explanation: `Релаксация успешна! Обновляем dist[${v}] = ${dist[v]} и добавляем (${dist[v]}, ${v}) в очередь.`
              })
            );
          }
        }
      }

      frames.push(
        snap({
          line: 11,
          vars: { pq: 'пусто', visited: visited.size },
          explanation: `Очередь с приоритетом пуста — алгоритм Дейкстры завершён! Все достижимые вершины имеют минимальные расстояния.`
        })
      );

      return frames;
    },
    code: {
      cpp: `#include <vector>
#include <queue>
using namespace std;

// Возвращает массив кратчайших расстояний от start до всех вершин
vector<long long> dijkstra(int start, const vector<vector<pair<int, int>>>& adj) {
    const long long INF = 1e18;
    int n = (int)adj.size();
    vector<long long> dist(n, INF);
    // Мин-куча хранит пары {расстояние, вершина}
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;

    dist[start] = 0;
    pq.push({0, start});

    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue; // Пропускаем устаревшую запись

        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
      python: `import heapq

def dijkstra(start: int, adj: list[list[tuple[int, int]]]) -> list[float]:
    """Возвращает список кратчайших расстояний от start до всех вершин."""
    inf = float('inf')
    dist = [inf] * len(adj)
    dist[start] = 0
    pq = [(0, start)]  # мин-куча (расстояние, вершина)

    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue  # пропускаем устаревшую запись

        for v, w in adj[u]:
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                heapq.heappush(pq, (dist[v], v))
    return dist`
    },
    problems: [
      {
        title: 'CF #20C: Dijkstra?',
        platform: 'Codeforces',
        difficulty: 'Medium',
        url: 'https://codeforces.com/problemset/problem/20/C'
      },
      {
        title: 'CSES: Shortest Routes I',
        platform: 'CSES',
        difficulty: 'Easy',
        url: 'https://cses.fi/problemset/task/1671'
      },
      {
        title: 'ACMP #132: Алгоритм Дейкстры',
        platform: 'ACMP',
        difficulty: 'Easy',
        url: 'https://acmp.ru/index.asp?main=task&id_task=132'
      },
      {
        title: 'CSES: Flight Discount',
        platform: 'CSES',
        difficulty: 'Hard',
        url: 'https://cses.fi/problemset/task/1195'
      }
    ],
    quiz: {
      snippet: `// Реализация Дейкстры на плотном графе без кучи:
for (int i = 0; i < n; ++i) {
    int u = findMinUnvisited(dist, used); // за O(V)
    used[u] = true;
    for (auto [v, w] : adj[u])
        dist[v] = min(dist[v], dist[u] + w);
}`,
      question: 'Какова временная сложность алгоритма Дейкстры без использования очереди с приоритетом (наивный поиск минимума)?',
      options: ['O(V² + E)', 'O((V + E) log V)', 'O(V · E)', 'O(E log V)'],
      answer: 'O(V² + E)',
      explanation: 'Поиск минимума за O(V) выполняется V раз (итого O(V²)), плюс каждое ребро просматривается O(1) раз (итого O(E)). Для плотных графов (E ≈ V²) это даже быстрее, чем с кучей.'
    }
  ,
    fillBlanks: [
      {
        "title": "Условие ленивого удаления и релаксации (C++)",
        "lang": "cpp",
        "lines": [
          "while (!pq.empty()) {",
          "    auto [d, u] = pq.top(); pq.pop();",
          {
            "blankId": "stale",
            "indent": "    ",
            "placeholder": "пропуск устаревшей записи в куче",
            "hint": "if (d > dist[u]) continue;",
            "answers": [
              "if (d > dist[u]) continue;",
              "if (d != dist[u]) continue;"
            ]
          },
          "    for (auto [v, w] : adj[u]) {",
          {
            "blankId": "relax",
            "indent": "        ",
            "placeholder": "условие релаксации ребра (u, v) весом w",
            "hint": "if (dist[u] + w < dist[v]) {",
            "answers": [
              "if (dist[u] + w < dist[v]) {",
              "if (d + w < dist[v]) {"
            ]
          },
          "            dist[v] = dist[u] + w;",
          "            pq.push({dist[v], v});",
          "        }",
          "    }",
          "}"
        ]
      }
    ]
  },
  {
    id: 'bellman-ford',
    title: 'Алгоритм Форда–Беллмана',
    category: 'Кратчайшие пути',
    difficulty: 'Средний',
    isStub: false,
    engine: 'graph',
    timeComplexity: 'O(V · E)',
    spaceComplexity: 'O(V)',
    summary:
      'Алгоритм поиска кратчайших путей от одной стартовой вершины в ориентированном взвешенном графе, допускающем рёбра отрицательного веса. Выполняет n - 1 фаз релаксации всех E рёбер; если на n-й фазе хотя бы одно расстояние уменьшилось — в графе есть достижимый цикл отрицательного веса.',
    pitfalls: [
      'Проверка достижимости: обязательно проверяйте if (dist[u] < INF), иначе можно «улучшить» недостижимую вершину до INF - w.',
      'В неориентированном графе любое ребро отрицательного веса сразу образует отрицательный цикл длины 2 (u → v → u).',
      'Для восстановления самого отрицательного цикла сделайте ещё n шагов по массиву предков p[v] назад от изменённой вершины.'
    ],
    traceCode: [
      'dist.assign(n, INF); dist[start] = 0;',
      'for (int i = 0; i < n - 1; ++i) {',
      '    bool any = false;',
      '    for (auto [u, v, w] : edges) {',
      '        if (dist[u] < INF && dist[u] + w < dist[v]) {',
      '            dist[v] = dist[u] + w;',
      '            any = true;',
      '        }',
      '    }',
      '    if (!any) break;',
      '}',
      '// Проверка на отрицательный цикл на n-й фазе'
    ],
    presets: [
      {
        id: 'neg-edges',
        label: 'Граф с отрицательными рёбрами (5 вершин)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 80, y: 130 },
            { id: 1, x: 210, y: 55 },
            { id: 2, x: 210, y: 205 },
            { id: 3, x: 360, y: 55 },
            { id: 4, x: 470, y: 130 }
          ],
          edges: [
            { from: 0, to: 1, weight: 6 },
            { from: 0, to: 2, weight: 7 },
            { from: 1, to: 3, weight: 5 },
            { from: 1, to: 2, weight: 8 },
            { from: 2, to: 3, weight: -3 },
            { from: 3, to: 1, weight: -2 },
            { from: 3, to: 4, weight: 4 }
          ]
        }
      },
      {
        id: 'neg-cycle',
        label: 'Отрицательный цикл (4 вершины)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 90, y: 130 },
            { id: 1, x: 240, y: 55 },
            { id: 2, x: 390, y: 130 },
            { id: 3, x: 240, y: 205 }
          ],
          edges: [
            { from: 0, to: 1, weight: 4 },
            { from: 1, to: 2, weight: 2 },
            { from: 2, to: 3, weight: -6 },
            { from: 3, to: 1, weight: 1 }
          ]
        }
      }
    ],
    generateFrames({ nodes, edges, startNode = 0 }) {
      const n = nodes.length;
      const INF = 1e9;
      const dist = {};
      nodes.forEach((nd) => {
        dist[nd.id] = INF;
      });
      dist[startNode] = 0;

      const normEdges = edges.map((e) => ({ from: e.from, to: e.to, weight: e.weight ?? 1 }));
      const frames = [];
      let negCycleFound = false;

      const snap = (extra = {}) => {
        const distEntries = nodes.map(
          (nd) => `${nd.id}:${dist[nd.id] >= INF / 2 ? '∞' : dist[nd.id]}`
        );
        return {
          nodes,
          edges: normEdges,
          directed: true,
          weighted: true,
          currentNode: null,
          visitedNodes: nodes.filter((nd) => dist[nd.id] < INF / 2).map((nd) => nd.id),
          activeEdge: null,
          treeEdges: [],
          backEdges: [],
          dist: { ...dist },
          auxPanels: [
            {
              title: 'Расстояния dist[]',
              value: distEntries.join('  '),
              color: 'var(--accent-light)'
            },
            {
              title: 'Отрицательный цикл',
              value: negCycleFound ? 'ОБНАРУЖЕН' : 'не найден',
              color: negCycleFound ? 'var(--danger)' : 'var(--success)'
            }
          ],
          ...extra
        };
      };

      frames.push(
        snap({
          currentNode: startNode,
          line: 0,
          vars: { start: startNode, фаз: n - 1 },
          explanation: `Инициализация: dist[${startNode}] = 0, остальные расстояния = ∞. Будем делать до ${n - 1} фаз релаксации.`
        })
      );

      for (let phase = 1; phase <= n; phase++) {
        let any = false;
        const isCheckPhase = phase === n;

        for (const e of normEdges) {
          const u = e.from;
          const v = e.to;
          const w = e.weight;

          if (dist[u] < INF / 2 && dist[u] + w < dist[v]) {
            if (isCheckPhase) {
              negCycleFound = true;
              frames.push(
                snap({
                  currentNode: v,
                  activeEdge: [u, v],
                  backEdges: [[u, v]],
                  line: 11,
                  vars: { фаза: phase, ребро: `${u}→${v}`, w },
                  explanation: `На ${n}-й фазе ребро (${u} → ${v}) снова улучшило dist[${v}]! В графе есть достижимый отрицательный цикл.`
                })
              );
              return frames;
            }

            const oldV = dist[v] >= INF / 2 ? '∞' : dist[v];
            dist[v] = dist[u] + w;
            any = true;

            frames.push(
              snap({
                currentNode: v,
                activeEdge: [u, v],
                line: 5,
                vars: { фаза: phase, u, v, w, [`dist[${v}]`]: `${oldV} → ${dist[v]}` },
                guess:
                  phase === 1 && !frames.some((f) => f.guess)
                    ? {
                        expected: v,
                        prompt: `В какую вершину v пришла первая релаксация из ${u}? Кликните по вершине.`
                      }
                    : undefined,
                explanation: `Фаза ${phase}: релаксация (${u} → ${v}, вес ${w}): dist[${v}] = ${oldV} → ${dist[v]}.`
              })
            );
          }
        }

        if (!any && !isCheckPhase) {
          frames.push(
            snap({
              line: 9,
              vars: { фаза: phase, статус: 'изменений нет' },
              explanation: `На фазе ${phase} ни одно ребро не улучшило путь — выходим досрочно!`
            })
          );
          break;
        }
      }

      frames.push(
        snap({
          line: 11,
          vars: { статус: 'готово', negCycle: 'false' },
          explanation: `Алгоритм Форда–Беллмана завершён: кратчайшие пути найдены, отрицательных циклов нет.`
        })
      );

      return frames;
    },
    code: {
      cpp: `#include <vector>
using namespace std;

struct Edge { int u, v; long long w; };

// Возвращает true, если найден достижимый отрицательный цикл
bool bellmanFord(int n, int start, const vector<Edge>& edges, vector<long long>& dist) {
    const long long INF = 1e18;
    dist.assign(n, INF);
    dist[start] = 0;

    for (int i = 0; i < n - 1; ++i) {
        bool any = false;
        for (const auto& e : edges) {
            if (dist[e.u] < INF && dist[e.u] + e.w < dist[e.v]) {
                dist[e.v] = dist[e.u] + e.w;
                any = true;
            }
        }
        if (!any) break;
    }

    for (const auto& e : edges) {
        if (dist[e.u] < INF && dist[e.u] + e.w < dist[e.v]) return true;
    }
    return false;
}`,
      python: `def bellman_ford(n: int, start: int, edges: list[tuple[int, int, int]]):
    INF = 10**18
    dist = [INF] * n
    dist[start] = 0

    for _ in range(n - 1):
        any_upd = False
        for u, v, w in edges:
            if dist[u] < INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                any_upd = True
        if not any_upd:
            break

    for u, v, w in edges:
        if dist[u] < INF and dist[u] + w < dist[v]:
            return True, dist  # Найден отрицательный цикл
    return False, dist`
    },
    problems: [
      { title: 'CSES: High Score', platform: 'CSES', difficulty: 'Medium', url: 'https://cses.fi/problemset/task/1673' },
      { title: 'CSES: Cycle Finding', platform: 'CSES', difficulty: 'Medium', url: 'https://cses.fi/problemset/task/1197' },
      { title: 'ACMP #138: Алгоритм Форда-Беллмана', platform: 'ACMP', difficulty: 'Easy', url: 'https://acmp.ru/index.asp?main=task&id_task=138' }
    ],
    quiz: {
      snippet: `for (int i = 0; i < n - 1; ++i)
    for (auto [u, v, w] : edges)
        if (dist[u] < INF && dist[u] + w < dist[v]) ...`,
      question: 'Зачем в условии релаксации проверяется dist[u] < INF?',
      options: [
        'Чтобы недостижимые вершины не «улучшались» по рёбрам отрицательного веса (INF - w)',
        'Чтобы избежать деления на ноль',
        'Чтобы ускорить цикл до O(E log V)',
        'Это нужно только для положительных весов'
      ],
      answer: 'Чтобы недостижимые вершины не «улучшались» по рёбрам отрицательного веса (INF - w)',
      explanation: 'Если dist[u] == INF и w < 0, то INF + w < INF окажется истинным, и недостижимая вершина v ошибочно получит конечное расстояние.'
    },
    fillBlanks: [
      {
        title: 'Релаксация в алгоритме Форда–Беллмана (C++)',
        lang: 'cpp',
        lines: [
          'for (int i = 0; i < n - 1; ++i) {',
          '    for (auto [u, v, w] : edges) {',
          { blankId: 'cond', indent: '        ', placeholder: 'проверка достижимости u и улучшения dist[v]', hint: 'if (dist[u] < INF && dist[u] + w < dist[v])', answers: ['if (dist[u] < INF && dist[u] + w < dist[v])', 'if (dist[u] < INF && dist[u] + w < dist[v]) {'] },
          '            dist[v] = dist[u] + w;',
          '    }',
          '}'
        ]
      }
    ]
  },
  {
    id: 'floyd-warshall',
    title: 'Алгоритм Флойда–Уоршелла',
    category: 'Кратчайшие пути',
    difficulty: 'Базовый',
    isStub: false,
    engine: 'grid',
    customInputType: 'matrix',
    timeComplexity: 'O(V³)',
    spaceComplexity: 'O(V²)',
    summary:
      'Динамическое программирование для нахождения кратчайших путей между ВСЕМИ парами вершин во взвешенном графе (допускаются отрицательные веса без отрицательных циклов). На k-й фазе разрешаем использовать вершины {0, ..., k} в качестве промежуточных: d[i][j] = min(d[i][j], d[i][k] + d[k][j]).',
    pitfalls: [
      'Порядок циклов строго k → i → j! Если поставить k во внутренний цикл, алгоритм даст неверный ответ.',
      'Проверка достижимости: при наличии отрицательных весов проверяйте d[i][k] < INF && d[k][j] < INF перед сложением.',
      'Отрицательный цикл: если после выполнения на диагонали нашлось d[i][i] < 0, вершина i лежит на отрицательном цикле (или достижима из него).'
    ],
    traceCode: [
      '// Инициализация: d[i][i] = 0, d[u][v] = w(u, v) или INF',
      'for (int k = 0; k < n; ++k) {',
      '    for (int i = 0; i < n; ++i) {',
      '        for (int j = 0; j < n; ++j) {',
      '            if (d[i][k] < INF && d[k][j] < INF)',
      '                d[i][j] = min(d[i][j], d[i][k] + d[k][j]);',
      '        }',
      '    }',
      '}'
    ],
    presets: [
      {
        id: 'fw4',
        label: 'Матрица 4 × 4 (999 = ∞)',
        data: {
          matrix: [
            [0, 5, 999, 10],
            [999, 0, 3, 999],
            [999, 999, 0, 1],
            [999, 999, 999, 0]
          ]
        }
      },
      {
        id: 'fw3',
        label: 'Матрица 3 × 3 (с отрицательным весом)',
        data: {
          matrix: [
            [0, 4, 11],
            [6, 0, -2],
            [3, 999, 0]
          ]
        }
      }
    ],
    generateFrames({ matrix }) {
      const n = matrix.length;
      const INF = 999;
      const d = matrix.map((r) => [...r]);
      const rowHeaders = Array.from({ length: n }, (_, i) => `v${i}`);
      const colHeaders = Array.from({ length: n }, (_, j) => `v${j}`);
      const fmtGrid = () => d.map((r) => r.map((x) => (x >= INF ? '∞' : x)));
      const frames = [];

      frames.push({
        grid: fmtGrid(),
        rowHeaders,
        colHeaders,
        cornerLabel: 'i \\ j',
        currentCell: null,
        depCells: [],
        pathCells: [],
        arrows: [],
        line: 0,
        vars: { n, k: '—' },
        explanation: `Исходная матрица смежности ${n} × ${n} (∞ обозначается числом ≥ 999).`
      });

      for (let k = 0; k < n; k++) {
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            if (i === j || i === k || j === k) continue;
            if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j]) {
              const oldVal = d[i][j] >= INF ? '∞' : d[i][j];
              d[i][j] = d[i][k] + d[k][j];
              frames.push({
                grid: fmtGrid(),
                rowHeaders,
                colHeaders,
                cornerLabel: 'i \\ j',
                currentCell: [i, j],
                depCells: [[i, k], [k, j]],
                pathCells: [],
                arrows: [{ from: [i, k], to: [i, j] }, { from: [k, j], to: [i, j] }],
                line: 5,
                vars: { k, i, j, [`d[${i}][${j}]`]: `${oldVal} → ${d[i][j]}` },
                guess:
                  !frames.some((f) => f.guess)
                    ? {
                        expected: `${i},${j}`,
                        prompt: `Какая ячейка d[i][j] улучшается через промежуточную вершину k=${k} (${i}→${k}→${j})? Кликните по ячейке.`
                      }
                    : undefined,
                explanation: `Промежуточная вершина k = ${k}: путь ${i} → ${k} → ${j} (${d[i][k]} + ${d[k][j]} = ${d[i][j]}) короче ${oldVal}.`
              });
            }
          }
        }
      }

      const diagCells = Array.from({ length: n }, (_, i) => [i, i]);
      frames.push({
        grid: fmtGrid(),
        rowHeaders,
        colHeaders,
        cornerLabel: 'i \\ j',
        currentCell: null,
        depCells: [],
        pathCells: diagCells,
        arrows: [],
        line: 8,
        vars: { статус: 'готово', парВершин: n * n },
        explanation: `Алгоритм Флойда–Уоршелла завершён! Матрица содержит кратчайшие расстояния между всеми парами вершин.`
      });

      return frames;
    },
    code: {
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

// Все пары кратчайших путей: O(n^3)
void floydWarshall(int n, vector<vector<long long>>& d) {
    const long long INF = 1e18;
    for (int k = 0; k < n; ++k) {
        for (int i = 0; i < n; ++i) {
            for (int j = 0; j < n; ++j) {
                if (d[i][k] < INF && d[k][j] < INF) {
                    d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
                }
            }
        }
    }
}`,
      python: `def floyd_warshall(n: int, d: list[list[int]]) -> None:
    INF = 10**18
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if d[i][k] < INF and d[k][j] < INF:
                    if d[i][k] + d[k][j] < d[i][j]:
                        d[i][j] = d[i][k] + d[k][j]`
    },
    problems: [
      { title: 'CSES: Shortest Routes II', platform: 'CSES', difficulty: 'Easy', url: 'https://cses.fi/problemset/task/1672' },
      { title: 'CF #295B: Greg and Graph', platform: 'Codeforces', difficulty: 'Medium', url: 'https://codeforces.com/problemset/problem/295/B' },
      { title: 'ACMP #135: Алгоритм Флойда', platform: 'ACMP', difficulty: 'Easy', url: 'https://acmp.ru/index.asp?main=task&id_task=135' }
    ],
    quiz: {
      snippet: `for (int k = 0; k < n; ++k)
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j) ...`,
      question: 'Почему внешний цикл обязан идти именно по промежуточной вершине k?',
      options: [
        'Потому что k — это номер фазы ДП (разрешённые промежуточные вершины {0..k})',
        'Для лучшего попадания в кэш процессора',
        'Разницы нет, i, j, k можно менять местами',
        'Чтобы работать за O(V²)'
      ],
      answer: 'Потому что k — это номер фазы ДП (разрешённые промежуточные вершины {0..k})',
      explanation: 'Состояние ДП d[k][i][j] зависит от слоя d[k-1], поэтому на каждой итерации по k обновляется вся матрица.'
    },
    fillBlanks: [
      {
        title: 'Основной переход в алгоритме Флойда–Уоршелла (C++)',
        lang: 'cpp',
        lines: [
          'for (int k = 0; k < n; ++k)',
          '    for (int i = 0; i < n; ++i)',
          '        for (int j = 0; j < n; ++j)',
          { blankId: 'fw', indent: '            ', placeholder: 'обновите d[i][j] через вершину k', hint: 'd[i][j] = min(d[i][j], d[i][k] + d[k][j]);', answers: ['d[i][j] = min(d[i][j], d[i][k] + d[k][j]);'] }
        ]
      }
    ]
  }
];
