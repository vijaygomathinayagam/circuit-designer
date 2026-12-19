import { getIdDataMap, showFourVariables } from "../data/component-object-manager.js";
import { generateMenu } from "../utils/context-menu.js";
import { showInputDialog } from "../utils/pop-up.js";
import { Component, getCommonComponentMenuItems, removeComponent } from "./component.js";
import { getCommonMenuItems } from "./electronic-element.js";

let counter = 1;

export function addRelay() {
    const containerElement = this;
    showInputDialog('Add Relay', {
        'minimum voltage': 12,
        resistance: 100,
        'maximum current': 10
    }, function(o) {
        const elementId = `${getRelayIdPrexix()}${counter++}`;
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
    });
}

export function getRelayIdPrexix() {
    return 'relay-';
}

class Relay extends Component {
    constructor(minimumVoltage, resistance, maximumCurrent, elementId) {
        super();
        this.minimumVoltage = minimumVoltage;
        this.resistance = resistance;
        this.maximumCurrent = maximumCurrent;
        this.elementId = elementId;
    }

    getFourVariables() {
        return {
            voltage: this.getVoltage(),
            resistance: this.getResistance(),
            current: this.getVoltage() / this.getResistance(),
            power: (this.getVoltage() * this.getVoltage()) / this.getResistance()
        };
    }

    destroy() {}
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