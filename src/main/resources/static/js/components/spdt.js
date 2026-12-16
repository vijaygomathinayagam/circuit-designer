import { addControlForSPDT } from "../control/circuit-controls.js";
import { getIdDataMap } from "../data/component-object-manager.js";
import { SWITCH_TYPES } from "../enums/switch-types.js";
import { showInputDialog } from "../utils/pop-up.js";

export function encloseComponentInSPDT_XOR() {
    const childElement = this;
    showInputDialog('Enclose it in SPDT XOR', {
            'initial switch 1 state': 1,
            'initial switch 2 state': 1
        }, function(o) {
            const componentContainerElementId = $(childElement).closest('.component-container').attr('id');
            const actions1 = addControlForSPDT(childElement);
            const actions2 = addControlForSPDT(childElement);
            const s1 = new SPDT(
                actions1.elementId,
                componentContainerElementId,
                actions1.changeSubject,
                Number(o['initial switch 1 state'])
            );
            const s2 = new SPDT(
                actions2.elementId,
                componentContainerElementId,
                actions2.changeSubject,
                Number(o['initial switch 2 state'])
            );
            getIdDataMap().set(actions1.elementId, s1);
            getIdDataMap().set(actions2.elementId, s2);
            getIdDataMap().get(componentContainerElementId).addSwitch(SWITCH_TYPES.SPDT_XOR, [s1, s2]);
            Number(o['initial switch 1 state']) === 1 ? actions1.selectState1() : actions1.selectState2();
            Number(o['initial switch 2 state']) === 1 ? actions2.selectState1() : actions2.selectState2();
    });
}

class SPDT {
    constructor(elementId, componentContainerElementId, changeSubject, state) {
        this.elementId = elementId;
        this.componentContainerElementId = componentContainerElementId;
        this.stateChangeSubscription = changeSubject
            .subscribe((newState) => { this.OnStateChange(newState); });
        this.state = state;
    }

    OnStateChange(newState) {
        this.state = Number(newState);
        getIdDataMap().get(this.componentContainerElementId).switchStateChanged();
    }

    getState() {
        return this.state;
    }

    destroy() {
        this.stateChangeSubscription.unsubscribe();
    }
}