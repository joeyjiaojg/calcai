// Calc Pro - iOS Style Calculator
//
// Model: opencode/minimax-m2.5-free
// Tool: opencode
// Prompt: Build iOS-style calculator Chrome extension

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

    this.currentValue = '0';
    this.previousValue = '';
    this.operator = null;
    this.waitingForOperand = false;
    this.history = [];
    this.scientificModeActive = false;
    this.inScientificMode = false;

    this.init();
  }

  init() {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', () => this.handleButton(btn));
    });

    this.basicMode.addEventListener('click', () => this.setMode('basic'));
    this.scientificMode.addEventListener('click', () => this.setMode('scientific'));
    this.historyToggle.addEventListener('click', () => this.toggleHistory());

    document.querySelectorAll('.scientific-buttons .btn').forEach(btn => {
      btn.addEventListener('click', () => this.handleScientificButton(btn));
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

    this.historyList.innerHTML = this.history.slice().reverse().map(item => `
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
    }

    this.updateDisplay();
  }

  handleScientificButton(btn) {
    const text = btn.textContent;
    let result;

    switch (text) {
      case 'π':
        this.currentValue = String(Math.PI);
        break;
      case 'e':
        this.currentValue = String(Math.E);
        break;
      case 'sin':
        result = Math.sin(parseFloat(this.currentValue));
        this.addToHistory(`sin(${this.currentValue})`, this.formatResult(result));
        this.currentValue = this.formatResult(result);
        break;
      case 'cos':
        result = Math.cos(parseFloat(this.currentValue));
        this.addToHistory(`cos(${this.currentValue})`, this.formatResult(result));
        this.currentValue = this.formatResult(result);
        break;
      case 'tan':
        result = Math.tan(parseFloat(this.currentValue));
        this.addToHistory(`tan(${this.currentValue})`, this.formatResult(result));
        this.currentValue = this.formatResult(result);
        break;
      case 'ln':
        result = Math.log(parseFloat(this.currentValue));
        this.addToHistory(`ln(${this.currentValue})`, this.formatResult(result));
        this.currentValue = this.formatResult(result);
        break;
      case 'log':
        result = Math.log10(parseFloat(this.currentValue));
        this.addToHistory(`log(${this.currentValue})`, this.formatResult(result));
        this.currentValue = this.formatResult(result);
        break;
      case '√':
        result = Math.sqrt(parseFloat(this.currentValue));
        this.addToHistory(`√(${this.currentValue})`, this.formatResult(result));
        this.currentValue = this.formatResult(result);
        break;
      case 'x²':
        result = Math.pow(parseFloat(this.currentValue), 2);
        this.addToHistory(`(${this.currentValue})²`, this.formatResult(result));
        this.currentValue = this.formatResult(result);
        break;
      case 'xʸ':
        this.operator = '^';
        this.waitingForOperand = true;
        break;
      case '(':
        this.currentValue += '(';
        break;
      case ')':
        this.currentValue += ')';
        break;
    }

    this.updateDisplay();
  }

  inputDigit(digit) {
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
    if (this.history.length > 50) {
      this.history.shift();
    }
    if (this.historyPanel.classList.contains('show')) {
      this.renderHistory();
    }
  }

  updateDisplay() {
    this.display.textContent = this.currentValue;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new Calculator();
});
