// Arc Testnet Configuration
const ARC_TESTNET = {
    chainId: '0x4cef52', // 5042002 in hex
    chainName: 'Arc Testnet',
    nativeCurrency: {
        name: 'USDC',
        symbol: 'USDC',
        decimals: 18
    },
    rpcUrls: ['https://rpc.testnet.arc.network'],
    blockExplorerUrls: ['https://testnet.arcscan.app']
};

// Contract addresses - UPDATE THESE AFTER DEPLOYMENT
const CONTRACT_ADDRESS = '0x9e3318022Fe32D508F49c5A5479523D8406E3939';
const ARCP_TOKEN_ADDRESS = '0xYourARCPTokenAddress'; // Will be fetched from contract

// Plinko Contract ABI
const PLINKO_ABI = [
    "function play() external payable returns (uint256 slot, uint256 payoutUSDC, uint256 payoutARCP)",
    "function getBalance() external view returns (uint256)",
    "function getARCPBalance() external view returns (uint256)",
    "function getMultipliers() external view returns (uint256[16])",
    "function minBet() external view returns (uint256)",
    "function maxBet() external view returns (uint256)",
    "function arcpToken() external view returns (address)",
    "function getPlayerStats(address) external view returns (uint256, uint256, uint256, uint256, uint256)",
    "function setPlayerSeed(uint256) external",
    "function verifyGame(bytes32, uint256, uint256) external pure returns (bool)",
    "event GamePlayed(address indexed player, uint256 betAmount, uint256 slot, uint256 payoutUSDC, uint256 payoutARCP, uint256 timestamp, bytes32 seed, bytes32 resultHash)"
];

// ARCP Token ABI
const ARCP_ABI = [
    "function balanceOf(address) external view returns (uint256)",
    "function symbol() external view returns (string)",
    "function decimals() external view returns (uint8)"
];

let provider, signer, contract, arcpContract;
let userAddress;
let autoplayInterval = null;
let autoplayCount = 0;
let autoplayTotal = 0;
let soundEnabled = true;

// Sound effects using Web Audio API
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound(frequency, duration, type = 'sine') {
    if (!soundEnabled) return;
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

function playBallDrop() {
    for (let i = 0; i < 12; i++) {
        setTimeout(() => {
            playSound(400 + i * 50, 0.1, 'triangle');
        }, i * 100);
    }
}

function playWinSound(isJackpot = false) {
    if (isJackpot) {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                playSound(523 + i * 100, 0.2);
            }, i * 100);
        }
    } else {
        playSound(523, 0.15);
        setTimeout(() => playSound(659, 0.15), 150);
        setTimeout(() => playSound(784, 0.2), 300);
    }
}

function showConfetti(isJackpot = false) {
    const particleCount = isJackpot ? 200 : 100;
    
    confetti({
        particleCount: particleCount,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4CAF50', '#8b9aff', '#FFD700', '#FF6B6B']
    });
    
    if (isJackpot) {
        setTimeout(() => {
            confetti({
                particleCount: 100,
                angle: 60,
                spread: 55,
                origin: { x: 0 }
            });
        }, 250);
        
        setTimeout(() => {
            confetti({
                particleCount: 100,
                angle: 120,
                spread: 55,
                origin: { x: 1 }
            });
        }, 400);
    }
}

// Canvas setup
const canvas = document.getElementById('plinkoCanvas');
const ctx = canvas.getContext('2d');

// Board parameters
const ROWS = 12;
const COLS = 13;
const PEG_RADIUS = 5;
const BALL_RADIUS = 8;
const SLOTS = 16;
const GRAVITY = 0.5;
const BOUNCE = 0.7;
const FRICTION = 0.99;

// Calculate positions
const pegSpacingX = canvas.width / (COLS + 1);
const pegSpacingY = (canvas.height - 100) / (ROWS + 1);
const slotWidth = canvas.width / SLOTS;

