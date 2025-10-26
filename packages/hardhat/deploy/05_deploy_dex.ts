import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const deploySimpleDEX: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, get } = hre.deployments;

  // Get deployed token addresses
  // const myToken = await get("MyToken");
  // const simpleUSDC = await get("SimpleUSDC");

  console.log("Deploying SimpleDEX with:");
  console.log("  Token A (MyToken):", '0xCF49f7A40F47Cacda5CaD1E3e1D489ABF9eaBda4');
  console.log("  Token B (SimpleUSDC):", '0x84B8220C0318d7088208217DA0d41dcF3Ca6e94c');

  await deploy("SimpleDEX", {
    from: deployer,
    args: ['0xCF49f7A40F47Cacda5CaD1E3e1D489ABF9eaBda4', '0x84B8220C0318d7088208217DA0d41dcF3Ca6e94c'],
    log: true,
    autoMine: true,
  });
};

export default deploySimpleDEX;
deploySimpleDEX.tags = ["SimpleDEX"];
deploySimpleDEX.dependencies = ["MyToken", "SimpleUSDC"]; // Deploy tokens first
