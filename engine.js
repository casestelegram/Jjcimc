const engine = {
    active: false,
    pScore: 0, bScore: 0,

    boot() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        this.puck = { x: this.canvas.width/2, y: this.canvas.height/2, vx: 0, vy: 0 };
        this.player = { x: this.canvas.width/2, y: this.canvas.height - 150 };
        this.bot = { x: this.canvas.width/2, y: 150 };

        this.canvas.addEventListener('touchmove', (e) => {
            const t = e.touches[0];
            this.player.x = t.clientX;
            this.player.y = t.clientY;
            // Ограничение половины поля
            if(this.player.y < this.canvas.height/2 + 50) this.player.y = this.canvas.height/2 + 50;
        });

        this.active = true;
        this.run();
    },

    run() {
        if(!this.active) return;
        this.update();
        this.render();
        requestAnimationFrame(() => this.run());
    },

    update() {
        // Физика шайбы
        this.puck.x += this.puck.vx;
        this.puck.y += this.puck.vy;
        this.puck.vx *= 0.98; this.puck.vy *= 0.98;

        // Отскоки от стен
        if(this.puck.x < 20 || this.puck.x > this.canvas.width - 20) this.puck.vx *= -1;

        // Ворота
        const gw = this.canvas.width * 0.4;
        const gl = (this.canvas.width - gw) / 2;
        if(this.puck.y < 20 && (this.puck.x > gl && this.puck.x < gl + gw)) { this.pScore++; this.reset(true); }
        else if(this.puck.y < 20) { this.puck.vy *= -1; this.puck.y = 20; }

        if(this.puck.y > this.canvas.height - 20 && (this.puck.x > gl && this.puck.x < gl + gw)) { this.bScore++; this.reset(false); }
        else if(this.puck.y > this.canvas.height - 20) { this.puck.vy *= -1; this.puck.y = this.canvas.height - 20; }

        // Бот ИИ
        this.bot.x += (this.puck.x - this.bot.x) * 0.1;
        this.bot.y += (150 - this.bot.y) * 0.05;

        // Столкновения
        this.checkHit(this.player);
        this.checkHit(this.bot);

        document.getElementById('score-player').innerText = this.pScore;
        document.getElementById('score-bot').innerText = this.bScore;

        if(this.pScore >= 5 || this.bScore >= 5) {
            this.active = false;
            ui.saveMMR(this.pScore >= 5);
        }
    },

    checkHit(obj) {
        let d = Math.hypot(this.puck.x - obj.x, this.puck.y - obj.y);
        if(d < 60) {
            let angle = Math.atan2(this.puck.y - obj.y, this.puck.x - obj.x);
            this.puck.vx = Math.cos(angle) * 15;
            this.puck.vy = Math.sin(angle) * 15;
        }
    },

    reset(playerScored) {
        this.puck = { x: this.canvas.width/2, y: this.canvas.height/2, vx: 0, vy: 0 };
    },

    drawPlayer(ctx, x, y, r, type, isPlayer) {
        ctx.save();
        ctx.translate(x, y);
        // Битки
        ctx.fillStyle = isPlayer ? '#ff4136' : '#0088ff';
        ctx.beginPath(); ctx.arc(0,0, r, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke();
        // Лицо
        ctx.font = `${r}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(type === 'fox' ? '🦊' : '🐶', 0, 0);
        ctx.restore();
    },

    render() {
        const map = ui.maps[ui.mapIdx];
        this.ctx.fillStyle = map.bg;
        this.ctx.fillRect(0,0,this.canvas.width, this.canvas.height);
        
        // Разметка поля
        this.ctx.strokeStyle = map.accent; this.ctx.lineWidth = 5;
        this.ctx.beginPath(); this.ctx.moveTo(0, this.canvas.height/2); this.ctx.lineTo(this.canvas.width, this.canvas.height/2); this.ctx.stroke();
        this.ctx.beginPath(); this.ctx.arc(this.canvas.width/2, this.canvas.height/2, 70, 0, Math.PI*2); this.ctx.stroke();

        this.ctx.fillStyle = '#000';
        this.ctx.beginPath(); this.ctx.arc(this.puck.x, this.puck.y, 20, 0, Math.PI*2); this.fill();

        this.drawPlayer(this.ctx, this.player.x, this.player.y, 45, ui.hero, true);
        this.drawPlayer(this.ctx, this.bot.x, this.bot.y, 45, ui.hero === 'fox' ? 'dog' : 'fox', false);
    }
};
