class AISnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.aiStatusElement = document.getElementById('aiStatus');
        
        // 游戏配置
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        // 游戏状态
        this.snake = [{x: 10, y: 10}];
        this.food = {};
        this.specialFood = null;
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('aiSnakeHighScore') || 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameOver = false;
        
        // AI功能
        this.aiEnabled = false;
        this.pathHintEnabled = false;
        this.dangerAlertEnabled = false;
        this.autoModeEnabled = false;
        this.aiPath = [];
        this.particles = [];
        
        // 初始化
        this.init();
        this.generateFood();
        this.updateHighScore();
        
        // 粒子系统
        this.particleSystem = new ParticleSystem(this.ctx);
    }
    
    init() {
        // 事件监听
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetGame());
        document.getElementById('aiToggle').addEventListener('click', () => this.toggleAI());
        
        // AI控制
        document.getElementById('pathHint').addEventListener('change', (e) => {
            this.pathHintEnabled = e.target.checked;
        });
        document.getElementById('dangerAlert').addEventListener('change', (e) => {
            this.dangerAlertEnabled = e.target.checked;
        });
        document.getElementById('autoMode').addEventListener('change', (e) => {
            this.autoModeEnabled = e.target.checked;
        });
    }
    
    startGame() {
        if (!this.gameRunning) {
            this.gameRunning = true;
            this.gamePaused = false;
            
            // 如果蛇还没有移动方向，给它一个初始方向
            if (this.dx === 0 && this.dy === 0) {
                this.dx = 1; // 向右移动
                this.dy = 0;
            }
            
            this.gameLoop();
        }
    }
    
    togglePause() {
        if (this.gameRunning) {
            this.gamePaused = !this.gamePaused;
            if (!this.gamePaused) {
                this.gameLoop();
            }
        }
    }
    
    resetGame() {
        this.snake = [{x: 10, y: 10}];
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.particles = [];
        this.specialFood = null;
        this.aiPath = [];
        this.generateFood();
        this.updateScore();
        this.draw();
    }
    
    toggleAI() {
        this.aiEnabled = !this.aiEnabled;
        const status = this.aiEnabled ? 'AI辅助: 开启' : 'AI辅助: 关闭';
        const btnText = this.aiEnabled ? '关闭AI' : '启用AI';
        
        this.aiStatusElement.textContent = status;
        document.getElementById('aiToggle').textContent = btnText;
        
        // 启用AI时添加粒子效果
        if (this.aiEnabled) {
            this.addAIActivationEffect();
        }
    }
    
    handleKeyPress(e) {
        const key = e.key.toLowerCase();
        
        // 空格键重新开始或暂停
        if (key === ' ') {
            e.preventDefault();
            if (!this.gameRunning) {
                this.resetGame();
                this.startGame();
            } else {
                this.togglePause();
            }
            return;
        }
        
        // 如果游戏还没开始，按方向键时自动开始游戏
        if (!this.gameRunning && (key === 'arrowleft' || key === 'arrowup' || key === 'arrowright' || key === 'arrowdown' || key === 'w' || key === 'a' || key === 's' || key === 'd')) {
            this.startGame();
        }
        
        if (!this.gameRunning || this.gamePaused || this.autoModeEnabled) return;
        
        // 防止反向移动
        if ((key === 'arrowleft' || key === 'a') && this.dx !== 1) {
            this.dx = -1; this.dy = 0;
        } else if ((key === 'arrowup' || key === 'w') && this.dy !== 1) {
            this.dx = 0; this.dy = -1;
        } else if ((key === 'arrowright' || key === 'd') && this.dx !== -1) {
            this.dx = 1; this.dy = 0;
        } else if ((key === 'arrowdown' || key === 's') && this.dy !== -1) {
            this.dx = 0; this.dy = 1;
        }
    }
    
    gameLoop() {
        if (!this.gameRunning || this.gamePaused) return;
        
        // AI自动模式
        if (this.autoModeEnabled && this.aiEnabled) {
            this.aiMove();
        }
        
        // 更新游戏状态
        this.update();
        
        // 绘制游戏
        this.draw();
        
        // 继续游戏循环
        setTimeout(() => this.gameLoop(), 200);
    }
    
    update() {
        // 移动蛇头
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // 检查碰撞
        if (this.checkCollision(head)) {
            this.gameOver();
            return;
        }
        
        this.snake.unshift(head);
        
        // 检查是否吃到食物
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.addFoodEffect(this.food.x, this.food.y, '#00ff88');
            this.generateFood();
            this.updateScore();
        } else if (this.specialFood && head.x === this.specialFood.x && head.y === this.specialFood.y) {
            this.score += 50;
            this.addFoodEffect(this.specialFood.x, this.specialFood.y, '#ffaa00');
            this.specialFood = null;
            this.updateScore();
        } else {
            this.snake.pop();
        }
        
        // 随机生成特殊食物
        if (!this.specialFood && Math.random() < 0.02) {
            this.generateSpecialFood();
        }
        
        // 更新AI路径
        if (this.aiEnabled && this.pathHintEnabled) {
            this.calculateAIPath();
        }
        
        // 更新粒子系统
        this.particleSystem.update();
    }
    
    checkCollision(head) {
        // 墙壁碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            return true;
        }
        
        // 自身碰撞
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                return true;
            }
        }
        
        return false;
    }
    
    generateFood() {
        do {
            this.food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === this.food.x && segment.y === this.food.y));
    }
    
    generateSpecialFood() {
        do {
            this.specialFood = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === this.specialFood.x && segment.y === this.specialFood.y) ||
                 (this.specialFood.x === this.food.x && this.specialFood.y === this.food.y));
    }
    
    // AI路径计算 (简化版A*算法)
    calculateAIPath() {
        const head = this.snake[0];
        const target = this.specialFood || this.food;
        
        this.aiPath = this.findPath(head, target);
    }
    
    findPath(start, target) {
        const path = [];
        let current = {...start};
        
        // 简化的路径查找
        while (current.x !== target.x || current.y !== target.y) {
            if (current.x < target.x && !this.wouldCollide(current.x + 1, current.y)) {
                current.x++;
            } else if (current.x > target.x && !this.wouldCollide(current.x - 1, current.y)) {
                current.x--;
            } else if (current.y < target.y && !this.wouldCollide(current.x, current.y + 1)) {
                current.y++;
            } else if (current.y > target.y && !this.wouldCollide(current.x, current.y - 1)) {
                current.y--;
            } else {
                break; // 避免死循环
            }
            
            path.push({...current});
            
            if (path.length > 20) break; // 限制路径长度
        }
        
        return path;
    }
    
    wouldCollide(x, y) {
        if (x < 0 || x >= this.tileCount || y < 0 || y >= this.tileCount) {
            return true;
        }
        
        return this.snake.some(segment => segment.x === x && segment.y === y);
    }
    
    // AI自动移动
    aiMove() {
        if (this.aiPath.length > 0) {
            const nextPos = this.aiPath[0];
            const head = this.snake[0];
            
            if (nextPos.x > head.x) {
                this.dx = 1; this.dy = 0;
            } else if (nextPos.x < head.x) {
                this.dx = -1; this.dy = 0;
            } else if (nextPos.y > head.y) {
                this.dx = 0; this.dy = 1;
            } else if (nextPos.y < head.y) {
                this.dx = 0; this.dy = -1;
            }
        }
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#000011';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格 (AI风格)
        if (this.aiEnabled) {
            this.drawAIGrid();
        }
        
        // 绘制AI路径提示
        if (this.aiEnabled && this.pathHintEnabled && this.aiPath.length > 0) {
            this.drawAIPath();
        }
        
        // 绘制蛇
        this.drawSnake();
        
        // 绘制食物
        this.drawFood();
        
        // 绘制特殊食物
        if (this.specialFood) {
            this.drawSpecialFood();
        }
        
        // 绘制危险警告
        if (this.aiEnabled && this.dangerAlertEnabled) {
            this.drawDangerAlert();
        }
        
        // 绘制粒子效果
        this.particleSystem.draw();
    }
    
    drawAIGrid() {
        this.ctx.strokeStyle = '#003366';
        this.ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
    }
    
    drawSnake() {
        this.snake.forEach((segment, index) => {
            const x = segment.x * this.gridSize;
            const y = segment.y * this.gridSize;
            
            if (index === 0) {
                // 蛇头 - AI风格发光效果
                const gradient = this.ctx.createRadialGradient(
                    x + this.gridSize/2, y + this.gridSize/2, 0,
                    x + this.gridSize/2, y + this.gridSize/2, this.gridSize/2
                );
                gradient.addColorStop(0, this.aiEnabled ? '#00ffaa' : '#00ff00');
                gradient.addColorStop(1, this.aiEnabled ? '#004433' : '#004400');
                
                this.ctx.fillStyle = gradient;
                this.ctx.fillRect(x, y, this.gridSize, this.gridSize);
                
                // 眼睛
                this.ctx.fillStyle = '#ffffff';
                this.ctx.fillRect(x + 4, y + 4, 3, 3);
                this.ctx.fillRect(x + 13, y + 4, 3, 3);
            } else {
                // 蛇身
                const alpha = 1 - (index * 0.05);
                this.ctx.fillStyle = this.aiEnabled 
                    ? `rgba(0, 255, 170, ${alpha})` 
                    : `rgba(0, 255, 0, ${alpha})`;
                this.ctx.fillRect(x + 1, y + 1, this.gridSize - 2, this.gridSize - 2);
            }
        });
    }
    
    drawFood() {
        const x = this.food.x * this.gridSize;
        const y = this.food.y * this.gridSize;
        
        // 发光效果
        const gradient = this.ctx.createRadialGradient(
            x + this.gridSize/2, y + this.gridSize/2, 0,
            x + this.gridSize/2, y + this.gridSize/2, this.gridSize/2
        );
        gradient.addColorStop(0, '#00ff88');
        gradient.addColorStop(1, '#004433');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, y, this.gridSize, this.gridSize);
        
        // 脉冲效果
        const pulse = Math.sin(Date.now() * 0.005) * 2;
        this.ctx.fillStyle = `rgba(0, 255, 136, 0.3)`;
        this.ctx.fillRect(x - pulse, y - pulse, this.gridSize + pulse * 2, this.gridSize + pulse * 2);
    }
    
    drawSpecialFood() {
        const x = this.specialFood.x * this.gridSize;
        const y = this.specialFood.y * this.gridSize;
        
        // 金色发光效果
        const gradient = this.ctx.createRadialGradient(
            x + this.gridSize/2, y + this.gridSize/2, 0,
            x + this.gridSize/2, y + this.gridSize/2, this.gridSize/2
        );
        gradient.addColorStop(0, '#ffaa00');
        gradient.addColorStop(1, '#664400');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(x, y, this.gridSize, this.gridSize);
        
        // 旋转效果
        const rotation = Date.now() * 0.01;
        this.ctx.save();
        this.ctx.translate(x + this.gridSize/2, y + this.gridSize/2);
        this.ctx.rotate(rotation);
        this.ctx.fillStyle = 'rgba(255, 170, 0, 0.5)';
        this.ctx.fillRect(-this.gridSize/3, -this.gridSize/3, this.gridSize/1.5, this.gridSize/1.5);
        this.ctx.restore();
    }
    
    drawAIPath() {
        this.ctx.strokeStyle = 'rgba(0, 255, 170, 0.5)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        
        this.ctx.beginPath();
        const head = this.snake[0];
        this.ctx.moveTo(head.x * this.gridSize + this.gridSize/2, head.y * this.gridSize + this.gridSize/2);
        
        this.aiPath.forEach(pos => {
            this.ctx.lineTo(pos.x * this.gridSize + this.gridSize/2, pos.y * this.gridSize + this.gridSize/2);
        });
        
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
    
    drawDangerAlert() {
        const head = this.snake[0];
        const nextX = head.x + this.dx;
        const nextY = head.y + this.dy;
        
        if (this.wouldCollide(nextX, nextY)) {
            // 危险警告效果
            this.ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            // 警告文字
            this.ctx.fillStyle = '#ff0000';
            this.ctx.font = '24px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('⚠️ 危险!', this.canvas.width/2, this.canvas.height/2);
        }
    }
    
    addFoodEffect(x, y, color) {
        for (let i = 0; i < 10; i++) {
            this.particleSystem.addParticle(
                x * this.gridSize + this.gridSize/2,
                y * this.gridSize + this.gridSize/2,
                color
            );
        }
    }
    
    addAIActivationEffect() {
        for (let i = 0; i < 20; i++) {
            this.particleSystem.addParticle(
                Math.random() * this.canvas.width,
                Math.random() * this.canvas.height,
                '#00ffaa'
            );
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('aiSnakeHighScore', this.highScore);
            this.updateHighScore();
        }
    }
    
    updateHighScore() {
        this.highScoreElement.textContent = this.highScore;
    }
    
    gameOver() {
        this.gameRunning = false;
        this.gamePaused = false;
        
        // 添加游戏结束的爆炸粒子效果
        const head = this.snake[0];
        for (let i = 0; i < 30; i++) {
            this.particleSystem.addParticle(
                head.x * this.gridSize + this.gridSize/2,
                head.y * this.gridSize + this.gridSize/2,
                '#ff0000'
            );
        }
        
        // 延迟显示游戏结束画面，让粒子效果先播放
        setTimeout(() => {
            this.showGameOverScreen();
        }, 500);
    }
    
    showGameOverScreen() {
        // 重新绘制游戏画面
        this.draw();
        
        // 游戏结束覆盖层
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 游戏结束文字
        this.ctx.fillStyle = '#ff4444';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.strokeText('游戏结束!', this.canvas.width/2, this.canvas.height/2 - 40);
        this.ctx.fillText('游戏结束!', this.canvas.width/2, this.canvas.height/2 - 40);
        
        // 分数显示
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '24px Arial';
        this.ctx.fillText(`最终分数: ${this.score}`, this.canvas.width/2, this.canvas.height/2 + 10);
        
        // 最高分显示
        if (this.score === this.highScore && this.score > 0) {
            this.ctx.fillStyle = '#ffaa00';
            this.ctx.font = '20px Arial';
            this.ctx.fillText('🎉 新纪录! 🎉', this.canvas.width/2, this.canvas.height/2 + 50);
        }
        
        // 重新开始提示
        this.ctx.fillStyle = '#aaaaaa';
        this.ctx.font = '16px Arial';
        this.ctx.fillText('点击"重置"或按空格键重新开始', this.canvas.width/2, this.canvas.height/2 + 90);
    }
}

// 粒子系统
class ParticleSystem {
    constructor(ctx) {
        this.ctx = ctx;
        this.particles = [];
    }
    
    addParticle(x, y, color) {
        this.particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            life: 1.0,
            color: color
        });
    }
    
    update() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life -= 0.02;
            return particle.life > 0;
        });
    }
    
    draw() {
        this.particles.forEach(particle => {
            this.ctx.save();
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.fillRect(particle.x - 2, particle.y - 2, 4, 4);
            this.ctx.restore();
        });
    }
}

// 启动游戏
window.addEventListener('load', () => {
    new AISnakeGame();
});