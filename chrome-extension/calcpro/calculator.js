// CalcAI Pro - Smart Calculator with AI
//
// Model: opencode/minimax-m2.5-free
// Tool: opencode
// Prompt: Add AI math solver with free trial to calculator extension

class Calculator {
  constructor() {
    this.display = document.getElementById('result');
    this.expression = document.getElementById('expression');
    this.historyPanel = document.getElementById('historyPanel');
    this.historyList = document.getElementById('historyList');
    this.scientificButtons = document.getElementById('scientificButtons');
    this.basicMode = document.getElementById('basicMode');
    this.scientificMode = document.getElementById('scientificMode');
    this.historyToggle = document.getElementById('historyToggle');
    this.aiInput = document.getElementById('aiInput');
    this.aiBtn = document.getElementById('aiBtn');
    this.aiLoading = document.getElementById('aiLoading');
    this.aiResponse = document.getElementById('aiResponse');
    this.aiResponseText = document.getElementById('aiResponseText');
    this.aiCredits = document.getElementById('aiCredits');
    this.upgradeBanner = document.getElementById('upgradeBanner');

    this.currentValue = '0';
    this.previousValue = '';
    this.operator = null;
    this.waitingForOperand = false;
    this.history = [];
    this.scientificModeActive = true;
    this.inScientificMode = true;

    this.aiCreditsLeft = 3;
    this.aiUsedToday = this.getAISessionUsed();

    this.init();
    this.updateAICredits();
  }

  getAISessionUsed() {
    const today = new Date().toDateString();
    const stored = localStorage.getItem('calcai_today');
    if (stored !== today) {
      localStorage.setItem('calcai_today', today);
      localStorage.setItem('calcai_used', '0');
      return 0;
    }
    return parseInt(localStorage.getItem('calcai_used') || '0');
  }

  saveAIUsage() {
    localStorage.setItem('calcai_used', String(this.aiUsedToday));
  }

  updateAICredits() {
    this.aiCreditsLeft = Math.max(0, 3 - this.aiUsedToday);
    if (this.aiCreditsLeft > 0) {
      this.aiCredits.textContent = `AI: ${this.aiCreditsLeft} free uses`;
      this.aiCredits.classList.remove('used');
      this.aiBtn.disabled = false;
      this.upgradeBanner.classList.remove('show');
    } else {
      this.aiCredits.textContent = 'AI: 0 free uses';
      this.aiCredits.classList.add('used');
      this.aiBtn.disabled = true;
      this.upgradeBanner.classList.add('show');
    }
  }

