import { encloseItInParallelConnection } from '../connections/parallel-connection.js';
import { getIdDataMap } from '../data/component-object-manager.js';
import { convertPixelToVoltage } from '../data/voltage-pixel-converter.js';
import { SWITCH_TYPES } from '../enums/switch-types.js';
import { ElectronicElement } from './electronic-element.js';

export function removeComponent() {
    const $element = $(this);
    const elementId = $element.attr('id');
    getIdDataMap().get(elementId).destroy();
    getIdDataMap().delete(elementId);
    $element.remove();
}

export function removeRheostat() {
    const elementId = $(this).attr("id");
    removeComponent.call($(`#${elementId}`));
    $(`#${elementId}-control`).remove();
}

export function removePotentiometer() {
    const elementId = $(this).attr("id");
    const potentiometerId = elementId.replace('-left', '').replace('-right', '');
    const leftResistorId = getIdDataMap().get(potentiometerId).leftResistorId;
    const rightResistorId = getIdDataMap().get(potentiometerId).rightResistorId;
    removeComponent.call($(`#${leftResistorId}`));
    removeComponent.call($(`#${rightResistorId}`));
    $(`#${potentiometerId}-control`).remove();
}

function removeAddedSwitches() {
    const containerElementId = $(this).attr('id');
    for (const [key, value] of getIdDataMap().get(containerElementId).addedSwitches) {
        if (key === SWITCH_TYPES.SPDT) {
            value.forEach(switchObject => { 
                switchObject.destroy();
                $(`#${switchObject.elementId}`).remove();
            });
        } else if (key === SWITCH_TYPES.SPDT_XOR) {
            value.forEach(([ switchObject1, switchObject2])  => { 
                switchObject1.destroy();
                switchObject2.destroy();
                $(`#${switchObject1.elementId}`).remove();
                $(`#${switchObject2.elementId}`).remove();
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

export class Component extends ElectronicElement {
    constructor() {
        super();   
    }

    getVoltage() {
        return convertPixelToVoltage($(`#${this.elementId}`).width());
    }

    getResistance() {
        return this.resistance;
    }

    isIncluded() {
        const componentContainerElementId = $(`#${this.elementId}`)
            .closest('.component-container').attr('id');
        return getIdDataMap().get(componentContainerElementId).isIncluded;
    }
}

export function getCommonComponentMenuItems() {
    return {
        'componentItem1': { name: 'enclose it in parallel connection', callback: encloseItInParallelConnection }
    };
}