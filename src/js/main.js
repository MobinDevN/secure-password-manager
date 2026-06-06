// * Theme
const html = document.documentElement;

if (localStorage.theme === "dark") {
  html.classList.add("dark");
}

document.getElementById("theme-toggle").addEventListener("click", () => {
  html.classList.toggle("dark");

  localStorage.theme = html.classList.contains("dark") ? "dark" : "light";
  
  if (localStorage.theme == "dark") {
    document.getElementById("theme-toggle").innerHTML = `
        <svg class="w-6 h-6 text-slate-800 dark:text-slate-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5V3m0 18v-2M7.05 7.05 5.636 5.636m12.728 12.728L16.95 16.95M5 12H3m18 0h-2M7.05 16.95l-1.414 1.414M18.364 5.636 16.95 7.05M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/>
        </svg>

        `;
  } else {
    document.getElementById("theme-toggle").innerHTML = `
        <svg class="w-6 h-6 text-slate-800 dark:text-slate-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"d="M12 21a9 9 0 0 1-.5-17.986V3c-.354.966-.5 1.911-.5 3a9 9 0 0 0 9 9c.239 0 .254.018.488 0A9.004 9.004 0 0 1 12 21Z" />
        </svg>
    `;
  }
});

// * Save

let masterKey = null;

const addBtn = document.getElementById("add-btn");
const setupModal = document.getElementById("setupModal");
const addPasswordModal = document.getElementById("addPasswordModal");
const unlockModal = document.getElementById("unlockModal");

const errorBox = document.getElementById("errorBox");
const passwordList = document.getElementById("passwordList");

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");

  setTimeout(() => {
    errorBox.classList.add("hidden");
  }, 3000);
}

function loadVault() {
  return JSON.parse(localStorage.getItem("vault"));
}

function saveVault(vault) {
  localStorage.setItem("vault", JSON.stringify(vault));
}

async function deriveKey(password, salt) {
  const enc = new TextEncoder();

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: new Uint8Array(salt),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

async function encryptData(key, data) {
  const enc = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(JSON.stringify(data)),
  );

  return {
    iv: Array.from(iv),
    data: Array.from(new Uint8Array(encrypted)),
  };
}

async function decryptData(key, data) {
  const dec = new TextDecoder();

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: new Uint8Array(data.iv) },
    key,
    new Uint8Array(data.data),
  );

  return JSON.parse(dec.decode(decrypted));
}

async function renderPasswords() {
  const vault = loadVault();
  const searchValue = document
    .getElementById("searchInput")
    .value.toLowerCase();

  passwordList.innerHTML = "";

  if (!vault || vault.passwords.length === 0) {
    passwordList.innerHTML = `
      <div class="text-center py-4 text-sm opacity-70 text-slate-900 dark:text-slate-400">
        No passwords saved yet. Add your first one!
      </div>
    `;
    return;
  }

  const filtered = [];

  for (const item of vault.passwords) {
    try {
      const data = await decryptData(masterKey, item.data);

      const match =
        data.account.toLowerCase().includes(searchValue) ||
        data.username.toLowerCase().includes(searchValue);

      if (match) filtered.push({ item, data });
    } catch (err) {
      console.error(err);
    }
  }

  if (filtered.length === 0) {
    passwordList.innerHTML = `
      <div class="text-center py-4 text-sm opacity-70 text-slate-900 dark:text-slate-400">
        No results found for this search.
      </div>
    `;
    return;
  }

  // رندر کارت‌ها
  for (const { item, data } of filtered) {
    const card = document.createElement("div");

    card.className =
      "password-card bg-slate-300 dark:bg-slate-900 dark:text-slate-500 rounded-xl px-3 py-4 shadow-sm transition-all duration-300 opacity-100 translate-y-0";

    card.innerHTML = `
      <div class="flex items-center justify-between">
        <div>
          <span class="text-xs opacity-60">Account</span><br>
          <span class="text-lg dark:text-slate-300 text-slate-800">${data.account}</span>
        </div>

        <div class="text-xs">
          U: **** <br>
          P: ****
        </div>
      </div>

      <hr class="mt-3 border-slate-500/20">

      <div class="flex gap-2 mt-3">
        <button class="viewBtn text-sm px-3 py-1 rounded bg-indigo-500 text-white">
          View
        </button>

        <button class="deleteBtn text-sm px-3 py-1 rounded bg-red-500 text-white">
          Delete
        </button>
      </div>

      <div class="revealed hidden mt-4 p-3 rounded bg-slate-200 dark:bg-slate-800 text-sm">

        <div class="flex justify-between mb-2">
          <span>Username</span>
          <div class="flex items-center gap-2">
            <span class="username text-slate-900 dark:text-white">${data.username}</span>
            <button class="copyUser text-xs">
              <svg xmlns="http://www.w3.org/2000/svg" 
                width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>
        </div>

        <div class="flex justify-between">
          <span>Password</span>
          <div class="flex items-center gap-2">
            <span class="password text-slate-900 dark:text-white">${data.password}</span>
            <button class="copyPass text-xs">
              <svg xmlns="http://www.w3.org/2000/svg" 
                width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          </div>
        </div>

      </div>
    `;

    passwordList.appendChild(card);

    const viewBtn = card.querySelector(".viewBtn");
    const revealed = card.querySelector(".revealed");

    viewBtn.onclick = () => {
      revealed.classList.toggle("hidden");
      viewBtn.textContent = revealed.classList.contains("hidden")
        ? "View"
        : "Hide";
    };

    card.querySelector(".copyUser").onclick = () => {
      navigator.clipboard.writeText(data.username);
    };

    card.querySelector(".copyPass").onclick = () => {
      navigator.clipboard.writeText(data.password);
    };

    card.querySelector(".deleteBtn").onclick = () => {
      card.classList.add("opacity-0", "translate-y-3");

      setTimeout(() => {
        const vault = loadVault();
        vault.passwords = vault.passwords.filter((p) => p.id !== item.id);
        saveVault(vault);

        card.remove();

        renderPasswords();
      }, 300);
    };
  }
}

