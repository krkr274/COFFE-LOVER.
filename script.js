/* --- Global Variables --- */
let currentSelectedDrink = {}; // عشان نحفظ المشروب مؤقتاً لحد ما نختار الاضافات

document.addEventListener('DOMContentLoaded', function() {
    console.log("System Ready!"); 
    updateHeader(); // تحديث الهيدر بحالة تسجيل الدخول
    
    // تشغيل دالة عرض السلة لو احنا في صفحة About.html
    if (document.getElementById('cartItemsContainer')) {
        displayCart();
    }
    
    // --- Login Form Logic ---
   // --- كود تسجيل الدخول (Login) ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const userInp = document.getElementById('username').value;
        const passInp = document.getElementById('password').value;
        
        // بنجيب بيانات المستخدم اللي سجل قبل كدة في صفحة الـ Signup
        const stored = JSON.parse(localStorage.getItem('registeredUser'));

        if (stored && userInp === stored.name && passInp === stored.pass) {
            // حفظ حالة الدخول
            localStorage.setItem('currentUser', stored.name);
            alert('Welcome Back, ' + stored.name + '!');
            
            // التوجيه لصفحة الأوردرات زي ما طلبت
            window.location.href = 'index.html'; 
        } else {
            alert('Invalid Username or Password! Did you register?');
        }
    });
}

    // --- Signup Form Logic ---
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('fullname').value;
            const email = document.getElementById('email').value;
            const pass = document.getElementById('password').value;
            const confirmPass = document.getElementById('confirm-password').value;

            if (pass !== confirmPass) {
                alert("Passwords do not match!");
                return;
            }

            localStorage.setItem('registeredUser', JSON.stringify({ name: name, pass: pass, email: email }));
            alert('Account Created! Redirecting to Login...');
            window.location.href = 'Login.html'; 
        });
    }
});

/* --- 1. Header & Auth Functions --- */
function updateHeader() {
    const currentUser = localStorage.getItem('currentUser');
    const headerRight = document.querySelector('.header-right');

    if (currentUser && headerRight) {
        headerRight.innerHTML = `
            <a href="index.html">Home</a>
            <a href="Order.html">Order</a>
            <a href="About.html">My-Orders</a>
            <a href="#" style="color: #ffd700; font-weight: bold; text-transform: capitalize;">Hi, ${currentUser}</a>
            <a href="#" id="logoutBtn" style="color: #ff4444;">Logout</a>
        `;
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            if(confirm("Are you sure you want to logout?")) {
                localStorage.removeItem('currentUser');
                window.location.href = 'index.html';
            }
        });
    }
}


// دالة بتشتغل لما تدوس "Add Extras" أو "No Thanks"
function finalizeOrder(withExtras) {
    if (withExtras) {
        // تجميع الاضافات المختارة
        const checkboxes = document.querySelectorAll('.addons-grid input[type="checkbox"]:checked');
        checkboxes.forEach(box => {
            let addonName = box.value;
            let addonPrice = parseFloat(box.getAttribute('data-price'));
            
            currentSelectedDrink.addons.push({
                name: addonName,
                price: addonPrice
            });
            
            currentSelectedDrink.finalPrice += addonPrice;
        });
    }

    saveToCart(currentSelectedDrink);
    
    // إخفاء المودال
    document.getElementById('addonsModal').style.display = 'none';
}
function addToCart(name, price, image) {
    // 1. التحقق هل المستخدم مسجل دخول أم لا
    const currentUser = localStorage.getItem('currentUser');

    if (!currentUser) {
        // لو مش مسجل دخول، بنطلعه رسالة ونوديه لصفحة الـ Login
        alert("Please Login or Register first to start ordering! 😊");
        window.location.href = 'Login.html'; 
        return; // بنوقف تنفيذ الكود هنا ومبنشغلش المودال
    }

    // 2. لو مسجل دخول، الكود بيكمل عادي ويفتح مودال الإضافات
    currentSelectedDrink = {
        name: name,
        basePrice: parseFloat(price),
        finalPrice: parseFloat(price),
        image: image,
        addons: []
    };

    const modal = document.getElementById('addonsModal');
    if (modal) {
        const checkboxes = modal.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(cb => cb.checked = false);
        modal.style.display = 'flex';
    } else {
        saveToCart(currentSelectedDrink);
    }
}
// دالة الحفظ الفعلي في LocalStorage
function saveToCart(drinkObj) {
    let cart = JSON.parse(localStorage.getItem('coffeeCart')) || [];
    cart.push(drinkObj);
    localStorage.setItem('coffeeCart', JSON.stringify(cart));
    
    // Show simple notification
    alert(`${drinkObj.name} added to cart successfully! ☕`);
}

