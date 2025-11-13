const bcrypt = require('bcryptjs');

async function hashPass(pass) {
  const hash = await bcrypt.hash(pass, 10);
  console.log('Hash cho password "' + pass + '" là: ' + hash);
}

hashPass('admin123');  // Tạo hash cho admin
hashPass('user123');   // Tạo hash cho user