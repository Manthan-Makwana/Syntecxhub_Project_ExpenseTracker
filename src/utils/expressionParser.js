/**
 * Safe mathematical expression tokenizer, Shunting-Yard parser, and RPN evaluator.
 * Never uses eval() or Function().
 */

const CONSTANTS = {
  pi: Math.PI,
  π: Math.PI,
  e: Math.E,
};

const FUNCTIONS = new Set([
  'sqrt',
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'log',
  'ln',
  'exp',
  'abs',
  'fact',
]);

const PRECEDENCE = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
  '%': 2,
  'u-': 3,
  'u+': 3,
  '^': 4,
};

const RIGHT_ASSOC = new Set(['^', 'u-', 'u+']);

function factorial(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new Error('Factorial requires a non-negative integer.');
  }
  if (n > 170) {
    throw new Error('Factorial overflow (max 170).');
  }
  let res = 1;
  for (let i = 2; i <= n; i += 1) res *= i;
  return res;
}

export function tokenizeExpression(expr) {
  const input = String(expr || '').trim();
  if (!input) throw new Error('Empty expression.');

  const tokens = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < input.length && /[0-9.]/.test(input[i])) {
        if (input[i] === '.') dotCount += 1;
        if (dotCount > 1) throw new Error('Invalid decimal number.');
        numStr += input[i];
        i += 1;
      }
      if (
        i < input.length &&
        (input[i] === 'e' || input[i] === 'E') &&
        /[0-9+-]/.test(input[i + 1] || '')
      ) {
        numStr += input[i];
        i += 1;
        if (input[i] === '+' || input[i] === '-') {
          numStr += input[i];
          i += 1;
        }
        let expDigits = '';
        while (i < input.length && /[0-9]/.test(input[i])) {
          expDigits += input[i];
          i += 1;
        }
        if (!expDigits) throw new Error('Invalid scientific notation.');
        numStr += expDigits;
      }

      const value = Number(numStr);
      if (!Number.isFinite(value)) throw new Error('Invalid number.');
      tokens.push({ type: 'number', value });
      continue;
    }

    if (/[a-zA-Zπ]/.test(ch)) {
      let ident = '';
      while (i < input.length && /[a-zA-Zπ]/.test(input[i])) {
        ident += input[i];
        i += 1;
      }
      const lower = ident.toLowerCase();
      if (lower in CONSTANTS) {
        tokens.push({ type: 'number', value: CONSTANTS[lower] });
      } else if (FUNCTIONS.has(lower)) {
        tokens.push({ type: 'func', value: lower });
      } else {
        throw new Error(`Unknown function or symbol "${ident}".`);
      }
      continue;
    }

    const normalized = ch === '×' ? '*' : ch === '÷' ? '/' : ch === '−' ? '-' : ch;

    if (normalized === '!') {
      tokens.push({ type: 'postfix', value: '!' });
      i += 1;
      continue;
    }

    if (normalized === '(' || normalized === ')') {
      tokens.push({ type: 'paren', value: normalized });
      i += 1;
      continue;
    }

    if ('+-*/%^'.includes(normalized)) {
      tokens.push({ type: 'op', value: normalized });
      i += 1;
      continue;
    }

    throw new Error(`Unexpected character "${ch}".`);
  }

  return tokens;
}

