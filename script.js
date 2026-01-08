let cart = [];
let ordersData = JSON.parse(localStorage.getItem('lumos_v11_orders')) || [];
let activeRole = "";
let currentUser = "";
let currentTutorObj = null;
let selectedTutor = "";
let selectedUploadType = "module";
let submissionsData = JSON.parse(localStorage.getItem('lumos_v11_subs')) || [];
let tutors = JSON.parse(localStorage.getItem('lumos_v11_tutors')) || [
    { id: 1, name: "Albus Dumbledore", subject: "Ancient Magic", img: "https://i.pinimg.com/736x/f5/ca/76/f5ca76453e594e19ecc648174182c896.jpg", work: [] },
    { id: 2, name: "Minerva McGonagall", subject: "Transfiguration", img: "https://vignette.wikia.nocookie.net/harrypotter/images/b/b3/Minerva_McGonagall_Headshot_1.jpg", work: [] },
    { id: 3, name: "Severus Snape", subject: "Potions", img: "https://vignette.wikia.nocookie.net/harrypotter/images/a/a3/Severus_Snape_Headshot_1.jpg", work: [] },
    { id: 4, name: "Remus Lupin", subject: "DADA", img: "https://i.pinimg.com/1200x/66/34/2f/66342fa4aca681e3ce18e072f8732e31.jpg", work: [] }
];

// AUTH FUNCTIONS
function openAuth(role) {
    activeRole = role;
    document.getElementById('initialChoice').style.display = 'none';
    document.getElementById('authForm').style.display = 'block';
}

function toggleAuth(signup) {
    document.getElementById('formTitle').innerText = signup ? "Create Account" : "Sign In";
    document.getElementById('loginActions').style.display = signup ? 'none' : 'block';
    document.getElementById('signupActions').style.display = signup ? 'block' : 'none';
}

function backToChoice() {
    document.getElementById('initialChoice').style.display = 'block';
    document.getElementById('authForm').style.display = 'none';
}

function handleSignup() {
    const name = document.getElementById('nameInput').value.trim();
    const pass = document.getElementById('passInput').value.trim();
    if (!name || !pass) return alert("Punan ang pangalan at password.");

    const userCredentials = { name: name, password: pass, role: activeRole };
    localStorage.setItem(`lumos_v11_${activeRole}_${name}`, JSON.stringify(userCredentials));

    currentUser = name;
    localStorage.setItem('lumos_session_user', name);
    localStorage.setItem('lumos_session_role', activeRole);
    alert("Account created successfully!");
    loginSuccess();
}

function handleLogin() {
    const emailInput = document.getElementById('nameInput').value.trim();
    const passInput = document.getElementById('passInput').value.trim();

    const facultyList = {
        "albus@lumos.edu": { name: "Albus Dumbledore", pass: "headmaster123" },
        "minerva@lumos.edu": { name: "Minerva McGonagall", pass: "transfigure2026" },
        "severus@lumos.edu": { name: "Severus Snape", pass: "always88" },
        "remus@lumos.edu": { name: "Remus Lupin", pass: "moony456" }
    };

    if (activeRole === 'Faculty' && facultyList[emailInput]) {
        const tutor = facultyList[emailInput];
        if (tutor.pass === passInput) {
            currentUser = tutor.name;
            localStorage.setItem('lumos_session_user', currentUser);
            localStorage.setItem('lumos_session_role', activeRole);
            loginSuccess();
        } else { alert("Wrong Password!"); }
    } else {
        const savedData = localStorage.getItem(`lumos_v11_${activeRole}_${emailInput}`);
        if (savedData) {
            const user = JSON.parse(savedData);
            if (user.password === passInput) {
                currentUser = emailInput;
                localStorage.setItem('lumos_session_user', currentUser);
                localStorage.setItem('lumos_session_role', activeRole);
                loginSuccess();
            } else { alert("Wrong Password! Try Again"); }
        } else { alert("Incorrect email"); }
    }
}

