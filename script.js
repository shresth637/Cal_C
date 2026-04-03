// Calculator Class
class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
        this.history = this.loadHistory();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.currentOperand === '0') return;
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(number) {
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }

        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.calculate();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0';
    }

    calculate() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        try {
            switch (this.operation) {
                case '+':
                    computation = prev + current;
                    break;
                case '-':
                    computation = prev - current;
                    break;
                case '*':
                    computation = prev * current;
                    break;
                case '/':
                    if (current === 0) {
                        throw new Error('Division by zero');
                    }
                    computation = prev / current;
                    break;
                default:
                    return;
            }

            const expression = `${this.formatNumber(prev)} ${this.getOperatorSymbol(this.operation)} ${this.formatNumber(current)}`;
            const result = computation;

            this.addToHistory(expression, result);

            this.currentOperand = computation.toString();
            this.operation = undefined;
            this.previousOperand = '';
            this.shouldResetScreen = true;
        } catch (error) {
            this.showError(error.message);
        }
    }

    getOperatorSymbol(operation) {
        const symbols = {
            '+': '+',
            '-': '−',
            '*': '×',
            '/': '÷'
        };
        return symbols[operation] || operation;
    }

    percent() {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = (current / 100).toString();
        this.shouldResetScreen = true;
    }

    // Scientific Functions
    scientificFunction(func) {
        const current = parseFloat(this.currentOperand);
        
        let result;
        let expression;
        
        try {
            switch (func) {
                case 'sin':
                    if (isNaN(current)) return;
                    result = Math.sin(current * Math.PI / 180);
                    expression = `sin(${this.formatNumber(current)}°)`;
                    break;
                case 'cos':
                    if (isNaN(current)) return;
                    result = Math.cos(current * Math.PI / 180);
                    expression = `cos(${this.formatNumber(current)}°)`;
                    break;
                case 'tan':
                    if (isNaN(current)) return;
                    result = Math.tan(current * Math.PI / 180);
                    expression = `tan(${this.formatNumber(current)}°)`;
                    break;
                case 'log':
                    if (isNaN(current) || current <= 0) {
                        throw new Error('Invalid input for log');
                    }
                    result = Math.log10(current);
                    expression = `log(${this.formatNumber(current)})`;
                    break;
                case 'sqrt':
                    if (isNaN(current) || current < 0) {
                        throw new Error('Invalid input for sqrt');
                    }
                    result = Math.sqrt(current);
                    expression = `√(${this.formatNumber(current)})`;
                    break;
                case 'pow':
                    if (isNaN(current)) return;
                    result = Math.pow(current, 2);
                    expression = `(${this.formatNumber(current)})²`;
                    break;
                case 'exp':
                    if (isNaN(current)) return;
                    result = Math.exp(current);
                    expression = `e^(${this.formatNumber(current)})`;
                    break;
                case 'pi':
                    result = Math.PI;
                    expression = 'π';
                    break;
                default:
                    return;
            }

            if (func !== 'pi') {
                this.addToHistory(expression, result);
            }

            this.currentOperand = result.toString();
            this.shouldResetScreen = true;
        } catch (error) {
            this.showError(error.message);
        }
    }

    formatNumber(number) {
        if (isNaN(number)) return number;
        const stringNumber = number.toString();
        
        // Handle very long decimals
        if (stringNumber.includes('.')) {
            const parts = stringNumber.split('.');
            const integerDisplay = parseFloat(parts[0]).toLocaleString('en');
            const decimalDigits = parts[1].substring(0, 8);
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return parseFloat(stringNumber).toLocaleString('en');
        }
    }

    updateDisplay() {
        this.currentOperandElement.textContent = this.currentOperand;
        if (this.operation != null) {
            this.previousOperandElement.textContent = 
                `${this.formatNumber(this.previousOperand)} ${this.getOperatorSymbol(this.operation)}`;
        } else {
            this.previousOperandElement.textContent = '';
        }
    }

    showError(message) {
        this.currentOperandElement.textContent = 'Error';
        this.currentOperandElement.classList.add('error');
        setTimeout(() => {
            this.clear();
            this.updateDisplay();
            this.currentOperandElement.classList.remove('error');
        }, 2000);
    }

    // History Management
    addToHistory(expression, result) {
        const historyItem = {
            expression: expression,
            result: this.formatNumber(result),
            timestamp: new Date().toISOString()
        };

        this.history.unshift(historyItem);
        if (this.history.length > 50) {
            this.history.pop();
        }
        this.saveHistory();
        this.renderHistory();
    }

    saveHistory() {
        try {
            localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
        } catch (error) {
            console.error('Failed to save history:', error);
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('calculatorHistory');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Failed to load history:', error);
            return [];
        }
    }

    clearHistory() {
        this.history = [];
        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        const historyList = document.getElementById('historyList');
        
        if (!historyList) return;
        
        if (this.history.length === 0) {
            historyList.innerHTML = '<p class="no-history">No calculations yet</p>';
            return;
        }

        historyList.innerHTML = this.history.map((item, index) => `
            <div class="history-item" data-index="${index}">
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">= ${item.result}</div>
            </div>
        `).join('');

        // Add click listeners to history items
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const index = item.getAttribute('data-index');
                const historyItem = this.history[index];
                this.currentOperand = historyItem.result.replace(/,/g, '');
                this.updateDisplay();
                
                // Close history on mobile after selection
                if (window.innerWidth <= 768) {
                    toggleHistory();
                }
            });
        });
    }
}

