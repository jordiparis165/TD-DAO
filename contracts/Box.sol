// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract Box is Ownable {
    uint256 private _value;

    event ValueChanged(uint256 oldValue, uint256 newValue);

    constructor(uint256 initialValue, address initialOwner) Ownable(initialOwner) {
        _value = initialValue;
    }

    function store(uint256 newValue) external onlyOwner {
        uint256 oldValue = _value;
        _value = newValue;
        emit ValueChanged(oldValue, newValue);
    }

    function retrieve() external view returns (uint256) {
        return _value;
    }
}
