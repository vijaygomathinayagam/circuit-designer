const variableNameUnitMap = new Map();

variableNameUnitMap.set('voltage', 'volt');
variableNameUnitMap.set('newVoltage', 'volt');
variableNameUnitMap.set('resistance', 'ohm');
variableNameUnitMap.set('tolerance', 'percentage');
variableNameUnitMap.set('max power dissipation', 'watt');
variableNameUnitMap.set('new resistance', 'ohm');
variableNameUnitMap.set('new tolerance', 'percentage');
variableNameUnitMap.set('new max power dissipation', 'watt');
variableNameUnitMap.set('forward bias', 'watt');
variableNameUnitMap.set('max current', 'ohm');
variableNameUnitMap.set('new forward bias', 'percentage');
variableNameUnitMap.set('new max current', 'watt');

export function getUnitNameForVariable(variable) {
    return variableNameUnitMap.get(variable);
}