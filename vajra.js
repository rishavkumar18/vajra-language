#!/usr/bin/env node
const fs = require('fs');
const { tokenize } = require('./lexer');
const { parseAST } = require('./parser');
const { executeAST } = require('./interpreter');

async function main() {
  const filePath = process.argv[2];

  if (!filePath || !filePath.endsWith('.vt')) {
    console.error('VAJRA FileError: Sirf .vt extension wali file run karein! (Example: vajra game.vt)');
    process.exit(1);
  }

  try {
    const source = fs.readFileSync(filePath, 'utf-8');
    const tokens = tokenize(source);
    const ast = parseAST(tokens);
    await executeAST(ast);
  } catch (err) {
    console.error(err.message);
  }
}

main();
