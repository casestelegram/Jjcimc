const ui = {
    mmr: parseInt(localStorage.getItem('mmr')) || 0,
    hero: 'fox',
    mapIdx: 0,
    maps: [
        { name: 'КЛАССИКА', bg: '#e0f2fe', accent: '#fca5a5' },
        { name: 'НОЧНОЙ ЛЁД', bg: '#1e293b', accent: '#38bdf8' }
    ],

    init() {
        document.getElementById('mmr-val').innerText = this.mmr;
        this.renderMenuHero();
    },

    changeHero() {
        this.hero = this.hero === 'fox' ? 'dog' : 'fox';
        document.getElementById('current-avatar').innerText = this.hero === 'fox' ? '🦊' : '🐶';
        this.renderMenuHero();
    },

    changeMap() {
        this.mapIdx = (this.mapIdx + 1) % this.maps.length;
        document.getElementById('map-name').innerText = this.maps[this.mapIdx].name;
    },

    renderMenuHero() {
        const ctx = document.getElementById('menu-canvas').getContext('2d');
        ctx.clearRect(0,0,300,300);
        engine.drawPlayer(ctx, 150, 150, 80, this.hero, true);
    },

    startMatch() {
        document.getElementById('screen-menu').classList.add('hidden');
        document.getElementById('screen-game').classList.remove('hidden');
        engine.boot();
    },

    saveMMR(win) {
        let diff = 0;
        if (win) {
            diff = this.mmr >= 5000 ? 68 : 462;
        } else {
            diff = this.mmr >= 5000 ? -90 : -247;
        }
        this.mmr += diff;
        if (this.mmr < 0) this.mmr = 0;
        localStorage.setItem('mmr', this.mmr);
        
        document.getElementById('screen-res').classList.remove('hidden');
        document.getElementById('res-title').innerText = win ? "ПОБЕДА" : "ПРОИГРЫШ";
        document.getElementById('res-diff').innerText = (diff > 0 ? "+" : "") + diff + " MMR";
    }
};

window.onload = () => ui.init();
