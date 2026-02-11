// user-database.js
// ระบบจัดการสมาชิก + เชื่อมต่อ Leaderboard

// 1. รายชื่อสมาชิกเริ่มต้น (Hardcoded)
const memberDatabase = [
    { username: "admin", password: "123", name: "ผู้ดูแลระบบ", role: "ตำนาน" },
    { username: "b2", password: "123", name: "B2 (Test)", role: "VIP" }, // User ของพี่
    { username: "somchai", password: "456", name: "สมชาย สายหนัง", role: "แฟนพันธุ์แท้" }
];

// 2. ดึงข้อมูลคนล็อกอินปัจจุบัน
function getCurrentUser() {
    const userStr = localStorage.getItem('activeUser');
    return userStr ? JSON.parse(userStr) : null;
}
window.getCurrentUser = getCurrentUser; // ทำให้เรียกใช้ได้ทุกหน้า

// 3. ฟังก์ชัน Login (อัปเกรดใหม่: รองรับทั้ง User เก่าและใหม่)
function loginUser(username, password) {
    const u = username.toLowerCase().trim();
    
    // A. เช็คจาก LocalStorage (สมาชิกที่สมัครใหม่)
    const localUserStr = localStorage.getItem('reg_user_' + u);
    if (localUserStr) {
        const localUser = JSON.parse(localUserStr);
        if (localUser.password === password) {
            localStorage.setItem('activeUser', JSON.stringify(localUser));
            return true;
        }
    }

    // B. เช็คจาก Database เริ่มต้น (Admin / B2)
    const staticUser = memberDatabase.find(user => user.username.toLowerCase() === u && user.password === password);
    if (staticUser) {
        // *** ทริคเด็ด: ถ้าล็อกอินผ่านตัวนี้ ให้ Save ลง LocalStorage ด้วย เพื่อให้ไปโผล่ใน Leaderboard ***
        if (!localStorage.getItem('reg_user_' + u)) {
            localStorage.setItem('reg_user_' + u, JSON.stringify(staticUser));
            // แถมเงินตั้งต้นให้นิดหน่อย
            localStorage.setItem(`coins_${u}`, "0");
            localStorage.setItem(`totalDep_${u}`, "0");
            localStorage.setItem(`role_${u}`, staticUser.role);
        }
        
        localStorage.setItem('activeUser', JSON.stringify(staticUser));
        return true;
    }

    return false; // หาไม่เจอสักที่
}
window.loginUser = loginUser;

// 4. Logout
function logoutUser() {
    // เล่นเสียงคลิกก่อนออก (ถ้ามีฟังก์ชัน playClick)
    if(typeof playClick === 'function') playClick();
    
    if(confirm('ต้องการออกจากระบบหรือไม่?')) {
        localStorage.removeItem('activeUser');
        window.location.href = 'login.html';
    }
}
window.logoutUser = logoutUser;

// 5. จัดการ Header (ปรับดีไซน์ให้เข้ากับหน้า Leaderboard)
function updateHeader() {
    const user = getCurrentUser();
    const headerArea = document.getElementById('user-header-area');

    if (!headerArea) return;

    if (user) {
        // ดึงข้อมูลล่าสุด (Real-time coins & role)
        const u = user.username || user.name;
        const cleanKey = u.toLowerCase().trim();
        
        const coins = localStorage.getItem(`coins_${cleanKey}`) || "0";
        const role = localStorage.getItem(`role_${cleanKey}`) || user.role || "ผู้ชมทั่วไป";
        const fullname = localStorage.getItem(`fullname_${cleanKey}`) || user.name;

        headerArea.innerHTML = `
            <div class="user-panel" style="display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.1); padding: 5px 15px; border-radius: 50px; backdrop-filter: blur(5px); border: 1px solid rgba(255,255,255,0.1);">
                
                <a href="favorites.html" title="รายการโปรด" style="text-decoration:none; display: flex; align-items: center;">
                    <span style="font-size: 18px; filter: drop-shadow(0 0 5px rgba(255,0,0,0.5));">❤️</span>
                </a>

                <div onclick="window.location.href='member-profile.html'" style="cursor: pointer; display: flex; flex-direction: column; align-items: flex-start; line-height: 1.2;">
                    <span style="color: #FFD700; font-weight: bold; font-size: 13px;">${fullname}</span>
                    <span style="font-size: 10px; color: #aaa;">🪙 ${parseInt(coins).toLocaleString()}</span>
                </div>

                <span style="background: #C0392B; color: white; padding: 2px 8px; border-radius: 4px; font-size: 9px; font-weight: 800; text-transform: uppercase;">
                    ${role}
                </span>

                <div style="width: 1px; height: 20px; background: rgba(255,255,255,0.2); margin: 0 5px;"></div>

                <span onclick="logoutUser()" style="color: #aaa; font-size: 11px; cursor: pointer; transition: 0.3s;" onmouseover="this.style.color='#fff'" onmouseout="this.style.color='#aaa'">
                    Logout
                </span>
            </div>
        `;
    } else {
        headerArea.innerHTML = `
            <a href="login.html" class="nav-item" style="color: #FFD700; font-weight: bold; text-decoration: none; padding: 6px 20px; border: 1px solid #FFD700; border-radius: 20px; font-size: 14px; transition: 0.3s; background: rgba(0,0,0,0.5);">
                เข้าสู่ระบบ
            </a>
        `;
    }
}
window.updateHeaderLoginStatus = updateHeader;

// สั่งรันทันทีเมื่อโหลดไฟล์ (เผื่อบางหน้าไม่ได้เรียก)
document.addEventListener('DOMContentLoaded', updateHeader);