export function evaluateExpression(expr, { angleMode = 'DEG' } = {}) {
  const tokens = tokenizeExpression(expr);
  const output = [];
  const ops = [];

  for (let idx = 0; idx < tokens.length; idx += 1) {
    const token = tokens[idx];
    const prev = tokens[idx - 1];

    if (
      prev &&
      (prev.type === 'number' ||
        (prev.type === 'paren' && prev.value === ')') ||
        prev.type === 'postfix') &&
      (token.type === 'number' ||
        token.type === 'func' ||
        (token.type === 'paren' && token.value === '('))
    ) {
      while (
        ops.length > 0 &&
        ops[ops.length - 1].type === 'op' &&
        PRECEDENCE[ops[ops.length - 1].value] >= PRECEDENCE['*']
      ) {
        output.push(ops.pop());
      }
      ops.push({ type: 'op', value: '*' });
    }

    if (token.type === 'number') {
      output.push(token);
    } else if (token.type === 'func') {
      ops.push(token);
    } else if (token.type === 'postfix') {
      output.push({ type: 'func', value: 'fact' });
    } else if (token.type === 'op') {
      const isUnary =
        (token.value === '-' || token.value === '+') &&
        (!prev || prev.type === 'op' || (prev.type === 'paren' && prev.value === '('));

      const opVal = isUnary ? `u${token.value}` : token.value;
      while (ops.length > 0) {
        const top = ops[ops.length - 1];
        if (top.type !== 'op') break;
        const cond = RIGHT_ASSOC.has(opVal)
          ? PRECEDENCE[top.value] > PRECEDENCE[opVal]
          : PRECEDENCE[top.value] >= PRECEDENCE[opVal];
        if (!cond) break;
        output.push(ops.pop());
      }
      ops.push({ type: 'op', value: opVal });
    } else if (token.type === 'paren' && token.value === '(') {
      ops.push(token);
    } else if (token.type === 'paren' && token.value === ')') {
      let foundOpen = false;
      while (ops.length > 0) {
        const top = ops.pop();
        if (top.type === 'paren' && top.value === '(') {
          foundOpen = true;
          break;
        }
        output.push(top);
      }
      if (!foundOpen) throw new Error('Mismatched parentheses.');
      if (ops.length > 0 && ops[ops.length - 1].type === 'func') {
        output.push(ops.pop());
      }
    }
  }

  while (ops.length > 0) {
    const top = ops.pop();
    if (top.type === 'paren') throw new Error('Mismatched parentheses.');
    output.push(top);
  }

  const stack = [];
  const toRadians = (v) => (angleMode === 'DEG' ? (v * Math.PI) / 180 : v);
  const fromRadians = (v) => (angleMode === 'DEG' ? (v * 180) / Math.PI : v);

  for (const token of output) {
    if (token.type === 'number') {
      stack.push(token.value);
    } else if (token.type === 'op') {
      if (token.value === 'u-') {
        if (stack.length < 1) throw new Error('Invalid unary operation.');
        stack.push(-stack.pop());
      } else if (token.value === 'u+') {
        if (stack.length < 1) throw new Error('Invalid unary operation.');
      } else {
        if (stack.length < 2) throw new Error('Incomplete expression.');
        const b = stack.pop();
        const a = stack.pop();
        switch (token.value) {
          case '+':
            stack.push(a + b);
            break;
          case '-':
            stack.push(a - b);
            break;
          case '*':
            stack.push(a * b);
            break;
          case '/':
            if (b === 0) throw new Error('Cannot divide by zero.');
            stack.push(a / b);
            break;
          case '%':
            if (b === 0) throw new Error('Modulo by zero is undefined.');
            stack.push(a % b);
            break;
          case '^':
            stack.push(Math.pow(a, b));
            break;
          default:
            throw new Error(`Unsupported operator ${token.value}`);
        }
      }
    } else if (token.type === 'func') {
      if (stack.length < 1) throw new Error(`Missing argument for ${token.value}.`);
      const v = stack.pop();
      switch (token.value) {
        case 'sqrt':
          if (v < 0) throw new Error('Square root of negative number is undefined.');
          stack.push(Math.sqrt(v));
          break;
        case 'sin':
          stack.push(Math.sin(toRadians(v)));
          break;
        case 'cos':
          stack.push(Math.cos(toRadians(v)));
          break;
        case 'tan': {
          const rad = toRadians(v);
          if (Math.abs(Math.cos(rad)) < 1e-12) throw new Error('Tangent is undefined.');
          stack.push(Math.tan(rad));
          break;
        }
        case 'asin':
          if (v < -1 || v > 1) throw new Error('asin domain is [-1, 1].');
          stack.push(fromRadians(Math.asin(v)));
          break;
        case 'acos':
          if (v < -1 || v > 1) throw new Error('acos domain is [-1, 1].');
          stack.push(fromRadians(Math.acos(v)));
          break;
        case 'atan':
          stack.push(fromRadians(Math.atan(v)));
          break;
        case 'log':
          if (v <= 0) throw new Error('Logarithm requires a positive input.');
          stack.push(Math.log10(v));
          break;
        case 'ln':
          if (v <= 0) throw new Error('Natural log requires a positive input.');
          stack.push(Math.log(v));
          break;
        case 'exp':
          stack.push(Math.exp(v));
          break;
        case 'abs':
          stack.push(Math.abs(v));
          break;
        case 'fact':
          stack.push(factorial(v));
          break;
        default:
          throw new Error(`Unsupported function ${token.value}`);
      }
    }
  }

  if (stack.length !== 1) throw new Error('Invalid expression syntax.');
  const finalVal = stack[0];
  if (!Number.isFinite(finalVal)) throw new Error('Result is out of finite bounds.');

  return Math.abs(finalVal) < 1e-12 ? 0 : Number(finalVal.toPrecision(12));
}

/**
 * Evaluates either a single expression (ignoring optional trailing "=")
 * or an equation/identity of the form "LHS = RHS".
 */
export function evaluateInput(rawInput, { angleMode = 'DEG' } = {}) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) throw new Error('Empty expression.');

  const withoutTrailingEq = trimmed.replace(/=+$/, '').trim();
  if (!withoutTrailingEq) throw new Error('Empty expression.');

  const eqParts = withoutTrailingEq.split('=');
  if (eqParts.length === 1) {
    return {
      kind: 'expression',
      value: evaluateExpression(withoutTrailingEq, { angleMode }),
    };
  }

  if (eqParts.length === 2) {
    const lhsExpr = eqParts[0].trim();
    const rhsExpr = eqParts[1].trim();
    if (!lhsExpr || !rhsExpr) {
      throw new Error('Both sides of "=" must contain valid expressions.');
    }
    const left = evaluateExpression(lhsExpr, { angleMode });
    const right = evaluateExpression(rhsExpr, { angleMode });
    const tolerance = Math.max(1e-9, Math.max(Math.abs(left), Math.abs(right)) * 1e-10);
    const isEqual = Math.abs(left - right) <= tolerance;
    return {
      kind: 'equation',
      left,
      right,
      isEqual,
      value: left,
    };
  }

  throw new Error('Only a single "=" comparison (LHS = RHS) is supported.');
}
