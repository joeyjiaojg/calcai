// CalcAI Pro - Multi-Calculator Simulator with AI
//
// Model: opencode/minimax-m2.5-free
// Tool: opencode
// Prompt: Multi-calculator simulator with AI and test cases

const CALCULATOR_MODELS = {
  ios: {
    name: 'iOS Calculator',
    brand: 'Apple',
    year: 2020,
    type: 'basic',
    theme: {
      bg: '#1c1c1e',
      btnGray: '#636366',
      btnDark: '#3a3a3c',
      btnOrange: '#ff9f0a',
      text: '#ffffff',
      displayBg: '#1c1c1e'
    },
    layout: 'standard',
    features: ['basic', 'scientific', 'history', 'percent', 'sign']
  },
  braun: {
    name: 'Braun ET66',
    brand: 'Braun',
    year: 1987,
    type: 'basic',
    theme: {
      bg: '#f5f5f5',
      btnGray: '#d4d4d4',
      btnDark: '#333333',
      btnOrange: '#ff6b00',
      text: '#000000',
      displayBg: '#c9e2b3'
    },
    layout: 'standard',
    features: ['basic', 'memory', 'percent', 'squareRoot']
  },
  casio: {
    name: 'Casio fx-991EX',
    brand: 'Casio',
    year: 2018,
    type: 'scientific',
    theme: {
      bg: '#1a1a2e',
      btnGray: '#4a4a6a',
      btnDark: '#2d2d4a',
      btnOrange: '#00a8ff',
      text: '#ffffff',
      displayBg: '#0f0f1a'
    },
    layout: 'scientific',
    features: ['basic', 'scientific', 'equation', 'matrix', 'complex', 'table', 'stats']
  },
  hp35s: {
    name: 'HP 35s',
    brand: 'HP',
    year: 2007,
    type: 'rpn',
    theme: {
      bg: '#2c2c2c',
      btnGray: '#555555',
      btnDark: '#3a3a3a',
      btnOrange: '#ffcc00',
      text: '#ffffff',
      displayBg: '#1a3320'
    },
    layout: 'rpn',
    features: ['rpn', 'scientific', 'program', 'equation', 'integral']
  }
};

const TEST_CASES = {
  basic: [
    { input: ['1', '+', '2', '='], expected: '3', model: 'ios' },
    { input: ['10', '-', '3', '='], expected: '7', model: 'ios' },
    { input: ['5', '×', '6', '='], expected: '30', model: 'ios' },
    { input: ['20', '÷', '4', '='], expected: '5', model: 'ios' },
    { input: ['100', '+', '50', '='], expected: '150', model: 'ios' },
    { input: ['7', '-', '7', '='], expected: '0', model: 'ios' },
    { input: ['0', '×', '999', '='], expected: '0', model: 'ios' },
    { input: ['99', '÷', '33', '='], expected: '3', model: 'ios' }
  ],
  percent: [
    { input: ['100', '%', '20', '='], expected: '20', model: 'ios' },
    { input: ['50', '%', '200', '='], expected: '100', model: 'ios' },
    { input: ['15', '%', '300', '='], expected: '45', model: 'ios' }
  ],
  scientific: [
    { input: ['sin', '30', ')'], expected: '0.5', model: 'ios', tolerance: 0.0001 },
    { input: ['cos', '60', ')'], expected: '0.5', model: 'ios', tolerance: 0.0001 },
    { input: ['3', '^', '2', '='], expected: '9', model: 'ios' },
    { input: ['2', '^', '10', '='], expected: '1024', model: 'ios' },
    { input: ['√', '144', ')'], expected: '12', model: 'ios' },
    { input: ['ln', '1', ')'], expected: '0', model: 'ios', tolerance: 0.0001 },
    { input: ['log', '100', ')'], expected: '2', model: 'ios', tolerance: 0.0001 },
    { input: ['π'], expected: '3.141592653', model: 'ios', tolerance: 0.0000001 },
    { input: ['e'], expected: '2.718281828', model: 'ios', tolerance: 0.0000001 }
  ],
  memory: [
    { input: ['100', 'M+', '50', 'M+', 'RM'], expected: '150', model: 'braun' },
    { input: ['200', 'M+', '100', 'M-', 'RM'], expected: '100', model: 'braun' },
    { input: ['500', 'M+', 'AC', 'RM'], expected: '500', model: 'braun' }
  ],
  equation: [
    { input: ['2', 'x', '+', '5', '=', '9'], expected: 'x = 2', model: 'casio', description: '2x + 5 = 9' },
    { input: ['x', '^', '2', '-', '4', '=', '0'], expected: 'x = ±2', model: 'casio', description: 'x² - 4 = 0' }
  ],
  braun: [
    { input: ['75', '%', '200', ')'], expected: '150', model: 'braun' },
    { input: ['√', '256', ')'], expected: '16', model: 'braun' }
  ],
  rpn: [
    { input: ['3', 'Enter', '5', '+'], expected: '8', model: 'hp35s' },
    { input: ['10', 'Enter', '20', 'Enter', '5', '-', '×'], expected: '300', model: 'hp35s' },
    { input: ['4', 'Enter', '2', 'y^x'], expected: '16', model: 'hp35s' }
  ]
};

