import { addControlForSPST } from "../control/circuit-controls.js";
import { getIdDataMap } from "../data/component-object-manager.js";
import { SWITCH_TYPES } from "../enums/switch-types.js";
import { showInputDialog } from "../utils/pop-up.js";

export function encloseComponentInSPST() {
    const childElement = this;
    showInputDialog('Enclose it in SPST', {
        'state': 1
    }, function(o) {
        const componentContainerElementId = $(childElement).closest('.component-container').attr('id');
        const actions = addControlForSPST(childElement);
        const s = new SPST(
            actions.elementId,
            componentContainerElementId,
            actions.changeSubject,
            Boolean(Number(o['state']))
        );
        getIdDataMap().set(actions.elementId, s);
        getIdDataMap().get(componentContainerElementId).addSwitch(SWITCH_TYPES.SPST, s);
        if (Boolean(Number(o['state']))) {
            actions.selectOnState();
        } else {
            actions.selectOffState();
        }
    });
}

class SPST {
    constructor(elementId, componentContainerElementId, changeSubject, state) {
        this.elementId = elementId;
        this.componentContainerElementId = componentContainerElementId;
        this.stateChangeSubscription = changeSubject
            .subscribe((newState) => { this.OnStateChange(newState); });
        this.state = state;
    }

    OnStateChange(newState) {
        this.state = newState;
        getIdDataMap().get(this.componentContainerElementId).switchStateChanged();
    }

    isSwitchedOn() {
        return this.state;
    }

    destroy() {
        this.stateChangeSubscription.unsubscribe();
    }
}