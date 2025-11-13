const { exec } = require("child_process");
const http = require("http");

const BACKEND_PORT = process.env.BACKEND_PORT || 5000;
const BACKEND_URL = `http://localhost:${BACKEND_PORT}`;

// Hàm kiểm tra backend có chạy chưa
function checkBackend(callback) {
  http.get(BACKEND_URL, (res) => {
    if (res.statusCode === 200) {
      console.log(`✅ Backend đang chạy ở ${BACKEND_URL}`);
      callback(true);
    } else {
      callback(false);
    }
  }).on("error", () => {
    callback(false);
  });
}

// Hàm start backend
function startBackend(callback) {
  console.log("🚀 Đang khởi động backend...");
  const backendProcess = exec("cd ../server && npm start");

  backendProcess.stdout.on("data", (data) => {
    process.stdout.write(data);
    if (data.includes("Server chạy tại")) {
      callback();
    }
  });

  backendProcess.stderr.on("data", (data) => {
    process.stderr.write(data);
  });
}

// Chạy kiểm tra và start frontend
checkBackend((isRunning) => {
  if (!isRunning) {
    startBackend(() => {
      console.log("✅ Backend đã chạy, khởi động frontend...");
      exec("vite", { cwd: __dirname, stdio: "inherit" });
    });
  } else {
    console.log("🚀 Khởi động frontend...");
    exec("vite", { cwd: __dirname, stdio: "inherit" });
  }
});