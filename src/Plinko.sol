// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract Plinko {
    address public owner;
    address public arcpToken; // ARCP token address for payouts
    uint256 public minBet = 0.001 ether; // 0.001 USDC
    uint256 public maxBet = 10 ether;  // 10 USDC
    uint256 public houseEdge = 2; // 2%
    
    // Multipliers for 16 slots (in percentage of bet)
    uint256[16] public multipliers = [
        50,   // 0.5x
        80,   // 0.8x
        100,  // 1.0x
        120,  // 1.2x
        150,  // 1.5x
        200,  // 2.0x
        300,  // 3.0x
        500,  // 5.0x
        500,  // 5.0x
        300,  // 3.0x
        200,  // 2.0x
        150,  // 1.5x
        120,  // 1.2x
        100,  // 1.0x
        80,   // 0.8x
        50    // 0.5x
    ];
    
    // Player statistics
    struct PlayerStats {
        uint256 totalGames;
        uint256 totalWagered;
        uint256 totalWon;
        uint256 biggestWin;
        uint256 lastPlayTime;
    }
    
    mapping(address => PlayerStats) public playerStats;
    mapping(address => uint256) public playerSeeds; // Seed for Provably Fair
    
    event GamePlayed(
        address indexed player,
        uint256 betAmount,
        uint256 slot,
        uint256 payoutUSDC,
        uint256 payoutARCP,
        uint256 timestamp,
        bytes32 seed,
        bytes32 resultHash
    );
    
    event FundsDeposited(address indexed from, uint256 amount);
    event FundsWithdrawn(address indexed to, uint256 amount);
    event ARCPTokenSet(address indexed token);
    event SeedChanged(address indexed player, uint256 newSeed);
    
    constructor(address _arcpToken) {
        owner = msg.sender;
        arcpToken = _arcpToken;
    }
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }
    
    // Play Plinko (bet in USDC, payout in ARCP)
    function play() external payable returns (uint256 slot, uint256 payoutUSDC, uint256 payoutARCP) {
        require(msg.value >= minBet, "Bet too low");
        require(msg.value <= maxBet, "Bet too high");
        
        // Provably Fair: generate seed and hash
        bytes32 seed = keccak256(abi.encodePacked(
            block.timestamp,
            block.prevrandao,
            msg.sender,
            playerSeeds[msg.sender],
            address(this).balance
        ));
        
        // Generate random slot (0-15)
        slot = _generateRandomSlot(seed);
        
        // Calculate payout in USDC
        uint256 multiplier = multipliers[slot];
        payoutUSDC = (msg.value * multiplier * (100 - houseEdge)) / 10000;
        
        // Payout in ARCP = payout in USDC (1:1 for simplicity, can change rate)
        payoutARCP = payoutUSDC;
        
        // Check ARCP token balance
        require(
            IERC20(arcpToken).balanceOf(address(this)) >= payoutARCP,
            "Insufficient ARCP balance"
        );
        
        // Send payout in ARCP tokens
        if (payoutARCP > 0) {
            require(
                IERC20(arcpToken).transfer(msg.sender, payoutARCP),
                "ARCP transfer failed"
            );
        }
        
        // Update player statistics
        PlayerStats storage stats = playerStats[msg.sender];
        stats.totalGames++;
        stats.totalWagered += msg.value;
        stats.totalWon += payoutARCP;
        if (payoutARCP > stats.biggestWin) {
            stats.biggestWin = payoutARCP;
        }
        stats.lastPlayTime = block.timestamp;
        
        // Update player seed for next game
        playerSeeds[msg.sender]++;
        
        // Hash result for verification
        bytes32 resultHash = keccak256(abi.encodePacked(seed, slot, payoutARCP));
        
        emit GamePlayed(msg.sender, msg.value, slot, payoutUSDC, payoutARCP, block.timestamp, seed, resultHash);
        
        return (slot, payoutUSDC, payoutARCP);
    }
    
    // Generate random slot with seed
    function _generateRandomSlot(bytes32 seed) private pure returns (uint256) {
        uint256 random = uint256(seed);
        return random % 16;
    }
    
    // Set player seed (for Provably Fair)
    function setPlayerSeed(uint256 seed) external {
        playerSeeds[msg.sender] = seed;
        emit SeedChanged(msg.sender, seed);
    }
    
    // Get player statistics
    function getPlayerStats(address player) external view returns (
        uint256 totalGames,
        uint256 totalWagered,
        uint256 totalWon,
        uint256 biggestWin,
        uint256 lastPlayTime
    ) {
        PlayerStats memory stats = playerStats[player];
        return (
            stats.totalGames,
            stats.totalWagered,
            stats.totalWon,
            stats.biggestWin,
            stats.lastPlayTime
        );
    }
    
    // Verify game result
    function verifyGame(
        bytes32 seed,
        uint256 slot,
        uint256 payout
    ) external pure returns (bool) {
        bytes32 resultHash = keccak256(abi.encodePacked(seed, slot, payout));
        uint256 calculatedSlot = uint256(seed) % 16;
        return calculatedSlot == slot;
    }
    
    // Deposit funds to contract (owner only)
    function deposit() external payable onlyOwner {
        emit FundsDeposited(msg.sender, msg.value);
    }
    
    // Withdraw funds (owner only)
    function withdraw(uint256 amount) external onlyOwner {
        require(address(this).balance >= amount, "Insufficient balance");
        payable(owner).transfer(amount);
        emit FundsWithdrawn(owner, amount);
    }
    
    // Update multipliers
    function setMultipliers(uint256[16] memory _multipliers) external onlyOwner {
        multipliers = _multipliers;
    }
    
    // Update bet limits
    function setBetLimits(uint256 _minBet, uint256 _maxBet) external onlyOwner {
        minBet = _minBet;
        maxBet = _maxBet;
    }
    
    // Get contract USDC balance
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    // Get ARCP token balance
    function getARCPBalance() external view returns (uint256) {
        return IERC20(arcpToken).balanceOf(address(this));
    }
    
    // Get all multipliers
    function getMultipliers() external view returns (uint256[16] memory) {
        return multipliers;
    }
    
    // Set ARCP token address (owner only)
    function setARCPToken(address _arcpToken) external onlyOwner {
        arcpToken = _arcpToken;
        emit ARCPTokenSet(_arcpToken);
    }
    
    // Withdraw ARCP tokens (owner only)
    function withdrawARCP(uint256 amount) external onlyOwner {
        require(
            IERC20(arcpToken).transfer(owner, amount),
            "ARCP transfer failed"
        );
    }
    
    receive() external payable {
        emit FundsDeposited(msg.sender, msg.value);
    }
}
