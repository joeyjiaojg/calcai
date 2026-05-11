// CalcAI Pro - Multi-Calculator with AI and Extended Features
//
// Model: opencode/minimax-m2.5-free
// Tool: opencode
// Prompt: Full calculator with AI, GitHub Issues, financial/unit/date features

const CALCULATOR_MODELS = {
  ios: {
    name: 'iOS Calculator', brand: 'Apple', year: 2020,
    type: 'basic',
    theme: { bg: '#1c1c1e', btnGray: '#636366', btnDark: '#3a3a3c', btnOrange: '#ff9f0a', text: '#ffffff', displayBg: '#1c1c1e' },
    features: ['basic', 'scientific', 'history', 'percent', 'sign']
  },
  braun: {
    name: 'Braun ET66', brand: 'Braun', year: 1987,
    type: 'basic',
    theme: { bg: '#f5f5f5', btnGray: '#d4d4d4', btnDark: '#333333', btnOrange: '#ff6b00', text: '#000000', displayBg: '#c9e2b3' },
    features: ['basic', 'memory', 'percent', 'squareRoot']
  },
  casio: {
    name: 'Casio fx-991EX', brand: 'Casio', year: 2018,
    type: 'scientific',
    theme: { bg: '#1a1a2e', btnGray: '#4a4a6a', btnDark: '#2d2d4a', btnOrange: '#00a8ff', text: '#ffffff', displayBg: '#0f0f1a' },
    features: ['basic', 'scientific', 'equation', 'matrix', 'complex', 'table', 'stats']
  },
  hp35s: {
    name: 'HP 35s', brand: 'HP', year: 2007,
    type: 'rpn',
    theme: { bg: '#2c2c2c', btnGray: '#555555', btnDark: '#3a3a3a', btnOrange: '#ffcc00', text: '#ffffff', displayBg: '#1a3320' },
    features: ['rpn', 'scientific', 'program', 'equation', 'integral']
  }
};

const AI_PROVIDERS = {
  opencode: {
    name: 'OpenCode AI (Free)',
    baseURL: 'https://opencode.ai/zen/v1/chat/completions',
    models: ['minimax-m2.5-free', 'big-pickle', 'glm-4.7-free', 'kimi-k2.5-free'],
    defaultModel: 'minimax-m2.5-free',
    headers: {}
  },
  groq: {
    name: 'Groq (Free Tier)',
    baseURL: 'https://api.groq.com/openai/v1/chat/completions',
    models: ['llama-3.1-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'],
    defaultModel: 'llama-3.1-70b-versatile',
    headers: { 'Authorization': 'Bearer {GROQ_API_KEY}' }
  },
  local: {
    name: 'Local Model',
    baseURL: 'http://127.0.0.1:8080/v1/chat/completions',
    models: ['local-model'],
    defaultModel: 'local-model',
    headers: {}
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
    { input: ['50', '%', '200', '='], expected: '100', model: 'ios' }
  ],
  scientific: [
    { input: ['3', '^', '2', '='], expected: '9', model: 'ios' },
    { input: ['√', '144', ')'], expected: '12', model: 'ios' },
    { input: ['π'], expected: '3.141592653', model: 'ios', tolerance: 0.0000001 }
  ],
  memory: [
    { input: ['100', 'M+', '50', 'M+', 'RM'], expected: '150', model: 'braun' }
  ]
};

