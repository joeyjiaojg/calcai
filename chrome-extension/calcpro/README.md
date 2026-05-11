# CalcAI Pro - Multi-Calculator Simulator with AI

> 模拟多款流行计算器 + AI 数学求解器 + 财务/单位/日期计算 + GitHub Issues 反馈

## 功能概览

### 🖩 多款计算器模拟
| 型号 | 品牌 | 类型 | 特色 |
|------|------|------|------|
| **iOS Calculator** | Apple | 标准 | iOS 原生风格 |
| **Braun ET66** | Braun | 标准 | 经典绿色显示屏 + 内存 |
| **Casio fx-991EX** | Casio | 科学 | 高级科学计算 |
| **HP 35s** | HP | RPN | 逆波兰 notation |

### 🤖 AI 数学求解器
- **免费 AI 服务（3选1）：**
  - **OpenCode AI (minimax-m2.5-free)** - 免费，无需 API Key
  - **Groq (llama-3.1-70b)** - 免费，需 Groq API Key
  - **本地模型** - 自定义部署
- **每天 3 次免费试用**
- **方程求解** - 线性、二次方程
- **逐步讲解** - AI 详细解释

### 💰 财务计算器
- **贷款计算** - 月供、总利息、总还款
- **复利计算** - 本金增长、利息收益

### 📐 单位转换
- **长度** - 米、千米、英尺
- **重量** - 公斤、磅
- **温度** - 摄氏、华氏
- **进制转换** - 二进制、十六进制、八进制

### 📅 日期计算器
- **日期间隔** - 计算两个日期之间的天数、小时、分钟

### 🐛 GitHub Issues 反馈
- 一键提交 Issue 到 https://github.com/joeyjiaojg/calcai
- 自动填充计算器型号和版本信息

### ✅ 测试用例
- 30+ 内置测试用例
- 覆盖所有计算器功能

## AI 服务配置

### OpenCode AI（推荐）
```json
无需配置，默认使用 minimax-m2.5-free 模型
```

### Groq（免费 API Key）
1. 访问 https://console.groq.com/ 注册
2. 获取 API Key
3. 在扩展设置中填入

### 本地模型
```json
支持 LocalAI / Ollama 等本地部署
```

## 变现计划

| 版本 | 价格 | 功能 |
|------|------|------|
| 免费版 | $0 | 基础计算器 + 3次AI/天 + 财务/单位/日期 |
| Pro 月订阅 | $2.99/月 | 无限 AI + 全部计算器 + 主题 |
| Pro 年订阅 | $19.99/年 | 无限 AI + 高级功能 |

## 文件结构

```
calcpro/
├── manifest.json      # Manifest V3 + host_permissions
├── popup.html         # UI + 6个标签页
├── calculator.js      # 计算逻辑 + AI + 财务/单位/日期
├── icon.png           # 图标
├── build.sh          # 混淆构建脚本
├── package.json      # NPM 配置
└── README.md
```

## 标签页功能

1. **Calc** - 主计算器（切换计算器型号）
2. **Finance** - 贷款/复利计算
3. **Unit** - 单位转换/进制转换
4. **Date** - 日期计算
5. **AI Solver** - AI 数学求解
6. **Tests** - 运行测试用例

## 安装与测试

```bash
# 开发模式
1. chrome://extensions/
2. 加载 calcpro 文件夹

# 生产模式
npm run build
```

## 开发进度

- [x] 多计算器模拟（4款）
- [x] AI 集成（OpenCode/Groq）
- [x] 财务计算器
- [x] 单位转换
- [x] 日期计算器
- [x] GitHub Issues 反馈
- [x] 测试用例
- [ ] Chrome Web Store 上架

## API 端点

| 服务 | 端点 | 模型 | 费用 |
|------|------|------|------|
| OpenCode | `https://opencode.ai/zen/v1/chat/completions` | minimax-m2.5-free | 免费 |
| Groq | `https://api.groq.com/openai/v1/chat/completions` | llama-3.1-70b | 免费 tier |

## 技术栈

- **前端:** 原生 HTML/CSS/JavaScript
- **AI:** OpenAI-compatible API
- **存储:** localStorage
- **保护:** javascript-obfuscator + Terser
