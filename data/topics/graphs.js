export const TOPICS = [
  {
    id: 'dfs',
    title: 'DFS: циклы и топологическая сортировка',
    category: 'Графы',
    difficulty: 'Базовый',
    isStub: false,
    engine: 'graph',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    summary:
      'Поиск в глубину (Depth-First Search) с раскраской вершин в 3 цвета: белый (не посещена), серый (в текущем стеке рекурсии) и чёрный (обработка завершена). Переход в серую вершину означает наличие цикла, а в ацикличном ориентированном графе (DAG) обратный порядок выхода tout даёт топологическую сортировку.',
    pitfalls: [
      'В ориентированном графе для поиска цикла недостаточно 2 цветов (visited/unvisited): ребро в уже завершённую (чёрную) вершину циклом не является.',
      'Если граф несвязный, запускайте DFS циклом по всем вершинам от 0 до n - 1, а не только от одной стартовой.',
      'На больших графах (V ~ 10^5) глубокая рекурсия может вызвать переполнение стека (Stack Overflow) — в Python увеличивайте sys.setrecursionlimit.'
    ],
    traceCode: [
      'void dfs(int u) {',
      '    color[u] = GRAY; // 1 — в стеке',
      '    for (int v : adj[u]) {',
      '        if (color[v] == WHITE) dfs(v);',
      '        else if (color[v] == GRAY) hasCycle = true;',
      '    }',
      '    color[u] = BLACK; // 2 — завершена',
      '    toposort.push_back(u);',
      '}'
    ],
    presets: [
      {
        id: 'dag',
        label: 'DAG (топологическая сортировка)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 85, y: 130 },
            { id: 1, x: 210, y: 55 },
            { id: 2, x: 210, y: 205 },
            { id: 3, x: 350, y: 55 },
            { id: 4, x: 350, y: 205 },
            { id: 5, x: 475, y: 130 }
          ],
          edges: [
            { from: 0, to: 1 },
            { from: 0, to: 2 },
            { from: 1, to: 3 },
            { from: 2, to: 3 },
            { from: 2, to: 4 },
            { from: 3, to: 5 },
            { from: 4, to: 5 }
          ]
        }
      },
      {
        id: 'cycle',
        label: 'Граф с циклом (обратное ребро)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 95, y: 130 },
            { id: 1, x: 230, y: 55 },
            { id: 2, x: 380, y: 55 },
            { id: 3, x: 380, y: 205 },
            { id: 4, x: 230, y: 205 }
          ],
          edges: [
            { from: 0, to: 1 },
            { from: 1, to: 2 },
            { from: 2, to: 3 },
            { from: 3, to: 1 },
            { from: 0, to: 4 }
          ]
        }
      },
      {
        id: 'disconnected',
        label: 'Несвязный DAG (2 компоненты)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 95, y: 75 },
            { id: 1, x: 225, y: 75 },
            { id: 2, x: 160, y: 185 },
            { id: 3, x: 375, y: 75 },
            { id: 4, x: 475, y: 185 }
          ],
          edges: [
            { from: 0, to: 1 },
            { from: 1, to: 2 },
            { from: 3, to: 4 }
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
        }
      });
      adj.forEach((list) => list.sort((a, b) => a - b));

      const color = {};
      nodes.forEach((n) => {
        color[n.id] = 'white';
      });

      const frames = [];
      const callStack = [];
      const toutOrder = [];
      const treeEdges = [];
      const backEdges = [];
      let hasCycle = false;

      const snap = (extra = {}) => ({
        nodes,
        edges,
        directed: true,
        weighted: false,
        currentNode: null,
        nodeColors: { ...color },
        activeEdge: null,
        treeEdges: treeEdges.map((e) => [...e]),
        backEdges: backEdges.map((e) => [...e]),
        auxPanels: [
          {
            title: 'Стек вызовов (call stack)',
            value: `[${callStack.length ? callStack.join(' → ') : 'пусто'}]`,
            color: 'var(--info)'
          },
          {
            title: 'Порядок выхода (tout / reverse = toposort)',
            value: `[${toutOrder.length ? toutOrder.join(', ') : '—'}]`,
            color: 'var(--accent-light)'
          }
        ],
        ...extra
      });

      frames.push(
        snap({
          line: 0,
          vars: { start: startNode, hasCycle: 'false' },
          explanation: `Все вершины белые (не посещены). Запускаем DFS от стартовой вершины ${startNode}.`
        })
      );

      function dfs(u) {
        color[u] = 'gray';
        callStack.push(u);

        frames.push(
          snap({
            currentNode: u,
            line: 1,
            vars: { u, color: 'GRAY', stack: callStack.join('→') },
            explanation: `Входим в вершину u = ${u}: красим в СЕРЫЙ цвет и помещаем в стек рекурсии.`
          })
        );

        for (const v of adj.get(u) || []) {
          frames.push(
            snap({
              currentNode: u,
              activeEdge: [u, v],
              line: 2,
              vars: { u, v, 'color[v]': color[v].toUpperCase() },
              explanation: `Просматриваем ориентированное ребро (${u} → ${v}), цвет вершины ${v}: ${color[v].toUpperCase()}.`
            })
          );

          if (color[v] === 'white') {
            treeEdges.push([u, v]);
            frames.push(
              snap({
                currentNode: u,
                activeEdge: [u, v],
                line: 3,
                vars: { u, v, переход: `${u} → ${v}` },
                guess: {
                  expected: v,
                  prompt: `В какую непосещённую (белую) вершину перейдёт DFS из ${u}? Кликните по вершине.`
                },
                explanation: `Вершина ${v} белая — рекурсивно спускаемся в dfs(${v}).`
              })
            );
            dfs(v);
          } else if (color[v] === 'gray') {
            hasCycle = true;
            backEdges.push([u, v]);
            frames.push(
              snap({
                currentNode: u,
                activeEdge: [u, v],
                line: 4,
                vars: { u, v, hasCycle: 'true', ребро: `${u}→${v}` },
                explanation: `Обнаружено обратное ребро (${u} → ${v}) в СЕРУЮ вершину! В графе найден цикл.`
              })
            );
          }
        }

        color[u] = 'black';
        callStack.pop();
        toutOrder.push(u);

        frames.push(
          snap({
            currentNode: u,
            line: 7,
            vars: { u, color: 'BLACK', tout: `[${toutOrder.join(', ')}]` },
            explanation: `Все соседи вершины ${u} обработаны: красим в ЧЁРНЫЙ цвет и добавляем ${u} в tout.`
          })
        );
      }

      dfs(startNode);
      for (const n of nodes) {
        if (color[n.id] === 'white') dfs(n.id);
      }

      const topo = [...toutOrder].reverse();
      frames.push(
        snap({
          line: 8,
          vars: {
            hasCycle: String(hasCycle),
            toposort: hasCycle ? 'не существует (есть цикл)' : `[${topo.join(', ')}]`
          },
          explanation: hasCycle
            ? `Обход DFS завершён. Обнаружен цикл — топологическая сортировка невозможна.`
            : `Обход DFS завершён! Топологический порядок (развёрнутый tout): [${topo.join(', ')}].`
        })
      );

      return frames;
    },
    code: {
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

enum Color { WHITE = 0, GRAY = 1, BLACK = 2 };

void dfs(int u, const vector<vector<int>>& adj, vector<int>& color,
         vector<int>& order, bool& hasCycle) {
    color[u] = GRAY;
    for (int v : adj[u]) {
        if (color[v] == WHITE) {
            dfs(v, adj, color, order, hasCycle);
        } else if (color[v] == GRAY) {
            hasCycle = true; // Найдено обратное ребро (цикл)
        }
    }
    color[u] = BLACK;
    order.push_back(u); // Для топологической сортировки затем делаем reverse(order)
}`,
      python: `WHITE, GRAY, BLACK = 0, 1, 2

def dfs(u: int, adj: list[list[int]], color: list[int],
        order: list[int]) -> bool:
    """Возвращает True, если в компоненте найден цикл."""
    color[u] = GRAY
    has_cycle = False
    for v in adj[u]:
        if color[v] == WHITE:
            if dfs(v, adj, color, order):
                has_cycle = True
        elif color[v] == GRAY:
            has_cycle = True  # Обратное ребро (цикл)
    color[u] = BLACK
    order.append(u)  # Разворот order[::-1] даст топологическую сортировку
    return has_cycle`
    },
    problems: [
      {
        title: 'CSES: Course Schedule (Топосорт)',
        platform: 'CSES',
        difficulty: 'Easy',
        url: 'https://cses.fi/problemset/task/1679'
      },
      {
        title: 'CSES: Round Trip II (Цикл в орграфе)',
        platform: 'CSES',
        difficulty: 'Medium',
        url: 'https://cses.fi/problemset/task/1678'
      },
      {
        title: 'CF #510C: Fox And Names',
        platform: 'Codeforces',
        difficulty: 'Medium',
        url: 'https://codeforces.com/problemset/problem/510/C'
      }
    ],
    quiz: {
      snippet: `// В ориентированном графе при DFS встретилось ребро (u -> v):
// color[v] == BLACK (2)`,
      question: 'Что означает переход по ребру (u → v) в уже чёрную вершину v при обходе ориентированного графа?',
      options: [
        'Это прямое или перекрёстное ребро (цикл не обязательно есть)',
        'В графе гарантированно есть цикл',
        'Граф является неориентированным',
        'Ошибка в инициализации массива color'
      ],
      answer: 'Это прямое или перекрёстное ребро (цикл не обязательно есть)',
      explanation: 'Цикл в ориентированном графе образуется только при переходе в серую вершину (находящуюся сейчас в стеке рекурсии).'
    }
  ,
    fillBlanks: [
      {
        "title": "Проверка цикла и выход из DFS (C++)",
        "lang": "cpp",
        "lines": [
          "void dfs(int u) {",
          "    color[u] = GRAY;",
          "    for (int v : adj[u]) {",
          "        if (color[v] == WHITE) dfs(v);",
          {
            "blankId": "cycle",
            "indent": "        ",
            "placeholder": "обнаружение обратного ребра (цикла)",
            "hint": "else if (color[v] == GRAY) hasCycle = true;",
            "answers": [
              "else if (color[v] == GRAY) hasCycle = true;",
              "if (color[v] == GRAY) hasCycle = true;"
            ]
          },
          "    }",
          {
            "blankId": "black",
            "indent": "    ",
            "placeholder": "пометьте вершину u как завершённую",
            "hint": "color[u] = BLACK;",
            "answers": [
              "color[u] = BLACK;",
              "color[u] = 2;"
            ]
          },
          "    order.push_back(u);",
          "}"
        ]
      }
    ]
  },
  {
    id: 'kruskal',
    title: 'Алгоритм Крускала (MST)',
    category: 'Графы',
    difficulty: 'Средний',
    isStub: false,
    engine: 'graph',
    timeComplexity: 'O(E log E)',
    spaceComplexity: 'O(V + E)',
    summary:
      'Жадный алгоритм построения минимального остовного дерева (Minimum Spanning Tree) во взвешенном неориентированном графе: все рёбра сортируются по возрастанию веса и поочерёдно добавляются в остов, если не образуют цикл (проверка через DSU).',
    pitfalls: [
      'Если граф несвязный, алгоритм построит минимальный остовный лес (число рёбер в MST окажется меньше V - 1).',
      'Не забудьте проверять find_set(u) != find_set(v) перед объединением — иначе остов перестанет быть деревом.',
      'Суммарный вес MST может превышать 2·10^9 — используйте long long.'
    ],
    traceCode: [
      'sort(edges.begin(), edges.end()); // по весу w',
      'for (auto [w, u, v] : edges) {',
      '    if (find_set(u) != find_set(v)) {',
      '        union_sets(u, v);',
      '        mstWeight += w;',
      '        mstEdges.push_back({u, v});',
      '    }',
      '}'
    ],
    presets: [
      {
        id: 'classic',
        label: 'Классический граф (6 вершин)',
        data: {
          nodes: [
            { id: 0, x: 85, y: 130 },
            { id: 1, x: 205, y: 55 },
            { id: 2, x: 205, y: 205 },
            { id: 3, x: 355, y: 55 },
            { id: 4, x: 355, y: 205 },
            { id: 5, x: 475, y: 130 }
          ],
          edges: [
            { from: 0, to: 1, weight: 4 },
            { from: 0, to: 2, weight: 2 },
            { from: 1, to: 2, weight: 1 },
            { from: 1, to: 3, weight: 5 },
            { from: 2, to: 4, weight: 7 },
            { from: 3, to: 4, weight: 3 },
            { from: 3, to: 5, weight: 6 },
            { from: 4, to: 5, weight: 2 }
          ]
        }
      },
      {
        id: 'equal',
        label: 'Граф с равными весами',
        data: {
          nodes: [
            { id: 0, x: 120, y: 65 },
            { id: 1, x: 320, y: 65 },
            { id: 2, x: 440, y: 175 },
            { id: 3, x: 220, y: 195 }
          ],
          edges: [
            { from: 0, to: 1, weight: 3 },
            { from: 1, to: 2, weight: 3 },
            { from: 2, to: 3, weight: 3 },
            { from: 3, to: 0, weight: 5 },
            { from: 0, to: 2, weight: 4 }
          ]
        }
      },
      {
        id: 'forest',
        label: 'Крайний случай: несвязный граф',
        data: {
          nodes: [
            { id: 0, x: 95, y: 75 },
            { id: 1, x: 225, y: 75 },
            { id: 2, x: 160, y: 190 },
            { id: 3, x: 375, y: 80 },
            { id: 4, x: 475, y: 185 }
          ],
          edges: [
            { from: 0, to: 1, weight: 2 },
            { from: 1, to: 2, weight: 4 },
            { from: 0, to: 2, weight: 5 },
            { from: 3, to: 4, weight: 3 }
          ]
        }
      }
    ],
    generateFrames({ nodes, edges }) {
      const sortedEdges = edges
        .map((e) => ({ from: e.from, to: e.to, weight: e.weight ?? 1 }))
        .sort((a, b) => a.weight - b.weight || a.from - b.from || a.to - b.to);

      const parent = {};
      nodes.forEach((n) => {
        parent[n.id] = n.id;
      });
      const findSet = (v) => (parent[v] === v ? v : (parent[v] = findSet(parent[v])));

      const mstEdges = [];
      let mstWeight = 0;
      const frames = [];

      const snap = (extra = {}) => ({
        nodes,
        edges: sortedEdges,
        weighted: true,
        currentNode: null,
        visitedNodes: [...new Set(mstEdges.flat())],
        activeEdge: null,
        treeEdges: mstEdges.map((e) => [...e]),
        auxPanels: [
          {
            title: 'Отсортированные рёбра (u-v: w)',
            value: sortedEdges.map((e) => `${e.from}-${e.to}:${e.weight}`).join('  '),
            color: 'var(--info)'
          },
          {
            title: 'DSU parent[] / Вес MST',
            value: `parent: [${nodes.map((n) => `${n.id}→${parent[n.id]}`).join(' ')}]  |  MST = ${mstWeight}`,
            color: 'var(--accent-light)'
          }
        ],
        ...extra
      });

      frames.push(
        snap({
          line: 0,
          vars: { edges: sortedEdges.length, mstWeight: 0 },
          explanation: `Сортируем все ${sortedEdges.length} рёбер по возрастанию веса. Инициализируем DSU (каждая вершина — отдельное множество).`
        })
      );

      for (const e of sortedEdges) {
        const ru = findSet(e.from);
        const rv = findSet(e.to);

        frames.push(
          snap({
            currentNode: e.from,
            activeEdge: [e.from, e.to],
            line: 2,
            vars: { u: e.from, v: e.to, w: e.weight, 'root(u)': ru, 'root(v)': rv },
            guess:
              ru !== rv
                ? {
                    expected: e.to,
                    prompt: `Ребро (${e.from}, ${e.to}) весом ${e.weight} соединяет разные компоненты. Кликните по вершине ${e.to}, чтобы включить его в MST.`
                  }
                : undefined,
            explanation: `Рассматриваем ребро (${e.from}, ${e.to}) весом ${e.weight}. Корни в DSU: root(${e.from})=${ru}, root(${e.to})=${rv}.`
          })
        );

        if (ru !== rv) {
          parent[rv] = ru;
          mstWeight += e.weight;
          mstEdges.push([e.from, e.to]);
          frames.push(
            snap({
              activeEdge: [e.from, e.to],
              line: 5,
              vars: { добавлено: `(${e.from}, ${e.to})`, w: e.weight, mstWeight },
              explanation: `Корни различны — цикла нет! Добавляем ребро (${e.from}, ${e.to}) в остов. Текущий вес MST = ${mstWeight}.`
            })
          );
        } else {
          frames.push(
            snap({
              activeEdge: [e.from, e.to],
              backEdges: [[e.from, e.to]],
              line: 2,
              vars: { пропущено: `(${e.from}, ${e.to})`, причина: 'образует цикл' },
              explanation: `Вершины ${e.from} и ${e.to} уже в одной компоненте (root=${ru}) — ребро пропущено.`
            })
          );
        }
      }

      frames.push(
        snap({
          line: 7,
          vars: { mstWeight, реберВMST: mstEdges.length },
          explanation: `Алгоритм Крускала завершён! Итоговый вес минимального остова: ${mstWeight} (рёбер: ${mstEdges.length}).`
        })
      );

      return frames;
    },
    code: {
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

struct Edge {
    int u, v, w;
    bool operator<(const Edge& other) const { return w < other.w; }
};

long long kruskal(int n, vector<Edge>& edges, vector<int>& parent) {
    sort(edges.begin(), edges.end());
    auto find_set = [&](auto& self, int v) -> int {
        return parent[v] == v ? v : parent[v] = self(self, parent[v]);
    };
    long long mstWeight = 0;
    for (const auto& e : edges) {
        int a = find_set(find_set, e.u), b = find_set(find_set, e.v);
        if (a != b) {
            parent[b] = a;
            mstWeight += e.w;
        }
    }
    return mstWeight;
}`,
      python: `def kruskal(n: int, edges: list[tuple[int, int, int]]) -> int:
    """edges: список кортежей (w, u, v). Возвращает вес MST."""
    edges.sort()
    parent = list(range(n))

    def find_set(v: int) -> int:
        if parent[v] != v:
            parent[v] = find_set(parent[v])
        return parent[v]

    mst_weight = 0
    for w, u, v in edges:
        ru, rv = find_set(u), find_set(v)
        if ru != rv:
            parent[rv] = ru
            mst_weight += w
    return mst_weight`
    },
    problems: [
      {
        title: 'CSES: Road Reparation',
        platform: 'CSES',
        difficulty: 'Easy',
        url: 'https://cses.fi/problemset/task/1675'
      },
      {
        title: 'CF EDU: Spanning Tree',
        platform: 'Codeforces',
        difficulty: 'Easy',
        url: 'https://codeforces.com/edu/course/2/lesson/7/2/practice/contest/289391/problem/E'
      },
      {
        title: 'ACMP #1376: Минимальное остовное дерево',
        platform: 'ACMP',
        difficulty: 'Medium',
        url: 'https://acmp.ru/asp/do/index.asp?main=task&id_course=2&id_section=32&id_topic=55&id_problem=682'
      }
    ],
    quiz: {
      snippet: `sort(edges.begin(), edges.end()); // E рёбер
for (auto [w, u, v] : edges)
    if (find_set(u) != find_set(v)) union_sets(u, v);`,
      question: 'Какая операция определяет итоговую асимптотику O(E log E) алгоритма Крускала?',
      options: [
        'Сортировка списка всех рёбер по весу',
        'Операции union_sets в DSU',
        'Инициализация массива parent',
        'Подсчёт количества вершин'
      ],
      answer: 'Сортировка списка всех рёбер по весу',
      explanation: 'Сортировка E рёбер занимает O(E log E), тогда как E обращений к DSU со сжатием путей и ранговой эвристикой работают за почти линейное время O(E · α(V)).'
    }
  ,
    fillBlanks: [
      {
        "title": "Проверка и объединение компонент в Крускале (Python)",
        "lang": "python",
        "lines": [
          "edges.sort()",
          "mst_weight = 0",
          "for w, u, v in edges:",
          "    ru, rv = find_set(u), find_set(v)",
          {
            "blankId": "diff",
            "indent": "    ",
            "placeholder": "проверка, что вершины в разных компонентах",
            "hint": "if ru != rv:",
            "answers": [
              "if ru != rv:",
              "if find_set(u) != find_set(v):"
            ]
          },
          "        parent[rv] = ru",
          {
            "blankId": "addw",
            "indent": "        ",
            "placeholder": "добавьте вес ребра к mst_weight",
            "hint": "mst_weight += w",
            "answers": [
              "mst_weight += w",
              "mst_weight = mst_weight + w"
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'bridges-ap',
    title: 'Поиск мостов и точек сочленения',
    category: 'Графы',
    difficulty: 'Продвинутый',
    isStub: false,
    engine: 'graph',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    summary:
      'Алгоритм Тарьяна за один DFS вычисляет для каждой вершины время входа tin[v] и минимальное достижимое время по обратным рёбрам fup[v]. Ребро (v, to) является мостом, если fup[to] > tin[v]. Вершина v (не корень) является точкой сочленения, если найдётся потомок to с fup[to] >= tin[v] (а корень — если у него ≥ 2 детей в дереве DFS).',
    pitfalls: [
      'Для точек сочленения непустое условие fup[to] >= tin[v], а для мостов строгое fup[to] > tin[v].',
      'Обратное ребро обновляет fup[v] = min(fup[v], tin[to]), а НЕ min(fup[v], fup[to]) — это критично для точек сочленения!',
      'Кратные рёбра: если в графе есть кратные рёбра, передавайте в DFS индекс входящего ребра, а не только id родителя p.'
    ],
    traceCode: [
      'tin[v] = fup[v] = timer++;',
      'for (int to : adj[v]) {',
      '    if (to == p) continue;',
      '    if (used[to]) fup[v] = min(fup[v], tin[to]);',
      '    else {',
      '        dfs(to, v);',
      '        fup[v] = min(fup[v], fup[to]);',
      '        if (fup[to] > tin[v]) bridges.push_back({v, to});',
      '        if (fup[to] >= tin[v] && p != -1) isCutpoint[v] = true;',
      '    }',
      '}'
    ],
    presets: [
      {
        id: 'two-biconn',
        label: '2 компоненты + мост (6 вершин)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 80, y: 70 },
            { id: 1, x: 80, y: 190 },
            { id: 2, x: 205, y: 130 },
            { id: 3, x: 350, y: 130 },
            { id: 4, x: 475, y: 70 },
            { id: 5, x: 475, y: 190 }
          ],
          edges: [
            { from: 0, to: 1 },
            { from: 1, to: 2 },
            { from: 0, to: 2 },
            { from: 2, to: 3 },
            { from: 3, to: 4 },
            { from: 4, to: 5 },
            { from: 3, to: 5 }
          ]
        }
      },
      {
        id: 'chain-cycles',
        label: 'Цепочка циклов и мост',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 90, y: 130 },
            { id: 1, x: 200, y: 65 },
            { id: 2, x: 200, y: 195 },
            { id: 3, x: 320, y: 130 },
            { id: 4, x: 450, y: 130 }
          ],
          edges: [
            { from: 0, to: 1 },
            { from: 1, to: 3 },
            { from: 0, to: 2 },
            { from: 2, to: 3 },
            { from: 3, to: 4 }
          ]
        }
      }
    ],
    generateFrames({ nodes, edges, startNode = 0 }) {
      const adj = new Map();
      nodes.forEach((n) => adj.set(n.id, []));
      edges.forEach((e) => {
        if (adj.has(e.from) && adj.has(e.to)) {
          adj.get(e.from).push(e.to);
          adj.get(e.to).push(e.from);
        }
      });
      adj.forEach((list) => list.sort((a, b) => a - b));

      const tin = {};
      const fup = {};
      const used = new Set();
      const treeEdges = [];
      const backEdges = [];
      const bridgeEdges = [];
      const cutpoints = new Set();
      let timer = 0;
      const frames = [];

      const buildBadges = () => {
        const b = {};
        nodes.forEach((n) => {
          b[n.id] = tin[n.id] !== undefined ? `${tin[n.id]}/${fup[n.id]}` : '·/·';
        });
        return b;
      };

      const snap = (extra = {}) => ({
        nodes,
        edges,
        weighted: false,
        currentNode: null,
        visitedNodes: [...used],
        articulationNodes: [...cutpoints],
        nodeBadges: buildBadges(),
        activeEdge: null,
        treeEdges: treeEdges.map((e) => [...e]),
        backEdges: backEdges.map((e) => [...e]),
        bridgeEdges: bridgeEdges.map((e) => [...e]),
        auxPanels: [
          {
            title: 'Найденные мосты (красные)',
            value: bridgeEdges.length ? bridgeEdges.map(([u, v]) => `(${u}-${v})`).join(' ') : 'нет',
            color: 'var(--danger)'
          },
          {
            title: 'Точки сочленения (фиолетовые)',
            value: cutpoints.size ? [...cutpoints].join(', ') : 'нет',
            color: 'var(--accent-light)'
          }
        ],
        ...extra
      });

      function dfs(v, p = -1) {
        used.add(v);
        tin[v] = fup[v] = timer++;
        let children = 0;

        frames.push(
          snap({
            currentNode: v,
            line: 0,
            vars: { v, p, 'tin[v]': tin[v], 'fup[v]': fup[v] },
            explanation: `Входим в вершину v = ${v}: tin[${v}] = fup[${v}] = ${tin[v]}.`
          })
        );

        for (const to of adj.get(v) || []) {
          if (to === p) continue;

          if (used.has(to)) {
            fup[v] = Math.min(fup[v], tin[to]);
            backEdges.push([v, to]);
            frames.push(
              snap({
                currentNode: v,
                activeEdge: [v, to],
                line: 3,
                vars: { v, to, 'tin[to]': tin[to], 'fup[v]': fup[v] },
                explanation: `Обратное ребро (${v}, ${to}): обновляем fup[${v}] = min(fup[${v}], tin[${to}]) = ${fup[v]}.`
              })
            );
          } else {
            children++;
            treeEdges.push([v, to]);
            frames.push(
              snap({
                currentNode: v,
                activeEdge: [v, to],
                line: 5,
                vars: { v, to },
                guess: {
                  expected: to,
                  prompt: `В какую новую вершину спустится DFS по дереву из ${v}? Кликните по вершине.`
                },
                explanation: `Ребро дерева (${v}, ${to}): рекурсивно запускаем dfs(${to}, ${v}).`
              })
            );

            dfs(to, v);
            fup[v] = Math.min(fup[v], fup[to]);

            let note = `Возврат из ${to} в ${v}: fup[${v}] = min(fup[${v}], fup[${to}]) = ${fup[v]}.`;
            if (fup[to] > tin[v]) {
              bridgeEdges.push([v, to]);
              note += ` Так как fup[${to}] (${fup[to]}) > tin[${v}] (${tin[v]}), ребро (${v}, ${to}) — МОСТ!`;
            }
            if (fup[to] >= tin[v] && p !== -1) {
              cutpoints.add(v);
              note += ` Вершина ${v} — ТОЧКА СОЧЛЕНЕНИЯ!`;
            }

            frames.push(
              snap({
                currentNode: v,
                activeEdge: [v, to],
                line: fup[to] > tin[v] ? 7 : 6,
                vars: { v, to, 'fup[v]': fup[v], 'fup[to]': fup[to], 'tin[v]': tin[v] },
                explanation: note
              })
            );
          }
        }

        if (p === -1 && children > 1) {
          cutpoints.add(v);
          frames.push(
            snap({
              currentNode: v,
              line: 8,
              vars: { корень: v, детейВДереве: children },
              explanation: `Корень ${v} имеет ${children} ≥ 2 детей в дереве DFS — это ТОЧКА СОЧЛЕНЕНИЯ!`
            })
          );
        }
      }

      dfs(startNode, -1);
      for (const n of nodes) {
        if (!used.has(n.id)) dfs(n.id, -1);
      }

      frames.push(
        snap({
          line: 10,
          vars: { мостов: bridgeEdges.length, точекСочленения: cutpoints.size },
          explanation: `Поиск завершён! Найдено мостов: ${bridgeEdges.length}, точек сочленения: ${cutpoints.size}.`
        })
      );

      return frames;
    },
    code: {
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

void dfs(int v, int p, const vector<vector<int>>& adj, vector<bool>& used,
         vector<int>& tin, vector<int>& fup, int& timer,
         vector<pair<int,int>>& bridges, vector<bool>& isCut) {
    used[v] = true;
    tin[v] = fup[v] = timer++;
    int children = 0;
    for (int to : adj[v]) {
        if (to == p) continue;
        if (used[to]) {
            fup[v] = min(fup[v], tin[to]);
        } else {
            dfs(to, v, adj, used, tin, fup, timer, bridges, isCut);
            fup[v] = min(fup[v], fup[to]);
            if (fup[to] > tin[v]) bridges.push_back({v, to});
            if (fup[to] >= tin[v] && p != -1) isCut[v] = true;
            ++children;
        }
    }
    if (p == -1 && children > 1) isCut[v] = true;
}`,
      python: `def find_bridges_and_cuts(n: int, adj: list[list[int]]):
    used = [False] * n
    tin = [0] * n
    fup = [0] * n
    is_cut = [False] * n
    bridges = []
    timer = 0

    def dfs(v: int, p: int = -1) -> None:
        nonlocal timer
        used[v] = True
        tin[v] = fup[v] = timer
        timer += 1
        children = 0
        for to in adj[v]:
            if to == p:
                continue
            if used[to]:
                fup[v] = min(fup[v], tin[to])
            else:
                dfs(to, v)
                fup[v] = min(fup[v], fup[to])
                if fup[to] > tin[v]:
                    bridges.append((v, to))
                if fup[to] >= tin[v] and p != -1:
                    is_cut[v] = True
                children += 1
        if p == -1 and children > 1:
            is_cut[v] = True

    for i in range(n):
        if not used[i]:
            dfs(i)
    return bridges, [i for i, ok in enumerate(is_cut) if ok]`
    },
    problems: [
      { title: 'CSES: Necessary Roads (Мосты)', platform: 'CSES', difficulty: 'Easy', url: 'https://cses.fi/problemset/task/2076' },
      { title: 'CSES: Necessary Cities (Точки сочленения)', platform: 'CSES', difficulty: 'Easy', url: 'https://cses.fi/problemset/task/2077' },
      { title: 'CF #118E: Bertown roads', platform: 'Codeforces', difficulty: 'Medium', url: 'https://codeforces.com/problemset/problem/118/E' }
    ],
    quiz: {
      snippet: `if (used[to]) fup[v] = min(fup[v], tin[to]);`,
      question: 'Почему при проходе по обратному ребру (v, to) для точек сочленения берётся min с tin[to], а не с fup[to]?',
      options: [
        'Через fup[to] можно ошибочно «перепрыгнуть» через точку сочленения v вверх по другому циклу',
        'Массив fup[to] ещё не инициализирован',
        'Разницы нет, это просто оптимизация',
        'Иначе возникнет бесконечная рекурсия'
      ],
      answer: 'Через fup[to] можно ошибочно «перепрыгнуть» через точку сочленения v вверх по другому циклу',
      explanation: 'Обратное ребро разрешает подняться только до самой вершины to (tin[to]), а не дальше по другим обратным рёбрам, выходящим из to.'
    }
  ,
    fillBlanks: [
      {
        "title": "Проверка моста и точки сочленения (C++)",
        "lang": "cpp",
        "lines": [
          "dfs(to, v);",
          "fup[v] = min(fup[v], fup[to]);",
          {
            "blankId": "bridge",
            "indent": "",
            "placeholder": "условие того, что (v, to) — мост",
            "hint": "if (fup[to] > tin[v]) bridges.push_back({v, to});",
            "answers": [
              "if (fup[to] > tin[v]) bridges.push_back({v, to});"
            ]
          },
          {
            "blankId": "cut",
            "indent": "",
            "placeholder": "условие точки сочленения для некорневой вершины v",
            "hint": "if (fup[to] >= tin[v] && p != -1) isCut[v] = true;",
            "answers": [
              "if (fup[to] >= tin[v] && p != -1) isCut[v] = true;"
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'scc',
    title: 'Компоненты сильной связности (Косарайю)',
    category: 'Графы',
    difficulty: 'Продвинутый',
    isStub: false,
    engine: 'graph',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    summary:
      'Алгоритм Косарайю находит все компоненты сильной связности (SCC) в ориентированном графе за два обхода DFS: 1) первый DFS на исходном графе запоминает порядок выхода tout; 2) инвертируем все рёбра графа и запускаем второй DFS в порядке убывания tout — каждый запуск выделяет ровно одну компоненту сильной связности.',
    pitfalls: [
      'Второй DFS должен идти строго по транспонированному (инвертированному) графу g_rev и в порядке убывания tout (от конца стека order к началу).',
      'Не забудьте обнулить массив used перед вторым проходом DFS.',
      'Сжатие каждой SCC в одну вершину даёт конденсацию графа — всегда ацикличный ориентированный граф (DAG).'
    ],
    traceCode: [
      '// 1. Первый проход DFS по исходному графу:',
      'for (int i = 0; i < n; ++i) if (!used[i]) dfs1(i);',
      '// 2. Инвертируем рёбра (u -> v становится v -> u)',
      '// 3. Второй проход DFS по g_rev в обратном порядке order:',
      'reverse(order.begin(), order.end());',
      'for (int v : order) {',
      '    if (!used[v]) { dfs2(v, ++compId); }',
      '}'
    ],
    presets: [
      {
        id: 'scc3',
        label: '3 компоненты (6 вершин)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 90, y: 70 },
            { id: 1, x: 90, y: 190 },
            { id: 2, x: 220, y: 130 },
            { id: 3, x: 350, y: 70 },
            { id: 4, x: 470, y: 70 },
            { id: 5, x: 410, y: 190 }
          ],
          edges: [
            { from: 0, to: 1 },
            { from: 1, to: 2 },
            { from: 2, to: 0 },
            { from: 2, to: 3 },
            { from: 3, to: 4 },
            { from: 4, to: 3 },
            { from: 4, to: 5 }
          ]
        }
      },
      {
        id: 'scc2',
        label: '2 цикла с переходом (5 вершин)',
        data: {
          startNode: 0,
          nodes: [
            { id: 0, x: 100, y: 75 },
            { id: 1, x: 230, y: 75 },
            { id: 2, x: 165, y: 190 },
            { id: 3, x: 375, y: 75 },
            { id: 4, x: 470, y: 190 }
          ],
          edges: [
            { from: 0, to: 1 },
            { from: 1, to: 2 },
            { from: 2, to: 0 },
            { from: 1, to: 3 },
            { from: 3, to: 4 },
            { from: 4, to: 3 }
          ]
        }
      }
    ],
    generateFrames({ nodes, edges }) {
      const PALETTE = ['#A855F7', '#38BDF8', '#22C55E', '#F59E0B', '#F472B6', '#FB7185'];
      const adj = new Map();
      const rev = new Map();
      nodes.forEach((n) => {
        adj.set(n.id, []);
        rev.set(n.id, []);
      });
      edges.forEach((e) => {
        if (adj.has(e.from) && adj.has(e.to)) {
          adj.get(e.from).push(e.to);
          rev.get(e.to).push(e.from);
        }
      });

      const order = [];
      const used1 = new Set();
      const frames = [];

      function dfs1(u) {
        used1.add(u);
        for (const v of adj.get(u) || []) {
          if (!used1.has(v)) dfs1(v);
        }
        order.push(u);
        frames.push({
          nodes,
          edges,
          directed: true,
          currentNode: u,
          visitedNodes: [...used1],
          auxPanels: [
            { title: 'Этап 1: DFS1 (порядок выхода tout)', value: `[${order.join(', ')}]`, color: 'var(--info)' },
            { title: 'Компоненты SCC', value: 'Формируются на этапе 2', color: 'var(--text-secondary)' }
          ],
          line: 1,
          vars: { этап: 'DFS1', toutДобавлен: u },
          explanation: `DFS1 завершил обработку вершины ${u} — добавляем ${u} в стек order.`
        });
      }

      for (const n of nodes) {
        if (!used1.has(n.id)) dfs1(n.id);
      }

      const revEdges = edges.map((e) => ({ from: e.to, to: e.from }));
      const revOrder = [...order].reverse();
      frames.push({
        nodes,
        edges: revEdges,
        directed: true,
        currentNode: null,
        auxPanels: [
          { title: 'Порядок обхода для DFS2 (reverse tout)', value: `[${revOrder.join(', ')}]`, color: 'var(--info)' },
          { title: 'Граф инвертирован', value: 'Все рёбра развёрнуты', color: 'var(--accent-light)' }
        ],
        line: 4,
        vars: { этап: 'Инверсия графа', порядок: revOrder.join(', ') },
        explanation: `Инвертируем все рёбра графа. Запускаем DFS2 в порядке [${revOrder.join(', ')}].`
      });

      const used2 = new Set();
      const nodePalette = {};
      const components = [];

      function dfs2(u, comp, colorHex) {
        used2.add(u);
        comp.push(u);
        nodePalette[u] = colorHex;
        frames.push({
          nodes,
          edges: revEdges,
          directed: true,
          currentNode: u,
          nodePalette: { ...nodePalette },
          auxPanels: [
            { title: 'Порядок DFS2', value: `[${revOrder.join(', ')}]`, color: 'var(--info)' },
            {
              title: `Найдено SCC: ${components.length + 1}`,
              value: [...components.map((c) => `{${c.join(',')}}`), `{${comp.join(',')}}`].join('  '),
              color: 'var(--success)'
            }
          ],
          line: 6,
          vars: { этап: 'DFS2', вершина: u, компонента: `{${comp.join(', ')}}` },
          explanation: `DFS2 по инвертированному графу: вершина ${u} входит в SCC #${components.length + 1}.`
        });
        for (const v of rev.get(u) || []) {
          if (!used2.has(v)) dfs2(v, comp, colorHex);
        }
      }

      for (const v of revOrder) {
        if (!used2.has(v)) {
          const comp = [];
          const col = PALETTE[components.length % PALETTE.length];
          dfs2(v, comp, col);
          components.push(comp);
        }
      }

      frames.push({
        nodes,
        edges,
        directed: true,
        currentNode: null,
        nodePalette: { ...nodePalette },
        auxPanels: [
          { title: 'Всего компонент сильной связности', value: String(components.length), color: 'var(--accent-light)' },
          { title: 'Список SCC', value: components.map((c) => `{${c.join(', ')}}`).join('  '), color: 'var(--success)' }
        ],
        line: 7,
        vars: { всегоSCC: components.length },
        explanation: `Алгоритм Косарайю завершён! Найдено компонент сильной связности: ${components.length}.`
      });

      return frames;
    },
    code: {
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

void dfs1(int v, const vector<vector<int>>& g, vector<bool>& used, vector<int>& order) {
    used[v] = true;
    for (int to : g[v]) if (!used[to]) dfs1(to, g, used, order);
    order.push_back(v);
}

void dfs2(int v, int id, const vector<vector<int>>& gr, vector<int>& comp) {
    comp[v] = id;
    for (int to : gr[v]) if (comp[to] == -1) dfs2(to, id, gr, comp);
}

int kosaraju(int n, const vector<vector<int>>& g, const vector<vector<int>>& gr, vector<int>& comp) {
    vector<bool> used(n, false);
    vector<int> order;
    for (int i = 0; i < n; ++i) if (!used[i]) dfs1(i, g, used, order);
    reverse(order.begin(), order.end());
    comp.assign(n, -1);
    int cnt = 0;
    for (int v : order) if (comp[v] == -1) dfs2(v, cnt++, gr, comp);
    return cnt;
}`,
      python: `def kosaraju(n: int, g: list[list[int]], gr: list[list[int]]) -> list[int]:
    used = [False] * n
    order = []

    def dfs1(v: int) -> None:
        used[v] = True
        for to in g[v]:
            if not used[to]:
                dfs1(to)
        order.append(v)

    for i in range(n):
        if not used[i]:
            dfs1(i)

    comp = [-1] * n
    cid = 0

    def dfs2(v: int) -> None:
        comp[v] = cid
        for to in gr[v]:
            if comp[to] == -1:
                dfs2(to)

    for v in reversed(order):
        if comp[v] == -1:
            dfs2(v)
            cid += 1
    return comp`
    },
    problems: [
      { title: 'CSES: Flight Routes Check', platform: 'CSES', difficulty: 'Easy', url: 'https://cses.fi/problemset/task/1682' },
      { title: 'CSES: Planets and Kingdoms', platform: 'CSES', difficulty: 'Easy', url: 'https://cses.fi/problemset/task/1683' },
      { title: 'CSES: Coin Collector', platform: 'CSES', difficulty: 'Hard', url: 'https://cses.fi/problemset/task/1686' }
    ],
    quiz: {
      snippet: `// После выделения SCC сжимаем каждую компоненту в одну вершину`,
      question: 'Каким графом всегда является конденсация произвольного ориентированного графа?',
      options: [
        'Ациклическим ориентированным графом (DAG)',
        'Деревом',
        'Полным графом',
        'Двудольным графом'
      ],
      answer: 'Ациклическим ориентированным графом (DAG)',
      explanation: 'Если бы в конденсации был цикл, все компоненты этого цикла были бы взаимно достижимы и образовывали одну большую SCC.'
    }
  ,
    fillBlanks: [
      {
        "title": "Второй проход Косарайю (Python)",
        "lang": "python",
        "lines": [
          "for v in reversed(order):",
          {
            "blankId": "cond",
            "indent": "    ",
            "placeholder": "проверка, что вершина v ещё не в компоненте",
            "hint": "if comp[v] == -1:",
            "answers": [
              "if comp[v] == -1:"
            ]
          },
          "        dfs2(v)",
          "        cid += 1"
        ]
      }
    ]
  }
];
