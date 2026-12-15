import { addControlForSPDT } from "../control/circuit-controls.js";
import { getIdDataMap } from "../data/component-object-manager.js";
import { showInputDialog } from "../utils/pop-up.js";

export function encloseComponentInSPDT() {
    const componentElement = this;
    showInputDialog('Enclose it in SPDT', {
        'on state': 1,
        'selected state': 1
    }, function(o) {
        const actions = addControlForSPDT(componentElement);
        const s = new SPDT(
            actions.elementId,
            $(componentElement).attr('id'),
            actions.changeSubject,
            Number(o['on state']),
            Number(o['selected state'])
        );
        getIdDataMap().set(actions.elementId, s);
        if (Number(o['selected state']) === 1) {
            actions.selectState1();
        } else {
            actions.selectState2();
        }
    });
}

class SPDT {
    constructor(elementId, componentElementId, changeSubject, onState, selectedState) {
        this.elementId = elementId;
        this.componentElementId = componentElementId;
        this.stateChangeSubscription = changeSubject
            .subscribe((selectedState) => { this.OnStateChange(selectedState); });
        this.onState = onState;
        this.selectedState = selectedState;
    }

    OnStateChange(selectedState) {
        this.selectedState = Number(selectedState);
        if (this.selectedState !== this.onState) {
            $(`#${this.componentElementId}`).css('display', 'none');
        } else {
            $(`#${this.componentElementId}`).css('display', 'block');
        }
    }

    destroy() {
        this.stateChangeSubscription.unsubscribe();
    }
}