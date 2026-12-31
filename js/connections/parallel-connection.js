import { generateMenu } from '../utils/context-menu.js';
import { getIdDataMap, showFourVariables } from '../data/component-object-manager.js';
import { addSeriesConnectionContainer } from './series-connection.js';
import { convertVoltageToPixel } from '../data/voltage-pixel-converter.js';
import { removeComponentContainer } from '../components/component.js';
import { getCommonMenuItems } from '../components/electronic-element.js';
import { ParallelConnection } from '../model/parallel-connection.js';
import { showInputDialog } from '../utils/pop-up.js';
import { emitEventForComponentsChange } from '../observables/component-change.js';
import { COMPONENT_TYPES } from '../enums/component-types.js';
import { COMPONENT_ACTIONS } from '../enums/component-actions.js';
import { COMPONENT_ID_PREFIXES } from '../enums/component-id-prefixes.js';

let counter = 1;

export function addParallelConnectionContainer() {
    if ($(this).hasClass('battery-container') && $(this).children('.component-container').length > 0) {
        alert('Only one connection can be added to voltage source');
        return;
    }
    const elementId = `${COMPONENT_ID_PREFIXES.PARALLEL_CONNECTION}${counter++}`;
    const $parallelConnectionContainer = $('<div>', {
        id: elementId,
        class: `parallel-connection-container component-container`
    });
    const p = new ParallelConnection(elementId, generateMenuItems);
    getIdDataMap().set(elementId, p);
    $(this).append($parallelConnectionContainer);
    generateMenu($.extend(getMenuItems(), getCommonMenuItems()), `#${elementId}`, true);
    emitEventForComponentsChange(COMPONENT_TYPES.LED, COMPONENT_ACTIONS.CREATE, {
        name: `Parallel connection ${counter - 1}`
    });
    return $parallelConnectionContainer;
}

export function encloseItInParallelConnection() {
    const $componentElement = $(this);
    const $seriesConnectionParent = $componentElement.parent('.series-connection-container');
    let $addedParallelConnectionContainer, $addedSeriesConnectionContainer;
    if ($seriesConnectionParent.children('.component').length === 1) {
        const $parentOfSeriesConnectionParent = $seriesConnectionParent
            .parent('.component-container, .battery-container');
        $seriesConnectionParent.detach();
        const $parallelConnectionContainer = addParallelConnectionContainer.call($parentOfSeriesConnectionParent);
        $parallelConnectionContainer.append($seriesConnectionParent);
        $addedSeriesConnectionContainer = $seriesConnectionParent;
        $addedParallelConnectionContainer = $parallelConnectionContainer;
    } else {
        $componentElement.detach();
        const $parallelConnectionContainer = addParallelConnectionContainer.call($seriesConnectionParent);
        const $seriesConnectionContainer = addSeriesConnectionContainer.call($parallelConnectionContainer);
        $seriesConnectionContainer.append($componentElement);
        $addedSeriesConnectionContainer = $seriesConnectionContainer;
        $addedParallelConnectionContainer = $parallelConnectionContainer;

    }
    // series connection is always placed under a parallel connection, i.e under column flex
    $addedSeriesConnectionContainer.css('--series-connection-flex-grow', 0);
    $addedSeriesConnectionContainer.css('--series-connection-flex-basis', 'auto');
    if ($componentElement.hasClass('fixed-voltage')) {
        const componentElementRequiredWith = convertVoltageToPixel(getIdDataMap()
           .get($componentElement.attr('id')).getVoltage());
        $addedParallelConnectionContainer.css('--parallel-connection-grow', 0);
        $addedParallelConnectionContainer.css('--parallel-connection-flex-basis', `${componentElementRequiredWith}px`);
        $addedSeriesConnectionContainer.css('--series-connection-width', `${componentElementRequiredWith}px`);
    } else {
        const componentElementResistance = getIdDataMap()
           .get($componentElement.attr('id')).getResistance();
        $addedParallelConnectionContainer.css('--parallel-connection-grow', componentElementResistance);
        $addedParallelConnectionContainer.css('--parallel-connection-flex-basis', 'auto');
        $addedSeriesConnectionContainer.css('--series-connection-width', 'auto');
    }
}

function switchBrancWithRelay(relayElementId) {
    const containerDom = this;
    showInputDialog('Switch series connection with relay', {
        'normally closed': 'connection 1'
    }, function(o) {
        const elementId = $(containerDom).attr('id');
        getIdDataMap().get(elementId).addRelay(relayElementId, o['normally closed']);
        // remove context menu
    });
}

function showParallelConnectionData() {
    showFourVariables($(this).attr("id"));
}

function getMenuItems() {
    return {
        'item0': { name: 'add series connection', callback: addSeriesConnectionContainer },
        'item1': { name: 'show 4 variables', callback: showParallelConnectionData },
        'item2': { name: 'remove', callback: removeComponentContainer }
    };
}

function generateMenuItems(elementId) {
    $.contextMenu('destroy', `#${elementId}`);
    const childrenCount = $(`#${elementId}`).children().length;
    if (childrenCount === 2) {
        const relays = {};
        $(`#${elementId}`)
            .closest('.battery-container')
            .find('.relay')
            .toArray()
            .map(element => $(element).attr('id'))
            .forEach(relayElementId => { relays[`relay ${relayElementId.replace(COMPONENT_ID_PREFIXES.RELAY, '')}`] = relayElementId; });
        generateMenu($.extend(getMenuItemsForTwoSeriesConnections(relays), getCommonMenuItems()), `#${elementId}`, true);
    } else {
        generateMenu($.extend(getMenuItems(), getCommonMenuItems()), `#${elementId}`, true);
    }
}

function getMenuItemsForTwoSeriesConnections(relays) {
    if (Object.keys(relays).length === 0) {
        return getMenuItems();
    }
    const relayMenuItems = {};
    let menuItemsCounter = 1;
    for (const [relayName, relayElementId] of Object.entries(relays)) {
        relayMenuItems[`relayItem${menuItemsCounter++}`] = { 
            name: relayName, callback: function() { switchBrancWithRelay.call(this, relayElementId) }
        }
    }
    return $.extend(getMenuItems(),
        { 'item3': { name: 'switch branch with relay', items: relayMenuItems }});
}