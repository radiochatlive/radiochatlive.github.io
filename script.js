const ALLOWED_HOSTS = [
  "flat-breeze-5f84.nioniosgounaris.workers.dev",
  "radiochatlive.github.io"
];

(function enforceAllowedEnvironment() {
  const proto = window.location.protocol;
  const host = (window.location.hostname || "").toLowerCase();
  const isAllowed =
    (proto === "https:" || proto === "http:") &&
    ALLOWED_HOSTS.includes(host);

  if (!isAllowed) {
    window.stop?.();
    document.documentElement.innerHTML = "";
    throw new Error("Blocked environment");
  }
})();

function isAuthenticatedSession() {
  return Boolean(currentUser && currentUid && currentSessionId);
}

const SUPABASE_URL = "https://hfnzcltouedgzcsykszq.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhmbnpjbHRvdWVkZ3pjc3lrc3pxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxNDg4MzksImV4cCI6MjA5ODcyNDgzOX0.YzzRX-XIRF40iMpA3GXXUvvUrahtTE7Ru6DCrn4ktFA";
const AUTH_FUNCTION_URL = SUPABASE_URL + "/functions/v1/auth-check";
const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  global: {
    headers: {
      "x-session-id": localStorage.getItem("chat_device_unique_id") || "",
    },
  },
});
var currentUser = "";
var currentUid = "";
var currentSessionId = "";
var onlineUsers = {};
var userAvatars = {};
var isAdmin = false;
var currentPrivateChat = null;
var currentPrivateChatName = null;
var bannedUsersList = [];
var pendingBanUsername = null;
var isPlayerOpen = false;
var isPlayerLoaded = false;
var isAvatarUploading = false;
var connectTime = 0;
var unreadPrivateMessages = {};
var pendingTrackData = null;
var channel = null;
var privateChannel = null;
var banChannel = null;
var presenceChannel = null;
var userVideoPerm = true;
var localPeer = null;
var currentCall = null;
var localStream = null;
var peerReady = false;
var isUserBusy = false;
var activeCallPartnerUid = null;
if (!localStorage.getItem("chat_device_unique_id")) {
  var fixedId =
    "device_" + Math.random().toString(36).substr(2, 9) + "_" + Date.now();
  localStorage.setItem("chat_device_unique_id", fixedId);
}
currentSessionId = localStorage.getItem("chat_device_unique_id");

function scrollMessagesToBottom(delayMs) {
  var container = document.getElementById("msgContainer");
  if (!container) return;

  var doScroll = function () {
    container.scrollTop = container.scrollHeight;
  };

  requestAnimationFrame(doScroll);
  setTimeout(doScroll, delayMs || 150);
  setTimeout(doScroll, 500);
}

