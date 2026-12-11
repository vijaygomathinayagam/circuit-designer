import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap } from '../data/component-object-manager.js';

let counter = 1;

export function addParallelConnectionContainer() {
    if ($(this).hasClass('battery-container') && $(this).children('.component-container').length > 0) {
        alert('Only one connection can be added to voltage source');
        return;
    }
    const elementId = `parallel-connection-${counter++}`;
     const $parallelConnectionContainer = $('<div>', {
        id: elementId,
        class: `parallel-connection-container component-container`
    });
    const p = new ParallelConnection(elementId);
    getIdDataMap().set(elementId, p);
    $(this).append($parallelConnectionContainer);
    generateMenu(getMenuItems(), `#${elementId}`, true);
}

class ParallelConnection {
    constructor(elementId) {
        this.elementId = elementId;
    }
}

function getMenuItems() {
    return {
        'item0': { name: 'add series connection', callback: () => alert('hello') }
    };
}