// Ball physics class
class Ball {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = 0;
        this.radius = BALL_RADIUS;
        this.color = '#FFD700';
    }
    
    update() {
        // Apply gravity
        this.vy += GRAVITY;
        
        // Apply friction
        this.vx *= FRICTION;
        this.vy *= FRICTION;
        
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Check collision with pegs
        pegs.forEach(peg => {
            const dx = this.x - peg.x;
            const dy = this.y - peg.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < this.radius + PEG_RADIUS) {
                const angle = Math.atan2(dy, dx);
                const targetX = peg.x + Math.cos(angle) * (this.radius + PEG_RADIUS);
                const targetY = peg.y + Math.sin(angle) * (this.radius + PEG_RADIUS);
                
                this.x = targetX;
                this.y = targetY;
                
                const normalX = dx / distance;
                const normalY = dy / distance;
                const dotProduct = this.vx * normalX + this.vy * normalY;
                
                this.vx = (this.vx - 2 * dotProduct * normalX) * BOUNCE;
                this.vy = (this.vy - 2 * dotProduct * normalY) * BOUNCE;
                
                this.vx += (Math.random() - 0.5) * 3;
                
                playSound(300 + Math.random() * 200, 0.05, 'sine');
            }
        });
        
        // Wall collision
        if (this.x - this.radius < 0) {
            this.x = this.radius;
            this.vx *= -BOUNCE;
        }
        if (this.x + this.radius > canvas.width) {
            this.x = canvas.width - this.radius;
            this.vx *= -BOUNCE;
        }
        
        if (this.y > canvas.height - 80) {
            return true;
        }
        
        return false;
    }
    
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(this.x - 2, this.y - 2, this.radius / 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.fill();
    }
}

// Generate pegs
const pegs = [];
for (let row = 0; row < ROWS; row++) {
    const cols = row % 2 === 0 ? COLS : COLS - 1;
    const offsetX = row % 2 === 0 ? 0 : pegSpacingX / 2;
    
    for (let col = 0; col < cols; col++) {
        pegs.push({
            x: offsetX + pegSpacingX * (col + 1),
            y: pegSpacingY * (row + 1)
        });
    }
}

// Draw board
function drawBoard() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    pegs.forEach(peg => {
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, PEG_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = '#8b9aff';
        ctx.fill();
        ctx.strokeStyle = '#6b7adf';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
    
    for (let i = 0; i <= SLOTS; i++) {
        ctx.beginPath();
        ctx.moveTo(i * slotWidth, canvas.height - 80);
        ctx.lineTo(i * slotWidth, canvas.height);
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    for (let i = 0; i < SLOTS; i++) {
        ctx.fillText(i, (i + 0.5) * slotWidth, canvas.height - 10);
    }
}

// Animate ball drop
async function animateBall(targetSlot) {
    return new Promise((resolve) => {
        const startX = canvas.width / 2;
        const ball = new Ball(startX, 20);
        
        let frameCount = 0;
        const maxFrames = 300;
        
        function animate() {
            drawBoard();
            
            const finished = ball.update();
            ball.draw();
            
            frameCount++;
            
            if (finished || frameCount > maxFrames) {
                const finalSlot = Math.floor(ball.x / slotWidth);
                const targetX = (finalSlot + 0.5) * slotWidth;
                const targetY = canvas.height - 40;
                
                let scale = 1;
                const settleAnim = setInterval(() => {
                    drawBoard();
                    scale += 0.1;
                    
                    const gradient = ctx.createRadialGradient(
                        targetX, targetY, 0,
                        targetX, targetY, BALL_RADIUS * scale
                    );
                    gradient.addColorStop(0, '#FFD700');
                    gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
                    
                    ctx.beginPath();
                    ctx.arc(targetX, targetY, BALL_RADIUS * scale, 0, Math.PI * 2);
                    ctx.fillStyle = gradient;
                    ctx.fill();
                    
                    if (scale > 3) {
                        clearInterval(settleAnim);
                        resolve(finalSlot);
                    }
                }, 50);
            } else {
                requestAnimationFrame(animate);
            }
        }
        
        animate();
    });
}

// Connect wallet
document.getElementById('connectWallet').addEventListener('click', async () => {
    try {
        if (typeof window.ethereum === 'undefined') {
            alert('Please install MetaMask or Rabby wallet!');
            return;
        }

        const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts'
        });
        
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        const chainIdDecimal = parseInt(chainId, 16);
        
        if (chainIdDecimal !== 5042002) {
            alert(
                'Wrong network!\n\n' +
                'Please switch to Arc Testnet and refresh the page.\n\n' +
                'Current network: ' + chainIdDecimal + '\n' +
                'Required: Arc Testnet (5042002)'
            );
            return;
        }

        userAddress = accounts[0];
        provider = new ethers.providers.Web3Provider(window.ethereum);
        signer = provider.getSigner();
        contract = new ethers.Contract(CONTRACT_ADDRESS, PLINKO_ABI, signer);
        
        const arcpTokenAddr = await contract.arcpToken();
        arcpContract = new ethers.Contract(arcpTokenAddr, ARCP_ABI, signer);

        document.getElementById('connectWallet').classList.add('hidden');
        document.getElementById('walletInfo').classList.remove('hidden');
        document.getElementById('walletAddress').textContent = 
            userAddress.substring(0, 6) + '...' + userAddress.substring(38);

        await updateBalance();
        await loadMultipliers();
        await loadContractBalance();
        await loadPlayerStats();

        drawBoard();

    } catch (error) {
        console.error('Connection error:', error);
        alert('Error connecting wallet: ' + error.message);
    }
});

