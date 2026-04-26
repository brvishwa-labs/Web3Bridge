// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Users
 * @notice Auto-generated smart contract from CSV data by Web3Bridge
 * @dev This contract was automatically generated. Modify with care.
 */
contract Users {

    struct Record {
        uint256 id;
        string name;
        string email;
    }

    Record[] public records;

    event RecordAdded(uint256 indexed index, uint256 id, string name, string email);

    /**
     * @notice Add a single record to the contract storage
     */
    function addRecord(uint256 _id, string memory _name, string memory _email) public {
        Record memory newRecord = Record({
                id: _id,
                name: _name,
                email: _email
        });
        records.push(newRecord);
        emit RecordAdded(records.length - 1, newRecord.id, newRecord.name, newRecord.email);
    }

    /**
     * @notice Bulk insert all CSV data (called during deployment)
     */
    function bulkInsert() public {
        addRecord(1, "Alice", "alice@email.com");
        addRecord(2, "Bob", "bob@email.com");
        addRecord(3, "Charlie", "charlie@email.com");
    }

    /**
     * @notice Get a record by index
     * @param _index The index of the record to retrieve
     */
    function getRecord(uint256 _index) public view returns (uint256, string memory, string memory) {
        require(_index < records.length, "Index out of bounds");
        return (records[_index].id, records[_index].name, records[_index].email);
    }

    /**
     * @notice Get the total number of records
     */
    function getRecordCount() public view returns (uint256) {
        return records.length;
    }
}
