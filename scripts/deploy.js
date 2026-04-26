const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  // Read deployment data
  const deployDataPath = path.join(__dirname, "..", "deploy-data.json");
  let contractName = "Generated";

  if (fs.existsSync(deployDataPath)) {
    const deployData = JSON.parse(fs.readFileSync(deployDataPath, "utf-8"));
    contractName = deployData.contractName || "Generated";
  }

  console.log(`\n📦 Deploying contract: ${contractName}`);
  console.log("🔗 Network: localhost (Hardhat)\n");

  // Get the contract factory
  // The contract file is always Generated.sol, but the contract name may differ
  const Contract = await ethers.getContractFactory(contractName);

  // Deploy
  const contract = await Contract.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`✅ ${contractName} deployed to: ${address}`);

  // Call bulkInsert to populate data
  console.log("📝 Inserting CSV data via bulkInsert()...");
  const tx = await contract.bulkInsert();
  await tx.wait();

  // Verify data
  const count = await contract.getRecordCount();
  console.log(`✅ Inserted ${count.toString()} records successfully!`);
  console.log(`\n🎉 Deployment complete!`);
  console.log(`📍 Contract Address: ${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
