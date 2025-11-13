// kill-port.js
const { exec } = require("child_process");

const port = process.env.PORT || 5000;

function killPort(port) {
  const platform = process.platform;

  let cmd = "";
  if (platform === "win32") {
    // Windows
    cmd = `for /f "tokens=5" %a in ('netstat -aon ^| find ":${port}" ^| find "LISTENING"') do taskkill /F /PID %a`;
  } else {
    // Linux / Mac
    cmd = `lsof -ti:${port} | xargs kill -9`;
  }

  exec(cmd, (err, stdout, stderr) => {
    if (err) {
      console.log(`⚠️ Không tìm thấy tiến trình nào chạy port ${port}`);
    } else {
      console.log(`✅ Đã giải phóng port ${port}`);
    }
  });
}

killPort(port);