// Update balance
async function updateBalance() {
    const usdcBalance = await provider.getBalance(userAddress);
    const usdcBalanceInEth = ethers.utils.formatEther(usdcBalance);
    
    const arcpBalance = await arcpContract.balanceOf(userAddress);
    const arcpBalanceInEth = ethers.utils.formatEther(arcpBalance);
    
    document.getElementById('walletBalance').innerHTML = 
        `${parseFloat(usdcBalanceInEth).toFixed(4)} USDC / ${parseFloat(arcpBalanceInEth).toFixed(4)} ARCP`;
}

// Load multipliers
async function loadMultipliers() {
    const multipliers = await contract.getMultipliers();
    const list = document.getElementById('multipliersList');
    list.innerHTML = '';
    
    multipliers.forEach((mult, index) => {
        const div = document.createElement('div');
        div.className = 'multiplier-item';
        div.textContent = `${index}: ${mult / 100}x`;
        list.appendChild(div);
    });
}

// Load contract balance
async function loadContractBalance() {
    const usdcBalance = await contract.getBalance();
    const usdcBalanceInEth = ethers.utils.formatEther(usdcBalance);
    
    const arcpBalance = await contract.getARCPBalance();
    const arcpBalanceInEth = ethers.utils.formatEther(arcpBalance);
    
    document.getElementById('contractBalance').innerHTML = 
        `${parseFloat(usdcBalanceInEth).toFixed(2)} USDC / ${parseFloat(arcpBalanceInEth).toFixed(2)} ARCP`;
}

