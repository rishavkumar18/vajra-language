function parseStrictString(raw, lineNum) {
  if (!raw.startsWith('<<') || !raw.endsWith('>>') || raw.length < 4) {
    throw new Error(`VAJRA SyntaxError (Line ${lineNum}): Text ko '<<' aur '>>' mein lock karna zaroori hai.`);
  }
  const inner = raw.slice(2, -2);
  if (inner.startsWith(' ') || inner.endsWith(' ')) {
    throw new Error(`VAJRA SyntaxError (Line ${lineNum}): '<<' aur '>>' ke edges par space allowed nahi hai.`);
  }
  return inner;
}

function parseExpr(raw, lineNum) {
  raw = raw.trim();
  if (raw.startsWith('ask<<')) return { type: 'ASK', prompt: parseStrictString(raw.slice(3), lineNum) };
  if (raw.startsWith('<<')) return { type: 'STRING', value: parseStrictString(raw, lineNum) };

  const randMatch = raw.match(/^random\(\s*(\d+)\s*,\s*(\d+)\s*\)$/);
  if (randMatch) {
    return { type: 'RANDOM', min: Number(randMatch[1]), max: Number(randMatch[2]) };
  }

  const mathMatch = raw.match(/^(.+?)\s*([\+\-\*\/])\s*(.+)$/);
  if (mathMatch) {
    return {
      type: 'MATH',
      left: parseExpr(mathMatch[1], lineNum),
      op: mathMatch[2],
      right: parseExpr(mathMatch[3], lineNum)
    };
  }
  if (!isNaN(Number(raw)) && raw !== '') return { type: 'NUMBER', value: Number(raw) };
  return { type: 'VAR', name: raw };
}

function tokenize(source) {
  const tokens = [];
  const lines = source.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const rawLine = lines[i];
    if (rawLine.trim() === '') continue;

    if (rawLine.startsWith(' ') || rawLine.startsWith('\t')) {
      throw new Error(`VAJRA IndentationError (Line ${lineNum}): Indentation allowed nahi hai!`);
    }

    const line = rawLine.trim();
    if (line.startsWith('$')) continue;

    if (line.startsWith('keep ')) {
      const rest = line.slice(5).trim();
      const eq = rest.indexOf('=');
      if (eq === -1) throw new Error(`VAJRA SyntaxError (Line ${lineNum}): '=' missing hai.`);
      tokens.push({ type: 'KEEP', name: rest.slice(0, eq).trim(), expr: parseExpr(rest.slice(eq + 1), lineNum), line: lineNum });
    } else if (line.startsWith('out ->')) {
      const target = line.slice(6).trim();
      if (!target) throw new Error(`VAJRA SyntaxError (Line ${lineNum}): 'out ->' ke baad value missing hai.`);
      tokens.push({ type: 'OUT', expr: parseExpr(target, lineNum), line: lineNum });
    } else if (line.startsWith('wait ')) {
      const timeStr = line.slice(5).trim();
      const m = timeStr.match(/^(\d+(?:\.\d+)?)(ms|s)$/);
      if (!m) throw new Error(`VAJRA SyntaxError (Line ${lineNum}): 'wait' ke saath time likhein (jaise: wait 1s ya wait 500ms).`);
      const ms = m[2] === 's' ? Number(m[1]) * 1000 : Number(m[1]);
      tokens.push({ type: 'WAIT', ms, line: lineNum });
    } else if (line.startsWith('check ') && line.endsWith(' do')) {
      const cond = line.slice(6, -3).trim();
      const m = cond.match(/^(.+?)\s+(is not|is|>=|<=|>|<)\s+(.+)$/);
      if (!m) throw new Error(`VAJRA SyntaxError (Line ${lineNum}): Invalid condition.`);
      tokens.push({ type: 'CHECK', left: parseExpr(m[1], lineNum), op: m[2], right: parseExpr(m[3], lineNum), line: lineNum });
    } else if (line === 'otherwise') {
      tokens.push({ type: 'OTHERWISE', line: lineNum });
    } else if (line.startsWith('///')) {
      const count = Number(line.slice(3).trim());
      if (isNaN(count)) throw new Error(`VAJRA SyntaxError (Line ${lineNum}): '///' ke baad number likhein.`);
      tokens.push({ type: 'LOOP', count, line: lineNum });
    } else if (line.startsWith('task ') && line.endsWith(' do')) {
      tokens.push({ type: 'TASK_DEF', name: line.slice(5, -3).trim(), line: lineNum });
    } else if (line.startsWith('run ')) {
      tokens.push({ type: 'TASK_RUN', name: line.slice(4).trim(), line: lineNum });
    } else if (line === '---') {
      tokens.push({ type: 'END', line: lineNum });
    } else {
      throw new Error(`VAJRA SyntaxError (Line ${lineNum}): Unknown command '${line}'`);
    }
  }
  return tokens;
}

module.exports = { tokenize };
