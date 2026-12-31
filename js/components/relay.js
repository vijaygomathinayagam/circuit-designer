import { getIdDataMap, showFourVariables } from "../data/component-object-manager.js";
import { generateMenu } from "../utils/context-menu.js";
import { showInputDialog } from "../utils/pop-up.js";
import { getCommonComponentMenuItems, removeComponent } from "./component.js";
import { getCommonMenuItems } from "./electronic-element.js";
import { Relay } from '../model/relay.js';
import { emitEventForComponentsChange } from "../observables/component-change.js";
import { COMPONENT_TYPES } from "../enums/component-types.js";
import { COMPONENT_ACTIONS } from "../enums/component-actions.js";
import { COMPONENT_ID_PREFIXES } from "../enums/component-id-prefixes.js";

let counter = 1;

export function addRelay() {
    const containerElement = this;
    showInputDialog('Add Relay', {
        'minimum voltage': 12,
        resistance: 100,
        'maximum current': 10
    }, function(o) {
        const elementId = `${COMPONENT_ID_PREFIXES.RELAY}${counter++}`;
        const $relayDom = $('<div>', {
            id: elementId,
            class: 'relay spdt component variable-voltage-drop'
        });
        $relayDom.css('--relay-flex-grow', Number(o.resistance));
        const r = new Relay(
            Number(o['minimum voltage']),
            Number(o.resistance),
            Number(o['maximum current']),
            elementId
        );
        getIdDataMap().set(elementId, r);
        $(containerElement).append($relayDom);
        generateMenu($.extend(getMenuItems(), getCommonMenuItems(), getCommonComponentMenuItems()), `#${elementId}`, true);
        emitEventForComponentsChange(COMPONENT_TYPES.RELAY, COMPONENT_ACTIONS.CREATE, {
            name: `Relay ${counter - 1}`
        })
    });
}

function showRelayData() {
   showFourVariables($(this).attr("id"));
}

export function getMenuItems() {
    return {
        // 'item0': { name: "edit variables", callback: editVariables },
        'item1': { name: 'show 4 variables', callback: showRelayData },
        'item2': { name: 'remove', callback: removeComponent }
    };
}