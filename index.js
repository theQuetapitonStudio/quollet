
(() => {
    "use strict";

    const $ = id => document.getElementById(id);

    const API = "https://cjccmeaosxnauhzeleuj.supabase.co/functions/v1/quewkyo-weker3";
    const INTERVAL = 3000;

    const ui = {
        signup: $("signupS"),
        login: $("loginS"),
        toggle: $("change-sessionlogupbtn"),
        home: $("home"),
        signupButton: $("signup-confirmbtn"),
        signupUser: $("usernameINP2"),
        signupPass: $("passwordINP2"),
        updateButton: $("updatesaldobtn"),
        base: $("saldo_base"),
        unayky: $("saldo_unayky"),
        bowk: $("saldo_bowk"),
        kony: $("saldo_qnkkony"),
        loginButton: $("login-confirmbtn"),
        loginUser: $("usernameINP"),
        loginPass: $("passwordINP"),
        welcome: $("helcome_message")
    };

    let username = "";
    let loggedIn = false;
    let updating = false;
    let timer = null;

    const request = async data => {
        const response = await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok || result.success === false)
            throw new Error(result.erro || `HTTP ${response.status}`);

        return result;
    };

    const setScreen = () => {
        ui.signup.style.display = "none";
        ui.login.style.display = "none";
        ui.toggle.style.display = "none";
        ui.home.style.display = "block";
    };

    const updateBalance = async () => {
        if (!loggedIn || updating) return;

        updating = true;

        try {
            const { user } = await request({
                action: "verify-balance",
                username
            });

            if (!user) throw new Error("Usuário não encontrado.");

            ui.base.textContent = `QNK-BASE: ${Number(user.qnk_base)}`;
            ui.unayky.textContent = `QNK-UNAYKY: ${Number(user.qnk_unayky)}`;
            ui.bowk.textContent = `QNK-BOWK: ${Number(user.qnk_bowk)}`;
            ui.kony.textContent = `QNK-KONY: ${Number(user.qnk_kony)}`;
        } catch (error) {
            console.error("Balance update:", error);
        } finally {
            updating = false;
        }
    };

    const startAutoUpdate = () => {
        clearInterval(timer);
        updateBalance();
        timer = setInterval(updateBalance, INTERVAL);
    };

    ui.toggle.onclick = () => {
        const showLogin = ui.login.style.display === "none";

        ui.login.style.display = showLogin ? "block" : "none";
        ui.signup.style.display = showLogin ? "none" : "block";
    };

    ui.signupButton.onclick = async () => {
        const username = ui.signupUser.value.trim();
        const password = ui.signupPass.value;

        if (!username || !password)
            return alert("Preencha todos os campos.");

        try {
            await request({
                action: "signup",
                username,
                password
            });

            alert("Cadastro realizado! Faça login.");
        } catch (error) {
            alert("Erro no cadastro: " + error.message);
        }
    };

    ui.loginButton.onclick = async () => {
        const inputUsername = ui.loginUser.value.trim();
        const password = ui.loginPass.value;

        if (!inputUsername || !password)
            return alert("Preencha todos os campos.");

        ui.loginButton.disabled = true;

        try {
            const result = await request({
                action: "login",
                username: inputUsername,
                password
            });

            if (!result.user)
                throw new Error("Resposta inválida do servidor.");

            username = result.user.username;
            loggedIn = true;

            ui.welcome.textContent = "Welcome " + username;
            ui.loginPass.value = "";

            setScreen();
            startAutoUpdate();
        } catch (error) {
            alert("Erro no login: " + error.message);
        } finally {
            ui.loginButton.disabled = false;
        }
    };

    ui.updateButton.onclick = updateBalance;

})();
