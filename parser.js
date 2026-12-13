function parseAST(tokens) {
  let pos = 0;

  function parseBlock(stopTypes) {
    const body = [];
    while (pos < tokens.length && !stopTypes.includes(tokens[pos].type)) {
      const tok = tokens[pos++];

      if (tok.type === 'CHECK') {
        const thenBody = parseBlock(['OTHERWISE', 'END']);
        let elseBody = [];
        if (tokens[pos] && tokens[pos].type === 'OTHERWISE') {
          pos++;
          elseBody = parseBlock(['END']);
        }
        if (!tokens[pos] || tokens[pos].type !== 'END') {
          throw new Error(`VAJRA SyntaxError (Line ${tok.line}): '---' missing hai.`);
        }
        pos++;
        body.push({ type: 'IF_NODE', left: tok.left, op: tok.op, right: tok.right, thenBody, elseBody });
      } else if (tok.type === 'LOOP') {
        const loopBody = parseBlock(['END']);
        if (!tokens[pos] || tokens[pos].type !== 'END') {
          throw new Error(`VAJRA SyntaxError (Line ${tok.line}): Loop ke end mein '---' missing hai.`);
        }
        pos++;
        body.push({ type: 'LOOP_NODE', count: tok.count, body: loopBody });
      } else if (tok.type === 'TASK_DEF') {
        const taskBody = parseBlock(['END']);
        if (!tokens[pos] || tokens[pos].type !== 'END') {
          throw new Error(`VAJRA SyntaxError (Line ${tok.line}): Task ke end mein '---' missing hai.`);
        }
        pos++;
        body.push({ type: 'TASK_NODE', name: tok.name, body: taskBody });
      } else {
        body.push(tok);
      }
    }
    return body;
  }

  return parseBlock([]);
}

module.exports = { parseAST };
