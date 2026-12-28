import { encloseItInParallelConnection } from '../connections/parallel-connection.js';
import { getIdDataMap } from '../data/component-object-manager.js';
import { COMPONENT_ACTIONS } from '../enums/component-actions.js';
import { COMPONENT_ID_PREFIXES } from '../enums/component-id-prefixes.js';
import { COMPONENT_TYPES } from '../enums/component-types.js';
import { SWITCH_TYPES } from '../enums/switch-types.js';
import { emitEventForComponentsChange } from '../observables/component-change.js';

export function removeComponent() {
    const $element = $(this);
    const elementId = $element.attr('id');
    getIdDataMap().get(elementId).destroy();
    getIdDataMap().delete(elementId);
    $element.remove();
    const data = { id: elementId };
    if (elementId.startsWith(COMPONENT_ID_PREFIXES.LED)) {
        emitEventForComponentsChange(COMPONENT_TYPES.LED, COMPONENT_ACTIONS.REMOVE, data);
    } else if (elementId.startsWith(COMPONENT_ID_PREFIXES.RELAY)) {
        emitEventForComponentsChange(COMPONENT_TYPES.RELAY, COMPONENT_ACTIONS.REMOVE, data);
    } else if (elementId.startsWith(COMPONENT_ID_PREFIXES.RESISTOR)) {
        emitEventForComponentsChange(COMPONENT_TYPES.RESISTOR, COMPONENT_ACTIONS.REMOVE, data);
    } else if (elementId.startsWith(COMPONENT_ID_PREFIXES.SERIES_CONNECTION)) {
        emitEventForComponentsChange(COMPONENT_TYPES.SERIES_CONNECTION, COMPONENT_ACTIONS.REMOVE, data);
    } else if (elementId.startsWith(COMPONENT_ID_PREFIXES.PARALLEL_CONNECTION)) {
        emitEventForComponentsChange(COMPONENT_TYPES.PARALLEL_CONNECTION, COMPONENT_ACTIONS.REMOVE, data);
    }
}

export function removeRheostat() {
    const elementId = $(this).attr("id");
    removeComponent.call($(`#${elementId}`));
    $(`#${elementId}-control`).remove();
    emitEventForComponentsChange(COMPONENT_TYPES.RHEOSTAT, COMPONENT_ACTIONS.REMOVE, {
        id: elementId
    });
}

export function removePotentiometer() {
    const elementId = $(this).attr("id");
    const potentiometerId = elementId.replace('-left', '').replace('-right', '');
    const leftResistorId = getIdDataMap().get(potentiometerId).leftResistorId;
    const rightResistorId = getIdDataMap().get(potentiometerId).rightResistorId;
    removeComponent.call($(`#${leftResistorId}`));
    removeComponent.call($(`#${rightResistorId}`));
    getIdDataMap().get(potentiometerId).destroy();
    getIdDataMap().delete(potentiometerId);
    $(`#${potentiometerId}-control`).remove();
    emitEventForComponentsChange(COMPONENT_TYPES.POTENTIOMETER, COMPONENT_ACTIONS.REMOVE, {
        id: elementId
    });
}

function removeAddedSwitches() {
    const containerElementId = $(this).attr('id');
    for (const [key, value] of getIdDataMap().get(containerElementId).addedSwitches) {
        if (key === SWITCH_TYPES.SPST) {
            value.forEach(switchObject => { 
                switchObject.destroy();
                $(`#${switchObject.elementId}`).remove();
                emitEventForComponentsChange(COMPONENT_TYPES.SPST, COMPONENT_ACTIONS.REMOVE, {
                    id: switchObject.elementId
                });
            });
        } else if (key === SWITCH_TYPES.SPDT) {
            value.forEach(switchObject => { 
                switchObject.destroy();
                $(`#${switchObject.elementId}`).remove();
                emitEventForComponentsChange(COMPONENT_TYPES.SPDT, COMPONENT_ACTIONS.REMOVE, {
                    id: switchObject.elementId
                });
            });
        } else if (key === SWITCH_TYPES.SPDT_XOR) {
            value.forEach(([ switchObject1, switchObject2])  => { 
                switchObject1.destroy();
                switchObject2.destroy();
                $(`#${switchObject1.elementId}`).remove();
                $(`#${switchObject2.elementId}`).remove();
                emitEventForComponentsChange(COMPONENT_TYPES.SPDT, COMPONENT_ACTIONS.REMOVE, {
                    id: switchObject1.elementId
                });
                emitEventForComponentsChange(COMPONENT_TYPES.SPDT, COMPONENT_ACTIONS.REMOVE, {
                    id: switchObject2.elementId
                });
            });
        }
    }
}

export function removeComponentContainer() {
    const $componentContainerElement = $(this);
    $componentContainerElement
        .children('.component-container').each((index, element) => {
        removeComponentContainer.call(element);
    });
    $componentContainerElement.children('.left-potentiometer, .right-potentiometer')
        .each((index, element) => {
        removePotentiometer.call(element);
    });
    $componentContainerElement.children('.rheostat').each((index, element) => {
        removeRheostat.call(element);
    });
    $componentContainerElement.children('.component').each((index, element) => {
        removeComponent.call(element);
    });
    if (!$(this).hasClass('battery-container')) {
        removeAddedSwitches.call(this);
    }
    removeComponent.call(this);
}

export function getCommonComponentMenuItems() {
    return {
        'componentItem1': { name: 'enclose it in parallel connection', callback: encloseItInParallelConnection }
    };
}