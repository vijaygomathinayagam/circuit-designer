import { Rheostat, getMenuItems } from './resistor.js';
import { getIdDataMap } from '../data/component-object-manager.js';
import { generateMenu } from '../utils/context-menu.js';

let counter = 1;

export function convertToRheostat() {
    const $wiper = $('<div>', {
        class: 'wiper'
    });
    $(this).append($wiper);
    const resistorId = $(this).attr('id');
    const elementId = `rheostat-${counter++}`;
    const r = new Rheostat(elementId, getIdDataMap().get(resistorId));
    getIdDataMap().get(resistorId).destroy();
    $.contextMenu('destroy', `#${resistorId}`);
    $(this).attr('id', elementId);
    getIdDataMap().set(elementId, r);
    $wiper.slider({
        change: onSliderValueChanged,
        slide: onSliderValueChanged
    });
    $wiper.slider('value', 100);
    const menuItemsforRheostat = {};
    for (const [key, value] of Object.entries(getMenuItems())) {
        if (value.name === 'convert to rheostat'
                || value.name === 'convert to potentiometer') {
            continue;
        }
        menuItemsforRheostat[key] = value;
    }
    generateMenu(menuItemsforRheostat, `#${elementId}`, true);
}

function onSliderValueChanged(event, ui) {
    const elementId = $(ui.handle).closest('.resistor').attr('id');
    const availableResistance = getIdDataMap().get(elementId).availableResistance;
    const tunedResistance = Number(((ui.value / 100) * availableResistance).toFixed(4));
    getIdDataMap().get(elementId).setResistance(tunedResistance);
}