function showLoginError(_0x5f3502) {
  var _0x1ad745 = document.getElementById("err");
  var _0x580cc3 = document.getElementById("loginBox");
  _0x1ad745.innerHTML = "<span>" + _0x5f3502 + "</span>";
  _0x1ad745.style.display = "flex";
  _0x580cc3.classList.remove("shake");
  void _0x580cc3.offsetWidth;
  _0x580cc3.classList.add("shake");
  setTimeout(function () {
    _0x580cc3.classList.remove("shake");
  }, 500);
}
async function callAuthFunction(_0x22e21d) {
  var _0x152c0d = {
    "Content-Type": "application/json",
    apikey: SUPABASE_ANON_KEY,
  };
  _0x152c0d.Authorization = "Bearer " + SUPABASE_ANON_KEY;
  const _0x2024c0 = await fetch(AUTH_FUNCTION_URL, {
    method: "POST",
    headers: _0x152c0d,
    body: JSON.stringify(_0x22e21d),
  });
  const _0x5060fa = await _0x2024c0.json();
  if (!_0x2024c0.ok || !_0x5060fa.ok)
    throw new Error(_0x5060fa.error || "Σφάλμα επαλήθευσης.");
  return _0x5060fa;
}
function togglePlayer() {
  if (isPlayerOpen) closePlayer();
  else openPlayer();
}
function openPlayer() {
  if (!isPlayerLoaded) {
    document.getElementById("playerIframe").src = "player/player.html";
    isPlayerLoaded = true;
  }
  document.getElementById("playerPanel").classList.add("show");
  isPlayerOpen = true;
  document.getElementById("radioBtn").classList.add("playing");
  setTimeout(function () {
    var _0x5ab083 = document.getElementById("playerIframe");
    if (_0x5ab083 && _0x5ab083.contentWindow) {
      var _0x2cf35c = {};
      _0x2cf35c.type = "PLAYER_VISIBLE";
      _0x2cf35c.visible = true;
      _0x5ab083.contentWindow.postMessage(_0x2cf35c, "*");
    }
  }, 50);
}
function closePlayer() {
  document.getElementById("playerPanel").classList.remove("show");
  isPlayerOpen = false;
  if (isPlayerLoaded)
    document.getElementById("radioBtn").classList.remove("playing");
  var _0x4882a1 = document.getElementById("playerIframe");
  if (_0x4882a1 && _0x4882a1.contentWindow) {
    var _0x364718 = {};
    _0x364718.type = "PLAYER_VISIBLE";
    _0x364718.visible = false;
    _0x4882a1.contentWindow.postMessage(_0x364718, "*");
  }
}
function disconnectPlayer() {
  document.getElementById("playerPanel").classList.remove("show");
  document.getElementById("playerIframe").src = "";
  isPlayerOpen = false;
  isPlayerLoaded = false;
  document.getElementById("radioBtn").classList.remove("playing");
}
function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("sidebarOverlay").classList.toggle("show");
}
function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("show");
}
var notificationSound = new Audio("minima.mp3");
var joinSound = new Audio("mpike.mp3");
var recentJoinNotices = {};
var soundVolume = 1;
var _0x6ebd13 = {};
_0x6ebd13.volume = 1;
_0x6ebd13.icon = "🔊";
var _0x525310 = {
  volume: 0.3,
  icon: "🔉",
};
var _0x1d84bd = {
  volume: 0,
  icon: "🔇",
};
var soundStates = [_0x6ebd13, _0x525310, _0x1d84bd];
var currentSoundState = 0;
function loadSoundSettings() {
  var _0x3ff240 = localStorage.getItem("chat_sound_volume");
  if (_0x3ff240 !== null) {
    currentSoundState = parseInt(_0x3ff240);
    soundVolume = soundStates[currentSoundState].volume;
    notificationSound.volume = soundVolume;
    joinSound.volume = soundVolume;
    updateSoundButton();
  }
}
function updateSoundButton() {
  document.getElementById("soundBtn").textContent =
    soundStates[currentSoundState].icon;
}
function toggleSound() {
  currentSoundState = (currentSoundState + 1) % soundStates.length;
  soundVolume = soundStates[currentSoundState].volume;
  notificationSound.volume = soundVolume;
  joinSound.volume = soundVolume;
  localStorage.setItem("chat_sound_volume", currentSoundState);
  updateSoundButton();
}
function playNotificationSound() {
  if (soundVolume > 0) {
    notificationSound.currentTime = 0;
    notificationSound.play().catch(function (_0x91480c) {});
  }
}
function playJoinSound() {
  if (soundVolume > 0) {
    joinSound.volume = soundVolume;
    joinSound.currentTime = 0;
    joinSound.play().catch(function () {});
  }
}
function showJoinNotice(username, uid, playSoundForOthers, isSelf) {
  var container = document.getElementById("msgContainer");
  if (!container || !username) return;

  var key = String(uid || username).toLowerCase();
  var now = Date.now();
  if (recentJoinNotices[key] && now - recentJoinNotices[key] < 5000) return;
  recentJoinNotices[key] = now;

  if (playSoundForOthers) playJoinSound();
  if (currentPrivateChat) return;

  var notice = document.createElement("div");
  notice.className = "join-notice";
  notice.textContent = isSelf
    ? "Καλώς ήρθες στην εκπομπή μας! " + username + ",Μουσική, παρέα και chat σε μία συχνότητα."
    : "Μπήκε στο chat - " + username;
  container.appendChild(notice);

  scrollMessagesToBottom(80);

  setTimeout(function () {
    if (notice.parentNode === container) container.removeChild(notice);
  }, 20000);
}
var _0x2c6e99 = {};
_0x2c6e99.smileys = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🥸", "🥳", "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "😖", "😫", "😩", "🥺", "😭", "😤", "😠", "😡", "🤬", "😳", "🥶", "😨", "😰", "😥", "😓", "🤗", "🤔", "🤫", "😶", "😐", "😑", "😬", "🙄", "😯", "😧", "😮", "😲", "😴", "🤤", "😵", "🤐", "🥴", "🤮", "🤧", "😷", "🤒", "🤕", "🤑", "🤠", "😈", "👿", "💩", "💀", "☠️", "👽", "🤖", "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾", "🙈", "🙉", "🙊",
];
_0x2c6e99.animals = [
  "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🙈", "🙉", "🙊", "🐔", "🐧", "🐦", "🐤", "🐣", "🦆", "🦅", "🦇", "🐺", "🦄", "🐝", "🦋", "🐌", "🐞", "🦟", "🦗", "🕷️", "🦂", "🐢", "🐍", "🦎", "🦖", "🦕", "🐙", "🦑", "🦐", "🦞", "🦀", "🐡", "🐠", "🐟", "🐬", "🐳", "🐋", "🦈", "🐊", "🐅", "🐆", "🦓", "🦍", "🦧", "🐘", "🦛", "🦏", "🐪", "🐫", "🦒", "🦘", "🐃", "🐏", "🐑", "🦙", "🐐", "🦌", "🐕", "🐩", "🦮", "🐈", "🐓", "🦃", "🦚", "🦜", "🦢", "🦩", "🕊️", "🐇", "🦝", "🦨", "🦡", "🦦", "🦥", "🐁", "🐀", "🐿️", "🦔", "🐾", "🐉", "🐲",
];
_0x2c6e99.food = [
  "🍏", "🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍈", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍅", "🍆", "🥑", "🥦", "🥬", "🥒", "🌶️", "🫑", "🌽", "🥕", "🫒", "🧄", "🧅", "🥔", "🥖", "🍞", "🥨", "🧀", "🥚", "🍳", "🧈", "🥞", "🧇", "🥓", "🌭", "🍔", "🍟", "🍕", "🫓", "🥙", "🌮", "🌯", "🫔", "🥗", "🥘", "🫕", "🥫", "🍝", "🍜", "🍲", "🍛", "🍣", "🍱", "🥟", "🍙", "🍘", "🥮", "🍢", "🍡", "🍧", "🍨", "🍦", "🥧", "🧁", "🍰", "🎂", "🍮", "🍭", "🍬", "🍫", "🍿", "🍩", "🍪", "🌰", "🥜", "🍯", "🥛", "🫗", "🍼", "🫖", "☕", "🍵", "🧃", "🥤", "🧋", "🍶", "🍺", "🍻", "🥂", "🍷", "🥃", "🍸", "🍹", "🧉", "🍾", "🧊", "🥄", "🍴", "🍽️", "🥣", "🥡", "🥢", "🧂",
];
_0x2c6e99.activities = [
  "⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏", "🎱", "🪀", "🏓", "🏸", "🏒", "🏑", "🥍", "🏏", "🪃", "🥅", "⛳", "🪁", "🏹", "🎣", "🤿", "🥊", "🥋", "🎽", "🛹", "🛼", "🛷", "🥌", "🎿", "🏂", "🪂", "🏋️", "🤼", "🤸", "⛹️", "🤺", "🤾", "🏌️", "🏇", "🧘", "🏄", "🏊", "🤽", "🚣", "🧗", "🚵", "🚴", "🏆", "🥇", "🥈", "🥉", "🏅", "🎖️", "🏵️", "🎗️", "🎫", "🎟️", "🎪", "🤹", "🎭", "🩰", "🎨", "🎬", "🎤", "🎧", "🎼", "🎹", "🥁", "🪘", "🎷", "🎺", "🪗", "🎸", "🪕", "🎻", "🎲", "♟️", "🎯", "🎳", "🎮", "🎰", "🧩",
];
_0x2c6e99.travel = [
  "🚗", "🚕", "🚙", "🚌", "🚎", "🏎️", "🚓", "🚑", "🚒", "🚐", "🛻", "🚚", "🚛", "🚜", "🏍️", "🛵", "🚲", "🛴", "🚨", "🚔", "🚍", "🚖", "🚘", "🚡", "🚠", "🚟", "🚃", "🚋", "🚞", "🚝", "🚄", "🚇", "🚆", "🚉", "✈️", "🛫", "🛬", "🛩️", "💺", "🛰️", "🚀", "🛸", "🚁", "🛶", "⛵", "🚤", "🛥️", "🛳️", "⛴️", "🚢", "⚓", "🪝", "⛽", "🚧", "🚦", "🚥", "🗺️", "🗿", "🗽", "🗼", "🏰", "🏯", "🏟️", "🎡", "🎢", "🎠", "⛲", "⛱️", "🏖️", "🏝️", "🏜️", "🌋", "⛰️", "🏔️", "🗻", "🏕️", "⛺", "🛖", "🏠", "🏡", "🏘️", "🏚️", "🏗️", "🏭", "🏢", "🏬", "🏣", "🏤", "🏥", "🏦", "🏨", "🏪", "🏫", "🏩", "💒", "🏛️", "⛪", "🕌", "🕍", "🛕", "🕋", "⛩️", "🛤️", "🛣️", "🗾", "🎑", "🏞️", "🌅", "🌄", "🌠", "🎇", "🎆", "🌇", "🌆", "🏙️", "🌃", "🌌", "🌉", "🌁",
];
_0x2c6e99.objects = [
  "⌚", "📱", "📲", "💻", "⌨️", "🖥️", "🖨️", "🖱️", "🖲️", "🕹️", "🗜️", "💽", "💾", "💿", "📀", "📼", "📷", "📸", "📹", "🎥", "📽️", "🎞️", "📞", "☎️", "📟", "📠", "📺", "📻", "🎙️", "🎚️", "🎛️", "🧭", "⏱️", "⏲️", "⏰", "🕰️", "⌛", "⏳", "📡", "🔋", "🔌", "💡", "🔦", "🕯️", "🪔", "🧯", "🛢️", "💸", "💵", "💴", "💶", "💷", "🪙", "💰", "💳", "💎", "⚖️", "🪜", "🧰", "🪛", "🔧", "🔨", "⚒️", "🛠️", "⛏️", "🪚", "🔩", "⚙️", "🪤", "🧱", "⛓️", "🧲", "🔫", "💣", "🧨", "🪓", "🔪", "🗡️", "⚔️", "🛡️", "🚬", "⚰️", "🪦", "⚱️", "🏺", "🔮", "📿", "🧿", "💈", "⚗️", "🔭", "🔬", "🕳️", "🩹", "🩺", "💊", "💉", "🩸", "🧬", "🦠", "🧫", "🧪", "🌡️", "🧹", "🪠", "🧺", "🧻", "🚽", "🚰", "🚿", "🛁", "🛀", "🧼", "🪥", "🪒", "🧽", "🪣", "🧴", "🛎️", "🔑", "🗝️", "🚪", "🪑", "🛋️", "🛏️", "🛌", "🧸", "🪆", "🖼️", "🪞", "🪟", "🛍️", "🛒", "🎁", "🎈", "🎏", "🎀", "🪄", "🪅", "🎊", "🎉", "🎎", "🏮", "🎐", "🧧", "✉️", "📩", "📨", "📧", "💌", "📥", "📤", "📦", "🏷️", "🪧", "📪", "📫", "📬", "📭", "📮", "📯", "📜", "📃", "📄", "📑", "🧾", "📊", "📈", "📉", "🗒️", "🗓️", "📆", "📅", "🗑️", "📇", "🗃️", "🗳️", "🗄️", "📋", "📁", "📂", "🗂️", "🗞️", "📰", "📓", "📔", "📒", "📕", "📗", "📘", "📙", "📚", "📖", "🔖", "🧷", "🔗", "📎", "🖇️", "📐", "📏", "🧮", "📌", "📍", "✂️", "🖊️", "🖋️", "✒️", "🖌️", "🖍️", "📝", "✏️", "🔍", "🔎", "🔏", "🔐", "🔒", "🔓",
];
_0x2c6e99.symbols = [
  "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟", "☮️", "✝️", "☪️", "🕉️", "☸️", "✡️", "🔯", "🕎", "☯️", "☦️", "🛐", "⛎", "♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓", "🆔", "⚛️", "🉑", "☢️", "☣️", "📴", "📳", "🈶", "🈚", "🈸", "🈺", "🈷️", "✴️", "🆚", "💮", "🉐", "㊙️", "㊗️", "🈴", "🈵", "🈹", "🈲", "🅰️", "🅱️", "🆎", "🆑", "🅾️", "🆘", "❌", "⭕", "🛑", "⛔", "📛", "🚫", "💯", "💢", "♨️", "🚷", "🚯", "🚳", "🚱", "🔞", "📵", "🚭", "❗", "❕", "❓", "❔", "‼️", "⁉️", "🔅", "🔆", "〽️", "⚠️", "🚸", "🔱", "⚜️", "🔰", "♻️", "✅", "🈯", "💹", "❇️", "✳️", "❎", "🌐", "💠", "Ⓜ️", "🌀", "💤", "🏧", "🚾", "♿", "🅿️", "🛗", "🈳", "🈂️", "🛂", "🛃", "🛄", "🛅", "🚹", "🚺", "🚼", "⚧️", "🚻", "🚮", "🎦", "📶", "🈁", "🔣", "ℹ️", "🔤", "🔡", "🔠", "🆖", "🆗", "🆙", "🆒", "🆕", "🆓", "0️⃣", "1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟", "🔢", "#️⃣", "*️⃣", "⏏️", "▶️", "⏸️", "⏯️", "⏹️", "⏺️", "⏭️", "⏮️", "⏩", "⏪", "⏫", "⏬", "◀️", "🔼", "🔽", "➡️", "⬅️", "⬆️", "⬇️", "↗️", "↘️", "↙️", "↖️", "↕️", "↔️", "↪️", "↩️", "⤴️", "⤵️", "🔀", "🔁", "🔂", "🔄", "🔃", "🎵", "🎶", "➕", "➖", "➗", "✖️", "♾️", "💲", "💱", "™️", "©️", "®️", "👁️‍🗨️", "🔚", "🔙", "🔛", "🔝", "🔜", "〰️", "➰", "➿", "✔️", "☑️", "🔘", "🔴", "🟠", "🟡", "🟢", "🔵", "🟣", "⚫", "⚪", "🟤", "🔺", "🔻", "🔸", "🔹", "🔶", "🔷", "🔳", "🔲", "▪️", "▫️", "◾", "◽", "◼️", "◻️", "🟥", "🟧", "🟨", "🟩", "🟦", "🟪", "⬛", "⬜", "🟫", "🔈", "🔇", "🔉", "🔊", "🔔", "🔕", "📣", "📢", "👁️‍🗨️", "💬", "💭", "🗯️", "♠️", "♣️", "♥️", "♦️", "🃏", "🎴", "🀄", "🕐", "🕑", "🕒", "🕓", "🕔", "🕕", "🕖", "🕗", "🕘", "🕙", "🕚", "🕛",
];
var emojiCategories = _0x2c6e99;
Object.keys(emojiCategories).forEach(function (_0x55794d) {
  var _0x189797 = document.getElementById(_0x55794d);
  if (!_0x189797) return;
  emojiCategories[_0x55794d].forEach(function (_0x293657) {
    var _0x3c3a10 = document.createElement("span");
    _0x3c3a10.className = "emoji";
    _0x3c3a10.textContent = _0x293657;
    _0x3c3a10.onclick = function () {
      document.getElementById("msgInput").value += _0x293657;
      document.getElementById("msgInput").focus();
    };
    _0x189797.appendChild(_0x3c3a10);
  });
});
document.querySelectorAll(".emoji-tab").forEach(function (_0x4c3500) {
  _0x4c3500.addEventListener("click", function () {
    document.querySelectorAll(".emoji-tab").forEach(function (_0x4cf8ee) {
      _0x4cf8ee.classList.remove("active");
    });
    document.querySelectorAll(".emoji-category").forEach(function (_0xe2b00d) {
      _0xe2b00d.classList.remove("active");
    });
    this.classList.add("active");
    document.getElementById(this.dataset.category).classList.add("active");
  });
});
function toggleBgControls() {
  document.getElementById("bgControlsPanel").classList.toggle("show");
  document.getElementById("bannedPanel").classList.remove("show");
  document.getElementById("videoPermPanel").classList.remove("show");
  document.getElementById("privatePermPanel").classList.remove("show");
  document.getElementById("emojiPanel").classList.remove("show");
}
function updateBackground() {
  var _0x497913 = document.getElementById("bgPositionX").value;
  var _0x23a7a2 = document.getElementById("bgBrightness").value;
  var _0x2e7353 = document.getElementById("bgBlur").value;
  var _0x3e8640 = document.getElementById("bgOverlay").value;
  document.getElementById("bgContainer").style.backgroundPosition =
    _0x497913 + "% center";
  document.getElementById("bgContainer").style.filter =
    "brightness(" + _0x23a7a2 + "%) blur(" + _0x2e7353 + "px)";
  document.querySelector(".bg-overlay").style.background =
    "rgba(15, 15, 30, " + _0x3e8640 / 100 + ")";
  document.getElementById("posValue").textContent = _0x497913 + "%";
  document.getElementById("brightValue").textContent = _0x23a7a2 + "%";
  document.getElementById("blurValue").textContent = _0x2e7353 + "px";
  document.getElementById("overlayValue").textContent = _0x3e8640 + "%";
  var _0x8ccad3 = {
    posX: _0x497913,
    brightness: _0x23a7a2,
    blur: _0x2e7353,
  };
  _0x8ccad3.overlay = _0x3e8640;
  localStorage.setItem("bg_settings", JSON.stringify(_0x8ccad3));
}
function loadBgSettings() {
  var _0x2b310d = localStorage.getItem("bg_settings");
  if (_0x2b310d) {
    var _0x2a283c = JSON.parse(_0x2b310d);
    document.getElementById("bgPositionX").value = _0x2a283c.posX || 50;
    document.getElementById("bgBrightness").value = _0x2a283c.brightness || 100;
    document.getElementById("bgBlur").value = _0x2a283c.blur || 0;
    document.getElementById("bgOverlay").value = _0x2a283c.overlay || 70;
    updateBackground();
  }
}
async function uploadToImgur(_0x153311) {
  var _0x4fa345 = new FormData();
  _0x4fa345.append("image", _0x153311);
  var _0x5f546a = await fetch("https://api.imgur.com/3/image", {
    method: "POST",
    headers: {
      Authorization: "Client-ID 546c25a59c58ad7",
    },
    body: _0x4fa345,
  });
  var _0xa9abc7 = await _0x5f546a.json();
  if (_0xa9abc7.success) {
    var _0x2fbf58 = {};
    _0x2fbf58.link = _0xa9abc7.data.link;
    _0x2fbf58.deletehash = _0xa9abc7.data.deletehash;
    return _0x2fbf58;
  } else throw new Error("Αποτυχία ανεβάσματος");
}
async function checkIfBanned(_0x371960) {
  try {
    var _0x264509 = await client
      .from("banned_users")
      .select("username")
      .eq("username", _0x371960.toLowerCase())
      .maybeSingle();
    return !!_0x264509.data;
  } catch (_0x4ec862) {
    return false;
  }
}
async function banUser(_0x1ee98b) {
  pendingBanUsername = _0x1ee98b;
  document.getElementById("banTypeText").textContent =
    'Θέλεις να μπανάρεις τον "' + _0x1ee98b + '";';
  document.getElementById("banTypeOverlay").classList.add("show");
}
async function confirmBan() {
  if (!pendingBanUsername) return;
  document.getElementById("banTypeOverlay").classList.remove("show");
  var _0x5c7868 = pendingBanUsername;
  pendingBanUsername = null;
  var _0x516cd2 = await client.from("banned_users").insert([
    {
      username: _0x5c7868.toLowerCase(),
      banned_by: currentUser,
    },
  ]);
  if (_0x516cd2.error) {
    alert("Σφάλμα: " + _0x516cd2.error.message);
    return;
  }
  alert("🚫 Banned!");
  loadBannedUsers();
}
function cancelBan() {
  pendingBanUsername = null;
  document.getElementById("banTypeOverlay").classList.remove("show");
}
async function unbanUser(_0x16b246) {
  if (!confirm("Αφαίρεση ban;")) return;
  try {
    var _0x5184a0 = await client
      .from("banned_users")
      .delete()
      .eq("username", _0x16b246.toLowerCase());
    if (_0x5184a0.error) {
      alert("Σφάλμα: " + _0x5184a0.error.message);
      return;
    }
    alert("✅ Αφαιρέθηκε!");
    loadBannedUsers();
    renderBannedUsersPanel();
  } catch (_0x5e9b69) {
    alert("Σφάλμα: " + _0x5e9b69.message);
  }
}
async function loadBannedUsers() {
  try {
    var _0x350f68 = await client.from("banned_users").select("*");
    if (_0x350f68.error) {
      alert("Σφάλμα λίστας ban: " + _0x350f68.error.message);
      bannedUsersList = [];
      return;
    }
    bannedUsersList = _0x350f68.data || [];
    bannedUsersList.sort(function (_0x11ebab, _0x52d4ef) {
      return String(_0x52d4ef.banned_at || "").localeCompare(
        String(_0x11ebab.banned_at || ""),
      );
    });
  } catch (_0x41092a) {
    bannedUsersList = [];
  }
}
function renderBannedUsersPanel() {
  var _0xff7fcd = document.getElementById("bannedUsersList");
  _0xff7fcd.innerHTML = "";
  if (bannedUsersList.length === 0) {
    _0xff7fcd.innerHTML = '<div class="no-banned">Δεν υπάρχουν banned </div>';
    return;
  }
  bannedUsersList.forEach(function (_0x597bc6) {
    var _0x2116b2 = document.createElement("div");
    _0x2116b2.className = "banned-user-item";
    var _0x42a8e9 = new Date(_0x597bc6.banned_at).toLocaleString("el");
    _0x2116b2.innerHTML =
      '<div class="banned-user-info"><div class="banned-user-name">' +
      escapeHtml(_0x597bc6.username) +
      '</div><div class="banned-user-time">' +
      _0x42a8e9 +
      '</div></div><button class="unban-btn" onclick="unbanUser(\'' +
      escapeHtml(_0x597bc6.username).replace(/'/g, "\\'") +
      "')\">Unban</button>";
    _0xff7fcd.appendChild(_0x2116b2);
  });
}
function toggleBannedPanel() {
  var _0x185dfa = document.getElementById("bannedPanel");
  _0x185dfa.classList.toggle("show");
  document.getElementById("bgControlsPanel").classList.remove("show");
  document.getElementById("videoPermPanel").classList.remove("show");
  document.getElementById("privatePermPanel").classList.remove("show");
  document.getElementById("emojiPanel").classList.remove("show");
  if (_0x185dfa.classList.contains("show"))
    loadBannedUsers().then(function () {
      renderBannedUsersPanel();
    });
}
function toggleVideoPermPanel() {
  var _0x127a4b = document.getElementById("videoPermPanel");
  _0x127a4b.classList.toggle("show");
  document.getElementById("bgControlsPanel").classList.remove("show");
  document.getElementById("bannedPanel").classList.remove("show");
  document.getElementById("privatePermPanel").classList.remove("show");
  document.getElementById("emojiPanel").classList.remove("show");
  if (_0x127a4b.classList.contains("show")) loadVideoPermissions();
}
async function loadVideoPermissions() {
  var _0x37dc87 = document.getElementById("videoPermUsersList");
  _0x37dc87.innerHTML = '<div class="no-perm-users">Φόρτωση...</div>';
  try {
    var _0x2ecb60 = {};
    _0x2ecb60.ascending = true;
    var _0x2c40e4 = await client
      .from("registered_users")
      .select("username, can_video_call")
      .order("username", _0x2ecb60);
    _0x37dc87.innerHTML = "";
    if (_0x2c40e4.data && _0x2c40e4.data.length > 0)
      _0x2c40e4.data.forEach(function (_0x52fa3e) {
        var _0x49118c = document.createElement("div");
        _0x49118c.className = "perm-user-item";
        var _0xf7eaeb = _0x52fa3e.can_video_call;
        var _0x1c75c4 =
          _0xf7eaeb === true || _0xf7eaeb === "true" || _0xf7eaeb === "True";
        _0x49118c.innerHTML =
          '<div class="perm-user-info"><div class="perm-user-name">' +
          escapeHtml(_0x52fa3e.username) +
          "</div></div>" +
          '<label class="toggle-switch">' +
          '<input type="checkbox" ' +
          (_0x1c75c4 ? "checked" : "") +
          " onclick=\"updateVideoPermission('" +
          escapeHtml(_0x52fa3e.username).replace(/'/g, "\\'") +
          "', this.checked)\">" +
          '<span class="slider"></span>' +
          "</label>";
        _0x37dc87.appendChild(_0x49118c);
      });
    else
      _0x37dc87.innerHTML =
        '<div class="no-perm-users">Δεν βρέθηκαν χρήστες</div>';
  } catch (_0x53461a) {
    _0x37dc87.innerHTML = '<div class="no-perm-users">Σφάλμα φόρτωσης</div>';
  }
}
async function updateVideoPermission(_0x58d2a4, _0x24a638) {
  try {
    var _0x3eb4bf = _0x24a638 ? "true" : "false";
    var _0x402b87 = {};
    _0x402b87.can_video_call = _0x3eb4bf;
    var { data: _0x3850b3, error: _0x4813f7 } = await client
      .from("registered_users")
      .update(_0x402b87)
      .eq("username", _0x58d2a4.toLowerCase());
    if (_0x4813f7) alert("❌ ΣΦΑΛΜΑ:\n" + _0x4813f7.message);
  } catch (_0x47b687) {
    alert("❌ ΣΦΑΛΜΑ: " + _0x47b687.message);
  }
}
function togglePrivatePermPanel() {
  var _0x47e477 = document.getElementById("privatePermPanel");
  _0x47e477.classList.toggle("show");
  document.getElementById("bgControlsPanel").classList.remove("show");
  document.getElementById("bannedPanel").classList.remove("show");
  document.getElementById("videoPermPanel").classList.remove("show");
  document.getElementById("emojiPanel").classList.remove("show");
  if (_0x47e477.classList.contains("show")) loadPrivatePermissions();
}
async function loadPrivatePermissions() {
  var _0x41b08d = document.getElementById("privatePermUsersList");
  _0x41b08d.innerHTML = '<div class="no-perm-users">Φόρτωση...</div>';
  try {
    var _0x1a08f7 = {};
    _0x1a08f7.ascending = true;
    var _0x5afd1c = await client
      .from("registered_users")
      .select("username, can_private_chat")
      .order("username", _0x1a08f7);
    _0x41b08d.innerHTML = "";
    if (_0x5afd1c.data && _0x5afd1c.data.length > 0)
      _0x5afd1c.data.forEach(function (_0x2ac618) {
        var _0x1726e1 = document.createElement("div");
        _0x1726e1.className = "perm-user-item";
        var _0x11ffa6 = _0x2ac618.can_private_chat;
        var _0x3a310b =
          _0x11ffa6 === true || _0x11ffa6 === "true" || _0x11ffa6 === "True";
        _0x1726e1.innerHTML =
          '<div class="perm-user-info"><div class="perm-user-name">' +
          escapeHtml(_0x2ac618.username) +
          "</div></div>" +
          '<label class="toggle-switch">' +
          '<input type="checkbox" ' +
          (_0x3a310b ? "checked" : "") +
          " onclick=\"updatePrivatePermission('" +
          escapeHtml(_0x2ac618.username).replace(/'/g, "\\'") +
          "', this.checked)\">" +
          '<span class="slider"></span>' +
          "</label>";
        _0x41b08d.appendChild(_0x1726e1);
      });
    else
      _0x41b08d.innerHTML =
        '<div class="no-perm-users">Δεν βρέθηκαν χρήστες</div>';
  } catch (_0x2a1e68) {
    _0x41b08d.innerHTML = '<div class="no-perm-users">Σφάλμα φόρτωσης</div>';
  }
}
async function updatePrivatePermission(_0x28ad51, _0x150747) {
  try {
    var _0x3acdbc = _0x150747 ? "true" : "false";
    var _0x41635c = {};
    _0x41635c.can_private_chat = _0x3acdbc;
    var { data: _0x2877d9, error: _0x39e8c1 } = await client
      .from("registered_users")
      .update(_0x41635c)
      .eq("username", _0x28ad51.toLowerCase());
    if (_0x39e8c1) alert("❌ ΣΦΑΛΜΑ:\n" + _0x39e8c1.message);
  } catch (_0x221aab) {
    alert("❌ ΣΦΑΛΜΑ: " + _0x221aab.message);
  }
}
function handleBannedWhileOnline() {
  document.getElementById("banNotifOverlay").classList.add("show");
  setTimeout(async function () {
    try {
      await client
        .from("active_sessions")
        .delete()
        .eq("username", currentUser.toLowerCase());
      if (presenceChannel)
        try {
          await presenceChannel.untrack();
        } catch (_0x2d1a28) {}
      if (channel)
        try {
          await channel.unsubscribe();
        } catch (_0xbf9c2) {}
      if (privateChannel)
        try {
          await privateChannel.unsubscribe();
        } catch (_0x5443dc) {}
      if (banChannel)
        try {
          await banChannel.unsubscribe();
        } catch (_0x33a232) {}
      localStorage.removeItem("chat_uid");
      localStorage.removeItem("chat_username");
      localStorage.removeItem("chat_password");
      currentUser = "";
      currentUid = "";
      isAdmin = false;
      document.getElementById("chatApp").style.display = "none";
      document.getElementById("banNotifOverlay").classList.remove("show");
      document.getElementById("loginDiv").style.display = "flex";
    } catch (_0x5aa21e) {}
  }, 3000);
}
function subscribeToBans() {
  banChannel = client
    .channel("banned-users-channel")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "banned_users",
      },
      function (_0x1f8fea) {
        if (_0x1f8fea.new.username.toLowerCase() === currentUser.toLowerCase())
          handleBannedWhileOnline();
      },
    )
    .on(
      "postgres_changes",
      {
        event: "DELETE",
        schema: "public",
        table: "banned_users",
      },
      async function () {
        if (
          isAdmin &&
          document.getElementById("bannedPanel").classList.contains("show")
        ) {
          await loadBannedUsers();
          renderBannedUsersPanel();
        }
      },
    )
    .subscribe();
}
async function handleAvatarUpload(_0x665822) {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    _0x665822.target.value = "";
    return;
  }
  var _0x13f09d = _0x665822.target.files[0];
  if (!_0x13f09d) return;
  if (isAvatarUploading) {
    alert("⏳ Περιμένετε!");
    _0x665822.target.value = "";
    return;
  }
  if (_0x13f09d.size > 5242880) {
    alert("Max 5MB!");
    _0x665822.target.value = "";
    return;
  }
  isAvatarUploading = true;
  try {
    var _0x327c7b = await uploadToImgur(_0x13f09d);
    var _0x51397b = _0x327c7b.link;
    var _0x3c28a6 = currentUser.toLowerCase();
    await client.from("user_avatars").delete().eq("username", _0x3c28a6);
    var _0x33a548 = {
      username: _0x3c28a6,
      avatar_url: _0x51397b,
    };
    var _0x2722d6 = await client.from("user_avatars").insert([_0x33a548]);
    if (_0x2722d6.error) throw _0x2722d6.error;
    userAvatars[currentUid] = _0x51397b;
    localStorage.setItem("user_avatar_" + currentUid, _0x51397b);
    localStorage.setItem("avatar_by_name_" + _0x3c28a6, _0x51397b);
    var _0x265d75 = {};
    _0x265d75.uid = currentUid;
    _0x265d75.username = currentUser;
    _0x265d75.avatar = _0x51397b;
    pendingTrackData = _0x265d75;
    if (presenceChannel)
      try {
        await presenceChannel.track(pendingTrackData);
      } catch (_0x230c99) {}
    updateUserList();
    alert("✅ Η φωτογραφία σου ενημερώθηκε επιτυχώς!");
  } catch (_0x217f37) {
    alert("Σφάλμα: " + _0x217f37.message);
  } finally {
    isAvatarUploading = false;
    _0x665822.target.value = "";
  }
}
window.addEventListener("load", async function () {
  loadBgSettings();
  loadSoundSettings();
  setupPresenceInitial();
  var _0x121c04 = localStorage.getItem("chat_username");
  var _0x2c7cb0 = localStorage.getItem("chat_password");
  if (_0x121c04 && _0x2c7cb0) {
    document.getElementById("userIn").value = _0x121c04;
    document.getElementById("passIn").value = _0x2c7cb0;
    setTimeout(function () {
      goChat(true);
    }, 300);
  }
});
function escapeHtml(_0x4a3894) {
  var _0x206e24 = document.createElement("div");
  _0x206e24.textContent = _0x4a3894;
  return _0x206e24.innerHTML.replace(/'/g, "&#39;").replace(/"/g, "&quot;");
}
function linkify(_0x38e6a8) {
  var _0x446f18 = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;
  return _0x38e6a8.replace(_0x446f18, function (_0x7046bd) {
    var _0x30a733 = _0x7046bd.startsWith("http")
      ? _0x7046bd
      : "https://" + _0x7046bd;
    return (
      '<a href="' +
      _0x30a733 +
      '" target="_blank" style="color:#60a5fa;text-decoration:underline;word-break:break-all;">' +
      _0x7046bd +
      "</a>"
    );
  });
}
function getAvatarHtml(_0x201362, _0x3442a2) {
  var _0x5a7ab9 =
    userAvatars[_0x3442a2] ||
    localStorage.getItem("user_avatar_" + _0x3442a2) ||
    localStorage.getItem("avatar_by_name_" + _0x201362.toLowerCase());
  var _0x1cced3 = _0x201362.toLowerCase() === "sakis";
  var _0x19c5ca = _0x1cced3 ? "msg-avatar admin-avatar" : "msg-avatar";
  if (_0x5a7ab9)
    return (
      '<div class="' +
      _0x19c5ca +
      '"><img src="' +
      _0x5a7ab9 +
      '" alt=""></div>'
    );
  return (
    '<div class="' +
    _0x19c5ca +
    '">' +
    _0x201362.charAt(0).toUpperCase() +
    "</div>"
  );
}
async function loadMessages() {
  var _0x5a8541 = document.getElementById("msgContainer");
  _0x5a8541.innerHTML = "";
  try {
    var _0x2edd5d = {};
    _0x2edd5d.ascending = true;
    var _0x44ae55 = await client
      .from("messages")
      .select("*")
      .order("timestamp", _0x2edd5d)
      .limit(100);
    if (_0x44ae55.data) {
      _0x44ae55.data.forEach(function (_0x4f2d3a) {
        addMessageToUI(_0x4f2d3a, false);
      });
      scrollMessagesToBottom(150);
    }
  } catch (_0x47a743) {}
}
async function loadPrivateMessages(_0x5eb152, _0x3e9e33) {
  var _0x5e0c4e = document.getElementById("msgContainer");
  _0x5e0c4e.innerHTML = "";
  try {
    var _0x10d851 = {};
    _0x10d851.ascending = true;
    var _0xbf6df3 = await client
      .from("private_messages")
      .select("*")
      .or("sender.eq." + currentUid + ",receiver.eq." + currentUid)
      .order("timestamp", _0x10d851)
      .limit(200);
    if (_0xbf6df3.data) {
      var _0x27488d = _0xbf6df3.data.filter(function (_0x370398) {
        return (
          (_0x370398.sender === currentUid &&
            _0x370398.receiver === _0x5eb152) ||
          (_0x370398.sender === _0x5eb152 && _0x370398.receiver === currentUid)
        );
      });
      _0x27488d.forEach(function (_0x575c5c) {
        addMessageToUI(_0x575c5c, true);
      });
      scrollMessagesToBottom(150);
      var _0x3a53ea = _0x27488d
        .filter(function (_0x195838) {
          return _0x195838.receiver === currentUid && !_0x195838.is_read;
        })
        .map(function (_0x122e37) {
          return _0x122e37.id;
        });
      if (_0x3a53ea.length > 0) {
        var _0x5555ad = {};
        _0x5555ad.is_read = true;
        await client
          .from("private_messages")
          .update(_0x5555ad)
          .in("id", _0x3a53ea);
        updateUnreadBadge();
      }
    }
  } catch (_0x4b9d67) {}
}
function addMessageToUI(_0x4f197d, _0x24bb0b) {
  var _0x45378b = document.getElementById("msgContainer");
  var _0x17a176 = _0x4f197d.id;
  if (_0x17a176) {
    var _0x5e4c0b = _0x45378b.querySelector(
      '.msg[data-msg-id="' + _0x17a176 + '"]',
    );
    if (_0x5e4c0b) return;
  }
  var _0x1a4413 = _0x4f197d.message || "";
  if (
    _0x1a4413 === "[📞 CALL_REJECTED]" ||
    _0x1a4413 === "[📞 CALL_CANCELLED]" ||
    _0x1a4413 === "[📞 CALL_BUSY]"
  )
    return;
  var _0x576570 = document.createElement("div");
  var _0x116b13 = _0x4f197d.username || _0x4f197d.sender_name || "Άγνωστος";
  var _0x597de1 = _0x4f197d.sender || _0x4f197d.user_id || "unknown";
  var _0x22f985 = _0x4f197d.text || _0x4f197d.message || "";
  var _0x68b471 = _0x4f197d.image || null;
  var _0x23b8d1 = _0x4f197d.image_deletehash || null;
  var _0x69b0a0 = _0x597de1 === currentUid;
  _0x576570.className =
    "msg" + (_0x69b0a0 ? " own" : "") + (_0x24bb0b ? " private" : "");
  if (_0x17a176) _0x576570.setAttribute("data-msg-id", _0x17a176);
  var _0xd7a297 = getAvatarHtml(_0x116b13, _0x597de1);
  var _0x34da81 = new Date(_0x4f197d.timestamp || Date.now());
  var _0x4e2bf6 = new Date();
  var _0x31f10b = _0x34da81.toDateString() === _0x4e2bf6.toDateString();
  var _0x5cdd91 = {};
  _0x5cdd91.hour = "2-digit";
  _0x5cdd91.minute = "2-digit";
  var _0xaa5aeb = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  var _0x3d7039 = _0x31f10b
    ? _0x34da81.toLocaleTimeString("el", _0x5cdd91)
    : _0x34da81.toLocaleString("el", _0xaa5aeb);
  var _0x513c20 = "";
  if (_0x68b471 && isAdmin && _0x23b8d1 && _0x17a176)
    _0x513c20 =
      '<button class="delete-image-btn" data-msg-id="' +
      _0x17a176 +
      '" data-deletehash="' +
      _0x23b8d1 +
      '" data-private="' +
      _0x24bb0b +
      '">🗑️ Διαγραφή</button>';
  var _0x4120d4 = "";
  if (_0x68b471)
    _0x4120d4 =
      '<div class="text"><img src="' +
      _0x68b471 +
      '" style="max-width:150px;border-radius:12px;display:block;margin:6px 0;cursor:pointer;" onclick="openImagePreview(this.src)">' +
      _0x513c20 +
      "</div>";
  else if (_0x4f197d.audio_url)
    _0x4120d4 =
      '<div class="text"><div class="msg-audio-wrapper"><audio controls src="' +
      _0x4f197d.audio_url +
      '" preload="none"></audio></div></div>';
  else
    _0x4120d4 =
      '<div class="text">' + linkify(escapeHtml(_0x22f985)) + "</div>";
  _0x576570.innerHTML =
    _0xd7a297 +
    '<div class="msg-content"><div class="user">' +
    escapeHtml(_0x116b13) +
    "</div>" +
    _0x4120d4 +
    '<div class="time">' +
    _0x3d7039 +
    "</div></div>";
  _0x45378b.appendChild(_0x576570);

  var imgs = _0x576570.querySelectorAll("img");
  imgs.forEach(function (img) {
    if (!img.complete) {
      img.addEventListener("load", function () {
        scrollMessagesToBottom(50);
      }, { once: true });
    }
  });

  scrollMessagesToBottom(50);
}
async function deleteImage(_0x4e2c6f, _0x40a85e, _0x12174f, _0x545669) {
  _0x12174f.disabled = true;
  _0x12174f.textContent = "⏳ Διαγραφή...";
  try {
    if (_0x40a85e)
      try {
        var _0x27f5e0 = {
          Authorization: "Client-ID 546c25a59c58ad7",
        };
        var _0x44ee06 = {};
        _0x44ee06.method = "DELETE";
        _0x44ee06.headers = _0x27f5e0;
        await fetch("https://api.imgur.com/3/image/" + _0x40a85e, _0x44ee06);
      } catch (_0xc5bbcc) {}
  } catch (_0x79bb3f) {}
  try {
    var _0x10d604 = _0x545669 ? "private_messages" : "messages";
    var _0x3c09c1 = await client.from(_0x10d604).delete().eq("id", _0x4e2c6f);
    if (_0x3c09c1.error) alert("Σφάλμα: " + _0x3c09c1.error.message);
  } catch (_0x5eb9bf) {
    alert("Σφάλμα: " + _0x5eb9bf.message);
  }
  var _0x73738 = document.querySelector(
    '.msg[data-msg-id="' + _0x4e2c6f + '"]',
  );
  if (_0x73738) _0x73738.remove();
  _0x12174f.disabled = false;
  _0x12174f.textContent = "🗑️ Διαγραφή";
}
async function hasPrivateChatPermission(_0x3411e5) {
  if (isAdmin) return true;
  if (_0x3411e5 && String(_0x3411e5).toLowerCase() === "sakis") return true;
  try {
    var _0x2845df = await client
      .from("registered_users")
      .select("can_private_chat")
      .eq("username", currentUser.toLowerCase())
      .maybeSingle();
    if (_0x2845df.error) return false;
    if (!_0x2845df.data) return false;
    var _0x12de0d = _0x2845df.data.can_private_chat;
    return _0x12de0d === true || _0x12de0d === "true" || _0x12de0d === "True";
  } catch (_0x3fdd5c) {
    return false;
  }
}
async function sendMsg() {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    return;
  }
  var _0x6e563a = document.getElementById("msgInput");
  var _0x57cbb3 = _0x6e563a.value.trim();
  if (!_0x57cbb3) return;
  try {
    if (currentPrivateChat) {
      var _0x5d2416 = currentPrivateChatName || "";
      if (!_0x5d2416)
        Object.keys(onlineUsers).forEach(function (_0x3d1aa0) {
          if (_0x3d1aa0 === currentPrivateChat)
            _0x5d2416 = onlineUsers[_0x3d1aa0].username;
        });
      var _0x4c7cdb = await hasPrivateChatPermission(_0x5d2416);
      if (!_0x4c7cdb) {
        alert(
          "⛔ Δεν έχεις δικαίωμα ιδιωτικού μηνύματος σε άλλους χρήστες!\nΜπορείς να μιλήσεις μόνο στον Διαχειριστή ή ζήτησε έγκριση.",
        );
        closePrivateChat();
        return;
      }
      var _0x296c55 = {};
      _0x296c55.sender = currentUid;
      _0x296c55.sender_name = currentUser;
      _0x296c55.receiver = currentPrivateChat;
      _0x296c55.receiver_name = _0x5d2416;
      _0x296c55.message = _0x57cbb3;
      await client.from("private_messages").insert([_0x296c55]);
    } else {
      var _0x25094f = {};
      _0x25094f.user_id = currentUid;
      _0x25094f.username = currentUser;
      _0x25094f.text = _0x57cbb3;
      await client.from("messages").insert([_0x25094f]);
    }
    _0x6e563a.value = "";
  } catch (_0x1fa2ce) {
    alert("Σφάλμα: " + _0x1fa2ce.message);
  }
}
function toggleEmoji() {
  document.getElementById("emojiPanel").classList.toggle("show");
  document.getElementById("bannedPanel").classList.remove("show");
  document.getElementById("videoPermPanel").classList.remove("show");
  document.getElementById("privatePermPanel").classList.remove("show");
  document.getElementById("bgControlsPanel").classList.remove("show");
}
function showToast(_0x6ea9d6, _0x17b333) {
  var _0x295034 = document.getElementById("toastContainer");
  if (!_0x295034) return;
  var _0x2911b5 = document.createElement("div");
  _0x2911b5.className = "toast";
  _0x2911b5.innerHTML =
    '<div class="toast-icon">💬</div><div class="toast-content"><div class="toast-title">Νέο Ιδιωτικό Μήνυμα</div><div class="toast-message">Από: ' +
    escapeHtml(_0x6ea9d6) +
    "</div></div>";
  _0x2911b5.onclick = function () {
    startPrivateChat(_0x17b333, _0x6ea9d6);
    if (_0x2911b5.parentNode === _0x295034) _0x295034.removeChild(_0x2911b5);
  };
  _0x295034.appendChild(_0x2911b5);
  setTimeout(function () {
    if (_0x2911b5.parentNode === _0x295034) _0x295034.removeChild(_0x2911b5);
  }, 10000);
}
function updateUserList() {
  var _0x44f849 = document.getElementById("userList");
  _0x44f849.innerHTML = "";
  var _0x4ec357 = Object.keys(onlineUsers).map(function (_0x8b11ea) {
    var _0x19e243 = {};
    _0x19e243.uid = _0x8b11ea;
    return Object.assign(_0x19e243, onlineUsers[_0x8b11ea]);
  });
  _0x4ec357.sort(function (_0x2b3534, _0x28cfce) {
    return _0x2b3534.username.localeCompare(_0x28cfce.username);
  });
  _0x4ec357.forEach(function (_0x1f5e8a) {
    var _0x29375f = _0x1f5e8a.username;
    var _0x41b8e6 = _0x1f5e8a.uid;
    var _0x217a6c = document.createElement("div");
    _0x217a6c.className = "user-item";
    var _0x1b6a03 = _0x29375f.charAt(0).toUpperCase();
    var _0x272154 = _0x29375f.toLowerCase() === "sakis";
    var _0x471f5c = _0x272154 ? "avatar admin-avatar" : "avatar";
    var _0x42ce1a = _0x272154
      ? '<span class="admin-badge">👑 ADMIN</span>'
      : "";
    var _0x338438 = unreadPrivateMessages[_0x41b8e6]
      ? '<span class="unread-badge">' +
        unreadPrivateMessages[_0x41b8e6] +
        "</span>"
      : "";
    var _0x2e8def = userAvatars[_0x41b8e6]
      ? '<div class="' +
        _0x471f5c +
        '" onclick="triggerAvatarUpload(\'' +
        _0x41b8e6 +
        '\')" data-uid="' +
        _0x41b8e6 +
        '"><img src="' +
        userAvatars[_0x41b8e6] +
        '">' +
        (_0x41b8e6 === currentUid
          ? '<div class="avatar-upload-hint"></div>'
          : "") +
        "</div>"
      : '<div class="' +
        _0x471f5c +
        '" onclick="triggerAvatarUpload(\'' +
        _0x41b8e6 +
        '\')" data-uid="' +
        _0x41b8e6 +
        '">' +
        _0x1b6a03 +
        (_0x41b8e6 === currentUid
          ? '<div class="avatar-upload-hint">📷</div>'
          : "") +
        "</div>";
    var _0x5dd10e = "";
    var _0x4f22f8 = "";
    if (_0x41b8e6 !== currentUid) {
      _0x5dd10e =
        '<button class="private-lock-btn" onclick="startPrivateChat(\'' +
        _0x41b8e6 +
        "','" +
        escapeHtml(_0x29375f).replace(/'/g, "\\'") +
        '\')" title="Ιδιωτικό">🔒</button>';
      if (isAdmin)
        _0x4f22f8 =
          '<button class="ban-user-btn show" onclick="banUser(\'' +
          escapeHtml(_0x29375f).replace(/'/g, "\\'") +
          '\')" title="Ban">🚫</button>';
    }
    _0x217a6c.innerHTML =
      _0x2e8def +
      '<div class="user-info"><div class="user-name">' +
      escapeHtml(_0x29375f) +
      _0x42ce1a +
      _0x338438 +
      '</div><div class="user-status">Online</div></div>' +
      _0x5dd10e +
      _0x4f22f8;
    _0x44f849.appendChild(_0x217a6c);
  });
  document.getElementById("onlineNum").textContent = _0x4ec357.length;
  document.getElementById("userNum").textContent = _0x4ec357.length;
}
function triggerAvatarUpload(_0x50a451) {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    return;
  }
  if (isAvatarUploading) {
    alert("⏳ Περιμένετε!");
    return;
  }
  if (_0x50a451 === currentUid) document.getElementById("avatarInput").click();
}
function triggerImageUpload() {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    return;
  }
  document.getElementById("imageUploadInput").click();
}
async function startPrivateChat(_0x2a20a7, _0x2f3b69) {
  if (_0x2a20a7 === currentUid) return;
  if (!onlineUsers[_0x2a20a7]) {
    alert("Ο χρήστης δεν είναι online!");
    return;
  }
  var _0x47d6cc = await hasPrivateChatPermission(_0x2f3b69);
  if (!_0x47d6cc) {
    alert(
      "⛔ Δεν έχεις δικαίωμα ιδιωτικού μηνύματος σε άλλους χρήστες!\nΜπορείς να μιλήσεις μόνο στον Διαχειριστή ή ζήτησε έγκριση.",
    );
    return;
  }
  currentPrivateChat = _0x2a20a7;
  currentPrivateChatName = _0x2f3b69;
  if (unreadPrivateMessages[_0x2a20a7]) {
    delete unreadPrivateMessages[_0x2a20a7];
    updateUserList();
  }
  updateUnreadBadge();
  document.getElementById("chatMain").classList.add("private-mode");
  document.getElementById("privateHeader").classList.add("show");
  document.getElementById("mainHeader").style.display = "none";
  document.getElementById("privateWithUser").textContent = _0x2f3b69;
  document.getElementById("msgInput").placeholder = "Γράψε ιδιωτικό...";
  document.getElementById("emojiPanel").classList.remove("show");
  if (window.innerWidth <= 768) closeSidebar();
  await loadPrivateMessages(_0x2a20a7, _0x2f3b69);
  flushPendingMp3ForPeer(_0x2a20a7);
}
function closePrivateChat() {
  currentPrivateChat = null;
  currentPrivateChatName = null;
  document.getElementById("chatMain").classList.remove("private-mode");
  document.getElementById("privateHeader").classList.remove("show");
  document.getElementById("mainHeader").style.display = "flex";
  document.getElementById("msgInput").placeholder = "Γράψε ένα μήνυμα...";
  loadMessages();
}
async function handleImageUpload(_0xc74314) {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    _0xc74314.target.value = "";
    return;
  }
  var _0x3e61c9 = _0xc74314.target.files[0];
  if (!_0x3e61c9) return;
  if (!["image/jpeg", "image/png", "image/gif"].includes(_0x3e61c9.type)) {
    alert("Μόνο JPG, PNG, GIF!");
    _0xc74314.target.value = "";
    return;
  }
  if (_0x3e61c9.size > 20971520) {
    alert("Max 20MB!");
    _0xc74314.target.value = "";
    return;
  }
  var _0x2f60c3 = document.getElementById("imageBtn");
  var _0x13f25c = _0x2f60c3.innerHTML;
  _0x2f60c3.innerHTML = '<div class="spinner"></div>';
  _0x2f60c3.classList.add("loading");
  try {
    var _0x4b3e32 = await uploadToImgur(_0x3e61c9);
    var _0x43a93a = _0x4b3e32.link;
    var _0x5a1f95 = _0x4b3e32.deletehash;
    if (currentPrivateChat) {
      var _0x30fc2d = currentPrivateChatName || "";
      if (!_0x30fc2d)
        Object.keys(onlineUsers).forEach(function (_0x1b9ed2) {
          if (_0x1b9ed2 === currentPrivateChat)
            _0x30fc2d = onlineUsers[_0x1b9ed2].username;
        });
      var _0xc24b22 = await hasPrivateChatPermission(_0x30fc2d);
      if (!_0xc24b22) {
        alert("⛔ Δεν έχεις δικαίωμα ιδιωτικού μηνύματος σε άλλους χρήστες!");
        closePrivateChat();
        return;
      }
      var _0x1cf3b8 = {};
      _0x1cf3b8.sender = currentUid;
      _0x1cf3b8.sender_name = currentUser;
      _0x1cf3b8.receiver = currentPrivateChat;
      _0x1cf3b8.receiver_name = _0x30fc2d;
      _0x1cf3b8.message = "[📸 Εικόνα]";
      _0x1cf3b8.image = _0x43a93a;
      _0x1cf3b8.image_deletehash = _0x5a1f95;
      await client.from("private_messages").insert([_0x1cf3b8]);
    } else {
      var _0x280ee5 = {};
      _0x280ee5.user_id = currentUid;
      _0x280ee5.username = currentUser;
      _0x280ee5.text = "[ Εικόνα]";
      _0x280ee5.image = _0x43a93a;
      _0x280ee5.image_deletehash = _0x5a1f95;
      await client.from("messages").insert([_0x280ee5]);
    }
  } catch (_0x425332) {
    alert("Σφάλμα: " + _0x425332.message);
  } finally {
    _0x2f60c3.innerHTML = _0x13f25c;
    _0x2f60c3.classList.remove("loading");
    _0xc74314.target.value = "";
  }
}
function subscribeToMessages() {
  channel = client
    .channel("radiochat-messages")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
      },
      function (_0x3ce34a) {
        var _0x7710f0 = _0x3ce34a.new;
        if (_0x7710f0.timestamp && _0x7710f0.timestamp < connectTime) return;
        if (!currentPrivateChat) {
          addMessageToUI(_0x7710f0, false);
          if (_0x7710f0.user_id !== currentUid) playNotificationSound();
        }
      },
    )
    .on(
      "postgres_changes",
      {
        event: "DELETE",
        schema: "public",
        table: "messages",
      },
      function (_0x49d87d) {
        if (!currentPrivateChat && _0x49d87d.old && _0x49d87d.old.id) {
          var _0x3c3263 = document.querySelector(
            '.msg[data-msg-id="' + _0x49d87d.old.id + '"]',
          );
          if (_0x3c3263) _0x3c3263.remove();
        }
      },
    )
    .subscribe();
  privateChannel = client
    .channel("radiochat-private")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "private_messages",
      },
      function (_0x4f16a3) {
        var _0x52135e = _0x4f16a3.new;
        if (_0x52135e.timestamp && _0x52135e.timestamp < connectTime) return;
        var _0x55567d = _0x52135e.message || "";
        if (
          _0x55567d === "[📞 CALL_REJECTED]" ||
          _0x55567d === "[📞 CALL_CANCELLED]" ||
          _0x55567d === "[📞 CALL_BUSY]"
        ) {
          var _0x1a214a =
            _0x52135e.receiver === currentUid ||
            String(_0x52135e.receiver).startsWith(currentUid + "_") ||
            currentUid.startsWith(String(_0x52135e.receiver) + "_");
          if (_0x1a214a) {
            var _0x32ac60 =
              activeCallPartnerUid &&
              (_0x52135e.sender === activeCallPartnerUid ||
                String(_0x52135e.sender).startsWith(
                  activeCallPartnerUid + "_",
                ) ||
                activeCallPartnerUid.startsWith(
                  String(_0x52135e.sender) + "_",
                ));
            var _0x43b511 =
              window.pendingIncomingCall &&
              (_0x52135e.sender === window.pendingIncomingCall.callerUid ||
                String(_0x52135e.sender).startsWith(
                  window.pendingIncomingCall.callerUid + "_",
                ) ||
                window.pendingIncomingCall.callerUid.startsWith(
                  String(_0x52135e.sender) + "_",
                ));
            if (_0x55567d === "[📞 CALL_REJECTED]" && _0x32ac60) {
              window.callWasRejected = true;
              if (currentCall)
                try {
                  currentCall.close();
                } catch (_0x19c84b) {}
              document.getElementById("videoCallStatus").textContent =
                "❌ Η κλήση απορρίφθηκε";
              setTimeout(function () {
                endVideoCall();
              }, 1800);
            }
            if (_0x55567d === "[📞 CALL_CANCELLED]" && _0x43b511) {
              var _0x18e497 = document.getElementById("incomingCallOverlay");
              if (_0x18e497) _0x18e497.remove();
              window.pendingIncomingCall = null;
              isUserBusy = false;
              activeCallPartnerUid = null;
            }
            if (_0x55567d === "[📞 CALL_BUSY]" && _0x32ac60) {
              window.callWasRejected = true;
              if (currentCall)
                try {
                  currentCall.close();
                } catch (_0x1e61e0) {}
              var _0x48283e = document.getElementById("videoCallStatus");
              if (_0x48283e)
                _0x48283e.textContent = "🚫 Ο χρήστης είναι απασχολημένος";
              setTimeout(function () {
                endVideoCall();
              }, 900);
            }
          }
          return;
        }
        var _0x3b451d = _0x52135e.receiver === currentUid;
        var _0x76b8a6 = _0x52135e.sender === currentUid;
        if (
          _0x3b451d &&
          !(currentPrivateChat && currentPrivateChat === _0x52135e.sender)
        ) {
          if (!unreadPrivateMessages[_0x52135e.sender])
            unreadPrivateMessages[_0x52135e.sender] = 0;
          unreadPrivateMessages[_0x52135e.sender]++;
          showToast(_0x52135e.sender_name, _0x52135e.sender);
          playNotificationSound();
          updateUserList();
          updateUnreadBadge();
        }
        if (currentPrivateChat && (_0x3b451d || _0x76b8a6)) {
          addMessageToUI(_0x52135e, true);
          if (_0x3b451d) {
            var _0x2a742d = {};
            _0x2a742d.is_read = true;
            client
              .from("private_messages")
              .update(_0x2a742d)
              .eq("id", _0x52135e.id);
            updateUnreadBadge();
          }
        }
      },
    )
    .on(
      "postgres_changes",
      {
        event: "DELETE",
        schema: "public",
        table: "private_messages",
      },
      function (_0x2d6ddd) {
        if (_0x2d6ddd.old && _0x2d6ddd.old.id) {
          var _0x2eb035 = document.querySelector(
            '.msg[data-msg-id="' + _0x2d6ddd.old.id + '"]',
          );
          if (_0x2eb035) _0x2eb035.remove();
        }
      },
    )
    .subscribe();
}
function setupPresenceInitial() {
  var _0x2cf3eb = {};
  _0x2cf3eb.event = "sync";
  presenceChannel = client
    .channel("presence-garifalo")
    .on("presence", _0x2cf3eb, function () {
      var _0x154a66 = presenceChannel.presenceState();
      onlineUsers = {};
      Object.keys(_0x154a66).forEach(function (_0x2e5b0e) {
        _0x154a66[_0x2e5b0e].forEach(function (_0x48aa6a) {
          if (_0x48aa6a.username && _0x48aa6a.uid) {
            onlineUsers[_0x48aa6a.uid] = {
              username: _0x48aa6a.username,
              avatar: _0x48aa6a.avatar || null,
            };
            if (_0x48aa6a.avatar) {
              userAvatars[_0x48aa6a.uid] = _0x48aa6a.avatar;
              localStorage.setItem("user_avatar_" + _0x48aa6a.uid, _0x48aa6a.avatar);
              localStorage.setItem("avatar_by_name_" + _0x48aa6a.username.toLowerCase(), _0x48aa6a.avatar);
            }
          }
        });
      });
      updateUserList();
    })
    .on("presence", { event: "join" }, function (payload) {
      if (!isAuthenticatedSession()) return;
      var joins = (payload && payload.newPresences) || [];
      joins.forEach(function (user) {
        if (!user || !user.username || !user.uid) return;
        var isSelf = user.uid === currentUid;
        showJoinNotice(user.username, user.uid, !isSelf, isSelf);
      });
    })
    .subscribe();
}
async function registerUser() {
  var _0x27f13a = document.getElementById("userIn").value.trim();
  var _0x560112 = document.getElementById("passIn").value.trim();
  if (!_0x27f13a || !_0x560112) {
    showLoginError("⚠️ Συμπλήρωσε όνομα και κωδικό!");
    return;
  }
  if (_0x27f13a.includes(":")) {
    showLoginError('⚠️ Το όνομα δεν μπορεί να περιέχει ":"');
    return;
  }
  if (_0x560112.length < 3) {
    showLoginError("⚠️ Ο κωδικός πρέπει να είναι τουλάχιστον 3 χαρακτήρες!");
    return;
  }
  try {
    var _0x5df920 = {
      action: "register",
      username: _0x27f13a,
      password: _0x560112,
    };
    var _0x52cd0b = await callAuthFunction(_0x5df920);
    localStorage.setItem("chat_uid", _0x52cd0b.uid);
    localStorage.setItem("chat_username", _0x27f13a);
    localStorage.setItem("chat_password", _0x560112);
    alert("✅ Ο λογαριασμός δημιουργήθηκε.");
    window.location.reload();
  } catch (_0x4541ff) {
    showLoginError(_0x4541ff.message);
  }
}
async function goChat(_0x274b4d) {
  var _0x32814c = document.getElementById("userIn").value.trim();
  var _0x101a10 = document.getElementById("passIn").value.trim();
  if (!_0x32814c || !_0x101a10) {
    showLoginError("⚠️ Συμπλήρωσε όνομα και κωδικό!");
    return;
  }

  if (currentSessionId) {
    try {
      var _0xchk = await client
        .from("active_sessions")
        .select("session_id")
        .eq("username", _0x32814c.toLowerCase());
      if (_0xchk.data && _0xchk.data.length > 0) {
        var _0xother = _0xchk.data.some(function (s) {
          return s.session_id && s.session_id !== currentSessionId;
        });
        if (_0xother) {
          showLoginError(
            "⚠️ Ο λογαριασμός είναι ήδη συνδεδεμένος σε άλλη συσκευή!\nΚάνε πρώτα Αποσύνδεση από τον άλλο browser."
          );
          return;
        }
      }
    } catch (_0xe1) {}
  }

  try {
    var _0x5e327a = {
      action: "login",
      username: _0x32814c,
      password: _0x101a10,
      sessionId: currentSessionId,
    };
    var _0x4802d0 = await callAuthFunction(_0x5e327a);
    localStorage.setItem("chat_uid", _0x4802d0.uid);
    localStorage.setItem("chat_username", _0x32814c);
    localStorage.setItem("chat_password", _0x101a10);

    if (currentSessionId) {
      try {
        await client
          .from("active_sessions")
          .delete()
          .eq("username", _0x32814c.toLowerCase());
        await client.from("active_sessions").insert([
          {
            username: _0x32814c.toLowerCase(),
            session_id: currentSessionId,
          },
        ]);
      } catch (_0xe2) {}
    }

    await enterChat(_0x32814c, _0x4802d0.uid);
  } catch (_0x587d88) {
    showLoginError(_0x587d88.message);
    if (_0x274b4d) {
      localStorage.removeItem("chat_username");
      localStorage.removeItem("chat_password");
      localStorage.removeItem("chat_uid");
    }
  }
}
function initPeerJS() {
  return new Promise(function (_0x53ddb7, _0x122a57) {
    if (localPeer && peerReady) {
      _0x53ddb7();
      return;
    }
    if (localPeer) {
      try {
        localPeer.destroy();
      } catch (_0x4e652b) {}
      localPeer = null;
      peerReady = false;
    }
    var _0x3d1294 = currentUid;
    var _0x3aa8c3 = {};
    _0x3aa8c3.urls = "stun:stun.l.google.com:19302";
    var _0x6537c9 = {
      urls: "stun:stun1.l.google.com:19302",
    };
    var _0x178956 = {
      urls: "stun:stun2.l.google.com:19302",
    };
    var _0x211159 = {};
    _0x211159.iceServers = [_0x3aa8c3, _0x6537c9, _0x178956];
    var _0x540d01 = {
      debug: 0,
      config: _0x211159,
    };
    localPeer = new Peer(_0x3d1294, _0x540d01);
    localPeer.on("open", function (_0x27f09e) {
      peerReady = true;
      _0x53ddb7();
    });
    localPeer.on("error", function (_0x1df2f6) {
      if (_0x1df2f6.type === "unavailable-id") {
        var _0x15ce05 =
          currentUid + "_" + Math.random().toString(36).substr(2, 5);
        localPeer.destroy();
        var _0x19fffc = {
          urls: "stun:stun.l.google.com:19302",
        };
        var _0x49a995 = {};
        _0x49a995.iceServers = [_0x19fffc];
        var _0x467b80 = {};
        _0x467b80.debug = 0;
        _0x467b80.config = _0x49a995;
        localPeer = new Peer(_0x15ce05, _0x467b80);
        localPeer.on("open", function (_0x35fd16) {
          peerReady = true;
          _0x53ddb7();
        });
        localPeer.on("error", function (_0x33f948) {
          peerReady = false;
          _0x122a57(_0x33f948);
        });
        localPeer.on("call", handleIncomingCall);
      } else if (
        _0x1df2f6.type !== "peer-unavailable" &&
        _0x1df2f6.type !== "network"
      ) {
        peerReady = false;
        _0x122a57(_0x1df2f6);
      }
    });
    localPeer.on("call", handleIncomingCall);
  });
}
function handleIncomingCall(_0x19caa9) {
  var _0x2b0feb = "Άγνωστος";
  var _0x33e607 = _0x19caa9.peer;
  for (var _0x2d74aa in onlineUsers) {
    if (
      _0x33e607 === _0x2d74aa ||
      _0x33e607.startsWith(_0x2d74aa + "_") ||
      _0x2d74aa.startsWith(String(_0x33e607) + "_")
    ) {
      _0x2b0feb = onlineUsers[_0x2d74aa].username;
      _0x33e607 = _0x2d74aa;
      break;
    }
  }
  if (isUserBusy) {
    try {
      _0x19caa9.close();
    } catch (_0xf789ef) {}
    client
      .from("private_messages")
      .insert([
        {
          sender: currentUid,
          sender_name: currentUser,
          receiver: _0x33e607,
          receiver_name: _0x2b0feb || "",
          message: "[📞 CALL_BUSY]",
        },
      ])
      .catch(function (_0x5a78f0) {});
    return;
  }
  showIncomingCall(_0x2b0feb, _0x33e607, _0x19caa9);
}
function showIncomingCall(_0x5064ce, _0x579218, _0x49be83) {
  isUserBusy = true;
  activeCallPartnerUid = _0x579218;
  var _0x1229a0 = document.createElement("div");
  _0x1229a0.id = "incomingCallOverlay";
  _0x1229a0.className = "video-call-overlay show";
  _0x1229a0.innerHTML =
    '<div class="video-call-container" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px;"><div style="font-size:5em;margin-bottom:20px;animation:radioPulse 1.5s infinite;">📞</div><h2 style="color:#fff;font-size:1.8em;margin-bottom:10px;">Εισερχόμενη Κλήση</h2><p style="color:#10b981;font-size:1.3em;margin-bottom:30px;">' +
    escapeHtml(_0x5064ce) +
    "</p>" +
    '<div style="display:flex;gap:20px;">' +
    '<button class="video-call-btn" style="background:linear-gradient(135deg,#10b981,#059669);color:#fff;padding:16px 32px;font-size:1.1em;border-radius:30px;" onclick="answerIncomingCall()">✅ Απάντηση</button>' +
    '<button class="video-call-btn hangup" onclick="rejectIncomingCall()">❌ Απόρριψη</button>' +
    "</div>" +
    "</div>";
  document.body.appendChild(_0x1229a0);
  var _0x335586 = {};
  _0x335586.call = _0x49be83;
  _0x335586.callerUid = _0x579218;
  _0x335586.callerName = _0x5064ce;
  window.pendingIncomingCall = _0x335586;
}
function answerIncomingCall() {
  var _0x56bd8e = window.pendingIncomingCall;
  if (!_0x56bd8e) return;
  var _0x4bf6f3 = _0x56bd8e.call;
  var _0x263f23 = _0x56bd8e.callerName;
  var _0x4ba3ae = document.getElementById("incomingCallOverlay");
  if (_0x4ba3ae) _0x4ba3ae.remove();
  window.pendingIncomingCall = null;
  var _0x4e77bf = {};
  _0x4e77bf.video = true;
  _0x4e77bf.audio = true;
  navigator.mediaDevices
    .getUserMedia(_0x4e77bf)
    .then(function (_0x6353db) {
      localStream = _0x6353db;
      document.getElementById("localVideo").srcObject = _0x6353db;
      lowerRadioForCall();
      document.getElementById("videoCallStatus").textContent =
        "Σε σύνδεση με " + _0x263f23 + "...";
      document.getElementById("videoCallOverlay").classList.add("show");
      _0x4bf6f3.answer(_0x6353db);
      currentCall = _0x4bf6f3;
      _0x4bf6f3.on("stream", function (_0x15e06a) {
        document.getElementById("remoteVideo").srcObject = _0x15e06a;
        document.getElementById("videoCallStatus").textContent =
          "Σε σύνδεση με " + _0x263f23;
      });
      _0x4bf6f3.on("close", function () {
        endVideoCall();
      });
      _0x4bf6f3.on("error", function () {
        endVideoCall();
      });
    })
    .catch(function (_0x2022e6) {
      alert(
        "Δεν ήταν δυνατή η πρόσβαση στην κάμερα/μικρόφωνο: " +
          _0x2022e6.message,
      );
      _0x4bf6f3.close();
      isUserBusy = false;
      activeCallPartnerUid = null;
    });
}
async function rejectIncomingCall() {
  var _0x1a30ed = window.pendingIncomingCall;
  if (!_0x1a30ed) return;
  _0x1a30ed.call.close();
  try {
    await client.from("private_messages").insert([
      {
        sender: currentUid,
        sender_name: currentUser,
        receiver: _0x1a30ed.callerUid,
        receiver_name: _0x1a30ed.callerName || "",
        message: "[📞 CALL_REJECTED]",
      },
    ]);
  } catch (_0x2a47ad) {}
  window.pendingIncomingCall = null;
  isUserBusy = false;
  activeCallPartnerUid = null;
  var _0x38b954 = document.getElementById("incomingCallOverlay");
  if (_0x38b954) _0x38b954.remove();
}
async function enterChat(_0x40d31a, _0x3ba976) {
  currentUser = _0x40d31a;
  currentUid = _0x3ba976;
  connectTime = Date.now();
  try {
    await initPeerJS();
  } catch (_0x5a370c) {}
  if (currentUser.toLowerCase() === "sakis") {
    isAdmin = true;
    document.getElementById("adminClearBtn").classList.add("show");
    document.getElementById("bannedBtn").classList.add("show");
    document.getElementById("clearBtn").classList.add("show");
    document.getElementById("videoPermBtn").classList.add("show");
    document.getElementById("privatePermBtn").classList.add("show");
  } else {
    isAdmin = false;
    document.getElementById("clearBtn").classList.remove("show");
    document.getElementById("bannedBtn").classList.remove("show");
    document.getElementById("videoPermBtn").classList.remove("show");
    document.getElementById("privatePermBtn").classList.remove("show");
  }
  var _0x60bf7d = localStorage.getItem("user_avatar_" + currentUid);
  if (!_0x60bf7d)
    try {
      var _0x2af764 = await client
        .from("user_avatars")
        .select("avatar_url")
        .eq("username", currentUser.toLowerCase())
        .limit(1)
        .maybeSingle();
      if (_0x2af764.data && _0x2af764.data.avatar_url) {
        _0x60bf7d = _0x2af764.data.avatar_url;
        userAvatars[currentUid] = _0x60bf7d;
        localStorage.setItem("user_avatar_" + currentUid, _0x60bf7d);
      }
    } catch (_0x212309) {}
  else userAvatars[currentUid] = _0x60bf7d;
  var _0x1d8bba = {
    uid: currentUid,
    username: currentUser,
  };
  var _0x57f2bd = _0x1d8bba;
  if (_0x60bf7d) _0x57f2bd.avatar = _0x60bf7d;
  pendingTrackData = _0x57f2bd;
  document.getElementById("loginDiv").style.display = "none";
  document.getElementById("chatApp").style.display = "flex";
  document.getElementById("msgInput").focus();
  try {
    var _0x53d9d1 = await client
      .from("user_avatars")
      .select("username, avatar_url");
    if (_0x53d9d1.data)
      _0x53d9d1.data.forEach(function (_0x225c2c) {
        var uname = _0x225c2c.username.toLowerCase();
        localStorage.setItem("avatar_by_name_" + uname, _0x225c2c.avatar_url);
        Object.keys(onlineUsers).forEach(function (_0x4fbd5b) {
          if (
            onlineUsers[_0x4fbd5b].username &&
            onlineUsers[_0x4fbd5b].username.toLowerCase() === uname
          ) {
            userAvatars[_0x4fbd5b] = _0x225c2c.avatar_url;
            localStorage.setItem(
              "user_avatar_" + _0x4fbd5b,
              _0x225c2c.avatar_url,
            );
          }
        });
        if (uname === currentUser.toLowerCase()) {
          userAvatars[currentUid] = _0x225c2c.avatar_url;
          localStorage.setItem(
            "user_avatar_" + currentUid,
            _0x225c2c.avatar_url,
          );
        }
      });
  } catch (_0x1428c2) {}
  await loadMessages();
  subscribeToMessages();
  subscribeToBans();
  initLiveMp3Channel();
  if (presenceChannel)
    try {
      await presenceChannel.track(_0x57f2bd);
    } catch (_0x1c29e2) {}
  updateUserList();
  updateUnreadBadge();
  showJoinNotice(currentUser, currentUid, false, true);
  scrollMessagesToBottom(200);
}
async function adminClearAll() {
  if (!isAdmin) return;
  if (
    !confirm(
      "⚠️ Διαγραφή ΟΛΩΝ των λογαριασμών ΕΚΤΟΣ από εσένα (sakis);\n\nΘα χαθούν ονόματα, κωδικοί, φωτογραφίες.\n\nΕσύ θα παραμείνεις!",
    )
  )
    return;
  try {
    var _0x578638 = await client
      .from("registered_users")
      .select("uid, username");
    if (_0x578638.data)
      for (var _0x506741 = 0; _0x506741 < _0x578638.data.length; _0x506741++) {
        if (_0x578638.data[_0x506741].username.toLowerCase() !== "sakis") {
          await client
            .from("registered_users")
            .delete()
            .eq("uid", _0x578638.data[_0x506741].uid);
          await client
            .from("user_avatars")
            .delete()
            .eq("username", _0x578638.data[_0x506741].username);
        }
      }
    await client.from("active_sessions").delete();
    alert("✅ Καθαρισμός ολοκληρώθηκε!");
  } catch (_0x2189a6) {
    alert("Σφάλμα: " + _0x2189a6.message);
  }
}
async function logoutChat() {
  if (
    !confirm(
      "⚠️ Χρειάζεται πραγματικά να αποσυνδεθείτε;\n\nΗ αποσύνδεση είναι απαραίτητη μόνο αν θέλετε να συνδεθείτε από άλλον browser ή συσκευή.\n\nΑν αποσυνδεθείτε, η αυτόματη είσοδος θα απενεργοποιηθεί και θα χρειαστεί να βάλετε ξανά το όνομα χρήστη και τον κωδικό σας.\n\nΘέλετε να συνεχίσετε;",
    )
  )
    return;
  endVideoCall();
  closeTvPopup();
  if (localPeer) {
    try {
      localPeer.destroy();
    } catch (_0x357ae5) {}
    localPeer = null;
    peerReady = false;
  }
  document.getElementById("playerIframe").src = "";
  document.getElementById("playerPanel").classList.remove("show");
  isPlayerOpen = false;
  isPlayerLoaded = false;
  var _0x22c791 = currentUser.toLowerCase();
  currentUser = "";
  currentUid = "";
  document.getElementById("chatApp").style.display = "none";
  document.getElementById("loginDiv").style.display = "flex";
  document.getElementById("userIn").value = "";
  document.getElementById("passIn").value = "";
  localStorage.removeItem("chat_uid");
  localStorage.removeItem("chat_username");
  localStorage.removeItem("chat_password");
  (async function () {
    try {
      await client.from("active_sessions").delete().eq("username", _0x22c791);
    } catch (_0x46a952) {}
    try {
      if (presenceChannel) await presenceChannel.untrack();
    } catch (_0x12b964) {}
    try {
      if (channel) await channel.unsubscribe();
    } catch (_0x31168d) {}
    try {
      if (privateChannel) await privateChannel.unsubscribe();
    } catch (_0x5a82a4) {}
    try {
      if (banChannel) await banChannel.unsubscribe();
    } catch (_0x52819a) {}
  })();
}
function showClearConfirmation() {
  if (!isAdmin) return;
  document.getElementById("clearConfirmationOverlay").classList.add("show");
}
function hideClearConfirmation() {
  document.getElementById("clearConfirmationOverlay").classList.remove("show");
}
async function confirmClearMessages() {
  if (!isAdmin) return;
  hideClearConfirmation();
  try {
    const { error: _0x12378d } = await client
      .from("messages")
      .delete()
      .not("id", "is", "null");
    if (_0x12378d) {
      alert("Σφάλμα διαγραφής: " + _0x12378d.message);
      return;
    }
    const { error: _0x4a2ddc } = await client
      .from("private_messages")
      .delete()
      .not("id", "is", "null");
    if (_0x4a2ddc) {
    }
    alert("✅ Όλα τα μηνύματα διαγράφηκαν επιτυχώς!");
    document.getElementById("msgContainer").innerHTML = "";
  } catch (_0x155813) {
    alert("Σφάλμα: " + _0x155813.message);
  }
}
function openImagePreview(_0x23bb5c) {
  var _0x6b4266 = document.getElementById("imagePreviewOverlay");
  var _0x2653b1 = document.getElementById("imagePreviewImg");
  _0x2653b1.src = _0x23bb5c;
  _0x6b4266.classList.add("show");
}
function closeImagePreview(_0x6fffc5) {
  if (
    _0x6fffc5.target.id === "imagePreviewOverlay" ||
    _0x6fffc5.target.classList.contains("image-preview-close")
  )
    document.getElementById("imagePreviewOverlay").classList.remove("show");
}
document.addEventListener("keydown", function (_0x5e04c7) {
  if (_0x5e04c7.key === "Escape")
    document.getElementById("imagePreviewOverlay").classList.remove("show");
});
document.addEventListener("click", function (_0x510254) {
  var _0x106469 = _0x510254.target.closest
    ? _0x510254.target.closest(".delete-image-btn")
    : null;
  if (!_0x106469) return;
  deleteImage(
    _0x106469.getAttribute("data-msg-id"),
    _0x106469.getAttribute("data-deletehash"),
    _0x106469,
    _0x106469.getAttribute("data-private") === "true",
  );
});
document
  .getElementById("userIn")
  .addEventListener("keypress", function (_0x2bfa6e) {
    if (_0x2bfa6e.key === "Enter") document.getElementById("passIn").focus();
  });
