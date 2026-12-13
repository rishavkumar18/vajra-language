const readline = require('readline');

async function executeAST(ast) {
  const vars = {};
  const tasks = {};
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const askCLI = (q) => new Promise((res) => rl.question(q + ': ', (ans) => res(ans)));
  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

  async function evalExpr(expr) {
    if (expr.type === 'STRING' || expr.type === 'NUMBER') return expr.value;
    if (expr.type === 'RANDOM') {
      return Math.floor(Math.random() * (expr.max - expr.min + 1)) + expr.min;
    }
    if (expr.type === 'VAR') {
      if (!(expr.name in vars)) throw new Error(`VAJRA NameError: Variable '${expr.name}' define nahi hai.`);
      return vars[expr.name];
    }
    if (expr.type === 'ASK') {
      const ans = await askCLI(expr.prompt);
      return (!isNaN(Number(ans)) && ans.trim() !== '') ? Number(ans) : ans;
    }
    if (expr.type === 'MATH') {
      const l = Number(await evalExpr(expr.left));
      const r = Number(await evalExpr(expr.right));
      if (expr.op === '+') return l + r;
      if (expr.op === '-') return l - r;
      if (expr.op === '*') return l * r;
      if (expr.op === '/') return r === 0 ? 0 : l / r;
    }
  }

  async function execBlock(nodes) {
    for (const node of nodes) {
      if (node.type === 'KEEP') vars[node.name] = await evalExpr(node.expr);
      else if (node.type === 'OUT') console.log(await evalExpr(node.expr));
      else if (node.type === 'WAIT') await sleep(node.ms);
      else if (node.type === 'TASK_NODE') tasks[node.name] = node.body;
      else if (node.type === 'TASK_RUN') {
        if (!tasks[node.name]) throw new Error(`VAJRA NameError: Task '${node.name}' nahi mila.`);
        await execBlock(tasks[node.name]);
      } else if (node.type === 'LOOP_NODE') {
        for (let i = 0; i < node.count; i++) await execBlock(node.body);
      } else if (node.type === 'IF_NODE') {
        const l = await evalExpr(node.left), r = await evalExpr(node.right);
        let ok = false;
        if (node.op === 'is') ok = (l === r);
        else if (node.op === 'is not') ok = (l !== r);
        else if (node.op === '>') ok = (l > r);
        else if (node.op === '<') ok = (l < r);
        else if (node.op === '>=') ok = (l >= r);
        else if (node.op === '<=') ok = (l <= r);
        await execBlock(ok ? node.thenBody : node.elseBody);
      }
    }
  }

  try {
    await execBlock(ast);
  } finally {
    rl.close();
  }
}

module.exports = { executeAST };
