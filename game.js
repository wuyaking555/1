const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');
const difficultySelect = document.getElementById('difficulty');
const gameOverModal = document.getElementById('game-over');
const finalScoreElement = document.getElementById('final-score');

const GRID_SIZE = 20;
const CANVAS_SIZE = 400;
canvas.width = CANVAS_SIZE;
canvas.height = CANVAS_SIZE;

const DIFFICULTY_SPEEDS = {
    easy: 150,
    normal: 100,
    hard: 60
};

let snake = [
    { x: 10, y: 10 }
];
let food = { x: 15, y: 15 };
let dx = 1;
let dy = 0;
let score = 0;
let highScore = 0;
try {
    highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
} catch (e) {
    console.warn('无法读取最高分：', e);
}
let gameLoop = null;
let isPaused = false;
let isGameOver = false;

const snakeColors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
];
let currentColorIndex = 0;

highScoreElement.textContent = highScore;

function getRandomPosition() {
    const max = CANVAS_SIZE / GRID_SIZE - 1;
    return {
        x: Math.floor(Math.random() * max),
        y: Math.floor(Math.random() * max)
    };
}

function spawnFood() {
    if (snake.length >= (CANVAS_SIZE / GRID_SIZE) * (CANVAS_SIZE / GRID_SIZE)) {
        gameOver();
        return;
    }
    
    let attempts = 0;
    const maxAttempts = 100;
    do {
        food = getRandomPosition();
        attempts++;
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y) && attempts < maxAttempts);
    
    if (attempts >= maxAttempts) {
        gameOver();
    }
}

function drawSnake() {
    snake.forEach((segment, index) => {
        const alpha = 1 - (index / snake.length) * 0.3;
        const colorIndex = (currentColorIndex + index) % snakeColors.length;
        
        ctx.fillStyle = snakeColors[colorIndex];
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.roundRect(
            segment.x * GRID_SIZE,
            segment.y * GRID_SIZE,
            GRID_SIZE - 2,
            GRID_SIZE - 2,
            5
        );
        ctx.fill();

        if (index === 0) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(
                segment.x * GRID_SIZE + 6,
                segment.y * GRID_SIZE + 6,
                3, 0, Math.PI * 2
            );
            ctx.fill();
            ctx.beginPath();
            ctx.arc(
                segment.x * GRID_SIZE + 14,
                segment.y * GRID_SIZE + 6,
                3, 0, Math.PI * 2
            );
            ctx.fill();
        }
    });
    ctx.globalAlpha = 1;
}

function drawFood() {
    ctx.fillStyle = '#FF6B6B';
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE / 2,
        food.y * GRID_SIZE + GRID_SIZE / 2,
        GRID_SIZE / 2 - 2,
        0, Math.PI * 2
    );
    ctx.fill();
    
    ctx.fillStyle = '#4ECDC4';
    ctx.beginPath();
    ctx.moveTo(food.x * GRID_SIZE + GRID_SIZE / 2, food.y * GRID_SIZE + 3);
    ctx.lineTo(food.x * GRID_SIZE + GRID_SIZE / 2 + 4, food.y * GRID_SIZE + 8);
    ctx.lineTo(food.x * GRID_SIZE + GRID_SIZE / 2 - 4, food.y * GRID_SIZE + 8);
    ctx.fill();
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;

    for (let x = 0; x <= CANVAS_SIZE; x += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_SIZE);
        ctx.stroke();
    }

    for (let y = 0; y <= CANVAS_SIZE; y += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_SIZE, y);
        ctx.stroke();
    }
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    if (
        head.x < 0 ||
        head.x >= CANVAS_SIZE / GRID_SIZE ||
        head.y < 0 ||
        head.y >= CANVAS_SIZE / GRID_SIZE ||
        snake.some(segment => segment.x === head.x && segment.y === head.y)
    ) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        currentColorIndex = (currentColorIndex + 1) % snakeColors.length;
        spawnFood();
    } else {
        snake.pop();
    }
}

function gameOver() {
    isGameOver = true;
    clearInterval(gameLoop);
    
    if (score > highScore) {
        highScore = score;
        try {
            localStorage.setItem('snakeHighScore', highScore.toString());
        } catch (e) {
            console.warn('无法保存最高分：', e);
        }
        highScoreElement.textContent = highScore;
    }
    
    finalScoreElement.textContent = score;
    gameOverModal.classList.remove('hidden');
    
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

function update() {
    if (!isPaused && !isGameOver) {
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        
        drawGrid();
        drawFood();
        moveSnake();
        drawSnake();
    }
}

function startGame() {
    startBtn.disabled = true;
    
    if (gameLoop) {
        clearInterval(gameLoop);
        gameLoop = null;
    }
    
    snake = [{ x: 10, y: 10 }];
    dx = 1;
    dy = 0;
    score = 0;
    isPaused = false;
    isGameOver = false;
    currentColorIndex = 0;
    
    scoreElement.textContent = score;
    gameOverModal.classList.add('hidden');
    
    spawnFood();
    
    const speed = DIFFICULTY_SPEEDS[difficultySelect.value];
    gameLoop = setInterval(update, speed);
    
    pauseBtn.disabled = false;
}

function togglePause() {
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? '继续' : '暂停';
}

function handleKeyDown(e) {
    if (isGameOver) return;
    
    const key = e.key;
    
    if (key === ' ' || key === 'Escape') {
        if (!isGameOver && !startBtn.disabled) return;
        togglePause();
        return;
    }
    
    if (isPaused) return;
    
    switch (key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (dy !== 1) {
                dx = 0;
                dy = -1;
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (dy !== -1) {
                dx = 0;
                dy = 1;
            }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (dx !== 1) {
                dx = -1;
                dy = 0;
            }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (dx !== -1) {
                dx = 1;
                dy = 0;
            }
            break;
    }
}

function changeDifficulty() {
    if (gameLoop && !isGameOver && !isPaused) {
        clearInterval(gameLoop);
        const speed = DIFFICULTY_SPEEDS[difficultySelect.value];
        gameLoop = setInterval(update, speed);
    }
}

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', togglePause);
restartBtn.addEventListener('click', startGame);
difficultySelect.addEventListener('change', changeDifficulty);
document.addEventListener('keydown', handleKeyDown);

ctx.fillStyle = '#1a1a2e';
ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
drawGrid();

ctx.fillStyle = '#fff';
ctx.font = 'bold 20px Arial';
ctx.textAlign = 'center';
ctx.fillText('点击「开始游戏」开始', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 20);
ctx.font = '16px Arial';
ctx.fillText('使用方向键或 WASD 控制', CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 20);