  init() {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', () => this.handleButton(btn));
    });

    this.basicMode.addEventListener('click', () => this.setMode('basic'));
    this.scientificMode.addEventListener('click', () => this.setMode('scientific'));
    this.historyToggle.addEventListener('click', () => this.toggleHistory());

    this.aiBtn.addEventListener('click', () => this.solveWithAI());
    this.aiInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.solveWithAI();
    });

    document.getElementById('upgradeBtn').addEventListener('click', () => {
      alert('Pro version coming soon! Visit chrome web store to purchase.');
    });
  }

  setMode(mode) {
    if (mode === 'basic') {
      this.scientificModeActive = false;
      this.basicMode.classList.add('active');
      this.scientificMode.classList.remove('active');
      this.scientificButtons.classList.remove('show');
      this.inScientificMode = false;
    } else {
      this.scientificModeActive = true;
      this.scientificMode.classList.add('active');
      this.basicMode.classList.remove('active');
      this.scientificButtons.classList.add('show');
      this.inScientificMode = true;
    }
  }

  toggleHistory() {
    const isVisible = this.historyPanel.classList.contains('show');
    if (isVisible) {
      this.historyPanel.classList.remove('show');
      this.historyToggle.classList.remove('active');
    } else {
      this.historyPanel.classList.add('show');
      this.historyToggle.classList.add('active');
      this.renderHistory();
    }
  }

  renderHistory() {
    if (this.history.length === 0) {
      this.historyList.innerHTML = '<div class="history-item">No history yet</div>';
      return;
    }

    this.historyList.innerHTML = this.history.slice().reverse().slice(0, 20).map(item => `
      <div class="history-item">
        <div class="expression">${item.expression}</div>
        <div class="result">= ${item.result}</div>
      </div>
    `).join('');
  }

  handleButton(btn) {
    const action = btn.dataset.action;
    const value = btn.dataset.value;

    switch (action) {
      case 'digit':
        this.inputDigit(value);
        break;
      case 'operator':
        this.inputOperator(value);
        break;
      case 'decimal':
        this.inputDecimal();
        break;
      case 'equals':
        this.calculate();
        break;
      case 'clear':
        this.clear();
        break;
      case 'toggle-sign':
        this.toggleSign();
        break;
      case 'percent':
        this.percent();
        break;
      case 'sci':
        this.handleScientific(value);
        break;
    }

    this.updateDisplay();
  }

  handleScientific(action) {
    const current = parseFloat(this.currentValue);
    let result;

    switch (action) {
      case 'sin':
        result = Math.sin(current * Math.PI / 180);
        break;
      case 'cos':
        result = Math.cos(current * Math.PI / 180);
        break;
      case 'tan':
        result = Math.tan(current * Math.PI / 180);
        break;
      case 'ln':
        result = Math.log(current);
        break;
      case 'log':
        result = Math.log10(current);
        break;
      case 'sqrt':
        result = Math.sqrt(current);
        break;
      case 'sq':
        result = current * current;
        break;
      case 'pow':
        this.operator = '^';
        this.waitingForOperand = true;
        this.expression.textContent = `${this.currentValue}^`;
        return;
      default:
        return;
    }

    if (isNaN(result) || !isFinite(result)) {
      this.currentValue = 'Error';
    } else {
      this.currentValue = this.formatResult(result);
      this.addToHistory(`${action}(${this.currentValue})`, this.currentValue);
    }
  }

  inputDigit(digit) {
    if (digit === 'π') {
      this.currentValue = String(Math.PI);
      return;
    }
    if (digit === 'e') {
      this.currentValue = String(Math.E);
      return;
    }

    if (this.waitingForOperand) {
      this.currentValue = digit;
      this.waitingForOperand = false;
    } else {
      if (this.currentValue === '0' && digit !== '0') {
        this.currentValue = digit;
      } else if (this.currentValue !== '0') {
        this.currentValue += digit;
      }
    }

    if (this.currentValue.length > 12) {
      this.currentValue = this.currentValue.slice(0, 12);
    }
  }

  inputDecimal() {
    if (this.waitingForOperand) {
      this.currentValue = '0.';
      this.waitingForOperand = false;
      return;
    }

    if (!this.currentValue.includes('.')) {
      this.currentValue += '.';
    }
  }

  inputOperator(op) {
    if (this.operator && !this.waitingForOperand) {
      this.calculate();
    }

    this.previousValue = this.currentValue;
    this.operator = op;
    this.waitingForOperand = true;
    this.expression.textContent = `${this.previousValue} ${this.getOperatorSymbol(op)}`;
  }

  calculate() {
    if (!this.operator || this.waitingForOperand) return;

    const prev = parseFloat(this.previousValue);
    const current = parseFloat(this.currentValue);
    let result;

    switch (this.operator) {
      case '+':
        result = prev + current;
        break;
      case '-':
      case '−':
        result = prev - current;
        break;
      case '×':
        result = prev * current;
        break;
      case '÷':
        result = current !== 0 ? prev / current : 'Error';
        break;
      case '^':
        result = Math.pow(prev, current);
        break;
      default:
        return;
    }

    const expression = `${this.previousValue} ${this.getOperatorSymbol(this.operator)} ${this.currentValue}`;

    if (result === 'Error') {
      this.currentValue = 'Error';
      this.expression.textContent = '';
    } else {
      this.addToHistory(expression, this.formatResult(result));
      this.currentValue = this.formatResult(result);
      this.expression.textContent = expression + ' =';
    }

    this.operator = null;
    this.previousValue = '';
  }

  clear() {
    this.currentValue = '0';
    this.previousValue = '';
    this.operator = null;
    this.waitingForOperand = false;
    this.expression.textContent = '';
  }

  toggleSign() {
    if (this.currentValue !== '0') {
      if (this.currentValue.startsWith('-')) {
        this.currentValue = this.currentValue.slice(1);
      } else {
        this.currentValue = '-' + this.currentValue;
      }
    }
  }

  percent() {
    const value = parseFloat(this.currentValue);
    this.currentValue = this.formatResult(value / 100);
  }

  formatResult(value) {
    if (typeof value !== 'number' || !isFinite(value)) {
      return String(value);
    }

    const str = value.toString();
    if (str.length <= 12) {
      return str;
    }

    const exp = value.toExponential(6);
    if (exp.length <= 12) {
      return exp;
    }

    return value.toPrecision(8);
  }

  getOperatorSymbol(op) {
    const symbols = {
      '+': '+',
      '-': '−',
      '−': '−',
      '×': '×',
      '÷': '÷',
      '^': '^'
    };
    return symbols[op] || op;
  }

  addToHistory(expression, result) {
    this.history.push({ expression, result });
    if (this.history.length > 100) {
      this.history.shift();
    }
    if (this.historyPanel.classList.contains('show')) {
      this.renderHistory();
    }
  }

  async solveWithAI() {
    const question = this.aiInput.value.trim();
    if (!question) return;

    if (this.aiCreditsLeft <= 0) {
      this.upgradeBanner.classList.add('show');
      return;
    }

    this.aiBtn.disabled = true;
    this.aiLoading.classList.add('show');
    this.aiResponse.classList.remove('show');
    this.upgradeBanner.classList.remove('show');

    try {
      const response = await this.callAI(question);
      this.aiResponseText.textContent = response;
      this.aiResponse.classList.add('show');

      this.aiUsedToday++;
      this.saveAIUsage();
      this.updateAICredits();

      this.addToHistory(`AI: ${question}`, response.split('\n')[0]);
    } catch (error) {
      this.aiResponseText.textContent = 'Sorry, AI is temporarily unavailable. Please try again.';
      this.aiResponse.classList.add('show');
    } finally {
      this.aiBtn.disabled = this.aiCreditsLeft <= 0;
      this.aiLoading.classList.remove('show');
    }
  }

  async callAI(question) {
    // Simulate AI response for demo
    // In production, connect to OpenAI API or similar
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Parse and solve common math patterns
    const lowerQuestion = question.toLowerCase();

    // Quadratic equation
    if (lowerQuestion.includes('quadratic') || /x\s*\^\s*2/.test(question)) {
      return this.solveQuadratic(question);
    }

    // Linear equation
    if (/x\s*[+\-*/=]/.test(question) && !question.includes('^')) {
      return this.solveLinear(question);
    }

    // Simple arithmetic
    try {
      const cleaned = question.replace(/[^0-9+\-*/().^]/g, '');
      if (cleaned) {
        const result = Function('"use strict"; return (' + cleaned.replace(/\^/g, '**') + ')')();
        return `**Solution:**\n${cleaned} = ${this.formatResult(result)}\n\n**Steps:**\n1. Parse the expression\n2. Apply the operations from left to right\n3. Calculate the result`;
      }
    } catch (e) {}

    // Default response
    return `**Analysis:**\nI understand you're asking: "${question}"\n\n**Note:** For complex math problems, please:\n- Use standard notation (e.g., x^2 for x squared)\n- Be specific about what you're solving for\n- Include the full equation\n\n**Example:** "Solve x^2 + 5x + 6 = 0"`;
  }

  solveLinear(question) {
    // Simple linear equation solver
    const match = question.match(/(-?\d*\.?\d*)\s*x\s*[+\-]\s*(\d+\.?\d*)\s*=\s*(\d+\.?\d*)/i);
    if (match) {
      const a = match[1] === '' || match[1] === '-' ? (match[1] === '-' ? -1 : 1) : parseFloat(match[1]);
      const b = parseFloat(match[2]);
      const c = parseFloat(match[3]);
      const x = (c - b) / a;

      return `**Solving Linear Equation:**\n\n**Given:** ${question}\n\n**Step 1:** Rearrange to isolate x terms\n${a}x = ${c} - ${b}\n\n**Step 2:** Calculate\n${a}x = ${c - b}\n\n**Step 3:** Divide both sides by ${a}\n\n**Answer:** x = **${this.formatResult(x)}**`;
    }

    return `**Solving:** ${question}\n\nTo solve linear equations, use the format:\n"2x + 5 = 12" → Solve for x`;
  }

  solveQuadratic(question) {
    const match = question.match(/(-?\d*\.?\d*)\s*x\s*\^\s*2\s*[+\-]\s*(\d+\.?\d*)\s*x\s*[+\-]\s*(\d+\.?\d*)\s*=\s*0/i) ||
                 question.match(/x\s*\^\s*2\s*[+\-]\s*(\d+\.?\d*)\s*x\s*[+\-]\s*(\d+\.?\d*)/i);

    let a, b, c;

    if (match) {
      a = match[1] === '' || match[1] === '-' ? 1 : (match[1] === '-1' ? -1 : parseFloat(match[1]));
      b = parseFloat(match[2]);
      c = parseFloat(match[3]);
    } else {
      return `**Analyzing:** ${question}\n\nQuadratic equation format:\nax² + bx + c = 0\n\nExample: "Solve x^2 + 5x + 6 = 0"`;
    }

    const discriminant = b * b - 4 * a * c;

    if (discriminant < 0) {
      return `**Solving:** ${a}x² + ${b}x + ${c} = 0\n\n**Using Quadratic Formula:**\nx = (-b ± √(b² - 4ac)) / 2a\n\n**Discriminant:** b² - 4ac = ${b}² - 4(${a})(${c}) = ${discriminant}\n\n**Result:** No real solutions\n(Complex roots exist)`;
    }

    const sqrtD = Math.sqrt(discriminant);
    const x1 = (-b + sqrtD) / (2 * a);
    const x2 = (-b - sqrtD) / (2 * a);

    return `**Solving Quadratic:**\n\n**Equation:** ${a}x² + ${b}x + ${c} = 0\n\n**Step 1:** Identify coefficients\na = ${a}, b = ${b}, c = ${c}\n\n**Step 2:** Calculate discriminant\nΔ = b² - 4ac = ${b}² - 4(${a})(${c}) = ${discriminant}\n\n**Step 3:** Apply quadratic formula\nx = (-b ± √Δ) / 2a\n\n**Answers:**\nx₁ = **${this.formatResult(x1)}**\nx₂ = **${this.formatResult(x2)}**`;
  }

  updateDisplay() {
    this.display.textContent = this.currentValue;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new Calculator();
});
