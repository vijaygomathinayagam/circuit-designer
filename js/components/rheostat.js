import { getMenuItems } from './resistor.js';
import { getIdDataMap } from '../data/component-object-manager.js';
import { generateMenu } from '../utils/context-menu.js';
import { addControlForRheostat } from '../control/circuit-controls.js';
import { removeRheostat } from './component.js';
import { Rheostat } from '../model/rheostat.js';
import { COMPONENT_ID_PREFIXES } from '../enums/component-id-prefixes.js';

let counter = 1;

export function convertToRheostat() {
    const resistorId = $(this).attr('id');
    $(this).addClass('rheostat');
    const elementId = `${COMPONENT_ID_PREFIXES.RHEOSTAT}${counter++}`;
    const r = new Rheostat(elementId, getIdDataMap().get(resistorId));
    getIdDataMap().get(resistorId).destroy();
    $.contextMenu('destroy', `#${resistorId}`);
    $(this).attr('id', elementId);
    getIdDataMap().set(elementId, r);
    const menuItemsforRheostat = {};
    for (const [key, value] of Object.entries(getMenuItems())) {
        if (value.name === 'convert to rheostat'
                || value.name === 'convert to potentiometer'
                || value.name == 'remove') {
            continue;
        }
        if (value.name === 'edit variables') {
            value.callback = getEditVariablesFunction(value.callback);
        }
        menuItemsforRheostat[key] = value;
    }
    menuItemsforRheostat['rheostatItem1'] = { name: 'remove', callback: removeRheostat }
    generateMenu(menuItemsforRheostat, `#${elementId}`, true);
    addControlForRheostat(this);
}

function getEditVariablesFunction(resistorEditVariablesFunction) {
    return function() {
        resistorEditVariablesFunction.call(this, true);
    };
}
