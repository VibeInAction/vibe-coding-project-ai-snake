# 🐍 AI Snake - 智能贪吃蛇游戏

![Game Screenshot](./screenshot.png) <!-- Add actual screenshot later -->

一个现代化的贪吃蛇游戏，融合了 AI 视觉风格和智能辅助功能，使用纯 JavaScript 和 HTML5 Canvas 构建。

## ✨ 功能特性

- **经典玩法**：传统贪吃蛇操作体验
- **AI 视觉风格**：霓虹发光效果和科技感界面
- **智能辅助**：
  - 🛣️ 路径提示：显示最优路径
  - ⚠️ 危险警告：碰撞风险预警
  - 🤖 自动模式：AI 自动控制
- **特殊系统**：
  - 普通食物 (+10分) 和特殊金色食物 (+50分)
  - 粒子爆炸效果
  - 高分记录保存

## 🎮 操作指南

| 操作               | 按键                |
|--------------------|--------------------|
| 开始游戏           | 点击"开始"或方向键 |
| 移动控制           | 方向键或 WASD      |
| 暂停/继续          | 空格键             |
| 启用/禁用 AI       | 点击"启用AI"按钮   |
| 重置游戏           | 点击"重置"按钮     |

## 🛠 技术栈

- **前端**：HTML5 + CSS3 + JavaScript (ES6+)
- **图形渲染**：Canvas 2D API
- **AI 算法**：简化版 A* 路径查找
- **数据存储**：localStorage (保存最高分)

## 🚀 快速开始

1. 克隆仓库：
   ```bash
   git clone https://github.com/your-repo/ai-snake.git
   ```
2. 打开 `index.html` 文件
3. 或者使用本地服务器：
   ```bash
   npx serve .
   ```

## 📁 项目结构

```
ai-snake/
├── index.html        # 主界面
├── script.js         # 游戏逻辑 (700+ 行)
├── style.css         # 样式表
├── README.md         # 本文件
└── CODEBUDDY.md      # 开发文档
```

## 🌟 特色功能实现

### 1. AI 路径查找
```javascript
findPath(start, target) {
    // 简化的 A* 算法实现
    while (current ≠ target) {
        // 智能避障路径计算
    }
}
```

### 2. 粒子系统
```javascript
class ParticleSystem {
    // 管理所有粒子效果
    update() {
        // 粒子运动轨迹计算
    }
}
```

### 3. 视觉特效
```css
/* 霓虹发光效果 */
.snake-head {
    background: radial-gradient(#00ffaa, #004433);
    box-shadow: 0 0 15px #00ff88;
}
```

## 🤝 参与贡献

欢迎提交 Pull Request 或报告 Issues。主要待开发功能：
- [ ] 添加难度等级
- [ ] 实现多人模式
- [ ] 优化移动端体验

## 📜 开源协议

MIT License © 2025 [Liangdi via CodeBuddy]