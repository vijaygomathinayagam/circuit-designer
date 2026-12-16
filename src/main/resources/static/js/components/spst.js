import { addControlForSPST } from "../control/circuit-controls.js";
import { getIdDataMap } from "../data/component-object-manager.js";
import { SWITCH_TYPES } from "../enums/switch-types.js";
import { showInputDialog } from "../utils/pop-up.js";

export function encloseComponentInSPST() {
    const childElement = this;
    showInputDialog('Enclose it in SPST', {
        'state': 1
    }, function(o) {
        const childElementId = $(childElement).attr('id');
        const actions = addControlForSPST(childElement);
        const s = new SPST(
            actions.elementId,
            childElementId,
            actions.changeSubject,
            Boolean(Number(o['state']))
        );
        getIdDataMap().set(actions.elementId, s);
        getIdDataMap().get(childElementId).addSwitch(SWITCH_TYPES.SPST, s);
        if (Boolean(Number(o['state']))) {
            actions.selectOnState();
        } else {
            actions.selectOffState();
        }
    });
}

class SPST {
    constructor(elementId, childElementId, changeSubject, state) {
        this.elementId = elementId;
        this.childElementId = childElementId;
        this.stateChangeSubscription = changeSubject
            .subscribe((newState) => { this.OnStateChange(newState); });
        this.state = state;
    }

    OnStateChange(newState) {
        this.state = newState;
        getIdDataMap().get(this.childElementId).switchStateChanged();
    }

    isSwitchedOn() {
        return this.state;
    }

    destroy() {
        this.stateChangeSubscription.unsubscribe();
    }
}