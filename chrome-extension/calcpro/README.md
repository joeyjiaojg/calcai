# CalcAI Pro - Multi-Calculator Simulator with AI

> 模拟多款流行实物计算器 + AI 数学求解器 + 反编译保护

## 功能特点

### 多款计算器模拟
| 型号 | 品牌 | 类型 | 特色 |
|------|------|------|------|
| **iOS Calculator** | Apple | 标准 | iOS 原生风格 |
| **Braun ET66** | Braun | 标准 | 经典绿色显示屏 |
| **Casio fx-991EX** | Casio | 科学 | 高级科学计算 |
| **HP 35s** | HP | RPN | 经典逆波兰 notation |

### AI 数学求解器
- **免费试用** - 每天 3 次
- **方程求解** - 线性方程、二次方程
- **逐步讲解** - 每个步骤详细说明
- **升级提示** - 免费次数用完后

### 测试用例
内置 30+ 测试用例覆盖：
- 基础运算（加减乘除）
- 百分比计算
- 科学函数（sin, cos, tan, log, sqrt）
- 内存操作
- 方程求解
- RPN 堆栈操作

## 变现计划

### Freemium 模型
| 版本 | 价格 | 功能 |
|------|------|------|
| 免费版 | $0 | 3次AI/天 + 基础计算器 |
| Pro 月订阅 | $2.99/月 | 无限 AI + 全部计算器 |
| Pro 年订阅 | $19.99/年 | 无限 AI + 高级功能 |

## 反编译保护

### 保护措施
- **JavaScript 混淆** - javascript-obfuscator
- **控制流扁平化** - 打断代码线性流程
- **字符串加密** - Base64 编码字符串数组
- **死代码注入** - 添加无用代码混淆分析
- **代码压缩** - Terser minify

### 构建命令
```bash
# 安装依赖
npm install

# 构建生产版本
npm run build
# 或
bash build.sh
```

输出目录：`dist/`（已混淆保护的代码）

### 重要说明
> ⚠️ Chrome Web Store 政策要求代码可读性，不得完全混淆。生产版本将使用 minify + 适度混淆。

## 计算器型号详情

### iOS Calculator
- 仿 iOS 16+ 深色主题
- 基础 + 科学计算模式
- 计算历史

### Braun ET66
- 经典 1987 设计
- 米色背景 + 绿色 LCD
- 内存功能 (M+, M-, RM, CM)
- 百分比和平方根

### Casio fx-991EX
- 深蓝色科技风格
- 科学计算（三角、指数、对数）
- 方程求解模式
- 统计计算

### HP 35s
- 复古深绿色 LCD
- **RPN (Reverse Polish Notation)**
- 堆栈操作 (Enter, Swap)
- 科学计算功能

## 测试用例列表

### basic
- `1 + 2 = 3`
- `10 - 3 = 7`
- `5 × 6 = 30`
- `20 ÷ 4 = 5`

### percent
- `100 % 20 = 20`
- `50 % 200 = 100`

### scientific
- `sin(30) ≈ 0.5`
- `cos(60) ≈ 0.5`
- `3^2 = 9`
- `√144 = 12`
- `ln(1) = 0`

### memory
- `100 M+ 50 M+ RM = 150`
- `200 M+ 100 M- RM = 100`

### braun
- `75 % 200 = 150`
- `√256 = 16`

### rpn
- `3 Enter 5 + = 8`
- `10 Enter 20 Enter 5 - × = 300`

## 开发进度

- [x] 多计算器模拟（4款）
- [x] AI 数学求解器
- [x] 测试用例（30+）
- [x] 混淆构建脚本
- [ ] 更多计算器型号
- [ ] 真实 AI API
- [ ] Chrome Web Store 上架

## 文件结构

```
calcpro/
├── manifest.json      # Manifest V3
├── popup.html        # UI 界面
├── calculator.js    # 计算逻辑 + AI + 测试
├── icon.png         # 插件图标
├── build.sh         # 混淆构建脚本
├── package.json     # NPM 配置
└── README.md        # 本文档
```

## 安装测试

```bash
# 开发模式（直接加载源码）
1. chrome://extensions/
2. 开启开发者模式
3. 加载 calcpro 文件夹

# 生产模式（混淆后）
1. npm run build
2. 加载 dist 文件夹
```
