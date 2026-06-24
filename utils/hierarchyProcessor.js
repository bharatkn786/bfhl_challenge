function processHierarchy(entries) {
  const invalidEntries = [];
  const duplicateEdges = [];

  const edgeSet = new Set();
  const duplicateTracker = new Set();

  const childParentMap = new Map();

  const validEdges = [];

  const regex = /^[A-Z]->[A-Z]$/;

  for (let raw of entries) {
    const entry = String(raw).trim();

    if (!regex.test(entry)) {
      invalidEntries.push(raw);
      continue;
    }

    const [parent, child] = entry.split("->");

    if (parent === child) {
      invalidEntries.push(raw);
      continue;
    }

    if (edgeSet.has(entry)) {
      if (!duplicateTracker.has(entry)) {
        duplicateEdges.push(entry);
        duplicateTracker.add(entry);
      }
      continue;
    }

    edgeSet.add(entry);

    if (childParentMap.has(child)) {
      continue;
    }

    childParentMap.set(child, parent);

    validEdges.push([parent, child]);
  }

  const adjacency = new Map();
  const nodes = new Set();

  for (const [parent, child] of validEdges) {
    nodes.add(parent);
    nodes.add(child);

    if (!adjacency.has(parent)) {
      adjacency.set(parent, []);
    }

    adjacency.get(parent).push(child);
  }

  const undirected = new Map();

  function addUndirected(a, b) {
    if (!undirected.has(a)) undirected.set(a, new Set());
    if (!undirected.has(b)) undirected.set(b, new Set());

    undirected.get(a).add(b);
    undirected.get(b).add(a);
  }

  for (const [parent, child] of validEdges) {
    addUndirected(parent, child);
  }

  const visited = new Set();
  const hierarchies = [];

  let totalTrees = 0;
  let totalCycles = 0;

  let largestTreeRoot = "";
  let largestDepth = 0;

  for (const node of nodes) {
    if (visited.has(node)) continue;

    const component = [];
    const queue = [node];

    visited.add(node);

    while (queue.length) {
      const current = queue.shift();

      component.push(current);

      const neighbors = undirected.get(current) || [];

      for (const next of neighbors) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }

    const componentSet = new Set(component);

    let rootCandidates = component.filter(
      n => !childParentMap.has(n)
    );

    let root;

    if (rootCandidates.length) {
      rootCandidates.sort();
      root = rootCandidates[0];
    } else {
      root = [...component].sort()[0];
    }

    const cycleCheck = detectCycle(
      root,
      adjacency,
      componentSet
    );

    if (cycleCheck) {
      totalCycles++;

      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });

      continue;
    }

    const tree = buildTree(root, adjacency);

    const depth = calculateDepth(root, adjacency);

    totalTrees++;

    if (
      depth > largestDepth ||
      (depth === largestDepth &&
        root < largestTreeRoot)
    ) {
      largestDepth = depth;
      largestTreeRoot = root;
    }

    hierarchies.push({
      root,
      tree,
      depth
    });
  }

  return {
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot
    }
  };
}

function detectCycle(start, adjacency, componentSet) {
  const visiting = new Set();
  const visited = new Set();

  function dfs(node) {
    visiting.add(node);

    const children = adjacency.get(node) || [];

    for (const child of children) {
      if (!componentSet.has(child)) continue;

      if (visiting.has(child)) return true;

      if (!visited.has(child)) {
        if (dfs(child)) return true;
      }
    }

    visiting.delete(node);
    visited.add(node);

    return false;
  }

  for (const node of componentSet) {
    if (!visited.has(node)) {
      if (dfs(node)) return true;
    }
  }

  return false;
}

function buildTree(root, adjacency) {
  function recurse(node) {
    const result = {};

    const children = adjacency.get(node) || [];

    for (const child of children) {
      result[child] = recurse(child);
    }

    return result;
  }

  return {
    [root]: recurse(root)
  };
}

function calculateDepth(root, adjacency) {
  const children = adjacency.get(root) || [];

  if (children.length === 0) {
    return 1;
  }

  let maxDepth = 0;

  for (const child of children) {
    maxDepth = Math.max(
      maxDepth,
      calculateDepth(child, adjacency)
    );
  }

  return maxDepth + 1;
}

module.exports = {
  processHierarchy
};