function loginSuccess() {
    // Idagdag ito sa loob ng loginSuccess function
    document.getElementById('profileDisplayTitle').innerText = currentUser;
    document.getElementById('editName').value = currentUser;
    document.body.style.overflow = 'auto'; // Pwede na ulit mag-scroll pag nasa loob na ng portal
    document.getElementById('loginLanding').style.display = 'none';
    document.getElementById('mainNav').style.display = 'flex';
    document.getElementById('headerDisplayName').innerText = currentUser;
    document.getElementById('dropName').innerText = currentUser;
    document.getElementById('dropRole').innerText = activeRole + " Portal";

    // Pag-handle sa Header Buttons base sa Role
    const navPortal = document.getElementById('navPortal');
    const navShop = document.getElementById('navShop');
    const navCart = document.getElementById('navCart');

    if (activeRole === 'Faculty') {
        document.getElementById('studentDash').style.display = 'none'; // Lock hide
        renderFacultyDash();
        showPage('facultyDash');
    } else {
        document.getElementById('facultyDash').style.display = 'none'; // Lock hide
        renderStream();
        showPage('studentDash');
    }
}

function renderFacultyDash() {
    const facultyDash = document.getElementById('facultyDash');

    // 1. ORDER TRACKING SECTION
    let orderSection = document.getElementById('facultyOrderSection');
    if (!orderSection) {
        orderSection = document.createElement('div');
        orderSection.id = 'facultyOrderSection';
        orderSection.className = 'admin-card';
        orderSection.style.margin = '40px 5%';
        facultyDash.appendChild(orderSection);
    }

    orderSection.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <h3 class="admin-title" style="margin:0;">📦 Bookstore Orders Tracking</h3>
            <button class="btn-delete" style="padding: 8px 15px; background:#b23b3b; color:white; border:none; border-radius:5px; cursor:pointer;" onclick="clearAllOrders()">Clear All History</button>
        </div>
        <table class="grade-table" style="width:100%">
            <thead>
                <tr style="background:var(--primary); color:white;">
                    <th>Order ID</th>
                    <th>Student Name</th>
                    <th>Items Purchased</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${ordersData.length === 0 ? '<tr><td colspan="6" style="text-align:center; padding:20px;">No orders found.</td></tr>' :
            ordersData.map((o, idx) => `
                    <tr>
                        <td>${o.orderId}</td>
                        <td>${o.customer} <br><small>${o.phone}</small></td>
                        <td>${o.items.map(i => i.name).join(', ')}</td>
                        <td>₱${o.total}</td>
                        <td><span style="color:green; font-weight:bold;">Paid (COD)</span></td>
                        <td><button class="btn-delete" style="background:#b23b3b; color:white; border:none; padding:5px 10px; border-radius:4px;" onclick="deleteOrder(${idx})">Delete</button></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;

    // 2. GRADING SYSTEM SECTION
    const gBody = document.getElementById('gradeTableBody');
    if (gBody) {
        const mySubs = submissionsData.filter(s => s.tutor === currentUser);
        gBody.innerHTML = mySubs.map((s, i) => {
            let realIdx = submissionsData.indexOf(s);
            return `
                <tr>
                    <td><input type="text" value="${s.student}" id="std-${realIdx}"></td>
                    <td><input type="text" value="${s.activity}" id="act-${realIdx}"></td>
                    <td><input type="text" value="${s.grade}" id="grd-${realIdx}"></td>
                    <td>
                        <button class="btn-save" onclick="saveGrade(${realIdx})">Save</button>
                        <button class="btn-delete" style="background:#b23b3b; color:white; border:none; padding:5px 10px; border-radius:4px;" onclick="deleteGrade(${realIdx})">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
    }
}
function showPage(pageId) {
    // Listahan ng lahat ng main pages/sections mo
    const pages = ['studentDash', 'facultyDash', 'shop', 'checkout', 'editProfile'];

    pages.forEach(id => {
        const pg = document.getElementById(id);
        if (pg) {
            pg.style.display = 'none'; // Itatago lahat
        }
    });

    // Ipapakita ang tamang page
    const activePage = document.getElementById(pageId);
    if (activePage) {
        activePage.style.display = 'block';
    }

    // Isara ang dropdown kung nakabukas
    const drop = document.getElementById('profDrop');
    if (drop) drop.classList.remove('show');

    // FORCE HIDE: Siguraduhin na kung Faculty ang gamit, 
    // laging nakatago ang student components kahit anong mangyari.
    if (activeRole === 'Faculty') {
        const stdDash = document.getElementById('studentDash');
        if (stdDash) stdDash.style.display = 'none';
    }
}
function setUploadType(type) {
    selectedUploadType = type;
    document.getElementById('btnTypeMod').classList.toggle('active', type === 'module');
    document.getElementById('btnTypeAct').classList.toggle('active', type === 'act');
}

function addGradeEntry() {
    submissionsData.push({ student: "New Student", activity: "New Activity", grade: "0", tutor: currentUser });
    localStorage.setItem('lumos_v11_subs', JSON.stringify(submissionsData));
    renderFacultyDash();
}

function addModule() {
    const titleInput = document.getElementById('newModuleTitle');
    const title = titleInput.value.trim();
    if (!title) return alert("Please enter a title");
    let tIdx = tutors.findIndex(t => t.name.toLowerCase() === currentUser.toLowerCase());
    if (tIdx === -1) {
        tutors.push({ id: Date.now(), name: currentUser, subject: "General Magic", img: "https://cdn-icons-png.flaticon.com/512/1144/1144760.png", work: [] });
        tIdx = tutors.length - 1;
    }
    tutors[tIdx].work.push({ id: Date.now(), t: title, type: selectedUploadType });
    localStorage.setItem('lumos_v11_tutors', JSON.stringify(tutors));
    titleInput.value = "";
    renderWorkList();
}

function renderWorkList() {
    const listContainer = document.getElementById('moduleList');
    if (!listContainer) return;
    const currentTutor = tutors.find(t => t.name.toLowerCase() === currentUser.toLowerCase());
    if (!currentTutor || !currentTutor.work) return;
    listContainer.innerHTML = currentTutor.work.map((item, index) => `
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px; border: 1px solid #e0e0e0; border-radius: 8px; background: white; margin-top: 15px;">
            <div style="display: flex; align-items: center; gap: 12px;">
                <span style="font-weight: 500;">${item.t}</span>
                <span style="font-size: 0.7rem; background: #eceff1; padding: 3px 10px; border-radius: 4px;">${item.type.toUpperCase()}</span>
            </div>
            <button onclick="deleteWork(${index})" style="background: #a62c2b; color: white; border: none; border-radius: 4px; width: 32px; height: 32px;">✕</button>
        </div>
    `).join('');
}

function deleteWork(index) {
    let tIdx = tutors.findIndex(t => t.name.toLowerCase() === currentUser.toLowerCase());
    if (tIdx !== -1) {
        tutors[tIdx].work.splice(index, 1);
        localStorage.setItem('lumos_v11_tutors', JSON.stringify(tutors));
        renderWorkList();
    }
}

function deleteOrder(idx) {
    if (confirm("Delete this order?")) {
        ordersData.splice(idx, 1);
        localStorage.setItem('lumos_v11_orders', JSON.stringify(ordersData));
        renderFacultyDash();
    }
}

function clearAllOrders() {
    if (ordersData.length === 0) return alert("NO RECORDS!");
    if (confirm("Clear all history?")) {
        ordersData = [];
        localStorage.setItem('lumos_v11_orders', JSON.stringify(ordersData));
        renderFacultyDash();
    }
}

function saveGrade(idx) {
    const btn = event.target;
    submissionsData[idx].student = document.getElementById(`std-${idx}`).value;
    submissionsData[idx].activity = document.getElementById(`act-${idx}`).value;
    submissionsData[idx].grade = document.getElementById(`grd-${idx}`).value;
    localStorage.setItem('lumos_v11_subs', JSON.stringify(submissionsData));
    btn.innerText = "SAVED!";
    setTimeout(() => { btn.innerText = "Save"; renderFacultyDash(); }, 1000);
}

function deleteGrade(idx) {
    if (confirm("Delete this grade entry?")) {
        submissionsData.splice(idx, 1);
        localStorage.setItem('lumos_v11_subs', JSON.stringify(submissionsData));
        renderFacultyDash();
    }
}

function renderStream() {
    const feed = document.getElementById('streamFeed');
    if (!feed) return;

    const currentTutors = JSON.parse(localStorage.getItem('lumos_v11_tutors')) || tutors;

    // DITO NATIN I-FILTER: Tatanggalin si Albus at Christine sa display
    const filteredTutors = currentTutors.filter(t =>
        t.name !== "AlbusDumbledore_" &&
        t.name !== "Christine Joy" &&
        t.name !== "christinejoy@gmail.com"
    );

    feed.innerHTML = filteredTutors.map(t => `
        <div class="tutor-feed-item" onclick="openTutorModal(${t.id})" style="display: flex; align-items: center; gap: 16px;">
            <img src="${t.img}" class="tutor-img-small"> 
            <div>
                <div style="font-weight: 600;">${t.name} posted new materials</div>
                <div style="font-size: 0.8rem; color: #5f6368;">Subject: ${t.subject}</div>
            </div>
        </div>
    `).join('');
}
function openTutorModal(id) {
    const currentTutors = JSON.parse(localStorage.getItem('lumos_v11_tutors')) || tutors;
    const t = currentTutors.find(x => x.id == id);
    if (!t) return;

    document.getElementById('modalTutorName').innerText = t.name;
    document.getElementById('modalTutorSub').innerText = t.subject;
    document.getElementById('modalTutorImg').src = t.img;

    const workContainer = document.getElementById('classworkList');

    // ETO ANG PINAKAMAHALAGANG PALIT:
    // Kung walang laman ang work (o kahit meron, basta gusto mong empty), 
    // lilitaw ang "No materials"
    if (!t.work || t.work.length === 0) {
        workContainer.innerHTML = `
            <div style="text-align:center; padding: 20px; color: #777;">
                <p>No materials posted yet.</p>
            </div>`;
    } else {
        workContainer.innerHTML = t.work.map(w => `
            <div class="classwork-container">
                <div class="classwork-row" onclick="toggleExp('${w.id}')">
                    <div style="flex-grow:1;">${w.t}</div>
                    <span>▼</span>
                </div>
                <div id="exp-${w.id}" style="display:none; padding:15px; background:#f9f9f9;">
                    ${w.type === 'act' ? `<input type="text" id="input-${w.id}" placeholder="Type answer..."> <button onclick="submitToTutor('${t.name}', '${w.t}', '${w.id}')">Turn In</button>` : 'Module Content Attached'}
                </div>
            </div>
        `).join('');
    }

    document.getElementById('submitModal').style.display = 'flex';
}

function submitToTutor(tutorName, activityTitle, id) {
    const val = document.getElementById(`input-${id}`).value;
    if (!val) return alert("Please enter something.");
    submissionsData.push({ student: currentUser, activity: activityTitle, grade: "Pending", tutor: tutorName });
    localStorage.setItem('lumos_v11_subs', JSON.stringify(submissionsData));
    alert("Submitted!");
}

function toggleExp(id) {
    const el = document.getElementById(`exp-${id}`);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function addToCart(name, price, img) {
    // Siguraduhin na kasama ang img sa pag-push sa cart
    cart.push({
        name: name,
        price: parseFloat(price), // Siguraduhing number ang price
        img: img
    });
    updateCartUI();
    alert(name + " added to cart!");
}

function updateCartUI() {
    const itemsDiv = document.getElementById('cartItems');
    const totalSpan = document.getElementById('cartTotal');
    let total = cart.reduce((sum, item) => sum + item.price, 0);
    if (itemsDiv) itemsDiv.innerHTML = cart.map(i => `<div class="cart-entry"><span>${i.name}</span><span>₱${i.price}</span></div>`).join('');
    if (totalSpan) totalSpan.innerText = total;
}

function toggleCart() {
    const cart = document.getElementById('cartDrawer');
    if (cart.style.display === 'none' || cart.style.display === '') {
        cart.style.display = 'block';
    } else {
        cart.style.display = 'none';
    }
}
function placeOrder() {
    const name = document.getElementById('shipName').value;
    const addr = document.getElementById('shipAddress').value;
    const ph = document.getElementById('shipPhone').value;
    if (!name || !addr || !ph || cart.length === 0) return alert("Complete details and cart first.");

    const newOrder = {
        orderId: "LUMOS-" + Date.now().toString().slice(-6),
        customer: name,
        phone: ph,
        total: cart.reduce((s, i) => s + i.price, 0),
        items: [...cart],
        date: new Date().toLocaleString()
    };

    ordersData.push(newOrder);
    localStorage.setItem('lumos_v11_orders', JSON.stringify(ordersData));
    showReceipt(newOrder);
    cart = []; updateCartUI();
}
function processPayment() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    // 1. Kunin ang piniling Mode of Payment (mop ang name sa html mo bes)
    const selectedMOP = document.querySelector('input[name="mop"]:checked').value;

    // 2. Compute Total
    const total = cart.reduce((sum, item) => sum + item.price, 0);

    // 3. Create Order Object
    const newOrder = {
        orderId: "LUM-" + Math.floor(Math.random() * 1000000),
        customer: currentUser,
        items: [...cart],
        total: total, // Ginawa nating 'total' para match sa showReceipt
        paymentMethod: selectedMOP,
        date: new Date().toLocaleString()
    };

    // 4. Isave sa Orders Data
    ordersData.push(newOrder);
    localStorage.setItem('lumos_v11_orders', JSON.stringify(ordersData));

    // 5. Ipakita ang Receipt Modal
    showReceipt(newOrder);

    // 6. Linisin ang Cart
    cart = [];
    updateCartUI();
}

function showReceipt(order) {
    const receiptModal = document.getElementById('receiptModal');
    const receiptItems = document.getElementById('receiptItems');
    const receiptTotal = document.getElementById('receiptTotalDisplay');

    // I-display ang listahan ng binili sa receipt
    receiptItems.innerHTML = `
        <div style="text-align: left; margin-bottom: 15px;">
            <p><strong>Order ID:</strong> ${order.orderId}</p>
            <p><strong>Payment via:</strong> ${order.paymentMethod}</p>
            <hr>
        </div>
    `;

    order.items.forEach(item => {
        receiptItems.innerHTML += `
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>${item.name}</span>
                <span>₱${item.price.toLocaleString()}</span>
            </div>
        `;
    });

    receiptTotal.innerText = `₱${order.totalAmount.toLocaleString()}`;
    receiptModal.style.display = 'flex';
}
// Dagdagan o i-update ang function na ito sa script.js
function prepareCheckout() {
    const checkoutItemsDiv = document.getElementById('checkoutItems');
    const checkoutTotalSpan = document.getElementById('checkoutTotal');

    // Siguraduhin na may laman ang cart
    if (cart.length === 0) {
        alert("Your cart is empty, bestie!");
        showPage('shop');
        return;
    }

    // Linisin muna ang display para hindi mag-duplicate
    checkoutItemsDiv.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price;
        // Gumamit ng default icon kung sakaling walang item.img
        const itemImg = item.img || "https://cdn-icons-png.flaticon.com/512/3389/3389081.png";

        checkoutItemsDiv.innerHTML += `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding: 10px; background: #f9f9f9; border-radius: 8px;">
            <div style="display: flex; align-items: center; gap: 10px;">
                <img src="${itemImg}" style="width: 40px; height: 40px; border-radius: 5px; object-fit: cover;">
                <span>${item.name}</span>
            </div>
            <span style="font-weight: bold;">₱${item.price.toLocaleString()}</span>
        </div>
    `;
    });

    // I-update ang Total Amount
    checkoutTotalSpan.innerText = `₱${total.toLocaleString()}`;

    // Ipakita na ang Checkout Page
    showPage('checkout');
}

