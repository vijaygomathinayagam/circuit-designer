import { getIdDataMap } from "../data/component-object-manager.js";
import { Component } from "./component.js";

export class SPST extends Component {
    constructor(elementId, componentContainerElementId, changeSubject, state) {
        super();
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