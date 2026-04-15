// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract SimpleStorage {
    uint256 private value;

    event ValueChanged(uint256 newValue);

    function getValue() external view returns (uint256) {
        return value;
    }

    function setValue(uint256 _newValue) external {
        value = _newValue;
        emit ValueChanged(_newValue);
    }
}
