// ************************************************************
// 1. ระบบจัดการเสียง (Sound Manager)
// ************************************************************

const audio_click = new Audio('sounds/click.mp3'); 
const audio_heart = new Audio('sounds/heart.wav'); 

audio_click.volume = 0.5;
audio_heart.volume = 0.5;

function playClick() {
    audio_click.currentTime = 0;
    audio_click.play().catch(e => {});
}
window.playClick = playClick;

function playHover() {
    const hoverSound = audio_click.cloneNode();
    hoverSound.volume = 0.2; 
    hoverSound.play().catch(e => {});
}
window.playHover = playHover;

function playHeart() {
    audio_heart.currentTime = 0;
    audio_heart.play().catch(e => {});
}
window.playHeart = playHeart;

function goToDetails(id) {
    playClick();
    setTimeout(() => {
        window.location.href = `movie-details.html?id=${id}`;
    }, 200);
}
window.goToDetails = goToDetails;


// ************************************************************
// 2. ระบบตรวจสอบสถานะบัญชี (Security Check)
// ************************************************************

function checkBanStatus() {
    const userStr = localStorage.getItem('activeUser');
    if (userStr) {
        const user = JSON.parse(userStr);
        // ดึงข้อมูลล่าสุดจากฐานข้อมูลจริง
        const allMembers = JSON.parse(localStorage.getItem('all_members_list')) || [];
        const currentUserData = allMembers.find(m => m.username === user.username);

        // ถ้าพบข้อมูลและสถานะคือ isBanned = true
        if (currentUserData && currentUserData.isBanned === true) {
            alert("⛔ บัญชีของคุณถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบ");
            localStorage.removeItem('activeUser'); // ล้าง Session
            window.location.href = 'login.html';   // ดีดกลับหน้า Login
        }
    }
}

// ************************************************************
// 3. ระบบจัดการสมาชิก (User System)
// ************************************************************

function getCurrentUser() {
    const userStr = localStorage.getItem('activeUser');
    return userStr ? JSON.parse(userStr) : null;
}
window.getCurrentUser = getCurrentUser;

function logoutUser() {
    playClick();
    if(confirm('ต้องการออกจากระบบหรือไม่?')) {
        localStorage.removeItem('activeUser');
        window.location.href = 'index.html';
    }
}
window.logoutUser = logoutUser;


// ************************************************************
// 4. ระบบ Header & UI (แสดงข้อมูลผู้ใช้และเหรียญ)
// ************************************************************

function updateHeader() {
    const userArea = document.getElementById('user-header-area');
    if (!userArea) return; 

    const user = getCurrentUser();

    if (user) {
        // ใช้ username เป็น key หลัก (แปลงเป็นตัวพิมพ์เล็กเสมอ)
        const uKey = (user.username || user.name).toLowerCase().trim();
        
        // ดึงข้อมูลเหรียญและยศ
        const coins = localStorage.getItem(`coins_${uKey}`) || user.coins || "0";
        const role = user.role || "สมาชิกทั่วไป";
        const displayName = user.name || user.username;

        userArea.innerHTML = `
            <div class="user-panel" style="display:flex; align-items:center; gap:10px; background:rgba(255,255,255,0.1); padding:5px 15px; border-radius:50px; border:1px solid rgba(255,255,255,0.2);">
                <div class="user-name-label" onclick="window.location.href='member-profile.html'" style="cursor:pointer; color:#FFD700; font-weight:bold; font-size:14px;">
                    👤 ${displayName} <span style="font-size:11px; color:#f1c40f; margin-left:5px;">(${Number(coins).toLocaleString()} 🪙)</span>
                </div>
                <a href="favorites.html" class="fav-link-icon" onmouseover="playHover()" onclick="playClick()" style="text-decoration:none; font-size:12px; display:flex; align-items:center; justify-content:center; width:28px; height:28px; background:linear-gradient(135deg, #ff4b2b, #ff416c); color:white; border-radius:50%;">❤️</a>
                
                <div class="logout-link" onclick="logoutUser()" onmouseover="playHover()" style="cursor:pointer; color:rgba(255,255,255,0.6); font-size:11px; margin-left:8px; border-left:1px solid rgba(255,255,255,0.2); padding-left:10px;">Logout</div>
            </div>
        `;
    } else {
        userArea.innerHTML = `
            <a href="login.html" class="nav-item" onmouseover="playHover()" onclick="playClick()" style="color:#F5C518; font-weight:bold; border:1px solid #F5C518; padding:6px 20px; border-radius:50px; text-decoration:none; transition:0.3s;">เข้าสู่ระบบ</a>
        `;
    }
}
window.updateHeaderLoginStatus = updateHeader;


// ************************************************************
// 5. ระบบรายการโปรด (Favorites System)
// ************************************************************

function toggleFavorite(id, title, img) {
    const user = getCurrentUser();
    if (!user) {
        // ใช้ Custom Modal แทน Alert ธรรมดา (ถ้ามี) หรือ Alert ปกติ
        if(typeof showModal === 'function') {
            showModal('🔒', 'แจ้งเตือน', 'กรุณาเข้าสู่ระบบก่อนบันทึกรายการโปรด');
        } else {
            alert('กรุณาเข้าสู่ระบบก่อนครับ');
            window.location.href = 'login.html';
        }
        return;
    }

    const uKey = (user.username || user.name).toLowerCase().trim();
    const favKey = `fav_${uKey}`;
    
    // ดึงรายการโปรดปัจจุบัน
    let favorites = JSON.parse(localStorage.getItem(favKey)) || [];
    const existingIndex = favorites.findIndex(m => m.id === id);

    if (existingIndex > -1) {
        // ถ้ามีอยู่แล้ว -> ลบออก
        playClick();
        favorites.splice(existingIndex, 1);
        if(typeof showModal === 'function') showModal('🗑️', 'ลบแล้ว', `ลบ "${title}" ออกจากรายการโปรด`);
    } else {
        // ถ้ายังไม่มี -> เพิ่มเข้าไป
        playHeart();
        favorites.push({ id, title, img: img || 'img/default.jpg' });
        if(typeof showModal === 'function') showModal('❤️', 'บันทึกแล้ว', `เพิ่ม "${title}" ลงรายการโปรดเรียบร้อย`);
    }
    
    // บันทึกกลับลง LocalStorage
    localStorage.setItem(favKey, JSON.stringify(favorites));
    
    // อัปเดต UI ถ้าอยู่ในหน้า Favorites
    if (typeof displayFavorites === 'function') {
        displayFavorites();
    }
}
window.toggleFavorite = toggleFavorite;


// ************************************************************
// 6. Global Init (เริ่มทำงานเมื่อโหลดหน้าเว็บ)
// ************************************************************

document.addEventListener('DOMContentLoaded', () => {
    // 1. ตรวจสอบสถานะการแบนทันที
    checkBanStatus();

    // 2. อัปเดต Header (แสดงชื่อ/เหรียญ)
    updateHeader();
    
    // 3. แสดงจำนวนสมาชิกทั้งหมด (ถ้ามี Element นี้)
    const countEl = document.getElementById('member-count');
    if(countEl) {
        const members = JSON.parse(localStorage.getItem('all_members_list')) || [];
        countEl.innerText = members.length;
    }

    // 4. ปลดล็อกเสียง (Audio Context)
    document.body.addEventListener('click', function() {
        if(audio_click.paused) {
            // audio_click.play().then(() => audio_click.pause()).catch(e=>{});
        }
    }, { once: true });
});