
document.addEventListener('DOMContentLoaded', function() {
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', function(event) {
            event.preventDefault();
            const fullname = document.getElementById('fullname').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;

            if (password !== confirmPassword) {
                alert('Passwords do not match! Please try again.');
                return; 
            }
            if (password.length < 6) {
                alert('Password should be at least 6 characters long.');
                return;
            }

            // حفظ البيانات بشكل صحيح ليقرأها كود الـ Login
            localStorage.setItem('registeredUser', JSON.stringify({ 
                name: fullname, // خليها name عشان كود اللوجن بيبحث عن stored.name
                email: email, 
                password: password 
            }));

            alert('Account created successfully! Redirecting to login...');
            window.location.href = 'Login.html'; // بيحولك بعد ما تخلص التسجيل "فقط"
        });
    }
});