// Theme Management
class ThemeManager {
    constructor() {
        this.theme = this.loadTheme();
        this.applyTheme();
    }

    loadTheme() {
        try {
            return localStorage.getItem('calculatorTheme') || 'light';
        } catch (error) {
            return 'light';
        }
    }

    toggle() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.saveTheme();
    }

    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
    }

    saveTheme() {
        try {
            localStorage.setItem('calculatorTheme', this.theme);
        } catch (error) {
            console.error('Failed to save theme:', error);
        }
    }
}

// Sound Manager
class SoundManager {
    constructor() {
        this.enabled = true;
    }

    playClick() {
        if (!this.enabled) return;
        
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (error) {
            this.enabled = false;
        }
    }
}

// Global variables
let calculator;
let historyVisible = false;

// History Panel Toggle Function
function toggleHistory() {
    const historyPanel = document.getElementById('historyPanel');
    const backdrop = document.getElementById('backdrop');
    const historyToggle = document.getElementById('historyToggle');
    
    if (!historyPanel || !backdrop || !historyToggle) return;
    
    historyVisible = !historyVisible;
    historyPanel.classList.toggle('hidden', !historyVisible);
    
    // Update button text
    historyToggle.textContent = historyVisible ? '📜 Hide History' : '📜 Show History';
    
    // Toggle backdrop on mobile
    if (window.innerWidth <= 768) {
        backdrop.classList.toggle('active', historyVisible);
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    const previousOperandElement = document.getElementById('previousOperand');
    const currentOperandElement = document.getElementById('currentOperand');
    
    if (!previousOperandElement || !currentOperandElement) {
        console.error('Display elements not found');
        return;
    }
    
    calculator = new Calculator(previousOperandElement, currentOperandElement);
    const themeManager = new ThemeManager();
    const soundManager = new SoundManager();

    // Render initial history
    calculator.renderHistory();

    // Number buttons
    document.querySelectorAll('[data-number]').forEach(function(button) {
        button.addEventListener('click', function() {
            calculator.appendNumber(button.dataset.number);
            calculator.updateDisplay();
            soundManager.playClick();
            button.classList.add('pressed');
            setTimeout(function() {
                button.classList.remove('pressed');
            }, 200);
        });
    });

    // Operator buttons
    document.querySelectorAll('[data-operator]').forEach(function(button) {
        button.addEventListener('click', function() {
            calculator.chooseOperation(button.dataset.operator);
            calculator.updateDisplay();
            soundManager.playClick();
            button.classList.add('pressed');
            setTimeout(function() {
                button.classList.remove('pressed');
            }, 200);
        });
    });

    // Action buttons
    document.querySelectorAll('[data-action]').forEach(function(button) {
        button.addEventListener('click', function() {
            const action = button.dataset.action;
            switch (action) {
                case 'clear':
                    calculator.clear();
                    break;
                case 'delete':
                    calculator.delete();
                    break;
                case 'calculate':
                    calculator.calculate();
                    break;
                case 'percent':
                    calculator.percent();
                    break;
            }
            calculator.updateDisplay();
            soundManager.playClick();
            button.classList.add('pressed');
            setTimeout(function() {
                button.classList.remove('pressed');
            }, 200);
        });
    });

    // Scientific function buttons
    document.querySelectorAll('[data-function]').forEach(function(button) {
        button.addEventListener('click', function() {
            calculator.scientificFunction(button.dataset.function);
            calculator.updateDisplay();
            soundManager.playClick();
            button.classList.add('pressed');
            setTimeout(function() {
                button.classList.remove('pressed');
            }, 200);
        });
    });

    // Theme toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            themeManager.toggle();
            soundManager.playClick();
        });
    }

    // Mode toggle
    const basicMode = document.getElementById('basicMode');
    const scientificMode = document.getElementById('scientificMode');
    const scientificButtons = document.getElementById('scientificButtons');

    if (basicMode && scientificMode && scientificButtons) {
        basicMode.addEventListener('click', function() {
            basicMode.classList.add('active');
            scientificMode.classList.remove('active');
            scientificButtons.classList.remove('show');
            soundManager.playClick();
        });

        scientificMode.addEventListener('click', function() {
            scientificMode.classList.add('active');
            basicMode.classList.remove('active');
            scientificButtons.classList.add('show');
            soundManager.playClick();
        });
    }

    // History toggle
    const historyToggle = document.getElementById('historyToggle');
    if (historyToggle) {
        historyToggle.addEventListener('click', function() {
            toggleHistory();
            soundManager.playClick();
        });
    }

    // Close history button (mobile)
    const closeHistory = document.getElementById('closeHistory');
    if (closeHistory) {
        closeHistory.addEventListener('click', function() {
            toggleHistory();
            soundManager.playClick();
        });
    }

    // Backdrop click (mobile)
    const backdrop = document.getElementById('backdrop');
    if (backdrop) {
        backdrop.addEventListener('click', function() {
            if (historyVisible) {
                toggleHistory();
            }
        });
    }

    // Clear history
    const clearHistory = document.getElementById('clearHistory');
    if (clearHistory) {
        clearHistory.addEventListener('click', function() {
            if (confirm('Are you sure you want to clear all history?')) {
                calculator.clearHistory();
                soundManager.playClick();
            }
        });
    }

    // Keyboard support
    document.addEventListener('keydown', function(e) {
        if (e.key >= '0' && e.key <= '9' || e.key === '.') {
            calculator.appendNumber(e.key);
            calculator.updateDisplay();
            soundManager.playClick();
        } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
            calculator.chooseOperation(e.key);
            calculator.updateDisplay();
            soundManager.playClick();
        } else if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault();
            calculator.calculate();
            calculator.updateDisplay();
            soundManager.playClick();
        } else if (e.key === 'Escape') {
            calculator.clear();
            calculator.updateDisplay();
            soundManager.playClick();
        } else if (e.key === 'Backspace') {
            e.preventDefault();
            calculator.delete();
            calculator.updateDisplay();
            soundManager.playClick();
        } else if (e.key === '%') {
            calculator.percent();
            calculator.updateDisplay();
            soundManager.playClick();
        }
    });

    // Initial display update
    calculator.updateDisplay();
});