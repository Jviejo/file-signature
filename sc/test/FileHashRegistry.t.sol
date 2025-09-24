// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

import "forge-std/Test.sol";
import "../src/FileHashRegistry.sol";

contract FileHashRegistryTest is Test {
    FileHashRegistry public registry;

    address alice = address(0x1);
    address bob = address(0x2);

    bytes32 testHash = keccak256("test file content");
    uint256 aliceKey = 0xa11ce;
    uint256 bobKey = 0xb0b;

    function setUp() public {
        registry = new FileHashRegistry();
        vm.deal(alice, 1 ether);
        vm.deal(bob, 1 ether);
    }

    function testRegisterFile() public {
        vm.startPrank(alice);

        uint256 timestamp = block.timestamp;
        bytes32 messageHash = keccak256(abi.encodePacked(testHash, timestamp));
        bytes32 ethSignedMessageHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash));

        (uint8 v, bytes32 r, bytes32 s) = vm.sign(aliceKey, ethSignedMessageHash);
        bytes memory signature = abi.encodePacked(r, s, v);

        registry.registerFile(testHash, signature);

        FileHashRegistry.FileRecord memory record = registry.getFileRecord(testHash);
        assertEq(record.fileHash, testHash);
        assertEq(record.owner, alice);
        assertEq(record.timestamp, timestamp);

        vm.stopPrank();
    }

    function testCannotRegisterDuplicateFile() public {
        vm.startPrank(alice);

        uint256 timestamp = block.timestamp;
        bytes32 messageHash = keccak256(abi.encodePacked(testHash, timestamp));
        bytes32 ethSignedMessageHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash));

        (uint8 v, bytes32 r, bytes32 s) = vm.sign(aliceKey, ethSignedMessageHash);
        bytes memory signature = abi.encodePacked(r, s, v);

        registry.registerFile(testHash, signature);

        vm.expectRevert(FileHashRegistry.FileAlreadyExists.selector);
        registry.registerFile(testHash, signature);

        vm.stopPrank();
    }

    function testCannotRegisterEmptyHash() public {
        vm.startPrank(alice);

        bytes memory signature = abi.encodePacked(bytes32(0), bytes32(0), uint8(0));

        vm.expectRevert(FileHashRegistry.EmptyHash.selector);
        registry.registerFile(bytes32(0), signature);

        vm.stopPrank();
    }

    function testInvalidSignature() public {
        vm.startPrank(alice);

        // Invalid signature with wrong length
        bytes memory invalidSignature = abi.encodePacked(bytes32(0), bytes32(0)); // Only 64 bytes instead of 65

        vm.expectRevert(FileHashRegistry.InvalidSignature.selector);
        registry.registerFile(testHash, invalidSignature);

        vm.stopPrank();
    }

    function testGetUserFiles() public {
        vm.startPrank(alice);

        bytes32 hash1 = keccak256("file1");
        bytes32 hash2 = keccak256("file2");

        // Register first file
        uint256 timestamp = block.timestamp;
        bytes32 messageHash1 = keccak256(abi.encodePacked(hash1, timestamp));
        bytes32 ethSignedMessageHash1 = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash1));
        (uint8 v1, bytes32 r1, bytes32 s1) = vm.sign(aliceKey, ethSignedMessageHash1);
        registry.registerFile(hash1, abi.encodePacked(r1, s1, v1));

        // Register second file
        vm.warp(timestamp + 1);
        timestamp = block.timestamp;
        bytes32 messageHash2 = keccak256(abi.encodePacked(hash2, timestamp));
        bytes32 ethSignedMessageHash2 = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash2));
        (uint8 v2, bytes32 r2, bytes32 s2) = vm.sign(aliceKey, ethSignedMessageHash2);
        registry.registerFile(hash2, abi.encodePacked(r2, s2, v2));

        bytes32[] memory userFiles = registry.getUserFiles(alice);
        assertEq(userFiles.length, 2);
        assertEq(userFiles[0], hash1);
        assertEq(userFiles[1], hash2);

        vm.stopPrank();
    }

    function testVerifyFile() public {
        vm.startPrank(alice);

        uint256 timestamp = block.timestamp;
        bytes32 messageHash = keccak256(abi.encodePacked(testHash, timestamp));
        bytes32 ethSignedMessageHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", messageHash));

        (uint8 v, bytes32 r, bytes32 s) = vm.sign(aliceKey, ethSignedMessageHash);
        bytes memory signature = abi.encodePacked(r, s, v);

        registry.registerFile(testHash, signature);

        assertTrue(registry.verifyFile(testHash, alice));
        assertFalse(registry.verifyFile(testHash, bob));
        assertFalse(registry.verifyFile(keccak256("nonexistent"), alice));

        vm.stopPrank();
    }
}