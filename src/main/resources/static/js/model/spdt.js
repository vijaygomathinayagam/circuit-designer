import { getIdDataMap } from "../data/component-object-manager.js";
import { Component } from "./component.js";

export class SPDT extends Component {
    constructor(elementId, componentContainerElementId, changeSubject, state) {
        super();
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