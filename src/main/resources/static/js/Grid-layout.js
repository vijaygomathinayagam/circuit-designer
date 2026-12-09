document.addEventListener('alpine:init', () => {
    console.log('Registering board component');
    Alpine.data('board', () => ({
        holes: [],
        createBoard() {
            const holeSize = 30; // 20px hole + 10px gap

            const cols = Math.floor(window.innerWidth / holeSize);
            const rows = Math.floor(window.innerHeight / holeSize);

            this.holes = Array.from(
                { length: cols * rows },
                (_, i) => i
            );
        },
        selected: [],
        showMenu: false,
        menuX: 0,
        menuY: 0,
        toggleSelection(id) {

            const index = this.selected.indexOf(id);

            if(index >= 0) {
                this.selected.splice(index, 1);
                return;
            }

            if(this.selected.length >= 2) {
                alert('Only 2 buttons allowed');
                return;
            }

            this.selected.push(id);
        },

        openMenu(event) {

            if(this.selected.length !== 2) {
                return;
            }

            event.preventDefault();

            this.menuX = event.clientX;
            this.menuY = event.clientY;
            this.showMenu = true;
        },

        connect() {
            alert(
                'Connect B' +
                this.selected[0] +
                ' -> B' +
                this.selected[1]
            );

            this.showMenu = false;
        },

        clearSelection() {
            this.selected = [];
            this.showMenu = false;
        }
    }));
});