import { getModuleObjectForComponentType } from './utils/component.js'

function isConnectedToNodeWithId(element, nodeId) {
}

function createComponent(element) {
    const componentType = $element.data("component-type");
    return getModuleObjectForComponentType(componentType)
        .createComponentHandler($element);
}

function isComponentIsInClosedCircuit() {
}

function passElectricityToComponent() {
}

function driveCurrent() {
    // select all html elements with
    queueMicrotask(driveCurrent);
 }

queueMicrotask(driveCurrent);