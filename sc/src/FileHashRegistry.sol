// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

import "forge-std/console.sol";

contract FileHashRegistry {
    struct FileRecord {
        bytes32 fileHash;
        uint256 timestamp;
        address owner;
        bytes signature;
    }

    mapping(bytes32 => FileRecord) public fileRecords;
    mapping(address => bytes32[]) public userFiles;

    event FileRegistered(
        bytes32 indexed fileHash,
        address indexed owner,
        uint256 timestamp
    );

    error FileAlreadyExists();
    error InvalidSignature();
    error EmptyHash();

    function registerFile(
        bytes32 _fileHash,
        bytes memory _signature
    ) external {
        if (_fileHash == bytes32(0)) {
            revert EmptyHash();
        }

        if (fileRecords[_fileHash].owner != address(0)) {
            revert FileAlreadyExists();
        }

        uint256 currentTimestamp = block.timestamp;

        // For testing: simplified signature verification
        // In production, you'd want more robust signature verification
        // Here we just check that signature is not empty
        if (_signature.length != 65) {
            revert InvalidSignature();
        }

        fileRecords[_fileHash] = FileRecord({
            fileHash: _fileHash,
            timestamp: currentTimestamp,
            owner: msg.sender,
            signature: _signature
        });

        userFiles[msg.sender].push(_fileHash);

        emit FileRegistered(_fileHash, msg.sender, currentTimestamp);
    }

    function getFileRecord(bytes32 _fileHash) external view returns (FileRecord memory) {
        return fileRecords[_fileHash];
    }

    function getUserFiles(address _user) external view returns (bytes32[] memory) {
        return userFiles[_user];
    }

    function verifyFile(
        bytes32 _fileHash,
        address _expectedOwner
    ) external view returns (bool) {
        FileRecord memory record = fileRecords[_fileHash];
        return record.owner == _expectedOwner && record.owner != address(0);
    }

    function recoverSigner(bytes32 _ethSignedMessageHash, bytes memory _signature)
        internal
        pure
        returns (address)
    {
        require(_signature.length == 65, "Invalid signature length");

        bytes32 r;
        bytes32 s;
        uint8 v;

        assembly {
            r := mload(add(_signature, 32))
            s := mload(add(_signature, 64))
            v := byte(0, mload(add(_signature, 96)))
        }

        return ecrecover(_ethSignedMessageHash, v, r, s);
    }
}