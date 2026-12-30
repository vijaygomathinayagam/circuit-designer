import { getUnitNameForVariable } from '../data/unit-name.js';

export function showInputDialog(title, variablesWithInitialValues, onSave) {

    const $overlay = getOverlay();

    const $popup = getPopup();

    const variableInputDOMMap = new Map();
    const $inputContainer = $('<div>', {
        class: 'input-container'
    }).css({ marginBottom: '20px' });
    for (const [variable, initialValue] of Object.entries(variablesWithInitialValues)) {
        const $label = $('<label>', {
            for: `input-container-${variable.replaceAll(" ", "")}`
        }).text(variable);
        const $input = $("<input>", {
            type: "text",
            value: initialValue,
            name: variable.replaceAll(" ", ""),
            id: `input-container-${variable.replaceAll(" ", "")}`
        }).css({
            width: "100%",
        });
        const $unitSpan = $('<span>').text(getUnitNameForVariable(variable)).css({
            marginLeft: '5px'
        });
        $inputContainer.append($label).append($input).append($unitSpan);
        variableInputDOMMap.set(variable, $input);
    }

    const $saveBtn = $("<button>")
        .text("Save")
        .css({ marginRight: "10px" });

    const $cancelBtn = $("<button>")
        .text("Cancel");

    $saveBtn.on("click", function () {
        const o = {};
        for (const variable of Object.keys(variablesWithInitialValues)) {
            o[variable] = variableInputDOMMap.get(variable).val();
        }
        onSave(o);
        closeDialog($overlay, $popup);
    });

    $cancelBtn.on("click", () => { closeDialog($overlay, $popup); });

    $popup.append(
        $("<div>").text(title).css({
            marginBottom: "10px",
            fontWeight: "bold"
        }),
        $inputContainer,
        $("<div>").append($saveBtn, $cancelBtn)
    );

    $("body").append($overlay, $popup);

    $inputContainer.find('input').first().focus().select();
}

export function showMessageDialog(title, content) {
    const $overlay = getOverlay();
    const $popup = getPopup();
    const $closeBtn = $("<button>").text("close");
    const $pContent = $('<p>').append(content)
                            .css({
                                marginBottom: "10px"
                            });

    $closeBtn.on("click", () => { closeDialog($overlay, $popup); });

    $popup.append(
        $("<div>").text(title).css({
            marginBottom: "10px",
            fontWeight: "bold"
        }),
        $pContent,
        $("<div>").append($closeBtn)
    );

    $("body").append($overlay, $popup);
}

function getOverlay() {
    return $("<div>").css({
       position: "fixed",
       top: 0,
       left: 0,
       width: "100%",
       height: "100%",
       background: "rgba(0,0,0,0.5)",
       zIndex: 9998
   });
}

function getPopup() {
    return $("<div>", {
        class: 'popup-container'
    }).css({
       position: "fixed",
       top: "50%",
       left: "50%",
       transform: "translate(-50%, -50%)",
       background: "#fff",
       padding: "20px",
       borderRadius: "5px",
       minWidth: "300px",
       zIndex: 9999,
       boxShadow: "0 2px 10px rgba(0,0,0,0.3)"
   });
}

function closeDialog($overlay, $popup) {
    $overlay.remove();
    $popup.remove();
}