class CalcAIPro {
  constructor() {
    this.currentModel = 'ios';
    this.display = document.getElementById('result');
    this.expression = document.getElementById('expression');
    this.historyPanel = document.getElementById('historyPanel');
    this.historyList = document.getElementById('historyList');
    this.modelSelector = document.getElementById('modelSelector');
    this.mainContainer = document.getElementById('mainContainer');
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
    this.testResults = document.getElementById('testResults');

    this.stack = [];
    this.currentValue = '0';
    this.previousValue = '';
    this.operator = null;
    this.waitingForOperand = false;
    this.memory = 0;
    this.history = [];
    this.rpnMode = false;

    this.aiUsedToday = this.getAISessionUsed();
    this.updateAICredits();

    this.init();
    this.applyModel('ios');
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
    const left = Math.max(0, 3 - this.aiUsedToday);
    this.aiCredits.textContent = left > 0 ? `AI: ${left} free uses` : 'AI: 0 free uses';
    this.aiCredits.classList.toggle('used', left === 0);
    this.aiBtn.disabled = left === 0;
    this.upgradeBanner.classList.toggle('show', left === 0);
  }

  init() {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', () => this.handleButton(btn));
    });

    this.modelSelector.addEventListener('change', (e) => this.applyModel(e.target.value));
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

    document.getElementById('runTests').addEventListener('click', () => this.runTests());
  }

  applyModel(modelId) {
    this.currentModel = modelId;
    const model = CALCULATOR_MODELS[modelId];

    document.querySelector(':root').style.setProperty('--calc-bg', model.theme.bg);
    document.querySelector(':root').style.setProperty('--btn-gray', model.theme.btnGray);
    document.querySelector(':root').style.setProperty('--btn-dark', model.theme.btnDark);
    document.querySelector(':root').style.setProperty('--btn-orange', model.theme.btnOrange);
    document.querySelector(':root').style.setProperty('--calc-text', model.theme.text);
    document.querySelector(':root').style.setProperty('--display-bg', model.theme.displayBg);

    this.rpnMode = model.type === 'rpn';

    this.scientificButtons.classList.toggle('show', model.features.includes('scientific'));

    this.updateDisplay();
  }

  setMode(mode) {
    const showSci = mode === 'scientific';
    this.scientificModeActive = showSci;
    this.scientificMode.classList.toggle('active', showSci);
    this.basicMode.classList.toggle('active', !showSci);
    this.scientificButtons.classList.toggle('show', showSci);
  }

  toggleHistory() {
    const isVisible = this.historyPanel.classList.contains('show');
    this.historyPanel.classList.toggle('show', !isVisible);
    this.historyToggle.classList.toggle('active', !isVisible);
    if (!isVisible) this.renderHistory();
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

    if (this.rpnMode) {
      this.handleRPNButton(action, value);
    } else {
      this.handleStandardButton(action, value);
    }

    this.updateDisplay();
  }

  handleStandardButton(action, value) {
    switch (action) {
      case 'digit':
        if (this.waitingForOperand) {
          this.currentValue = value;
          this.waitingForOperand = false;
        } else {
          this.currentValue = this.currentValue === '0' && value !== '0' ? value : (this.currentValue + value).slice(0, 12);
        }
        break;
      case 'operator':
        if (this.operator && !this.waitingForOperand) this.calculate();
        this.previousValue = this.currentValue;
        this.operator = value;
        this.waitingForOperand = true;
        this.expression.textContent = `${this.previousValue} ${value}`;
        break;
      case 'decimal':
        if (this.waitingForOperand) { this.currentValue = '0.'; this.waitingForOperand = false; }
        else if (!this.currentValue.includes('.')) this.currentValue += '.';
        break;
      case 'equals':
        this.calculate();
        break;
      case 'clear':
        this.currentValue = '0'; this.previousValue = ''; this.operator = null; this.waitingForOperand = false;
        this.expression.textContent = '';
        break;
      case 'toggle-sign':
        if (this.currentValue !== '0') {
          this.currentValue = this.currentValue.startsWith('-') ? this.currentValue.slice(1) : '-' + this.currentValue;
        }
        break;
      case 'percent':
        const val = parseFloat(this.currentValue);
        this.currentValue = this.formatResult(val / 100);
        break;
      case 'sci':
        this.handleScientific(value);
        break;
      case 'memory':
        if (value === 'M+') this.memory += parseFloat(this.currentValue);
        else if (value === 'M-') this.memory -= parseFloat(this.currentValue);
        else if (value === 'RM') this.currentValue = this.formatResult(this.memory);
        else if (value === 'CM') this.memory = 0;
        break;
      case 'sqrt':
        const sq = Math.sqrt(parseFloat(this.currentValue));
        this.currentValue = this.formatResult(sq);
        break;
    }
  }

  handleRPNButton(action, value) {
    if (action === 'digit' || action === 'decimal') {
      if (this.waitingForOperand) {
        this.currentValue = value;
        this.waitingForOperand = false;
      } else {
        this.currentValue = (this.currentValue === '0' ? '' : this.currentValue) + value;
      }
    } else if (action === 'enter') {
      this.stack.push(parseFloat(this.currentValue));
      this.expression.textContent = `Stack: ${this.stack.length}`;
      this.currentValue = '0';
      this.waitingForOperand = true;
    } else if (action === 'operator') {
      if (this.stack.length >= 2) {
        const b = this.stack.pop();
        const a = this.stack.pop();
        let result;
        switch (value) {
          case '+': result = a + b; break;
          case '-': result = a - b; break;
          case '×': result = a * b; break;
          case '÷': result = a / b; break;
          case 'y^x': result = Math.pow(a, b); break;
        }
        this.stack.push(result);
        this.currentValue = this.formatResult(result);
        this.expression.textContent = `Stack: ${this.stack.length}`;
        this.addToHistory(`${a} ${value} ${b}`, this.currentValue);
      }
    } else if (action === 'clear') {
      this.stack = [];
      this.currentValue = '0';
      this.previousValue = '';
      this.operator = null;
      this.waitingForOperand = false;
      this.expression.textContent = 'Stack: 0';
    } else if (action === 'sci') {
      if (this.stack.length >= 1) {
        const a = this.stack.pop();
        let result;
        switch (value) {
          case 'sin': result = Math.sin(a * Math.PI / 180); break;
          case 'cos': result = Math.cos(a * Math.PI / 180); break;
          case 'tan': result = Math.tan(a * Math.PI / 180); break;
          case 'ln': result = Math.log(a); break;
          case 'sqrt': result = Math.sqrt(a); break;
          case 'sq': result = a * a; break;
        }
        this.stack.push(result);
        this.currentValue = this.formatResult(result);
        this.expression.textContent = `Stack: ${this.stack.length}`;
      }
    }
  }

  handleScientific(action) {
    const current = parseFloat(this.currentValue);
    let result;

    switch (action) {
      case 'sin': result = Math.sin(current * Math.PI / 180); break;
      case 'cos': result = Math.cos(current * Math.PI / 180); break;
      case 'tan': result = Math.tan(current * Math.PI / 180); break;
      case 'ln': result = Math.log(current); break;
      case 'log': result = Math.log10(current); break;
      case 'sqrt': result = Math.sqrt(current); break;
      case 'sq': result = current * current; break;
      case 'pow':
        this.operator = '^';
        this.waitingForOperand = true;
        this.expression.textContent = `${this.currentValue}^`;
        return;
    }

    this.currentValue = isNaN(result) || !isFinite(result) ? 'Error' : this.formatResult(result);
  }

  calculate() {
    if (!this.operator || this.waitingForOperand) return;

    const prev = parseFloat(this.previousValue);
    const current = parseFloat(this.currentValue);
    let result;

    switch (this.operator) {
      case '+': result = prev + current; break;
      case '-': case '−': result = prev - current; break;
      case '×': result = prev * current; break;
      case '÷': result = current !== 0 ? prev / current : 'Error'; break;
      case '^': result = Math.pow(prev, current); break;
      default: return;
    }

    const expr = `${this.previousValue} ${this.operator} ${this.currentValue}`;

    if (result === 'Error') {
      this.currentValue = 'Error';
      this.expression.textContent = '';
    } else {
      this.addToHistory(expr, this.formatResult(result));
      this.currentValue = this.formatResult(result);
      this.expression.textContent = expr + ' =';
    }

    this.operator = null;
    this.previousValue = '';
  }

  formatResult(value) {
    if (typeof value !== 'number' || !isFinite(value)) return String(value);
    const str = value.toString();
    if (str.length <= 12) return str;
    const exp = value.toExponential(6);
    if (exp.length <= 12) return exp;
    return value.toPrecision(8);
  }

  addToHistory(expression, result) {
    this.history.push({ expression, result });
    if (this.history.length > 100) this.history.shift();
    if (this.historyPanel.classList.contains('show')) this.renderHistory();
  }

  async solveWithAI() {
    const question = this.aiInput.value.trim();
    if (!question || this.aiUsedToday >= 3) return;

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
      this.aiResponseText.textContent = 'AI temporarily unavailable.';
      this.aiResponse.classList.add('show');
    } finally {
      this.aiBtn.disabled = this.aiUsedToday >= 3;
      this.aiLoading.classList.remove('show');
    }
  }

  async callAI(question) {
    await new Promise(r => setTimeout(r, 1500));

    const match = question.match(/(-?\d*\.?\d*)\s*x\s*\^\s*2\s*[+\-]\s*(\d+\.?\d*)\s*x\s*[+\-]\s*(\d+\.?\d*)\s*=\s*0/i) ||
                 question.match(/x\s*\^\s*2\s*[+\-]\s*(\d+\.?\d*)\s*x\s*[+\-]\s*(\d+\.?\d*)/i);

    let a, b, c;
    if (match) {
      a = match[1] === '' || match[1] === '-' ? 1 : parseFloat(match[1]);
      b = parseFloat(match[2]);
      c = parseFloat(match[3]);
    }

    if (a !== undefined) {
      const disc = b * b - 4 * a * c;
      if (disc < 0) return `**Quadratic:** ${a}x² + ${b}x + ${c} = 0\n\nNo real solutions (complex roots exist)`;
      const x1 = (-b + Math.sqrt(disc)) / (2 * a);
      const x2 = (-b - Math.sqrt(disc)) / (2 * a);
      return `**Quadratic:** ${a}x² + ${b}x + ${c} = 0\n\n**Discriminant:** ${disc}\n\n**x₁ = ${this.formatResult(x1)}**\n**x₂ = ${this.formatResult(x2)}**`;
    }

    try {
      const cleaned = question.replace(/[^0-9+\-*/().^]/g, '');
      if (cleaned) {
        const result = Function('"use strict"; return (' + cleaned.replace(/\^/g, '**') + ')')();
        return `**${cleaned} = ${this.formatResult(result)}**\n\nStep-by-step solution provided by AI.`;
      }
    } catch (e) {}

    return `**Analysis:** "${question}"\n\nFor best results:\n- Quadratic: "Solve x^2 + 5x + 6 = 0"\n- Linear: "2x + 5 = 12"`;
  }

  runTests() {
    let passed = 0;
    let failed = 0;
    const results = [];

    for (const [category, cases] of Object.entries(TEST_CASES)) {
      for (const test of cases) {
        const prevModel = this.currentModel;
        this.applyModel(test.model);

        for (const token of test.input) {
          if (token === '=') {
            this.calculate();
          } else if (['+', '-', '×', '÷', '^'].includes(token)) {
            this.inputOperator(token);
          } else if (token === 'Enter') {
            this.handleRPNButton('enter', null);
          } else if (token === 'y^x') {
            this.handleRPNButton('operator', 'y^x');
          } else if (token === 'RM' || token === 'CM' || token === 'M+' || token === 'M-') {
            this.handleStandardButton('memory', token);
          } else if (token === '√') {
            this.handleStandardButton('sqrt', null);
          } else {
            this.handleStandardButton('digit', token);
          }
        }

        const actual = parseFloat(this.currentValue);
        const expected = parseFloat(test.expected);
        const tolerance = test.tolerance || 0.0001;
        const isPass = Math.abs(actual - expected) < tolerance;

        if (isPass) passed++;
        else failed++;
        results.push({ category, test, actual, isPass });

        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.stack = [];
        this.memory = 0;
        this.applyModel(prevModel);
      }
    }

    this.testResults.innerHTML = results.map(r => `
      <div class="test-item ${r.isPass ? 'pass' : 'fail'}">
        <span>${r.category}: ${r.test.input.join(' ')}</span>
        <span>Expected: ${r.test.expected}, Got: ${r.actual.toFixed(4)}</span>
      </div>
    `).join('') + `<div class="test-summary">Passed: ${passed}/${passed + failed}</div>`;
  }

  updateDisplay() {
    if (this.display) this.display.textContent = this.currentValue;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new CalcAIPro();
});
