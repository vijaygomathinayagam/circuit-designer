export function showInputDialog(title, initialValue, onSave) {

    const $overlay = getOverlay();

    const $popup = getPopup();

    const $input = $("<input>", {
        type: "text",
        value: initialValue
    }).css({
        width: "100%",
        marginBottom: "10px"
    });

    const $saveBtn = $("<button>")
        .text("Save")
        .css({ marginRight: "10px" });

    const $cancelBtn = $("<button>")
        .text("Cancel");

    $saveBtn.on("click", function () {
        onSave($input.val());
        closeDialog($overlay, $popup);
    });

    $cancelBtn.on("click", () => { closeDialog($overlay, $popup); });

    $popup.append(
        $("<div>").text(title).css({
            marginBottom: "10px",
            fontWeight: "bold"
        }),
        $input,
        $("<div>").append($saveBtn, $cancelBtn)
    );

    $("body").append($overlay, $popup);

    $input.focus().select();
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
    return $("<div>").css({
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