function showReceipt(order) {
    document.getElementById('receiptRef').innerText = order.orderId;
    document.getElementById('receiptTotalDisplay').innerText = "₱" + order.total;
    document.getElementById('receiptModal').style.display = 'flex';
}

function closeReceipt() { document.getElementById('receiptModal').style.display = 'none'; showPage('studentDash'); }

window.addEventListener('DOMContentLoaded', () => {
    const savedUser = localStorage.getItem('lumos_session_user');
    const savedRole = localStorage.getItem('lumos_session_role');
    const savedEmail = localStorage.getItem('lumos_session_email');
    const savedContact = localStorage.getItem('lumos_session_contact');

    if (savedUser && savedRole) {
        currentUser = savedUser;
        activeRole = savedRole;
        loginSuccess();

        // Number 3: I-load ang data sa Profile Inputs para hindi empty
        if (document.getElementById('editName')) document.getElementById('editName').value = savedUser;
        if (document.getElementById('editEmail')) document.getElementById('editEmail').value = savedEmail || "";
        if (document.getElementById('editContact')) document.getElementById('editContact').value = savedContact || "";
    }
});
function logoutSession() {
    // 1. Linisin ang login data
    localStorage.removeItem('lumos_session_user');
    localStorage.removeItem('lumos_session_role');

    // 2. I-redirect pabalik sa main index page
    window.location.href = "index.html";

    // Itago ang nav at portal content
    document.getElementById('mainNav').style.display = 'none';
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => p.style.display = 'none');

    // Ipakita ang login landing (yung fixed box)
    const loginLanding = document.getElementById('loginLanding');
    loginLanding.style.display = 'flex';

    // Force i-reset ang scroll ng body sa taas
    window.scrollTo(0, 0);
    document.body.style.overflow = 'hidden';
}
function goBack() {
    if (activeRole === 'Faculty') {
        showPage('facultyDash');
    } else {
        showPage('studentDash');
    }
}
function closeCartAndGoToShop() {
    // Isara ang cart drawer
    const cart = document.getElementById('cartDrawer');
    if (cart) cart.style.display = 'none';

    // Lipat sa shop page
    showPage('shop');
}
function updateProfile() {
    // 1. Kunin ang values mula sa inputs
    const newName = document.getElementById('editName').value.trim();
    const newEmail = document.getElementById('editEmail').value.trim();
    const newContact = document.getElementById('editContact').value.trim();

    if (newName === "" || newEmail === "") {
        alert("Don't forget your Name and Email");
        return;
    }

    // 2. I-update ang global variable
    currentUser = newName;

    // 3. I-update ang lahat ng display elements sa UI (Interface)
    // Ito yung sa Header Nav
    document.getElementById('headerDisplayName').innerText = newName;

    // Ito yung sa Dropdown Menu
    if (document.getElementById('dropName')) {
        document.getElementById('dropName').innerText = newName;
    }

    // Ito yung sa mismong Profile Page title
    if (document.getElementById('profileDisplayTitle')) {
        document.getElementById('profileDisplayTitle').innerText = newName;
    }

    // 4. I-save sa LocalStorage para kahit i-refresh, andun pa rin
    localStorage.setItem('lumos_session_user', newName);
    localStorage.setItem('lumos_session_email', newEmail); // Eto yung para sa email
    localStorage.setItem('lumos_session_contact', newContact);

    alert("Your Information just been updated");

    // 5. Bumalik sa Dashboard pagkatapos mag-save
    showPage('studentDash');
}