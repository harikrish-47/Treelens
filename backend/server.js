const express = require('express');
const cors = require('cors');
const fs = require('fs');

process.on('uncaughtException', (err) => {
    fs.writeFileSync('error.log', err.stack);
    process.exit(1);
});

const app = express();
app.use(express.json());
app.use(cors());

const isValidFormat = (str) => {
    if (typeof str !== 'string') return false;
    if (!/^[A-Z]->[A-Z]$/.test(str)) return false;
    if (str[0] === str[3]) return false;
    return true;
};

app.post('/bfhl', (req, res) => {
    try {
        const { data } = req.body;
        if (!Array.isArray(data)) {
            return res.status(400).json({ is_success: false, message: "Invalid input" });
        }

        const invalid_entries = [];
        const duplicateEdgesSet = new Set();
        
        const adj = {};
        const parents = {};
        const nodes = new Set();
        const seenEdges = new Set();

        for (const rawItem of data) {
            if (typeof rawItem !== 'string') {
                invalid_entries.push(rawItem);
                continue;
            }

            const item = rawItem.trim();

            if (!isValidFormat(item)) {
                invalid_entries.push(rawItem);
                continue;
            }
            
            const u = item[0];
            const v = item[3];

            if (seenEdges.has(item)) {
                duplicateEdgesSet.add(item);
                continue;
            }
            seenEdges.add(item);

            if (parents[v] && parents[v] !== u) {
                continue;
            }

            parents[v] = u;
            if (!adj[u]) adj[u] = [];
            adj[u].push(v);
            nodes.add(u);
            nodes.add(v);
        }

        const duplicate_edges = Array.from(duplicateEdgesSet);

        let roots = [];
        for (const node of nodes) {
            if (!parents[node]) {
                roots.push(node);
            }
        }

        const hierarchies = [];
        let total_trees = 0;
        let total_cycles = 0;
        let largest_tree_root = "";
        let max_tree_depth = -1;

        const buildTree = (root) => {
            let hasCycle = false;
            const visited = new Set();
            const recStack = new Set();

            const dfs = (curr, treeNode) => {
                visited.add(curr);
                recStack.add(curr);

                let maxChildDepth = 0;

                if (adj[curr] && adj[curr].length > 0) {
                    for (const child of adj[curr]) {
                        if (!visited.has(child)) {
                            treeNode[child] = {};
                            const childDepth = dfs(child, treeNode[child]);
                            if (hasCycle) return 0;
                            maxChildDepth = Math.max(maxChildDepth, childDepth);
                        } else if (recStack.has(child)) {
                            hasCycle = true;
                        }
                    }
                }
                recStack.delete(curr);
                return hasCycle ? 0 : 1 + maxChildDepth;
            };

            const rootObj = {};
            const depth = dfs(root, rootObj);

            return {
                root: root,
                tree: hasCycle ? {} : rootObj,
                has_cycle: hasCycle,
                depth: depth
            };
        };

        const globalVisited = new Set();
        roots.sort();

        const processRoot = (root) => {
            if (globalVisited.has(root)) return;
            
            const result = buildTree(root);

            const hierObj = { root: result.root };
            if (result.has_cycle) {
                hierObj.tree = {};
                hierObj.has_cycle = true;
                total_cycles++;
            } else {
                hierObj.tree = { [result.root]: result.tree };
                hierObj.depth = result.depth;
                total_trees++;

                if (result.depth > max_tree_depth) {
                    max_tree_depth = result.depth;
                    largest_tree_root = result.root;
                } else if (result.depth === max_tree_depth) {
                    if (result.root < largest_tree_root || largest_tree_root === "") {
                        largest_tree_root = result.root;
                    }
                }
            }
            hierarchies.push(hierObj);

            const markVisited = (n) => {
                globalVisited.add(n);
                if (adj[n]) {
                    for (const child of adj[n]) {
                        if (!globalVisited.has(child)) {
                            markVisited(child);
                        }
                    }
                }
            };
            markVisited(root);
        };

        for (const root of roots) {
            processRoot(root);
        }

        let unvisited = Array.from(nodes).filter(n => !globalVisited.has(n));
        while (unvisited.length > 0) {
            unvisited.sort();
            const newRoot = unvisited[0];
            processRoot(newRoot);
            unvisited = Array.from(nodes).filter(n => !globalVisited.has(n));
        }

        res.json({
            user_id: "n_hari_krishna_20022005",
            email_id: "nk8049@srmist.edu.in",
            college_roll_number: "RA2311003020058",
            hierarchies,
            invalid_entries,
            duplicate_edges,
            summary: {
                total_trees,
                total_cycles,
                largest_tree_root
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
    }
});

const PORT = process.env.PORT || 8000;
const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.log(`Port ${PORT} is in use, trying ${PORT + 1}...`);
    setTimeout(() => {
      server.close();
      app.listen(PORT + 1, () => console.log(`Server running on port ${PORT + 1}`));
    }, 1000);
  } else {
    console.error(e);
  }
});
