const { exec } = require("child_process");
const http = require("http");
const chalk = require("chalk");
const open = require("open");


const BACKEND_PORT = process.env.BACKEND_PORT || 5000;
const FRONTEND_PORT = process.env.FRONTEND_PORT || 5173;
const FRONTEND_CMD = "vite";
const BACKEND_DIR = "../server";

// Kill port
function killPort(port, callback) {
  console.log(chalk.yellow(`🔍 Kiểm tra và giải phóng port ${port}...`));
  exec(`for /f "tokens=5" %a in ('netstat -ano ^| findstr :${port} ^| findstr LISTENING') do taskkill /PID %a /F`, 
  (err) => {
    if (err) {
      console.log(chalk.gray(`⚠️ Không tìm thấy tiến trình nào chiếm port ${port}`));
    } else {
      console.log(chalk.green(`✅ Đã giải phóng port ${port}`));
    }
    callback();
  });
}

// Kiểm tra backend
function checkBackend(callback) {
  http.get(`http://localhost:${BACKEND_PORT}`, (res) => {
    if (res.statusCode === 200) {
      console.log(chalk.green(`✅ Backend đang chạy ở http://localhost:${BACKEND_PORT}`));
      callback(true);
    } else {
      callback(false);
    }
  }).on("error", () => {
    callback(false);
  });
}

// Start backend
function startBackend(callback) {
  console.log(chalk.blue("🚀 Đang khởi động backend..."));
  const backendProcess = exec(`cd ${BACKEND_DIR} && npm start`);

  backendProcess.stdout.on("data", (data) => {
    process.stdout.write(chalk.cyan(data));
    if (data.includes(`http://localhost:${BACKEND_PORT}`)) {
      console.log(chalk.green(`✅ Backend đã sẵn sàng!`));
      callback();
    }
  });

  backendProcess.stderr.on("data", (data) => {
    process.stderr.write(chalk.red(data));
  });
}

// Start frontend
function startFrontend() {
  console.log(chalk.magenta("🎯 Khởi động frontend..."));
  const fe = exec(FRONTEND_CMD, { cwd: __dirname, stdio: "inherit" });

  // Chờ 2 giây rồi mở trình duyệt
  setTimeout(() => {
    console.log(chalk.bgGreen.black(`🌐 Mở trình duyệt tại http://localhost:${FRONTEND_PORT}`));
    open(`http://localhost:${FRONTEND_PORT}`);
  }, 2000);
}

// Chạy toàn bộ
console.log(chalk.bgCyan.black("🌟 BẮT ĐẦU CHẠY DỰ ÁN 🌟"));
killPort(BACKEND_PORT, () => {
  checkBackend((isRunning) => {
    if (!isRunning) {
      startBackend(() => {
        startFrontend();
      });
    } else {
      startFrontend();
    }
  });
});