document
  .getElementById("passIn")
  .addEventListener("keypress", function (_0x41fd9a) {
    if (_0x41fd9a.key === "Enter") goChat(false);
  });
document
  .getElementById("msgInput")
  .addEventListener("keypress", function (_0x5847e5) {
    if (_0x5847e5.key === "Enter") sendMsg();
  });
window.addEventListener("message", function (_0xaccf35) {
  if (_0xaccf35.data && _0xaccf35.data.type === "RADIO_TITLE_UPDATE") {
    var _0x5d039f = _0xaccf35.data.title || "Radio Synnefa Live";
    var _0x228702 = document.getElementById("radioNowPlayingText");
    if (_0x228702) {
      var _0x25a436 = document.createElement("textarea");
      _0x25a436.innerHTML = _0x5d039f;
      var _0x9f811c = _0x25a436.value;
      _0x228702.innerHTML =
        '<span class="radio-text-scroll">' + _0x9f811c + "</span>";
    }
  }
});
var mediaRecorder = null;
var audioChunks = [];
var recordingInterval = null;
var recordingSeconds = 0;
var currentAudioBlob = null;
var currentAudioUrl = null;
var CLOUDINARY_CLOUD_NAME = "ceu1jpxy";
var CLOUDINARY_UPLOAD_PRESET = "radiochat_audio";
async function toggleRecording() {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    return;
  }
  if (!mediaRecorder || mediaRecorder.state === "inactive")
    await startRecording();
  else stopRecording();
}
async function startRecording() {
  try {
    var _0x2d8315 = {};
    _0x2d8315.audio = true;
    var _0x2e8740 = await navigator.mediaDevices.getUserMedia(_0x2d8315);
    mediaRecorder = new MediaRecorder(_0x2e8740);
    audioChunks = [];
    recordingSeconds = 0;
    mediaRecorder.ondataavailable = function (_0x39f320) {
      if (_0x39f320.data.size > 0) audioChunks.push(_0x39f320.data);
    };
    mediaRecorder.onstop = function () {
      var _0x2e885e = {};
      _0x2e885e.type = "audio/webm";
      currentAudioBlob = new Blob(audioChunks, _0x2e885e);
      currentAudioUrl = URL.createObjectURL(currentAudioBlob);
      document.getElementById("previewAudioPlayer").src = currentAudioUrl;
      document.getElementById("audioPreviewOverlay").classList.add("show");
      _0x2e8740.getTracks().forEach(function (_0x51a46c) {
        _0x51a46c.stop();
      });
    };
    mediaRecorder.start();
    document.getElementById("micBtn").classList.add("recording");
    document.getElementById("recordingTimer").style.display = "flex";
    recordingInterval = setInterval(function () {
      recordingSeconds++;
      var _0x21e087 = Math.floor(recordingSeconds / 60);
      var _0x44f762 = recordingSeconds % 60;
      document.getElementById("recTimeText").textContent =
        _0x21e087 + ":" + (_0x44f762 < 10 ? "0" : "") + _0x44f762 + " / 0:30";
      if (recordingSeconds >= 30) stopRecording();
    }, 1000);
  } catch (_0x4c4a13) {
    alert(
      "Δεν ήταν δυνατή η πρόσβαση στο μικρόφωνο.\nΠαρακαλώ επέτρεψε την πρόσβαση στις ρυθμίσεις του browser.",
    );
  }
}
function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    mediaRecorder.stop();
    clearInterval(recordingInterval);
    if (mediaRecorder.stream)
      mediaRecorder.stream.getTracks().forEach(function (_0x4f7192) {
        _0x4f7192.stop();
        _0x4f7192.enabled = false;
      });
    mediaRecorder = null;
    document.getElementById("micBtn").classList.remove("recording");
    document.getElementById("recordingTimer").style.display = "none";
  }
}
function cancelRecording() {
  document.getElementById("audioPreviewOverlay").classList.remove("show");
  if (currentAudioUrl) {
    URL.revokeObjectURL(currentAudioUrl);
    currentAudioUrl = null;
  }
  currentAudioBlob = null;
}
async function sendAudioMessage() {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    return;
  }
  if (!currentAudioBlob) return;
  var _0x250ecc = document.querySelector(".preview-btn.send");
  var _0x2a859e = _0x250ecc.textContent;
  _0x250ecc.textContent = "⏳ Αποστολή...";
  _0x250ecc.disabled = true;
  try {
    var _0x40bc14 = new FormData();
    _0x40bc14.append("file", currentAudioBlob, "recording.webm");
    _0x40bc14.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    var _0x1c8674 = {
      method: "POST",
      body: _0x40bc14,
    };
    var _0x4aee8b = await fetch(
      "https://api.cloudinary.com/v1_1/" +
        CLOUDINARY_CLOUD_NAME +
        "/auto/upload",
      _0x1c8674,
    );
    var _0x3b4c45 = await _0x4aee8b.json();
    if (_0x3b4c45.secure_url) {
      var _0x26142f = _0x3b4c45.secure_url;
      if (currentPrivateChat) {
        var _0x100c53 = currentPrivateChatName || "";
        if (!_0x100c53)
          Object.keys(onlineUsers).forEach(function (_0x30c6a3) {
            if (_0x30c6a3 === currentPrivateChat)
              _0x100c53 = onlineUsers[_0x30c6a3].username;
          });
        var _0x32200f = await hasPrivateChatPermission(_0x100c53);
        if (!_0x32200f) {
          alert("⛔ Δεν έχεις δικαίωμα ιδιωτικού μηνύματος σε άλλους χρήστες!");
          closePrivateChat();
          return;
        }
        await client.from("private_messages").insert([
          {
            sender: currentUid,
            sender_name: currentUser,
            receiver: currentPrivateChat,
            receiver_name: _0x100c53,
            message: "[🎙️ Ηχητικό Μήνυμα]",
            audio_url: _0x26142f,
          },
        ]);
      } else {
        var _0x17a335 = {};
        _0x17a335.user_id = currentUid;
        _0x17a335.username = currentUser;
        _0x17a335.text = "[🎙️ Ηχητικό Μήνυμα]";
        _0x17a335.audio_url = _0x26142f;
        await client.from("messages").insert([_0x17a335]);
      }
      cancelRecording();
    } else throw new Error("Αποτυχία μεταφόρτωσης");
  } catch (_0x3573f1) {
    alert("Σφάλμα: " + _0x3573f1.message);
  } finally {
    _0x250ecc.textContent = _0x2a859e;
    _0x250ecc.disabled = false;
  }
}
function lowerRadioForCall() {
  var _0x4c2872 = document.getElementById("playerIframe");
  if (_0x4c2872 && _0x4c2872.contentWindow) {
    var _0x48d42b = {};
    _0x48d42b.type = "SET_RADIO_VOLUME";
    _0x48d42b.volume = 0;
    _0x4c2872.contentWindow.postMessage(_0x48d42b, "*");
  }
  var _0x2cff85 = document.getElementById("tvIframe");
  if (
    _0x2cff85 &&
    _0x2cff85.contentWindow &&
    _0x2cff85.src &&
    _0x2cff85.src !== "" &&
    _0x2cff85.src !== "about:blank"
  ) {
    var _0x3f4c36 = {};
    _0x3f4c36.type = "SET_TV_VOLUME";
    _0x3f4c36.volume = 0;
    _0x2cff85.contentWindow.postMessage(_0x3f4c36, "*");
  }
}
function restoreRadioAfterCall() {
  var _0x516ebc = document.getElementById("playerIframe");
  if (_0x516ebc && _0x516ebc.contentWindow) {
    var _0x1e76eb = {};
    _0x1e76eb.type = "SET_RADIO_VOLUME";
    _0x1e76eb.volume = 1;
    _0x516ebc.contentWindow.postMessage(_0x1e76eb, "*");
  }
  var _0x6b9f14 = document.getElementById("tvIframe");
  if (
    _0x6b9f14 &&
    _0x6b9f14.contentWindow &&
    _0x6b9f14.src &&
    _0x6b9f14.src !== "" &&
    _0x6b9f14.src !== "about:blank"
  ) {
    var _0x395212 = {};
    _0x395212.type = "SET_TV_VOLUME";
    _0x395212.volume = 1;
    _0x6b9f14.contentWindow.postMessage(_0x395212, "*");
  }
}
async function startVideoCall() {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    return;
  }
  try {
    var _0x282534 = await client
      .from("registered_users")
      .select("can_video_call")
      .eq("username", currentUser.toLowerCase())
      .maybeSingle();
    if (_0x282534.data) {
      var _0xdd6810 = _0x282534.data.can_video_call;
      var _0x54f4f8 =
        _0xdd6810 === true || _0xdd6810 === "true" || _0xdd6810 === "True";
      if (!_0x54f4f8) {
        alert(
          "⛔ Δεν έχεις δικαίωμα βιντεοκλήσης!\nΠαρακαλώ επικοινώνησε με τον διαχειριστή.",
        );
        return;
      }
    }
  } catch (_0x154dd0) {
    console.error("Error checking permission:", _0x154dd0);
  }
  if (!currentPrivateChat) {
    alert("Πρέπει να είσαι σε ιδιωτική συνομιλία!");
    return;
  }
  if (!localPeer || !peerReady) {
    alert("Η σύνδεση δεν είναι έτοιμη.");
    return;
  }
  if (isUserBusy) {
    alert("Είσαι ήδη σε κλήση!");
    return;
  }
  document.getElementById("videoCallStatus").textContent =
    "Καλώ " + (currentPrivateChatName || "") + "...";
  document.getElementById("videoCallOverlay").classList.add("show");
  isUserBusy = true;
  activeCallPartnerUid = currentPrivateChat;
  window.callWasRejected = false;
  var _0x39b0d3 = {};
  _0x39b0d3.video = true;
  _0x39b0d3.audio = true;
  navigator.mediaDevices
    .getUserMedia(_0x39b0d3)
    .then(function (_0x4f1e6d) {
      localStream = _0x4f1e6d;
      document.getElementById("localVideo").srcObject = _0x4f1e6d;
      lowerRadioForCall();
      var _0x5a23b6 = localPeer.call(currentPrivateChat, _0x4f1e6d);
      if (!_0x5a23b6) {
        alert("Αποτυχία κλήσης.");
        endVideoCall();
        return;
      }
      currentCall = _0x5a23b6;
      var _0x5b8d8f = setTimeout(function () {
        if (
          isUserBusy &&
          currentCall &&
          !document.getElementById("remoteVideo").srcObject
        ) {
          document.getElementById("videoCallStatus").textContent =
            "⏳ Δεν απάντησε / Απασχολημένος";
          try {
            currentCall.close();
          } catch (_0x2bf8aa) {}
          setTimeout(function () {
            endVideoCall();
          }, 1200);
        }
      }, 12000);
      _0x5a23b6.on("stream", function (_0x335f11) {
        clearTimeout(_0x5b8d8f);
        document.getElementById("remoteVideo").srcObject = _0x335f11;
        document.getElementById("videoCallStatus").textContent = "Σε σύνδεση";
      });
      _0x5a23b6.on("close", function () {
        clearTimeout(_0x5b8d8f);
        if (window.callWasRejected)
          setTimeout(function () {
            endVideoCall();
          }, 100);
        else endVideoCall();
      });
      _0x5a23b6.on("error", function () {
        clearTimeout(_0x5b8d8f);
        document.getElementById("videoCallStatus").textContent =
          "Σφάλμα σύνδεσης";
        setTimeout(function () {
          endVideoCall();
        }, 1200);
      });
    })
    .catch(function (_0x4029c9) {
      alert("Δεν ήταν δυνατή η πρόσβαση στην κάμερα/μικρόφωνο.");
      endVideoCall();
    });
}
async function endVideoCall() {
  restoreRadioAfterCall();
  var _0x10f018 = document.getElementById("remoteVideo");
  if (
    _0x10f018 &&
    !_0x10f018.srcObject &&
    activeCallPartnerUid &&
    !window.callWasRejected
  )
    try {
      await client.from("private_messages").insert([
        {
          sender: currentUid,
          sender_name: currentUser,
          receiver: activeCallPartnerUid,
          receiver_name: currentPrivateChatName || "",
          message: "[📞 CALL_CANCELLED]",
        },
      ]);
    } catch (_0x2c2d07) {}
  if (currentCall) {
    try {
      currentCall.close();
    } catch (_0x399794) {}
    currentCall = null;
  }
  if (localStream) {
    localStream.getTracks().forEach(function (_0x14239c) {
      _0x14239c.stop();
    });
    localStream = null;
  }
  document.getElementById("localVideo").srcObject = null;
  document.getElementById("remoteVideo").srcObject = null;
  document.getElementById("videoCallOverlay").classList.remove("show");
  document.getElementById("videoCallStatus").textContent = "Σύνδεση...";
  window.callWasRejected = false;
  isUserBusy = false;
  activeCallPartnerUid = null;
  var _0x27cc92 = document.getElementById("incomingCallOverlay");
  if (_0x27cc92) _0x27cc92.remove();
  window.pendingIncomingCall = null;
}
document.addEventListener("DOMContentLoaded", function () {
  var _0x5004c3 = document.getElementById("passIn");
  var _0x1fc634 = document.getElementById("passHint");
  if (_0x5004c3 && _0x1fc634) {
    _0x5004c3.addEventListener("focus", function () {
      _0x1fc634.style.display = "block";
    });
    _0x5004c3.addEventListener("blur", function () {
      setTimeout(function () {
        _0x1fc634.style.display = "none";
      }, 250);
    });
  }
});
window.addEventListener("load", function () {
  var _0x317ea4 = localStorage.getItem("chat_username");
  var _0x4edff7 = localStorage.getItem("chat_password");
  if (!_0x317ea4 || !_0x4edff7)
    setTimeout(function () {
      document.getElementById("welcomeOverlay").classList.add("show");
    }, 600);
});
function closeWelcomePopup() {
  document.getElementById("welcomeOverlay").classList.remove("show");
}
if ("wakeLock" in navigator) {
  let wakeLock = null;
  const requestWakeLock = async () => {
    try {
      wakeLock = await navigator.wakeLock.request("screen");
    } catch (_0x2c0151) {}
  };
  var _0x93fb43 = {};
  _0x93fb43.once = true;
  document.addEventListener("click", requestWakeLock, _0x93fb43);
  document.addEventListener("visibilitychange", () => {
    if (wakeLock !== null && document.visibilityState === "visible")
      requestWakeLock();
  });
}
setInterval(function () {
  if (isPlayerLoaded)
    try {
      var _0x26f25f = document.getElementById("playerIframe");
      if (_0x26f25f && _0x26f25f.contentWindow)
        _0x26f25f.contentWindow.postMessage(
          {
            type: "KEEP_ALIVE",
            time: Date.now(),
          },
          "*",
        );
    } catch (_0x4eb8f1) {}
}, 20000);
var isTvOpen = false;
function toggleTvPopup() {
  if (isTvOpen) closeTvPopup();
  else openTvPopup();
}
function openTvPopup() {
  isTvOpen = true;
  var _0x348293 = document.getElementById("tvPopupContainer");
  if (!_0x348293) return;
  _0x348293.classList.add("show");
  document.getElementById("tvIframe").src = "live.html";
  lowerRadioForCall();
  _0x348293.style.left = "50%";
  _0x348293.style.top = "50%";
  _0x348293.style.transform = "translate(-50%, -50%)";
}
function closeTvPopup() {
  isTvOpen = false;
  var _0x51ba20 = document.getElementById("tvPopupContainer");
  if (_0x51ba20) _0x51ba20.classList.remove("show");
  var _0x3bcfae = document.getElementById("tvIframe");
  if (_0x3bcfae) _0x3bcfae.src = "";
  restoreRadioAfterCall();
}
var tvPopupContainer = document.getElementById("tvPopupContainer");
var tvPopupHeader = document.getElementById("tvPopupHeader");
var isDragging = false;
var startX;
var startY;
var initialLeft;
var initialTop;
if (tvPopupHeader) {
  tvPopupHeader.addEventListener("mousedown", function (_0x275fa4) {
    if (_0x275fa4.target.classList.contains("tv-popup-close")) return;
    isDragging = true;
    startX = _0x275fa4.clientX;
    startY = _0x275fa4.clientY;
    var _0x496c81 = tvPopupContainer.getBoundingClientRect();
    tvPopupContainer.style.transform = "none";
    tvPopupContainer.style.left = _0x496c81.left + "px";
    tvPopupContainer.style.top = _0x496c81.top + "px";
    initialLeft = _0x496c81.left;
    initialTop = _0x496c81.top;
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    _0x275fa4.preventDefault();
  });
  var _0x1fe0f4 = {};
  _0x1fe0f4.passive = true;
  tvPopupHeader.addEventListener(
    "touchstart",
    function (_0x4710c1) {
      if (_0x4710c1.target.classList.contains("tv-popup-close")) return;
      var _0x4b08f9 = _0x4710c1.touches[0];
      isDragging = true;
      startX = _0x4b08f9.clientX;
      startY = _0x4b08f9.clientY;
      var _0x4a4e31 = tvPopupContainer.getBoundingClientRect();
      tvPopupContainer.style.transform = "none";
      tvPopupContainer.style.left = _0x4a4e31.left + "px";
      tvPopupContainer.style.top = _0x4a4e31.top + "px";
      initialLeft = _0x4a4e31.left;
      initialTop = _0x4a4e31.top;
      var _0x2a2422 = {};
      _0x2a2422.passive = false;
      document.addEventListener("touchmove", onTouchMove, _0x2a2422);
      document.addEventListener("touchend", onTouchEnd);
    },
    _0x1fe0f4,
  );
}
function onMouseMove(_0x4d6d8d) {
  if (!isDragging) return;
  var _0x2f3aea = _0x4d6d8d.clientX - startX;
  var _0x424c2e = _0x4d6d8d.clientY - startY;
  tvPopupContainer.style.left = initialLeft + _0x2f3aea + "px";
  tvPopupContainer.style.top = initialTop + _0x424c2e + "px";
}
function onMouseUp() {
  isDragging = false;
  document.removeEventListener("mousemove", onMouseMove);
  document.removeEventListener("mouseup", onMouseUp);
}
function onTouchMove(_0x20e8d8) {
  if (!isDragging) return;
  _0x20e8d8.preventDefault();
  var _0x57a484 = _0x20e8d8.touches[0];
  var _0x100c0d = _0x57a484.clientX - startX;
  var _0x18bd30 = _0x57a484.clientY - startY;
  tvPopupContainer.style.left = initialLeft + _0x100c0d + "px";
  tvPopupContainer.style.top = initialTop + _0x18bd30 + "px";
}
function onTouchEnd() {
  isDragging = false;
  document.removeEventListener("touchmove", onTouchMove);
  document.removeEventListener("touchend", onTouchEnd);
}
async function updateUnreadBadge() {
  try {
    var _0x4096b3 = await client
      .from("private_messages")
      .select("id")
      .eq("receiver", currentUid)
      .eq("is_read", false);
    var _0x5abc7e = document.getElementById("unreadBadge");
    if (!_0x5abc7e) return;
    if (_0x4096b3.data && _0x4096b3.data.length > 0) {
      _0x5abc7e.textContent = _0x4096b3.data.length;
      _0x5abc7e.style.display = "block";
    } else _0x5abc7e.style.display = "none";
  } catch (_0x5825b5) {}
}
async function loadUnreadInbox() {
  var _0x83bfa3 = document.getElementById("msgContainer");
  var _0x33d0eb = _0x83bfa3.querySelector(".unread-separator");
  if (_0x33d0eb) {
    _0x33d0eb.remove();
    var _0x26a752 = _0x83bfa3.querySelectorAll(".unread-msg");
    _0x26a752.forEach(function (_0x4c8d10) {
      _0x4c8d10.remove();
    });
    return;
  }
  try {
    var _0x59c461 = {};
    _0x59c461.ascending = true;
    var _0x3ee070 = await client
      .from("private_messages")
      .select("*")
      .eq("receiver", currentUid)
      .eq("is_read", false)
      .order("timestamp", _0x59c461);
    if (!_0x3ee070.data || _0x3ee070.data.length === 0) return;
    var _0x12929c = document.createElement("div");
    _0x12929c.className = "unread-separator";
    _0x12929c.style.cssText =
      "text-align:center; color:#fbbf24; margin:20px 0; font-weight:bold; background:rgba(0,0,0,0.5); padding:10px; border-radius:10px;";
    _0x12929c.innerHTML = "📥 Αδιάβαστα μηνύματα:";
    _0x83bfa3.appendChild(_0x12929c);
    var _0x2879e0 = _0x3ee070.data.map(function (_0x30bef7) {
      return _0x30bef7.id;
    });
    var _0x5bd9a0 = {};
    _0x5bd9a0.is_read = true;
    await client.from("private_messages").update(_0x5bd9a0).in("id", _0x2879e0);
    _0x3ee070.data.forEach(function (_0x24a180) {
      addMessageToUI(_0x24a180, true);
      var _0x1e7541 = _0x83bfa3.querySelector(
        '.msg[data-msg-id="' + _0x24a180.id + '"]',
      );
      if (_0x1e7541) _0x1e7541.classList.add("unread-msg");
    });
    updateUnreadBadge();
    scrollMessagesToBottom(100);
  } catch (_0x2fbe41) {}
}

