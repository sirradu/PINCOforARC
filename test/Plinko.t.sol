// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import "forge-std/Test.sol";
import "../src/Plinko.sol";
import "../src/ARCPToken.sol";

contract PlinkoTest is Test {
    Plinko plinko;
    ARCPToken arcpToken;
    address owner = address(1);
    address player = address(2);
    
    function setUp() public {
        vm.deal(owner, 100 ether);
        vm.deal(player, 10 ether);
        
        // Деплоим токен ARCP
        vm.prank(owner);
        arcpToken = new ARCPToken(1000000); // 1 миллион токенов
        
        // Деплоим контракт Plinko
        vm.prank(owner);
        plinko = new Plinko(address(arcpToken));
        
        // Пополняем контракт USDC
        vm.prank(owner);
        plinko.deposit{value: 50 ether}();
        
        // Переводим токены ARCP в контракт для выплат
        vm.prank(owner);
        arcpToken.transfer(address(plinko), 100000 ether);
    }
    
    function testPlay() public {
        vm.prank(player);
        (uint256 slot, uint256 payoutUSDC, uint256 payoutARCP) = plinko.play{value: 1 ether}();
        
        assertTrue(slot < 16, "Slot should be 0-15");
        assertTrue(payoutARCP > 0, "ARCP payout should be positive");
        assertEq(payoutUSDC, payoutARCP, "USDC and ARCP payouts should match");
        
        // Проверяем что игрок получил токены ARCP
        assertTrue(arcpToken.balanceOf(player) == payoutARCP, "Player should receive ARCP tokens");
    }
    
    function testMinBet() public {
        vm.prank(player);
        vm.expectRevert("Bet too low");
        plinko.play{value: 0.05 ether}();
    }
    
    function testMaxBet() public {
        vm.prank(player);
        vm.expectRevert("Bet too high");
        plinko.play{value: 11 ether}();
    }
    
    function testOwnerWithdraw() public {
        uint256 balanceBefore = owner.balance;
        
        vm.prank(owner);
        plinko.withdraw(10 ether);
        
        assertEq(owner.balance, balanceBefore + 10 ether);
    }
    
    function testGetBalance() public view {
        uint256 balance = plinko.getBalance();
        assertEq(balance, 50 ether);
    }
    
    function testGetARCPBalance() public view {
        uint256 balance = plinko.getARCPBalance();
        assertEq(balance, 100000 ether);
    }
    
    function testInsufficientARCPBalance() public {
        // Выводим все токены ARCP из контракта
        vm.prank(owner);
        plinko.withdrawARCP(100000 ether);
        
        // Пытаемся играть без токенов ARCP
        vm.prank(player);
        vm.expectRevert("Insufficient ARCP balance");
        plinko.play{value: 1 ether}();
    }
}