/* --- 3. Cart Display Logic (About.html) --- */
function displayCart() {
    const container = document.getElementById('cartItemsContainer');
    const totalElement = document.getElementById('totalAmount');
    let cart = JSON.parse(localStorage.getItem('coffeeCart')) || [];
    
    container.innerHTML = '';
    let grandTotal = 0;

    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart-msg">Your cart is empty. <br><a href="Order.html" style="color:#795548; text-decoration:underline;">Order Now</a></div>';
        totalElement.innerText = '$0.00';
        return;
    }

    cart.forEach((item, index) => {
        grandTotal += item.finalPrice;

        // تجهيز HTML الخاص بالاضافات (عشان يظهر صغير تحت المشروب)
        let addonsHTML = '';
        if (item.addons && item.addons.length > 0) {
            let addonText = item.addons.map(ad => `+ ${ad.name} ($${ad.price})`).join('<br>');
            addonsHTML = `<div class="cart-addons-small">${addonText}</div>`;
        }

        container.innerHTML += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-details">
                        <h3>${item.name}</h3>
                        ${addonsHTML} </div>
                </div>
                <div class="cart-item-right">
                    <span class="cart-item-price">$${item.finalPrice.toFixed(2)}</span>
                    <button class="remove-item-btn" onclick="removeItem(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });

    totalElement.innerText = `$${grandTotal.toFixed(2)}`;
}

function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem('coffeeCart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('coffeeCart', JSON.stringify(cart));
    displayCart();
}

function clearCart() {
    if(confirm("Clear entire cart?")) {
        localStorage.removeItem('coffeeCart');
        displayCart();
    }
}

/* --- 4. Payment Logic --- */
function checkout() {
    let cart = JSON.parse(localStorage.getItem('coffeeCart')) || [];
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    // Calculate total logic
    let total = cart.reduce((sum, item) => sum + item.finalPrice, 0);
    
    const modalTotal = document.getElementById('modalTotal');
    if(modalTotal) modalTotal.innerText = `$${total.toFixed(2)}`;
    
    const payModal = document.getElementById('paymentModal');
    if(payModal) payModal.style.display = 'flex';
}

function closePaymentModal() {
    document.getElementById('paymentModal').style.display = 'none';
}

function processFinalPayment(event) {
    event.preventDefault();
    const btn = event.target.querySelector('button');
    const originalText = btn.innerText;
    
    btn.innerText = "Processing...";
    btn.disabled = true;

    setTimeout(() => {
        alert("Payment Successful! Your coffee is being prepared. ☕");
        localStorage.removeItem('coffeeCart'); // Clear cart logic
        if(document.getElementById('cartItemsContainer')) displayCart();
        closePaymentModal();
        btn.innerText = originalText;
        btn.disabled = false;
    }, 2000);
}

/* --- 5. Search Logic --- */
const siteData = [
    { name: "Espresso", link: "Order.html", icon: "fa-coffee" },
    { name: "Latte", link: "Order.html", icon: "fa-coffee" },
    { name: "Cappuccino", link: "Order.html", icon: "fa-coffee" },
    { name: "Americano", link: "Order.html", icon: "fa-coffee" },
    { name: "Mocha", link: "Order.html", icon: "fa-mug-hot" },
    { name: "Iced Mocha", link: "Order.html", icon: "fa-ice-cream" },
    { name: "Frappe", link: "Order.html", icon: "fa-ice-cream" },
    { name: "Frappuccino", link: "Order.html", icon: "fa-blender" },
    { name: "Iced Coca", link: "Order.html", icon: "fa-glass-whiskey" }
];

const searchInput = document.getElementById('searchInput');
const suggestionsBox = document.getElementById('suggestionsBox');

if(searchInput && suggestionsBox) {
    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase().trim();
        suggestionsBox.innerHTML = '';

        if (query.length > 0) {
            const filteredResults = siteData.filter(item => 
                item.name.toLowerCase().includes(query)
            );

            if (filteredResults.length > 0) {
                filteredResults.forEach(item => {
                    const div = document.createElement('div');
                    div.className = 'suggestion-item';
                    div.innerHTML = `<i class="fas ${item.icon}"></i> ${item.name}`;
                    div.onclick = () => { window.location.href = item.link; };
                    suggestionsBox.appendChild(div);
                });
                suggestionsBox.style.display = 'block';
            } else {
                suggestionsBox.style.display = 'none';
            }
        } else {
            suggestionsBox.style.display = 'none';
        }
    });

    document.addEventListener('click', function(e) {
        if (e.target !== searchInput) {
            suggestionsBox.style.display = 'none';
        }
    });
}

// Close modals on outside click
window.onclick = function(event) {
    let payModal = document.getElementById('paymentModal');
    let addModal = document.getElementById('addonsModal');
    if (event.target == payModal) closePaymentModal();
    if (event.target == addModal) addModal.style.display = 'none';
}