var liveMp3Channel = null;
var incomingMp3Chunks = {};
var pendingMp3ByPeer = {};
var pendingMp3Uploads = {};
var liveMp3ObjectUrls = [];
var MP3_MAX_SIZE_BYTES = 8 * 1024 * 1024;
var MP3_CHUNK_SIZE = 48 * 1024;

function setMp3ButtonLoading(transferId, fileName, origHtml) {
  var btn = document.getElementById("mp3Btn");
  if (!btn) return;
  if (!pendingMp3Uploads[transferId]) {
    pendingMp3Uploads[transferId] = {
      btn: btn,
      origHtml: origHtml || btn.innerHTML,
      timer: null,
    };
  }
  btn.innerHTML = '<div class="spinner"></div>';
  btn.classList.add("loading");
  btn.disabled = true;
  btn.title = "Αποστολή MP3: " + (fileName || "track.mp3") + "...";

  clearTimeout(pendingMp3Uploads[transferId].timer);
  pendingMp3Uploads[transferId].timer = setTimeout(function () {
    clearMp3ButtonLoading(transferId);
    alert("⚠️ Η αποστολή του MP3 καθυστέρησε ή δεν επιβεβαιώθηκε. Δοκίμασε ξανά.");
  }, 60000);
}

function clearMp3ButtonLoading(transferId) {
  var entry = pendingMp3Uploads[transferId];
  if (!entry) return;
  clearTimeout(entry.timer);
  delete pendingMp3Uploads[transferId];

  if (Object.keys(pendingMp3Uploads).length === 0 && entry.btn) {
    entry.btn.innerHTML = entry.origHtml;
    entry.btn.classList.remove("loading");
    entry.btn.disabled = false;
    entry.btn.title = "Κοινοποίηση Live MP3 (χωρίς αποθήκευση)";
  }
}

