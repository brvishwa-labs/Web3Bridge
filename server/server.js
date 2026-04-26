const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { exec, spawn } = require("child_process");

const { parseCSV } = require("./generator/csvParser");
const { generateSolidity } = require("./generator/solidityGenerator");

const app = express();
const PORT = 3001;
const ROOT_DIR = path.resolve(__dirname, "..");

// --- Middleware ---
app.use(cors());
app.use(express.json());

// Configure multer for CSV uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype === "text/csv" ||
      file.originalname.endsWith(".csv")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"), false);
    }
  },
});

// --- State ---
let hardhatProcess = null;
let hardhatReady = false;
let lastGeneratedSchema = null;

// --- Check if Hardhat node is already running ---
async function checkExistingNode() {
  try {
    const http = require("http");
    return new Promise((resolve) => {
      const req = http.request(
        { hostname: "127.0.0.1", port: 8545, method: "POST", timeout: 2000,
          headers: { "Content-Type": "application/json" } },
        (res) => { resolve(res.statusCode === 200); }
      );
      req.on("error", () => resolve(false));
      req.on("timeout", () => { req.destroy(); resolve(false); });
      req.write(JSON.stringify({ jsonrpc: "2.0", method: "eth_blockNumber", params: [], id: 1 }));
      req.end();
    });
  } catch { return false; }
}

// --- Hardhat Node Management ---
async function startHardhatNode() {
  // First check if a node is already running externally
  const alreadyRunning = await checkExistingNode();
  if (alreadyRunning) {
    hardhatReady = true;
    console.log("[Hardhat] ✅ Detected existing node on http://127.0.0.1:8545");
    return true;
  }

  return new Promise((resolve) => {
    if (hardhatProcess) {
      console.log("[Hardhat] Node already running");
      resolve(true);
      return;
    }

    console.log("[Hardhat] Starting local node...");
    hardhatProcess = spawn("npx", ["hardhat", "node"], {
      cwd: ROOT_DIR,
      shell: true,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let resolved = false;

    hardhatProcess.stdout.on("data", (data) => {
      const output = data.toString();
      if (!resolved && output.includes("Started HTTP")) {
        hardhatReady = true;
        resolved = true;
        console.log("[Hardhat] ✅ Node is ready on http://127.0.0.1:8545");
        resolve(true);
      }
    });

    hardhatProcess.stderr.on("data", (data) => {
      console.error("[Hardhat] stderr:", data.toString());
    });

    hardhatProcess.on("close", (code) => {
      console.log(`[Hardhat] Node exited with code ${code}`);
      hardhatProcess = null;
      hardhatReady = false;
      if (!resolved) {
        resolved = true;
        resolve(false);
      }
    });

    // Timeout after 30 seconds
    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        console.log("[Hardhat] Node start timed out, but may still be starting...");
        resolve(false);
      }
    }, 30000);
  });
}

// --- Helper to run shell commands ---
function runCommand(command, cwd) {
  return new Promise((resolve, reject) => {
    exec(command, { cwd, timeout: 60000 }, (error, stdout, stderr) => {
      resolve({
        success: !error,
        stdout: stdout || "",
        stderr: stderr || "",
        error: error ? error.message : null,
      });
    });
  });
}

// --- API Routes ---

/**
 * GET /api/status
 * Check if Hardhat node is running (live check)
 */
app.get("/api/status", async (req, res) => {
  const running = await checkExistingNode();
  hardhatReady = running;
  res.json({
    hardhatRunning: running,
    hasGeneratedContract: lastGeneratedSchema !== null,
  });
});

/**
 * POST /api/generate
 * Upload CSV → Parse → Generate Solidity → Return code
 */
