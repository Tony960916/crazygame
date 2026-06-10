/**
 * 王柏陽 | 個人學習歷程與益智遊戲網站 - app.js
 * 包含：響應式導覽列、滾動監聽(Scroll Spy)、卡片懸停發光、益智遊戲區邏輯
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. 響應式導覽列與行動版選單切換
       ========================================================================== */
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // 點擊連結後自動關閉選單 (RWD 手機版體驗)
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    /* ==========================================================================
       2. 滾動監聽 (Scroll Spy)
       ========================================================================== */
    const sections = document.querySelectorAll('section[id]');
    
    function scrollSpy() {
        const scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 100; // 扣除 Header 高度
            const sectionId = current.getAttribute('id');
            const navLink = document.querySelector(`.nav-menu a[href*=${sectionId}]`);

            if (navLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    navLink.classList.add('active');
                } else {
                    navLink.classList.remove('active');
                }
            }
        });
    }
    window.addEventListener('scroll', scrollSpy);

    /* ==========================================================================
       3. 課程卡片滑鼠微光懸停效果 (Card Spotlight Effect)
       ========================================================================== */
    const cards = document.querySelectorAll('.course-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    /* ==========================================================================
       4. 益智遊戲區：分頁切換邏輯
       ========================================================================== */
    const gameTabBtns = document.querySelectorAll('.game-tab-btn');
    const gameViews = document.querySelectorAll('.game-view');

    gameTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // 移除舊的 Active 狀態
            gameTabBtns.forEach(b => b.classList.remove('active'));
            gameViews.forEach(v => v.classList.remove('active'));

            // 設定新的 Active 狀態
            btn.classList.add('active');
            const targetGameId = btn.getAttribute('data-game');
            const targetView = document.getElementById(`game-${targetGameId}`);
            if (targetView) {
                targetView.classList.add('active');
            }

            // 切換分頁時，暫停不必要的遊戲背景運作（例如 Snake 的 Loop）
            if (targetGameId !== 'snake') {
                stopSnakeGame();
            } else {
                // 如果是切換到 Snake，且正在遊戲中則不需要重新初始化，否則重置畫布
                initSnakeCanvasPlaceholder();
            }
        });
    });


    /* ==========================================================================
       G1. 井字棋 (Tic Tac Toe) 邏輯 - 玩家 (X) vs 電腦 (O)
       ========================================================================== */
    const tttBoard = document.getElementById('ttt-board');
    const tttCells = document.querySelectorAll('.ttt-cell');
    const tttStatus = document.getElementById('ttt-status');
    const tttResetBtn = document.getElementById('ttt-reset');

    let tttActive = true;
    let tttCurrentPlayer = 'X'; // 玩家為 X，電腦為 O
    let tttGameState = ["", "", "", "", "", "", "", "", ""];

    const tttWinningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // 橫向
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // 縱向
        [0, 4, 8], [2, 4, 6]             // 對角線
    ];

    function handleTttCellClick(e) {
        const clickedCell = e.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

        if (tttGameState[clickedCellIndex] !== "" || !tttActive || tttCurrentPlayer !== 'X') {
            return;
        }

        makeTttMove(clickedCellIndex, 'X');
        
        if (checkTttWin('X')) {
            tttStatus.textContent = "恭喜！你獲勝了！ 🎉";
            tttActive = false;
            return;
        }

        if (checkTttDraw()) {
            tttStatus.textContent = "平手！雙方勢均力敵。 🤝";
            tttActive = false;
            return;
        }

        // 輪到電腦下棋
        tttCurrentPlayer = 'O';
        tttStatus.textContent = "電腦思考中...";
        setTimeout(computerTttMove, 600);
    }

    function makeTttMove(index, player) {
        tttGameState[index] = player;
        const cell = tttCells[index];
        cell.textContent = player;
        cell.classList.add(player.toLowerCase());
    }

    function computerTttMove() {
        if (!tttActive) return;

        // 電腦 AI 決策邏輯 (簡單防守與進攻)
        let move = findBestTttMove('O'); // 試著自己贏
        if (move === -1) {
            move = findBestTttMove('X'); // 試著防守玩家
        }
        if (move === -1) {
            // 搶佔中心點
            if (tttGameState[4] === "") {
                move = 4;
            }
        }
        if (move === -1) {
            // 隨機在空位下子
            const availableCells = [];
            tttGameState.forEach((val, idx) => {
                if (val === "") availableCells.push(idx);
            });
            if (availableCells.length > 0) {
                const randomIdx = Math.floor(Math.random() * availableCells.length);
                move = availableCells[randomIdx];
            }
        }

        if (move !== -1) {
            makeTttMove(move, 'O');
        }

        if (checkTttWin('O')) {
            tttStatus.textContent = "電腦贏了！再接再厲 🤖";
            tttActive = false;
            return;
        }

        if (checkTttDraw()) {
            tttStatus.textContent = "平手！雙方勢均力敵。 🤝";
            tttActive = false;
            return;
        }

        tttCurrentPlayer = 'X';
        tttStatus.textContent = "輪到你下 (X)";
    }

    // 尋找即將連線的格子 (攻防搜尋)
    function findBestTttMove(player) {
        for (let condition of tttWinningConditions) {
            const cells = condition.map(idx => tttGameState[idx]);
            const count = cells.filter(val => val === player).length;
            const emptyCount = cells.filter(val => val === "").length;
            
            if (count === 2 && emptyCount === 1) {
                return condition[cells.indexOf("")];
            }
        }
        return -1;
    }

    function checkTttWin(player) {
        return tttWinningConditions.some(condition => {
            return condition.every(index => tttGameState[index] === player);
        });
    }

    function checkTttDraw() {
        return !tttGameState.includes("");
    }

    function resetTttGame() {
        tttActive = true;
        tttCurrentPlayer = 'X';
        tttGameState = ["", "", "", "", "", "", "", "", ""];
        tttStatus.textContent = "輪到你下 (X)";
        tttCells.forEach(cell => {
            cell.textContent = "";
            cell.className = "ttt-cell";
        });
    }

    tttCells.forEach(cell => cell.addEventListener('click', handleTttCellClick));
    tttResetBtn.addEventListener('click', resetTttGame);


    /* ==========================================================================
       G2. 記憶翻牌 (Memory Card Game) 邏輯
       ========================================================================== */
    const memoryGrid = document.getElementById('memory-grid');
    const memoryStatus = document.getElementById('memory-status');
    const memoryResetBtn = document.getElementById('memory-reset');

    // 6種科技主題，共12張牌
    const cardThemes = ['HTML5', 'CSS3', 'JavaScript', 'Python', 'Binary Tree', 'AI / ML'];
    let memoryCardsArray = [...cardThemes, ...cardThemes];
    let flippedCards = [];
    let matchedPairs = 0;
    let flipCount = 0;
    let memoryActive = true;

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[array.length - 1 - i]] = [array[array.length - 1 - i], array[i]]; // 原生洗牌
            const temp = array[i];
            array[i] = array[j];
            array[j] = temp;
        }
        return array;
    }

    function createMemoryBoard() {
        memoryGrid.innerHTML = '';
        shuffle(memoryCardsArray);
        memoryCardsArray.forEach((theme, index) => {
            const cardEl = document.createElement('div');
            cardEl.classList.add('memory-card');
            cardEl.setAttribute('data-theme', theme);
            cardEl.setAttribute('data-index', index);
            
            cardEl.innerHTML = `
                <div class="card-inner">
                    <div class="card-back">BO-YANG</div>
                    <div class="card-front">${theme}</div>
                </div>
            `;
            
            cardEl.addEventListener('click', handleMemoryCardClick);
            memoryGrid.appendChild(cardEl);
        });
        matchedPairs = 0;
        flipCount = 0;
        memoryStatus.textContent = `配對次數: 0`;
        memoryActive = true;
    }

    function handleMemoryCardClick(e) {
        if (!memoryActive) return;
        const card = e.currentTarget;

        // 如果卡牌已被翻開或已配對，則不進行操作
        if (card.classList.contains('flipped') || card.classList.contains('matched') || flippedCards.length >= 2) {
            return;
        }

        card.classList.add('flipped');
        flippedCards.push(card);

        if (flippedCards.length === 2) {
            flipCount++;
            memoryStatus.textContent = `配對次數: ${flipCount}`;
            checkMemoryMatch();
        }
    }

    function checkMemoryMatch() {
        memoryActive = false; // 暫時鎖定點擊
        const [card1, card2] = flippedCards;
        const theme1 = card1.getAttribute('data-theme');
        const theme2 = card2.getAttribute('data-theme');

        if (theme1 === theme2) {
            // 配對成功
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            flippedCards = [];
            
            if (matchedPairs === cardThemes.length) {
                setTimeout(() => {
                    memoryStatus.textContent = `恭喜破關！共花了 ${flipCount} 次配對 🎉`;
                }, 500);
            }
            memoryActive = true;
        } else {
            // 配對失敗，翻回去
            setTimeout(() => {
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                flippedCards = [];
                memoryActive = true;
            }, 1000);
        }
    }

    memoryResetBtn.addEventListener('click', createMemoryBoard);
    createMemoryBoard(); // 初始化


    /* ==========================================================================
       G3. 經典貪食蛇 (Snake Game) 邏輯
       ========================================================================== */
    const canvas = document.getElementById('snakeCanvas');
    const ctx = canvas.getContext('2d');
    const snakeScoreEl = document.getElementById('snake-score');
    const snakeStartBtn = document.getElementById('snake-start');
    const snakeOverlay = document.getElementById('snake-overlay');
    const snakeFinalScoreEl = document.getElementById('snake-final-score');
    const snakeRestartBtn = document.getElementById('snake-restart-btn');

    // 行動裝置虛擬按鍵
    const btnUp = document.getElementById('ctrl-up');
    const btnDown = document.getElementById('ctrl-down');
    const btnLeft = document.getElementById('ctrl-left');
    const btnRight = document.getElementById('ctrl-right');

    const gridSize = 20; // 每個方格為 20x20
    const tileCount = 20; // 20格 x 20格
    
    let snake = [{ x: 10, y: 10 }];
    let apple = { x: 5, y: 5 };
    let dx = 0;
    let dy = 0;
    let score = 0;
    let snakeGameInterval = null;
    let snakeGameRunning = false;
    let nextDx = 0;
    let nextDy = 0; // 防止在單個 Tick 內連續按鍵導致自殺

    function initSnakeCanvasPlaceholder() {
        ctx.fillStyle = '#050608';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 繪製開始提示
        ctx.fillStyle = '#a0aec0';
        ctx.font = '16px Noto Sans TC, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('點擊「開始遊戲」按鈕啟動', canvas.width / 2, canvas.height / 2);
    }

    function startSnakeGame() {
        if (snakeGameRunning) return;
        
        // 重置蛇與分數
        snake = [
            { x: 10, y: 10 },
            { x: 10, y: 11 },
            { x: 10, y: 12 }
        ];
        dx = 0;
        dy = -1; // 預設往上移動
        nextDx = 0;
        nextDy = -1;
        score = 0;
        snakeScoreEl.textContent = `目前得分: ${score}`;
        snakeOverlay.classList.remove('active');
        
        generateApple();
        
        snakeGameRunning = true;
        snakeStartBtn.textContent = '遊戲進行中';
        snakeStartBtn.disabled = true;

        if (snakeGameInterval) clearInterval(snakeGameInterval);
        snakeGameInterval = setInterval(updateSnake, 120); // 120ms 一格
    }

    function stopSnakeGame() {
        snakeGameRunning = false;
        if (snakeGameInterval) {
            clearInterval(snakeGameInterval);
            snakeGameInterval = null;
        }
        snakeStartBtn.textContent = '開始遊戲';
        snakeStartBtn.disabled = false;
    }

    function updateSnake() {
        dx = nextDx;
        dy = nextDy;

        // 計算新頭部位置
        const head = { x: snake[0].x + dx, y: snake[0].y + dy };

        // 碰撞偵測 (撞牆)
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            handleSnakeGameOver();
            return;
        }

        // 碰撞偵測 (撞身體)
        for (let i = 0; i < snake.length; i++) {
            if (snake[i].x === head.x && snake[i].y === head.y) {
                handleSnakeGameOver();
                return;
            }
        }

        // 將新頭部插入數組開頭
        snake.unshift(head);

        // 判斷是否吃到蘋果
        if (head.x === apple.x && head.y === apple.y) {
            score += 10;
            snakeScoreEl.textContent = `目前得分: ${score}`;
            generateApple();
        } else {
            // 沒有吃到蘋果，移除尾巴維持長度
            snake.pop();
        }

        drawSnakeGame();
    }

    function generateApple() {
        let newAppleX, newAppleY;
        let onSnake = true;
        
        while (onSnake) {
            newAppleX = Math.floor(Math.random() * tileCount);
            newAppleY = Math.floor(Math.random() * tileCount);
            
            // 檢查是否跟蛇重疊
            onSnake = snake.some(part => part.x === newAppleX && part.y === newAppleY);
        }
        
        apple = { x: newAppleX, y: newAppleY };
    }

    function drawSnakeGame() {
        // 畫背景
        ctx.fillStyle = '#050608';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 畫網格輔助線 (淡淡的)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
        ctx.lineWidth = 1;
        for (let i = 0; i < tileCount; i++) {
            ctx.beginPath();
            ctx.moveTo(i * gridSize, 0);
            ctx.lineTo(i * gridSize, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * gridSize);
            ctx.lineTo(canvas.width, i * gridSize);
            ctx.stroke();
        }

        // 畫蛇
        snake.forEach((part, index) => {
            if (index === 0) {
                // 蛇頭
                ctx.fillStyle = '#00f0ff';
                ctx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2);
                
                // 蛇眼睛
                ctx.fillStyle = '#0a0b10';
                if (dx !== 0) { // 橫向移動
                    ctx.fillRect(part.x * gridSize + 8, part.y * gridSize + 4, 3, 3);
                    ctx.fillRect(part.x * gridSize + 8, part.y * gridSize + 12, 3, 3);
                } else { // 縱向移動
                    ctx.fillRect(part.x * gridSize + 4, part.y * gridSize + 8, 3, 3);
                    ctx.fillRect(part.x * gridSize + 12, part.y * gridSize + 8, 3, 3);
                }
            } else {
                // 蛇身 (漸變色)
                const opacity = 1 - (index / snake.length) * 0.6;
                ctx.fillStyle = `rgba(0, 240, 255, ${opacity})`;
                ctx.fillRect(part.x * gridSize + 2, part.y * gridSize + 2, gridSize - 4, gridSize - 4);
            }
        });

        // 畫蘋果 (螢光綠點點)
        ctx.fillStyle = '#39ff14';
        ctx.shadowColor = '#39ff14';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        const centerX = apple.x * gridSize + gridSize / 2;
        const centerY = apple.y * gridSize + gridSize / 2;
        ctx.arc(centerX, centerY, gridSize / 2 - 3, 0, Math.PI * 2);
        ctx.fill();
        
        // 重置陰影，避免效能與渲染問題
        ctx.shadowBlur = 0;
    }

    function handleSnakeGameOver() {
        stopSnakeGame();
        snakeFinalScoreEl.textContent = `得分：${score}`;
        snakeOverlay.classList.add('active');
    }

    // 處理按鍵輸入
    function changeDirection(newDx, newDy) {
        // 阻止 180 度直接回頭自殺
        if (newDx === -dx && newDx !== 0) return;
        if (newDy === -dy && newDy !== 0) return;
        
        nextDx = newDx;
        nextDy = newDy;
    }

    // 鍵盤監聽
    window.addEventListener('keydown', e => {
        if (!snakeGameRunning) return;
        
        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                changeDirection(0, -1);
                e.preventDefault();
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                changeDirection(0, 1);
                e.preventDefault();
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                changeDirection(-1, 0);
                e.preventDefault();
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                changeDirection(1, 0);
                e.preventDefault();
                break;
        }
    });

    // 虛擬鍵盤點擊監聽 (行動版)
    btnUp.addEventListener('click', () => { if(snakeGameRunning) changeDirection(0, -1); });
    btnDown.addEventListener('click', () => { if(snakeGameRunning) changeDirection(0, 1); });
    btnLeft.addEventListener('click', () => { if(snakeGameRunning) changeDirection(-1, 0); });
    btnRight.addEventListener('click', () => { if(snakeGameRunning) changeDirection(1, 0); });

    snakeStartBtn.addEventListener('click', startSnakeGame);
    snakeRestartBtn.addEventListener('click', startSnakeGame);

    // 初始化畫布
    initSnakeCanvasPlaceholder();

    /* ==========================================================================
       5. 賽博街機彈出式遊戲視窗控制 (Arcade Cabinet Modal Control)
       ========================================================================== */
    const gameModal = document.getElementById('game-modal');
    const arcadeCabinet = document.getElementById('arcade-cabinet');
    const cabinetIframe = document.getElementById('cabinet-iframe');
    const cabinetTitle = document.getElementById('cabinet-title');
    const cabinetBadge = document.getElementById('cabinet-badge');
    const cabinetExternalBtn = document.getElementById('cabinet-external-btn');
    const cabinetCloseBtn = document.getElementById('cabinet-close-btn');
    const cabinetLoader = document.getElementById('cabinet-loader');
    const loaderBar = document.getElementById('loader-bar');
    const loaderText = document.getElementById('loader-text');
    const gamePlayBtns = document.querySelectorAll('.btn-game-play');

    // Game configurations
    const gameConfigs = {
        'tic-tac-toe.html': {
            title: '井字棋對決',
            badge: 'CPU DEFIANCE PROTOCOL v1.2',
            theme: 'ttt-theme',
            loaderMsgs: ['INITIALIZING GAMEBOARD...', 'BOOTING NEURAL NETWORK...', 'ESTABLISHING HANDSHAKE...']
        },
        'memory-card.html': {
            title: '記憶翻牌晶片',
            badge: 'MEMORY LINK CALIBRATOR v3.0',
            theme: 'memory-theme',
            loaderMsgs: ['CLEARING SECTORS...', 'CHARGING RAM MEMORY...', 'MAPPING INTERFACES...']
        },
        'snake.html': {
            title: '光速能量蛇',
            badge: 'ENERGY CORES SCANNER v0.9',
            theme: 'snake-theme',
            loaderMsgs: ['SPAWNING VECTOR GRID...', 'INJECTING SPEED LOOPS...', 'POWERING ENGINES...']
        }
    };

    function openGameModal(e) {
        e.preventDefault();
        const btn = e.currentTarget;
        const href = btn.getAttribute('href');
        const config = gameConfigs[href] || {
            title: '益智遊戲區',
            badge: 'RETRO GAME SIMULATOR',
            theme: 'ttt-theme',
            loaderMsgs: ['LAUNCHING CORE ENGINE...', 'LOADING DATA...']
        };

        // Reset and apply theme classes
        arcadeCabinet.className = 'arcade-cabinet';
        arcadeCabinet.classList.add(config.theme);

        // Update titles and buttons
        cabinetTitle.textContent = config.title;
        cabinetBadge.textContent = config.badge;
        cabinetExternalBtn.setAttribute('href', href);

        // Reset loader UI
        cabinetLoader.style.opacity = '1';
        cabinetLoader.style.pointerEvents = 'auto';
        loaderBar.style.width = '0%';
        cabinetIframe.classList.remove('loaded');
        cabinetIframe.src = href;

        // Show Modal
        gameModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock main scroll

        // Start simulated loader bar animation
        let progress = 0;
        let msgIndex = 0;
        loaderText.textContent = config.loaderMsgs[0];
        
        const loaderInterval = setInterval(() => {
            if (progress >= 100) {
                clearInterval(loaderInterval);
                return;
            }
            
            progress += Math.floor(Math.random() * 15) + 5;
            if (progress > 100) progress = 100;
            
            loaderBar.style.width = `${progress}%`;
            
            // Randomly update loading messages
            if (progress > 40 && progress < 80 && msgIndex === 0) {
                msgIndex = 1;
                loaderText.textContent = config.loaderMsgs[1] || 'BOOTING SECTORS...';
            } else if (progress >= 80 && msgIndex === 1) {
                msgIndex = 2;
                loaderText.textContent = config.loaderMsgs[2] || 'CONNECTING SYSTEM...';
            }
        }, 100);

        // When iframe loaded
        cabinetIframe.onload = () => {
            clearInterval(loaderInterval);
            loaderBar.style.width = '100%';
            loaderText.textContent = 'SYSTEMS ONLINE';
            
            setTimeout(() => {
                cabinetLoader.style.opacity = '0';
                cabinetLoader.style.pointerEvents = 'none';
                cabinetIframe.classList.add('loaded');
            }, 300);
        };
    }

    function closeGameModal() {
        gameModal.classList.remove('active');
        document.body.style.overflow = ''; // Unlock main scroll
        
        // Stop any game loop inside the iframe by removing source
        setTimeout(() => {
            cabinetIframe.src = '';
            cabinetIframe.classList.remove('loaded');
        }, 400); // Wait for modal fadeOut animation to finish
    }

    // Bind card buttons
    gamePlayBtns.forEach(btn => {
        btn.addEventListener('click', openGameModal);
    });

    // Close button click
    if (cabinetCloseBtn) {
        cabinetCloseBtn.addEventListener('click', closeGameModal);
    }

    // Modal background overlay click
    if (gameModal) {
        gameModal.addEventListener('click', (e) => {
            if (e.target === gameModal) {
                closeGameModal();
            }
        });
    }

    // Keydown ESC click close modal
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && gameModal.classList.contains('active')) {
            closeGameModal();
        }
    });

    /* ==========================================================================
       6. 個人簡介打字機特效 (Typewriter Effect)
       ========================================================================== */
    const typewriterTextEl = document.getElementById('typewriter-text');
    if (typewriterTextEl) {
        const words = ['Computer Science', '網頁前端工程開發', 'AI 工具與互動網頁設計', '創意應用實作'];
        let wordIdx = 0;
        let charIdx = 0;
        let isDeleting = false;
        let typingSpeed = 120;

        function type() {
            const currentWord = words[wordIdx];
            if (isDeleting) {
                typewriterTextEl.textContent = currentWord.substring(0, charIdx - 1);
                charIdx--;
                typingSpeed = 60; // Deleting speed
            } else {
                typewriterTextEl.textContent = currentWord.substring(0, charIdx + 1);
                charIdx++;
                typingSpeed = 120; // Typing speed
            }

            if (!isDeleting && charIdx === currentWord.length) {
                // Pause at complete word
                typingSpeed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                wordIdx = (wordIdx + 1) % words.length;
                typingSpeed = 400; // Pause before typing next word
            }

            setTimeout(type, typingSpeed);
        }
        
        // Start typing
        setTimeout(type, 1000);
    }

    /* ==========================================================================
       7. 互動式賽博科技微粒 (Cyber Particles Particle Engine)
       ========================================================================== */
    const particlesContainer = document.getElementById('particles-container');
    if (particlesContainer) {
        let lastParticleTime = 0;
        
        document.addEventListener('mousemove', (e) => {
            const now = Date.now();
            // Limit rate of particles creation to preserve performance
            if (now - lastParticleTime < 45) return;
            lastParticleTime = now;

            createCyberParticle(e.clientX, e.clientY);
        });

        function createCyberParticle(x, y) {
            const particle = document.createElement('div');
            particle.classList.add('cyber-particle');
            
            // Random sizes
            const size = Math.floor(Math.random() * 8) + 4;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            
            // Position
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            
            // Random colors / gradients corresponding to themes
            const colorType = Math.floor(Math.random() * 3);
            let glowColor = '';
            if (colorType === 0) {
                glowColor = 'var(--color-primary)'; // Cyan
                particle.style.background = 'var(--color-primary)';
            } else if (colorType === 1) {
                glowColor = '#ba55d3'; // Purple
                particle.style.background = '#ba55d3';
            } else {
                glowColor = 'var(--color-secondary)'; // Green
                particle.style.background = 'var(--color-secondary)';
            }
            particle.style.boxShadow = `0 0 10px ${glowColor}, 0 0 20px ${glowColor}`;

            // Random drift direction (velocity)
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.floor(Math.random() * 40) + 20;
            const driftX = Math.cos(angle) * distance;
            const driftY = Math.sin(angle) * distance - 20; // upward bias

            // Create drift keyframe animations dynamically
            const keyframeName = `drift-${Math.floor(Math.random() * 100000)}`;
            const styleNode = document.createElement('style');
            styleNode.textContent = `
                @keyframes ${keyframeName} {
                    0% {
                        opacity: 0.9;
                        transform: translate(-50%, -50%) scale(1) rotate(0deg);
                    }
                    100% {
                        opacity: 0;
                        transform: translate(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px)) scale(0.2) rotate(${Math.random() * 360}deg);
                    }
                }
            `;
            document.head.appendChild(styleNode);
            particle.style.animation = `${keyframeName} 0.8s cubic-bezier(0.1, 0.8, 0.3, 1) forwards`;

            particlesContainer.appendChild(particle);

            // Cleanup
            setTimeout(() => {
                particle.remove();
                styleNode.remove();
            }, 800);
        }
    }

});
