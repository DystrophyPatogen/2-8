async function login() {
    if (!this.username.trim() || !this.password.trim()) {
        this.error = 'Please enter username and password';
        return;
    }
    
    try {
        const res = await fetch('https://matrix.org/_matrix/client/r0/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'm.login.password',
                identifier: {
                    type: 'm.id.user',
                    user: this.username.trim()
                },
                password: this.password.trim()
            })
        });
        
        const data = await res.json();
        if (data.access_token) {
            this.accessToken = data.access_token;
            this.userId = data.user_id;
            this.error = '';
            await this.fetchRoomsWithNames();
        } else {
            this.error = data.error || 'Login failed';
        }
    } catch (e) {
        this.error = 'Login error: ' + e.message;
    }
}