const { ethers } = require("hardhat");
const fs = require("fs").promises;
const path = require("path");

async function saveContractAddress(address) {
  const contractInfo = {
    address,
    network: "sepolia",
    timestamp: new Date().toISOString()
  };

  const contractInfoStr = JSON.stringify(contractInfo, null, 2);

  // Save for server
  await fs.writeFile(
    path.join(__dirname, "../server/blockchain.json"),
    contractInfoStr
  );

  // Save for client
  await fs.writeFile(
    path.join(__dirname, "../client/src/blockchain.json"),
    contractInfoStr
  );

  // Update .env file
  const envPath = path.join(__dirname, "../.env");
  let envContent = "";
  
  try {
    envContent = await fs.readFile(envPath, "utf8");
  } catch (error) {
    console.log("No .env file found, creating new one");
  }

  const addressRegex = /GRIEVANCE_CONTRACT_ADDRESS=.*/;
  const newAddressLine = `GRIEVANCE_CONTRACT_ADDRESS=${address}`;

  if (addressRegex.test(envContent)) {
    envContent = envContent.replace(addressRegex, newAddressLine);
  } else {
    envContent += `\n${newAddressLine}\n`;
  }

  await fs.writeFile(envPath, envContent);
}

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  const GrievanceSystem = await ethers.getContractFactory("GrievanceSystem");
  const grievanceSystem = await GrievanceSystem.deploy();

  console.log("Waiting for deployment...");
  await grievanceSystem.waitForDeployment();

  const deployedAddress = await grievanceSystem.getAddress();
  console.log("GrievanceSystem deployed to:", deployedAddress);

  // Save contract address to files
  await saveContractAddress(deployedAddress);
  console.log("Contract address saved to configuration files");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });