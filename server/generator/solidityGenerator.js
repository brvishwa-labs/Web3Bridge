/**
 * Generate a Solidity smart contract from parsed CSV schema.
 *
 * @param {{ contractName: string, columns: Array<{name: string, solidityType: string}>, rows: Array<Object> }} schema
 * @returns {string} Solidity source code
 */
function generateSolidity(schema) {
  const { contractName, columns, rows } = schema;

  const structFields = columns
    .map((col) => `        ${col.solidityType} ${col.name};`)
    .join("\n");

  const functionParams = columns
    .map((col) => `${col.solidityType} ${col.solidityType === "string" ? "memory" : ""} _${col.name}`)
    .map((p) => p.replace(/  +/g, " ").trim())
    .join(", ");

  const structAssignments = columns
    .map((col) => `                ${col.name}: _${col.name}`)
    .join(",\n");

  const bulkInsertCalls = rows
    .map((row) => {
      const args = columns
        .map((col) => {
          const val = row[col.originalName];
          if (col.solidityType === "uint256") {
            return val;
          }
          // Escape quotes in string values
          const escaped = val.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
          return `"${escaped}"`;
        })
        .join(", ");
      return `        addRecord(${args});`;
    })
    .join("\n");

  const eventParams = columns
    .map((col) => `${col.solidityType} ${col.name}`)
    .join(", ");

  const eventArgs = columns.map((col) => `newRecord.${col.name}`).join(", ");

  const getterReturns = columns
    .map((col) => col.solidityType === "string" ? "string memory" : col.solidityType)
    .join(", ");

  const getterReturnValues = columns
    .map((col) => `records[_index].${col.name}`)
    .join(", ");

  const solidity = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ${contractName}
 * @notice Auto-generated smart contract from CSV data by Web3Bridge
 * @dev This contract was automatically generated. Modify with care.
 */
contract ${contractName} {

    struct Record {
${structFields}
    }

    Record[] public records;

    event RecordAdded(uint256 indexed index, ${eventParams});

    /**
     * @notice Add a single record to the contract storage
     */
    function addRecord(${functionParams}) public {
        Record memory newRecord = Record({
${structAssignments}
        });
        records.push(newRecord);
        emit RecordAdded(records.length - 1, ${eventArgs});
    }

    /**
     * @notice Bulk insert all CSV data (called during deployment)
     */
    function bulkInsert() public {
${bulkInsertCalls}
    }

    /**
     * @notice Get a record by index
     * @param _index The index of the record to retrieve
     */
    function getRecord(uint256 _index) public view returns (${getterReturns}) {
        require(_index < records.length, "Index out of bounds");
        return (${getterReturnValues});
    }

    /**
     * @notice Get the total number of records
     */
    function getRecordCount() public view returns (uint256) {
        return records.length;
    }
}
`;

  return solidity;
}

module.exports = { generateSolidity };
