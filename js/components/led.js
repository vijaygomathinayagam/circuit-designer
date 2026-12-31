import { showInputDialog } from '../utils/pop-up.js';
import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { getCommonComponentMenuItems, removeComponent } from './component.js';
import { convertVoltageToPixel } from '../data/voltage-pixel-converter.js';
import { getCommonMenuItems } from './electronic-element.js';
import { LED } from '../model/led.js';
import { emitEventForComponentsChange } from '../observables/component-change.js';
import { COMPONENT_ACTIONS } from '../enums/component-actions.js';
import { COMPONENT_TYPES } from '../enums/component-types.js';
import { COMPONENT_ID_PREFIXES } from '../enums/component-id-prefixes.js';

let counter = 1;
const MAX_CURRENT = .02;

export function addLED() {
    const containerDom = this;
    showInputDialog('Add LED', {
        'forward bias': 3.3,
        'max current': MAX_CURRENT,
        'color': 'yellow'
        }, function(o) {
        const forwardBias = Number(o['forward bias']);
        const elementId = `${COMPONENT_ID_PREFIXES.LED}${counter++}`;
        const $ledDom = $('<div>', {
            id: elementId,
            class: `component led fixed-voltage ${o.color}`
        });
        const $nameDisplayDom = $('<span>', {
            class: 'name-display'
        }).text(`${forwardBias} V`);
        $ledDom.append($nameDisplayDom);
        $ledDom.css('--led-flex-basis', `${convertVoltageToPixel(forwardBias)}px`);
        const l = new LED(elementId, forwardBias, o['max current']);
        getIdDataMap().set(elementId, l);
        $(containerDom).append($ledDom);
        generateMenu($.extend(getMenuItems(), getCommonMenuItems(), getCommonComponentMenuItems()), `#${elementId}`, true);
        emitEventForComponentsChange(COMPONENT_TYPES.LED, COMPONENT_ACTIONS.CREATE, {
            name: `LED ${counter - 1}`
        });
    });
}

function editVariables() {
    const elementId = $(this).attr("id");
    const currentForwardBias = getIdDataMap().get(elementId).forwardBias;
    const currentMaxCurrent = getIdDataMap().get(elementId).maxCurrent;
    const currentColor = getIdDataMap().get(elementId).color;

    showInputDialog(
        "Edit variables",
        {
            'new forward bias': currentForwardBias,
            'new max current': currentMaxCurrent,
            'new color': currentColor
        },
        function (o) {
            getIdDataMap().get(elementId).setForwardBias(o['new forward bias']);
            getIdDataMap().get(elementId).setMaxCurrent(o['new max current']);
            getIdDataMap().get(elementId).setColor(o['new color']);
        }
    );
}

function showLEDData() {
   showFourVariables($(this).attr("id"));
}

function getMenuItems() {
    return {
        'item0': { name: "edit variables", callback: editVariables },
        'item1': { name: 'show 4 variables', callback: showLEDData },
        'item2': { name: 'remove', callback: removeComponent }
    };
}