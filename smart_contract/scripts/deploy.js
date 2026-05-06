const hre = require("hardhat");

async function main() {
  console.log("Deploying CertificateVerification contract...");

  // Compile if not already compiled
  await hre.run("compile");

  // Get the ContractFactory
  const CertificateVerification = await hre.ethers.getContractFactory("CertificateVerification");
  
  // Deploy the contract
  const contract = await CertificateVerification.deploy();
  
  // Wait for it to be deployed
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`CertificateVerification deployed to: ${address}`);
  
  // We can write the address to a file so the backend can use it
  const fs = require('fs');
  const path = require('path');
  
  const addressInfo = {
      address: address,
      network: hre.network.name
  };
  
  fs.writeFileSync(
      path.join(__dirname, 'deployedAddress.json'),
      JSON.stringify(addressInfo, null, 2)
  );
  
  console.log("Deployed address saved to deployedAddress.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
