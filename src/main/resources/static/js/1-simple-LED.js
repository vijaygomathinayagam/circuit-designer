import * as voltageSource from './components/voltage-source.js';
import { getModuleObjectForComponentType } from './utils/component.js'

function createLine(lineElementId) {
    // Parent element where SVG should be added
    const container = document.getElementById('wire-container');

    // Create SVG element
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('overlay');

    // Create line element
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');

    line.id = lineElementId;
    line.setAttribute('stroke', 'lightgrey');
    line.setAttribute('stroke-width', '2');

    // Add line to SVG
    svg.appendChild(line);

    // Add SVG to parent element
    container.appendChild(svg);
    return line;
}

function connect(sourceId, targetId, lineElementId) {
    const source = document.getElementById(sourceId);
    const target = document.getElementById(targetId);
    const lineElement = createLine(lineElementId);

    const a = source.getBoundingClientRect();
    const b = target.getBoundingClientRect();

    lineElement.setAttribute("x1", a.left + a.width / 2);
    lineElement.setAttribute("y1", a.top + a.height / 2);
    lineElement.setAttribute("x2", b.left + b.width / 2);
    lineElement.setAttribute("y2", b.top + b.height / 2);
}

function removeOverlays() {
    document.getElementById('wire-container')
        .querySelectorAll(".overlay").forEach(overlay => {
        overlay.remove();
    });
}

function drawConnectors() {
    removeOverlays();
    let connectionCounter = 1;

    function isConnectionNode(attributeName) {
            return (
                attributeName === 'positiveTerminal' ||
                attributeName === 'terminal2' ||
                attributeName === 'negativeTerminal' ||
                attributeName === 'terminal1'
            );
    }

    const components = Array.from(document.querySelectorAll(".component"));

    for (let i = 0; i < components.length; i++) {
        const sourceNodeId = components[i].id;
        for (const [key, value] of Object.entries(components[i].dataset)) {
            if (isConnectionNode(key)) {
                const targetNodeId = value;

                if (sourceNodeId && targetNodeId) {
                    connect(
                        sourceNodeId,
                        targetNodeId,
                        `line${connectionCounter++}`
                    );
                }
            }
        }
    }
}

function includeMenu() {
    $(".component").each(function () {
        const $element = $(this);
        const componentType = $element.data("component-type");

        const menuItemsArr =
            getModuleObjectForComponentType(componentType).getMenuItemsArr();

        const items = {};

        menuItemsArr.forEach((menuItem, index) => {
            items["item" + index] = {
                name: menuItem.name,
                callback: function () {
                    menuItem.handler.call($element[0]);
                }
            };
        });

        $.contextMenu({
            selector: `[data-component-type="${componentType}"]`,
            items: items
        });
    });
}

window.addEventListener('resize', () => {
    drawConnectors();
    includeMenu();
});

drawConnectors();
includeMenu();