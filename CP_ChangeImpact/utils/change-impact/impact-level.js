const {
  OptionsEnum: { DegreeofImpact },
} = require('../../config/constant')

function calculateImpactLevel(value) {
  switch (true) {
    case value === 0:
      return DegreeofImpact.NoImpact
    case value > 0 && value <= 1:
      return DegreeofImpact.VeryLow
    case value <= 2:
      return DegreeofImpact.Low
    case value <= 3:
      return DegreeofImpact.Medium
    case value <= 4:
      return DegreeofImpact.High
    default:
      return DegreeofImpact.VeryHigh
  }
}
module.exports = { calculateImpactLevel }
