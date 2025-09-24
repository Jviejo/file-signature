// SPDX-License-Identifier: MIT
pragma solidity ^0.8.13;

import "forge-std/Script.sol";
import "../src/FileHashRegistry.sol";

contract DeployScript is Script {
    function run() external {
        vm.startBroadcast();

        FileHashRegistry registry = new FileHashRegistry();

        console.log("FileHashRegistry deployed at:", address(registry));

        vm.stopBroadcast();
    }
}