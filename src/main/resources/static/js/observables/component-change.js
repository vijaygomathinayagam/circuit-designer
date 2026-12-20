import { COMPONENT_ACTIONS } from "../enums/component-actions.js";

const subjectMap = new Map();
const { Subject } = rxjs;
const allModifications$ = new Subject();

export function emitEventForComponentsChange(componentType, componentAction, data) {
    const subjectForComponentTypeAndAction$ = getSubjectForComponentTypeAndAction(componentType, componentAction);
    subjectForComponentTypeAndAction$.next({ componentType, componentAction, data });
    allModifications$.next({ componentType, componentAction, data });
    createToastMessageForComponentChnage(componentType, componentAction, data);
}

export function subscribeToSubject(componentType, componentAction, handler) {
    const subjectForComponentTypeAndAction$ = getSubjectForComponentTypeAndAction(componentType, componentAction);
    return subjectForComponentTypeAndAction$.subscribe(handler);
}

export function getSubjectForComponentTypeAndAction(componentType, componentAction) {
    if (!subjectMap.has(componentType)) {
        subjectMap.set(componentType, new Map());
    }
    if (!subjectMap.get(componentType).has(componentAction)) {
        const subjectObject$ = new Subject();
        subjectMap.get(componentType).set(componentAction, subjectObject$);
    }
    return subjectMap.get(componentType).get(componentAction);
}

export function getObservableForAllModifications() {
    return allModifications$;
}

function createToastMessageForComponentChnage(componentType, componentAction, data) {
    if (componentAction === COMPONENT_ACTIONS.CREATE) {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: `${data.name} added successfully`,
            showConfirmButton: false,
            timer: 2000,
            timerProgressBar: true
        });
    }
}