addBtn.onclick = () => {
  const vault = loadVault();

  if (!vault) {
    setupModal.classList.remove("hidden");
  } else {
    if (!masterKey) {
      unlockModal.classList.remove("hidden");
      return;
    }

    addPasswordModal.classList.remove("hidden");
  }
};

document.getElementById("saveMasterPassword").onclick = async () => {
  const password = document.getElementById("masterPasswordInput").value;

  if (!password) {
    showError("Enter master password");
    return;
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));

  masterKey = await deriveKey(password, salt);

  const check = await encryptData(masterKey, "vault-check");

  const vault = {
    salt: Array.from(salt),
    check: check,
    passwords: [],
  };

  saveVault(vault);

  setupModal.classList.add("hidden");
  addPasswordModal.classList.remove("hidden");
};

document.getElementById("savePassword").onclick = async () => {
  const account = document.getElementById("account").value;
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  if (!account || !username || !password) {
    showError("Fill all fields");
    return;
  }

  const entry = { account, username, password };

  const encrypted = await encryptData(masterKey, entry);

  const vault = loadVault();

  vault.passwords.push({
    id: crypto.randomUUID(),
    data: encrypted,
  });

  saveVault(vault);
  document.getElementById("account").value = "";
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";

  addPasswordModal.classList.add("hidden");

  renderPasswords();
};

document.getElementById("unlockBtn").onclick = async () => {
  const password = document.getElementById("unlockPassword").value;
  const vault = loadVault();

  try {
    masterKey = await deriveKey(password, vault.salt);

    const check = await decryptData(masterKey, vault.check);

    if (check !== "vault-check") {
      throw new Error("wrong password");
    }

    unlockModal.classList.add("hidden");
    renderPasswords();
  } catch (e) {
    masterKey = null;
    showError("Wrong master password");
  }
};

function init() {
  const vault = loadVault();

  if (!vault) return;

  unlockModal.classList.remove("hidden");
}

init();
document.getElementById("searchInput").addEventListener("input", () => {
  renderPasswords();
});

addPasswordModal.addEventListener("click", (e) => {
  if (e.target === addPasswordModal) {
    addPasswordModal.classList.add("hidden");
  }
});

document.getElementById("lockBtn").onclick = () => {
  masterKey = null;
  document.getElementById("passwordList").innerHTML = `
      <div class="text-center py-4 text-sm opacity-70 text-slate-900 dark:text-slate-400">
        No results found for this search.
      </div>
    `;
  unlockModal.classList.remove("hidden");
  document.getElementById("unlockPassword").value = "";
  document.getElementById("appContainer").classList.add("blur-lock");
};

function setVH() {
  document.documentElement.style.setProperty(
    "--vh",
    window.innerHeight * 0.01 + "px"
  );
}

setVH();
window.addEventListener("resize", setVH);
