import { generateMenu } from '../utils/context-menu.js';
import { addResistor } from '../components/resistor.js';
import { addLED } from '../components/led.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { removeComponentContainer } from '../components/component.js';
import { getCommonMenuItems } from '../components/electronic-element.js';
import { addRelay } from '../components/relay.js';
import { SeriesConnection } from '../model/series-connection.js';
import { emitEventForComponentsChange } from '../observables/component-change.js';
import { COMPONENT_TYPES } from '../enums/component-types.js';
import { COMPONENT_ACTIONS } from '../enums/component-actions.js';
import { COMPONENT_ID_PREFIXES } from '../enums/component-id-prefixes.js';

let counter = 1;

export function addSeriesConnectionContainer() {
    if ($(this).hasClass('battery-container') && $(this).children('.component-container').length > 0) {
        alert('Only one connection can be added to voltage source');
        return;
    }
    const elementId = `${COMPONENT_ID_PREFIXES.SERIES_CONNECTION}${counter++}`;
    const $seriesConnectionContainer = $('<div>', {
        id: elementId,
        class: `series-connection-container component-container`
    });
    const s = new SeriesConnection(elementId);
    getIdDataMap().set(elementId, s);
    $(this).append($seriesConnectionContainer);
    generateMenu($.extend(getMenuItems(), getCommonMenuItems()), `#${elementId}`, true);
    emitEventForComponentsChange(COMPONENT_TYPES.LED, COMPONENT_ACTIONS.CREATE, {
        name: `Series connection ${counter - 1}`
    });
    return $seriesConnectionContainer;
}

function showSeriesConnectionData() {
    showFourVariables($(this).attr("id"));
}

function getMenuItems() {
    return {
        'item0': { name: 'add component', items: {
            'resistor': { name: 'resistor', callback: addResistor },
            'led': { name: 'led', callback: addLED },
            'relay': { name: 'relay', callback: addRelay }
        } },
        'item1': { name: 'show 4 variables', callback: showSeriesConnectionData },
        'item2': { name: 'remove', callback: removeComponentContainer }
    };
}