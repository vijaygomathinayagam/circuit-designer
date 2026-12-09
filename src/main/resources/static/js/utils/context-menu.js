export function generateMenu(menuItems, selector, isTriggerRight) {
    $.contextMenu({
        selector: selector,
        trigger: isTriggerRight ? 'right' : 'left',
        items: menuItems
    });
}