app.post("/api/generate", upload.single("csvFile"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No CSV file uploaded" });
    }

    console.log(`[Generate] Processing: ${req.file.originalname}`);

    // 1. Parse CSV
    const schema = parseCSV(req.file.buffer, req.file.originalname);
    console.log(`[Generate] Parsed ${schema.rows.length} rows, ${schema.columns.length} columns`);
    console.log(`[Generate] Contract name: ${schema.contractName}`);

    // 2. Generate Solidity
    const solidityCode = generateSolidity(schema);

    // 3. Save to contracts directory
    const contractsDir = path.join(ROOT_DIR, "contracts");
    if (!fs.existsSync(contractsDir)) {
      fs.mkdirSync(contractsDir, { recursive: true });
    }

    const contractPath = path.join(contractsDir, "Generated.sol");
    fs.writeFileSync(contractPath, solidityCode);
    console.log(`[Generate] ✅ Contract saved to ${contractPath}`);

    // 4. Store schema for deployment
    lastGeneratedSchema = schema;

    res.json({
      success: true,
      contractName: schema.contractName,
      columns: schema.columns,
      rowCount: schema.rows.length,
      solidityCode,
      message: `Contract "${schema.contractName}" generated successfully with ${schema.rows.length} records.`,
    });
  } catch (err) {
    console.error("[Generate] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/deploy
 * Compile and deploy the generated contract
 */
app.post("/api/deploy", async (req, res) => {
  try {
    if (!lastGeneratedSchema) {
      return res.status(400).json({ error: "No contract has been generated yet. Upload a CSV first." });
    }

    // Live-check the Hardhat node
    const nodeRunning = await checkExistingNode();
    hardhatReady = nodeRunning;
    if (!nodeRunning) {
      return res.status(503).json({ error: "Hardhat node is not running. Please wait for it to start." });
    }

    const logs = [];
    const log = (msg) => {
      console.log(msg);
      logs.push(msg);
    };

    // 1. Clean old artifacts
    log("[Deploy] 🧹 Cleaning old artifacts...");
    await runCommand("npx hardhat clean", ROOT_DIR);

    // 2. Compile
    log("[Deploy] 🔨 Compiling contract...");
    const compileResult = await runCommand("npx hardhat compile", ROOT_DIR);

    if (!compileResult.success) {
      log(`[Deploy] ❌ Compilation failed: ${compileResult.stderr}`);
      return res.status(500).json({
        error: "Compilation failed",
        logs,
        details: compileResult.stderr,
      });
    }
    log("[Deploy] ✅ Compilation successful!");
    if (compileResult.stdout) {
      log(compileResult.stdout.trim());
    }

    // 3. Write deployment data to temp file (for deploy script)
    const deployData = {
      contractName: lastGeneratedSchema.contractName,
    };
    const deployDataPath = path.join(ROOT_DIR, "deploy-data.json");
    fs.writeFileSync(deployDataPath, JSON.stringify(deployData, null, 2));

    // 4. Deploy
    log("[Deploy] 🚀 Deploying to local Hardhat network...");
    const deployResult = await runCommand(
      "npx hardhat run scripts/deploy.js --network localhost",
      ROOT_DIR
    );

    if (!deployResult.success) {
      log(`[Deploy] ❌ Deployment failed: ${deployResult.stderr}`);
      return res.status(500).json({
        error: "Deployment failed",
        logs,
        details: deployResult.stderr,
      });
    }

    // Extract contract address from output
    const addressMatch = deployResult.stdout.match(/deployed to:\s*(0x[a-fA-F0-9]{40})/);
    const contractAddress = addressMatch ? addressMatch[1] : "Address not found in output";

    log(`[Deploy] ✅ Contract deployed successfully!`);
    log(`[Deploy] 📍 Address: ${contractAddress}`);
    if (deployResult.stdout) {
      log(deployResult.stdout.trim());
    }

    // Cleanup temp file
    if (fs.existsSync(deployDataPath)) {
      fs.unlinkSync(deployDataPath);
    }

    res.json({
      success: true,
      contractAddress,
      contractName: lastGeneratedSchema.contractName,
      logs,
      message: `Contract "${lastGeneratedSchema.contractName}" deployed at ${contractAddress}`,
    });
  } catch (err) {
    console.error("[Deploy] Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// --- Error handling ---
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  if (err) {
    return res.status(500).json({ error: err.message });
  }
  next();
});

// --- Start server ---
app.listen(PORT, async () => {
  console.log(`\n🌉 Web3Bridge Server running on http://localhost:${PORT}\n`);

  // Auto-start Hardhat node
  const started = await startHardhatNode();
  if (started) {
    console.log("[Server] Ready to accept requests!\n");
  } else {
    console.log("[Server] ⚠️  Hardhat node may not be ready. Try restarting.\n");
  }
});

// Cleanup on exit
process.on("SIGINT", () => {
  if (hardhatProcess) {
    hardhatProcess.kill();
  }
  process.exit();
});

process.on("SIGTERM", () => {
  if (hardhatProcess) {
    hardhatProcess.kill();
  }
  process.exit();
});