class ExtendedCalc {
  constructor() {
    this.currentModel = 'ios';
    this.currentAIProvider = 'opencode';
    this.display = null;
    this.expression = null;
    this.currentValue = '0';
    this.previousValue = '';
    this.operator = null;
    this.waitingForOperand = false;
    this.memory = 0;
    this.stack = [];
    this.rpnMode = false;
    this.history = [];
    this.aiUsedToday = this.getAISessionUsed();
    this.activeTab = 'calculator';

    this.init();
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

  init() {
    this.display = document.getElementById('result');
    this.expression = document.getElementById('expression');

    document.getElementById('modelSelector')?.addEventListener('change', (e) => this.applyModel(e.target.value));
    document.getElementById('aiProviderSelector')?.addEventListener('change', (e) => this.setAIProvider(e.target.value));
    document.getElementById('runTests')?.addEventListener('click', () => this.runTests());
    document.getElementById('feedbackBtn')?.addEventListener('click', () => this.openFeedback());

    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
    });

    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', () => this.handleButton(btn));
    });

    this.applyModel('ios');
    this.updateAICredits();
    this.updateDisplay();
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('show'));
    document.getElementById(`${tab}Tab`)?.classList.add('show');
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tab));
  }

  applyModel(modelId) {
    this.currentModel = modelId;
    const model = CALCULATOR_MODELS[modelId];
    const root = document.documentElement;

    root.style.setProperty('--calc-bg', model.theme.bg);
    root.style.setProperty('--btn-gray', model.theme.btnGray);
    root.style.setProperty('--btn-dark', model.theme.btnDark);
    root.style.setProperty('--btn-orange', model.theme.btnOrange);
    root.style.setProperty('--calc-text', model.theme.text);
    root.style.setProperty('--display-bg', model.theme.displayBg);

    this.rpnMode = model.type === 'rpn';
    document.getElementById('modelName').textContent = `${model.brand} ${model.name} (${model.year})`;
  }

  setAIProvider(providerId) {
    this.currentAIProvider = providerId;
  }

  handleButton(btn) {
    const action = btn.dataset.action;
    const value = btn.dataset.value;

    if (this.rpnMode) {
      this.handleRPN(action, value);
    } else {
      this.handleStandard(action, value);
    }

    this.updateDisplay();
  }

  handleStandard(action, value) {
    switch (action) {
      case 'digit':
        if (this.waitingForOperand) { this.currentValue = value; this.waitingForOperand = false; }
        else { this.currentValue = this.currentValue === '0' && value !== '0' ? value : (this.currentValue + value).slice(0, 15); }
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
      case 'equals': this.calculate(); break;
      case 'clear':
        this.currentValue = '0'; this.previousValue = ''; this.operator = null; this.waitingForOperand = false;
        this.expression.textContent = '';
        break;
      case 'toggle-sign':
        if (this.currentValue !== '0') this.currentValue = this.currentValue.startsWith('-') ? this.currentValue.slice(1) : '-' + this.currentValue;
        break;
      case 'percent':
        this.currentValue = this.formatResult(parseFloat(this.currentValue) / 100);
        break;
      case 'sci': this.handleScientific(value); break;
      case 'memory':
        if (value === 'M+') this.memory += parseFloat(this.currentValue);
        else if (value === 'M-') this.memory -= parseFloat(this.currentValue);
        else if (value === 'RM') this.currentValue = this.formatResult(this.memory);
        else if (value === 'CM') this.memory = 0;
        break;
    }
  }

  handleRPN(action, value) {
    if (action === 'digit' || action === 'decimal') {
      if (this.waitingForOperand) { this.currentValue = value; this.waitingForOperand = false; }
      else this.currentValue = (this.currentValue === '0' ? '' : this.currentValue) + value;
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
        }
        this.stack.push(result);
        this.currentValue = this.formatResult(result);
        this.expression.textContent = `Stack: ${this.stack.length}`;
      }
    } else if (action === 'clear') {
      this.stack = []; this.currentValue = '0'; this.previousValue = ''; this.operator = null; this.waitingForOperand = false;
      this.expression.textContent = 'Stack: 0';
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
      default: return;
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
      case '-': result = prev - current; break;
      case '×': result = prev * current; break;
      case '÷': result = current !== 0 ? prev / current : 'Error'; break;
      case '^': result = Math.pow(prev, current); break;
      default: return;
    }
    const expr = `${this.previousValue} ${this.operator} ${this.currentValue}`;
    if (result === 'Error') { this.currentValue = 'Error'; this.expression.textContent = ''; }
    else { this.currentValue = this.formatResult(result); this.expression.textContent = expr + ' ='; }
    this.operator = null; this.previousValue = '';
  }

  formatResult(value) {
    if (typeof value !== 'number' || !isFinite(value)) return String(value);
    const str = value.toString();
    if (str.length <= 12) return str;
    return value.toPrecision(10);
  }

  // Financial calculations
  calculateLoan(principal, rate, years) {
    const monthlyRate = rate / 100 / 12;
    const months = years * 12;
    if (monthlyRate === 0) return principal / months;
    const payment = principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    return { payment, total: payment * months, interest: payment * months - principal };
  }

  calculateCompoundInterest(principal, rate, years, compounding = 12) {
    const n = compounding;
    const amount = principal * Math.pow(1 + rate / 100 / n, n * years);
    return { amount, interest: amount - principal };
  }

  // Unit conversions
  convertUnit(value, from, to) {
    const conversions = {
      'm_km': 0.001, 'km_m': 1000, 'm_ft': 3.28084, 'ft_m': 0.3048,
      'kg_lb': 2.20462, 'lb_kg': 0.453592, 'kg_g': 1000, 'g_kg': 0.001,
      'c_f': (v) => v * 9/5 + 32, 'f_c': (v) => (v - 32) * 5/9,
      'c_k': (v) => v + 273.15, 'k_c': (v) => v - 273.15,
      'l_gal': 0.264172, 'gal_l': 3.78541,
      'dec_hex': (v) => Math.round(v).toString(16).toUpperCase(),
      'dec_bin': (v) => Math.round(v).toString(2),
      'dec_oct': (v) => Math.round(v).toString(8)
    };
    const key = `${from}_${to}`;
    const conv = conversions[key];
    if (typeof conv === 'function') return conv(value);
    return conv ? value * conv : value;
  }

  // Date calculations
  dateDiff(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diff = Math.abs(d2 - d1);
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor(diff / (1000 * 60 * 60)),
      minutes: Math.floor(diff / (1000 * 60))
    };
  }

  // AI functions
  updateAICredits() {
    const left = Math.max(0, 3 - this.aiUsedToday);
    const el = document.getElementById('aiCredits');
    if (el) el.textContent = left > 0 ? `AI: ${left} free` : 'AI: 0 free';
    const btn = document.getElementById('aiBtn');
    if (btn) btn.disabled = left === 0;
  }

  async solveWithAI() {
    if (this.aiUsedToday >= 3) return;
    const question = document.getElementById('aiInput')?.value.trim();
    if (!question) return;

    const loadingEl = document.getElementById('aiLoading');
    const responseEl = document.getElementById('aiResponse');
    const responseTextEl = document.getElementById('aiResponseText');

    if (loadingEl) loadingEl.classList.add('show');
    if (responseEl) responseEl.classList.remove('show');

    try {
      const response = await this.callAI(question);
      if (responseTextEl) responseTextEl.textContent = response;
      if (responseEl) responseEl.classList.add('show');
      this.aiUsedToday++;
      localStorage.setItem('calcai_used', String(this.aiUsedToday));
      this.updateAICredits();
    } catch (error) {
      if (responseTextEl) responseTextEl.textContent = 'AI error. Try again.';
      if (responseEl) responseEl.classList.add('show');
    } finally {
      if (loadingEl) loadingEl.classList.remove('show');
    }
  }

  async callAI(question) {
    const provider = AI_PROVIDERS[this.currentAIProvider];
    const model = provider.defaultModel;

    const systemPrompt = `You are CalcAI Pro's math assistant. Solve math problems step-by-step.
Rules:
- Keep responses concise (under 500 chars)
- Use **bold** for final answers
- Show key steps briefly
- For equations, show the solving process
- If the question is not math-related, give a brief helpful response`;

    try {
      const response = await fetch(provider.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...provider.headers
        },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: question }
          ],
          max_tokens: 500,
          temperature: 0.3
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || 'No response';
    } catch (error) {
      // Fallback to local math solver
      return this.localMathSolver(question);
    }
  }

  localMathSolver(question) {
    // Local quadratic solver as fallback
    const match = question.match(/x\s*\^\s*2\s*[+\-]\s*(\d+\.?\d*)\s*x\s*[+\-]\s*(\d+\.?\d*)\s*=\s*0/i);
    if (match) {
      const b = parseFloat(match[1]);
      const c = parseFloat(match[2]);
      const disc = b * b - 4 * c;
      if (disc < 0) return '**No real solutions**';
      const x1 = (-b + Math.sqrt(disc)) / 2;
      const x2 = (-b - Math.sqrt(disc)) / 2;
      return `**Quadratic:** x² + ${b}x + ${c} = 0\n\n**x₁ = ${this.formatResult(x1)}**\n**x₂ = ${this.formatResult(x2)}**`;
    }

    try {
      const cleaned = question.replace(/[^0-9+\-*/().^sqrt sin cos log ln]/gi, '');
      if (cleaned) {
        const result = Function('"use strict"; return (' + cleaned.replace(/sqrt|sin|cos|log|ln/g, 'Math.$&') + ')')();
        return `**${this.formatResult(result)}**`;
      }
    } catch (e) {}

    return '**Try:** "Solve x^2 + 5x + 6 = 0" or enter math expressions';
  }

  // GitHub Issues feedback
  openFeedback() {
    const title = encodeURIComponent(`Feedback - ${new Date().toLocaleDateString()}`);
    const body = encodeURIComponent(`## Calculator Model\n${CALCULATOR_MODELS[this.currentModel]?.name || 'Unknown'}\n\n## Issue Type\n- [ ] Bug Report\n- [ ] Feature Request\n- [ ] UI/UX Feedback\n\n## Description\n\n\n## Steps to Reproduce\n1. \n2. \n3. \n\n---\nExtension Version: 1.0.0`);
    window.open(`https://github.com/joeyjiaojg/calcai/issues/new?title=${title}&body=${body}&labels=feedback`, '_blank');
  }

  runTests() {
    let passed = 0, failed = 0;
    const results = [];

    for (const [, cases] of Object.entries(TEST_CASES)) {
      for (const test of cases) {
        const prevModel = this.currentModel;
        this.applyModel(test.model);
        for (const token of test.input) {
          if (token === '=') this.calculate();
          else if (['+', '-', '×', '÷', '^'].includes(token)) this.inputOperator(token);
          else this.handleStandard('digit', token);
        }
        const actual = parseFloat(this.currentValue);
        const expected = parseFloat(test.expected);
        const isPass = Math.abs(actual - expected) < (test.tolerance || 0.0001);
        if (isPass) passed++; else failed++;
        results.push({ test, actual, isPass });
        this.currentValue = '0'; this.stack = []; this.memory = 0;
        this.applyModel(prevModel);
      }
    }

    const resultsEl = document.getElementById('testResults');
    if (resultsEl) {
      resultsEl.innerHTML = results.map(r => `
        <div class="test-item ${r.isPass ? 'pass' : 'fail'}">
          <span>${r.test.input.join(' ')}</span>
          <span>Got: ${r.actual.toFixed(2)} ${r.isPass ? '✓' : '✗'}</span>
        </div>
      `).join('') + `<div class="test-summary">Passed: ${passed}/${passed + failed}</div>`;
    }
  }

  inputOperator(op) {
    if (this.operator && !this.waitingForOperand) this.calculate();
    this.previousValue = this.currentValue;
    this.operator = op;
    this.waitingForOperand = true;
    this.expression.textContent = `${this.previousValue} ${op}`;
  }

  updateDisplay() {
    if (this.display) this.display.textContent = this.currentValue;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.calc = new ExtendedCalc();
});
