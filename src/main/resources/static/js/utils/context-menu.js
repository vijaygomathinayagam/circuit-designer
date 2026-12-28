export function generateMenu(menuItems, selector, isTriggerRight) {
    $.contextMenu({
        selector: selector,
        // assumed selector is always an id of an element
        className: selector.substring(1) + '-context-menu',
        trigger: isTriggerRight ? 'right' : 'left',
        items: menuItems
    });
}