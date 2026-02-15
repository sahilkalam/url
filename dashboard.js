import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, query, onSnapshot, orderBy, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDrwp7AC4JkoxCYi-Wx-xy8LJVhqgnCcrA",
    authDomain: "first-ac771.firebaseapp.com",
    projectId: "first-ac771",
    storageBucket: "first-ac771.firebasestorage.app",
    messagingSenderId: "397409630935",
    appId: "1:397409630935:web:4d5c237569eb4687344e92"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ADMIN_EMAIL = "sahilkalam93@gmail.com"; 
let isAdmin = false;

onAuthStateChanged(auth, (user) => {
    if (!user) window.location.href = 'index.html';
    else {
        if(user.email === ADMIN_EMAIL) {
            isAdmin = true;
            document.getElementById('adminSection').classList.remove('hidden');
        }
        loadData();
    }
});

document.getElementById('logoutBtn').onclick = () => signOut(auth);

// Add Data
document.getElementById('addBtn').onclick = async () => {
    const title = document.getElementById('vTitle').value;
    const url = document.getElementById('vUrl').value;
    const desc = document.getElementById('vDesc').value;
    if(!title || !url) return alert("Fill title and URL");

    await addDoc(collection(db, "sharedLinks"), {
        title, url, desc, time: new Date()
    });
    alert("Added!");
    document.getElementById('vTitle').value = '';
    document.getElementById('vUrl').value = '';
    document.getElementById('vDesc').value = '';
};

// Delete Data
window.removeLink = async (id) => {
    if(confirm("Delete this?")) await deleteDoc(doc(db, "sharedLinks", id));
};

// Load Data
function loadData() {
    onSnapshot(query(collection(db, "sharedLinks"), orderBy("time", "desc")), (snap) => {
        const grid = document.getElementById('linksGrid');
        grid.innerHTML = '';
        snap.forEach(d => {
            const item = d.data();
            const delBtn = isAdmin ? `<button onclick="removeLink('${d.id}')" class="text-red-500 text-sm font-bold">Delete</button>` : '';
            grid.innerHTML += `
                <div class="bg-white p-5 rounded-xl shadow-sm border">
                    <h3 class="font-bold text-lg">${item.title}</h3>
                    <p class="text-gray-500 text-sm my-2">${item.desc || ''}</p>
                    <div class="flex justify-between items-center mt-4 border-t pt-3">
                        <a href="${item.url}" target="_blank" class="text-blue-600 font-bold">View Link</a>
                        ${delBtn}
                    </div>
                </div>`;
        });
    });
}

// Search Logic
document.getElementById('searchInput').oninput = (e) => {
    const val = e.target.value.toLowerCase();
    document.querySelectorAll('#linksGrid > div').forEach(card => {
        const text = card.querySelector('h3').innerText.toLowerCase();
        card.style.display = text.includes(val) ? 'block' : 'none';
    });
};