function triggerMp3Upload() {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    return;
  }
  var input = document.getElementById("mp3UploadInput");
  if (input) input.click();
}

function initLiveMp3Channel() {
  if (liveMp3Channel) return;
  liveMp3Channel = client
    .channel("radiochat-live-mp3", {
      config: { broadcast: { self: true } },
    })
    .on("broadcast", { event: "mp3_chunk" }, function (res) {
      var p = res && res.payload;
      if (!p || !p.transferId) return;

      if (p.isPrivate) {
        var me = String(currentUid || "").toLowerCase();
        var s = String(p.senderUid || "").toLowerCase();
        var r = String(p.receiverUid || "").toLowerCase();
        if (me !== s && me !== r) return;
      }

      if (!incomingMp3Chunks[p.transferId]) {
        incomingMp3Chunks[p.transferId] = {
          meta: p,
          chunks: new Array(p.totalChunks),
          received: 0,
        };
      }

      var entry = incomingMp3Chunks[p.transferId];
      if (entry.chunks[p.chunkIndex] === undefined) {
        entry.chunks[p.chunkIndex] = p.data;
        entry.received++;
      }

      if (entry.received === entry.meta.totalChunks) {
        var b64Parts = entry.chunks;
        delete incomingMp3Chunks[p.transferId];

        try {
          var byteArrays = b64Parts.map(function (b64) {
            var binary = atob(b64);
            var len = binary.length;
            var bytes = new Uint8Array(len);
            for (var i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
            return bytes;
          });
          var blob = new Blob(byteArrays, { type: "audio/mpeg" });
          var blobUrl = URL.createObjectURL(blob);
          liveMp3ObjectUrls.push(blobUrl);

          var isPrivate = Boolean(entry.meta.isPrivate);
          var meUid = String(currentUid || "").toLowerCase();
          var sUid = String(entry.meta.senderUid || "").toLowerCase();
          var rUid = String(entry.meta.receiverUid || "").toLowerCase();
          var activePeer = String(currentPrivateChat || "").toLowerCase();

          var belongsToCurrentView = isPrivate
            ? Boolean(activePeer && (activePeer === sUid || activePeer === rUid))
            : !currentPrivateChat;

          if (isPrivate && meUid === rUid && !belongsToCurrentView) {
            if (!pendingMp3ByPeer[sUid]) pendingMp3ByPeer[sUid] = [];
            pendingMp3ByPeer[sUid].push({ meta: entry.meta, blobUrl: blobUrl });
            if (!unreadPrivateMessages[entry.meta.senderUid])
              unreadPrivateMessages[entry.meta.senderUid] = 0;
            unreadPrivateMessages[entry.meta.senderUid]++;
            showToast(entry.meta.senderName + " (🎵 MP3)", entry.meta.senderUid);
            playNotificationSound();
            updateUserList();
            updateUnreadBadge();
          } else if (belongsToCurrentView) {
            addLiveMp3ToUI(entry.meta, blobUrl);
            if (meUid !== sUid) playNotificationSound();
          }

          if (meUid === sUid) {
            clearMp3ButtonLoading(entry.meta.transferId);
          }
        } catch (err) {
          console.error("MP3 decode error:", err);
          if (
            String(entry.meta.senderUid || "").toLowerCase() ===
            String(currentUid || "").toLowerCase()
          ) {
            clearMp3ButtonLoading(entry.meta.transferId);
          }
        }
      }
    })
    .subscribe();
}

function flushPendingMp3ForPeer(peerUid) {
  var key = String(peerUid || "").toLowerCase();
  if (!key || !pendingMp3ByPeer[key] || !pendingMp3ByPeer[key].length) return;
  pendingMp3ByPeer[key].forEach(function (item) {
    addLiveMp3ToUI(item.meta, item.blobUrl);
  });
  delete pendingMp3ByPeer[key];
}

function addLiveMp3ToUI(meta, blobUrl) {
  var container = document.getElementById("msgContainer");
  if (!container) return;

  var msgDiv = document.createElement("div");
  var isOwn =
    String(meta.senderUid || "").toLowerCase() ===
    String(currentUid || "").toLowerCase();
  msgDiv.className =
    "msg" + (isOwn ? " own" : "") + (meta.isPrivate ? " private" : "");

  var avatarHtml = getAvatarHtml(
    meta.senderName || "Άγνωστος",
    meta.senderUid || "unknown",
  );
  var timeStr = new Date(meta.timestamp || Date.now()).toLocaleTimeString("el", {
    hour: "2-digit",
    minute: "2-digit",
  });

  msgDiv.innerHTML =
    avatarHtml +
    '<div class="msg-content">' +
    '<div class="user">' +
    escapeHtml(meta.senderName || "Άγνωστος") +
    "</div>" +
    '<div class="text">' +
    '<div class="mp3-live-badge">🎵 Live MP3 (προσωρινό)</div>' +
    '<div class="mp3-live-title">' +
    escapeHtml(meta.fileName || "track.mp3") +
    "</div>" +
    '<div class="msg-audio-wrapper"><audio controls src="' +
    blobUrl +
    '" preload="metadata"></audio></div>' +
    "</div>" +
    '<div class="time">' +
    timeStr +
    "</div></div>";

  container.appendChild(msgDiv);
  scrollMessagesToBottom(50);
}

function arrayBufferToBase64(buffer) {
  var binary = "";
  var bytes = new Uint8Array(buffer);
  var len = bytes.byteLength;
  for (var i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

async function handleMp3Upload(event) {
  if (!isAuthenticatedSession()) {
    alert("⚠️ Πρέπει να συνδεθείς πρώτα!");
    event.target.value = "";
    return;
  }
  var file = event.target.files[0];
  if (!file) return;

  var isMp3 =
    file.type === "audio/mpeg" || file.name.toLowerCase().endsWith(".mp3");
  if (!isMp3) {
    alert("Μόνο αρχεία MP3!");
    event.target.value = "";
    return;
  }
  if (file.size > MP3_MAX_SIZE_BYTES) {
    alert("Το αρχείο είναι πολύ μεγάλο για live αποστολή (Max 8MB)!");
    event.target.value = "";
    return;
  }

  var isPrivate = Boolean(currentPrivateChat);
  var receiverUid = currentPrivateChat || null;
  if (isPrivate) {
    var targetName = currentPrivateChatName || "";
    var allowed = await hasPrivateChatPermission(targetName);
    if (!allowed) {
      alert("⛔ Δεν έχεις δικαίωμα ιδιωτικού μηνύματος σε άλλους χρήστες!");
      event.target.value = "";
      return;
    }
  }

  initLiveMp3Channel();

  var btn = document.getElementById("mp3Btn");
  var origHtml = btn ? btn.innerHTML : "";
  var transferId =
    "mp3_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6);

  setMp3ButtonLoading(transferId, file.name, origHtml);

  try {
    var arrayBuffer = await file.arrayBuffer();
    var totalChunks = Math.ceil(arrayBuffer.byteLength / MP3_CHUNK_SIZE);
    var nowTs = Date.now();

    for (var i = 0; i < totalChunks; i++) {
      var start = i * MP3_CHUNK_SIZE;
      var end = Math.min(start + MP3_CHUNK_SIZE, arrayBuffer.byteLength);
      var sliceB64 = arrayBufferToBase64(arrayBuffer.slice(start, end));

      await liveMp3Channel.send({
        type: "broadcast",
        event: "mp3_chunk",
        payload: {
          transferId: transferId,
          senderUid: currentUid,
          senderName: currentUser,
          receiverUid: receiverUid,
          isPrivate: isPrivate,
          fileName: file.name,
          timestamp: nowTs,
          chunkIndex: i,
          totalChunks: totalChunks,
          data: sliceB64,
        },
      });
      await new Promise(function (r) {
        setTimeout(r, 25);
      });
    }
  } catch (err) {
    clearMp3ButtonLoading(transferId);
    alert("Σφάλμα αποστολής MP3: " + err.message);
  } finally {
    event.target.value = "";
  }
}

window.addEventListener("beforeunload", function () {
  liveMp3ObjectUrls.forEach(function (u) {
    try {
      URL.revokeObjectURL(u);
    } catch (e) {}
  });
  liveMp3ObjectUrls = [];
});

