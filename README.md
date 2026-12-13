# VAJRA (.vt) Programming Language

**VAJRA** is a zero-indentation, general-purpose programming language designed and created by **Rishav Kumar**.

## Core Features
- **Zero-Indentation:** No leading spaces or tabs allowed.
- **Strict String Locking:** Text literals must be enclosed inside `<<` and `>>`.
- **Standalone CLI:** Built-in Lexer, AST Parser, and Interpreter (`vajra`).

## Basic Syntax (`hello.vt`)
```vajra
$ VAJRA Program Example
keep user = ask<<Enter name your>>
out -> <<Welcome VAJRA to>>
out -> user
cd ~/vajra-lang && ls && git status

