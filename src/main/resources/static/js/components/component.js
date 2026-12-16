import { getIdDataMap } from '../data/component-object-manager.js';
import { ElectronicElement } from './electronic-element.js';
import { encloseComponentInSPST } from './spst.js';

export function removeComponent() {
    const $element = $(this);
    const elementId = $element.attr('id');
    getIdDataMap().get(elementId).destroy();
    getIdDataMap().delete(elementId);
    $element.remove();
}

export function removePotentiometer() {
    const elementId = $(this).attr("id");
    const potentiometerId = elementId.replace('-left', '').replace('-right', '');
    const leftResistorId = getIdDataMap().get(potentiometerId).leftResistorId;
    const rightResistorId = getIdDataMap().get(potentiometerId).rightResistorId;
    removeComponent.call($(`#${leftResistorId}`));
    removeComponent.call($(`#${rightResistorId}`));
    removeComponent.call($(`#${potentiometerId}`));
}

export function removeComponentContainer() {
    const $componentContainerElement = $(this);
    $componentContainerElement
        .children('.component-container').each((index, element) => {
        removeComponentContainer.call(element);
    });
    $componentContainerElement.children('.left-potentiometer').each((index, element) => {
        removePotentiometer.call(element);
    });
    $componentContainerElement.children('.right-potentiometer').each((index, element) => {
        removePotentiometer.call(element);
    });
    $componentContainerElement.children('.component').each((index, element) => {
        removeComponent.call(element);
    });
    removeComponent.call(this);
}

export class Component extends ElectronicElement {
    constructor() {
        super();   
    }
}

export function getCommonMenuItems() {
    return {
        'commonItem1': { name: 'enclose it in a switch', items: {
            'spst': { name: 'SPST', callback: encloseComponentInSPST }
    }}};
}