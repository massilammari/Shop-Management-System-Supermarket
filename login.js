document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault(); 
    const validUsername = "massil";
    const validPassword = "123";

    const userInp = document.getElementById('username').value;
    const passInp = document.getElementById('password').value;
    const errorMsg = document.getElementById('error-msg');

    if (userInp === validUsername && passInp === validPassword) {
        alert("Login Successful! Redirecting...");
        window.location.href = "index.html";
    } else {
        errorMsg.classList.remove('d-none');
        document.getElementById('password').value = "";
    }
});