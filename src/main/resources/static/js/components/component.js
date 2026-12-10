import { getIdDataMap } from '../data/component-object-manager.js';

export function removeComponent() {
    const $element = $(this);
    const elementId = $element.attr('id');
    getIdDataMap().get(elementId).destroy();
    getIdDataMap().delete(elementId);
    $element.remove();
}

export function removeComponentContainer() {
    const $componentContainerElement = $(this);
    $componentContainerElement
        .children('.series-connection-container')
        .children('.component-container').each((index, element) => {
        removeComponentContainer.call(element);
    });
    $componentContainerElement.children('.component').each((index, element) => {
        removeComponent.call(element);
    });
    removeComponent.call(this);
}