// Load player stats
async function loadPlayerStats() {
    try {
        const stats = await contract.getPlayerStats(userAddress);
        const totalGames = stats[0].toNumber();
        const totalWagered = ethers.utils.formatEther(stats[1]);
        const totalWon = ethers.utils.formatEther(stats[2]);
        const biggestWin = ethers.utils.formatEther(stats[3]);
        
        const profit = parseFloat(totalWon) - parseFloat(totalWagered);
        
        document.getElementById('playerGames').textContent = totalGames;
        document.getElementById('playerWagered').textContent = parseFloat(totalWagered).toFixed(4);
        document.getElementById('playerWon').textContent = parseFloat(totalWon).toFixed(4);
        document.getElementById('playerBiggest').textContent = parseFloat(biggestWin).toFixed(4);
        document.getElementById('playerProfit').textContent = profit.toFixed(4);
        document.getElementById('playerProfit').style.color = profit >= 0 ? '#4CAF50' : '#FF6B6B';
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Play game
document.getElementById('playBtn').addEventListener('click', async () => {
    const betAmount = document.getElementById('betAmount').value;
    
    if (!contract) {
        alert('Please connect your wallet!');
        return;
    }

    if (betAmount < 0.001 || betAmount > 10) {
        alert('Bet must be between 0.001 and 10 USDC');
        return;
    }

    const playBtn = document.getElementById('playBtn');
    playBtn.disabled = true;
    playBtn.textContent = 'Playing...';

    try {
        const betWei = ethers.utils.parseEther(betAmount);
        const tx = await contract.play({ value: betWei });
        const receipt = await tx.wait();

        const event = receipt.events.find(e => e.event === 'GamePlayed');
        const slot = event.args.slot.toNumber();
        const payoutUSDC = ethers.utils.formatEther(event.args.payoutUSDC);
        const payoutARCP = ethers.utils.formatEther(event.args.payoutARCP);
        const seed = event.args.seed;
        const resultHash = event.args.resultHash;

        playBallDrop();
        await animateBall(slot);

        const isWin = parseFloat(payoutARCP) > parseFloat(betAmount);
        const isJackpot = slot === 7 || slot === 8;
        
        if (isWin) {
            playWinSound(isJackpot);
            showConfetti(isJackpot);
        }

        document.getElementById('lastWin').innerHTML = 
            `${parseFloat(payoutARCP).toFixed(4)} ARCP`;
        document.getElementById('lastSlot').textContent = slot;

        addToHistory(betAmount, payoutARCP, slot, seed, resultHash);

        await updateBalance();
        await loadContractBalance();
        await loadPlayerStats();

    } catch (error) {
        console.error('Game error:', error);
        alert('Error playing game: ' + error.message);
    } finally {
        playBtn.disabled = false;
        playBtn.textContent = 'Play';
    }
});

// Add to history
function addToHistory(bet, payout, slot, seed, hash) {
    const history = document.getElementById('gameHistory');
    const item = document.createElement('div');
    item.className = 'history-item';
    
    const isWin = parseFloat(payout) > parseFloat(bet);
    item.style.borderLeft = isWin ? '3px solid #4CAF50' : '3px solid #FF6B6B';
    
    item.innerHTML = `
        <div><strong>Slot ${slot}</strong></div>
        <div>Bet: ${parseFloat(bet).toFixed(4)} USDC</div>
        <div>Won: ${parseFloat(payout).toFixed(4)} ARCP</div>
        <div style="font-size: 10px; color: #888;">Seed: ${seed.substring(0, 10)}...</div>
    `;
    
    history.insertBefore(item, history.firstChild);
    
    if (history.children.length > 10) {
        history.removeChild(history.lastChild);
    }
}

// Autoplay
document.getElementById('autoplayBtn').addEventListener('click', async () => {
    if (!contract) {
        alert('Please connect your wallet!');
        return;
    }

    const count = parseInt(document.getElementById('autoplayCount').value);
    if (count < 1 || count > 100) {
        alert('Number of games must be between 1 and 100');
        return;
    }

    autoplayTotal = count;
    autoplayCount = 0;

    document.getElementById('autoplayBtn').classList.add('hidden');
    document.getElementById('stopAutoplayBtn').classList.remove('hidden');
    document.getElementById('playBtn').disabled = true;

    await runAutoplay();
});

document.getElementById('stopAutoplayBtn').addEventListener('click', () => {
    stopAutoplay();
});

async function runAutoplay() {
    if (autoplayCount >= autoplayTotal) {
        stopAutoplay();
        return;
    }

    const betAmount = document.getElementById('betAmount').value;
    
    try {
        autoplayCount++;
        document.getElementById('autoplayStatus').textContent = 
            `Game ${autoplayCount} of ${autoplayTotal}...`;

        const betWei = ethers.utils.parseEther(betAmount);
        const tx = await contract.play({ value: betWei });
        const receipt = await tx.wait();

        const event = receipt.events.find(e => e.event === 'GamePlayed');
        const slot = event.args.slot.toNumber();
        const payoutARCP = ethers.utils.formatEther(event.args.payoutARCP);

        await animateBall(slot);

        const isWin = parseFloat(payoutARCP) > parseFloat(betAmount);
        if (isWin) {
            playWinSound();
        }

        await updateBalance();
        await loadPlayerStats();

        setTimeout(() => runAutoplay(), 1000);

    } catch (error) {
        console.error('Autoplay error:', error);
        stopAutoplay();
        alert('Autoplay stopped: ' + error.message);
    }
}

function stopAutoplay() {
    document.getElementById('autoplayBtn').classList.remove('hidden');
    document.getElementById('stopAutoplayBtn').classList.add('hidden');
    document.getElementById('playBtn').disabled = false;
    document.getElementById('autoplayStatus').textContent = '';
    autoplayCount = 0;
    autoplayTotal = 0;
}

// Sound toggle
document.getElementById('soundToggle').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    document.getElementById('soundToggle').textContent = soundEnabled ? 'Sound On' : 'Sound Off';
});

// Initialize
drawBoard();
