const {
  OptionsEnum: { DegreeofImpact },
} = require("../../../config/constant");
const {
  calculateImpactLevel,
} = require("../../../utils/change-impact/impact-level");

describe("calculateImpactLevel", () => {
  it("should return No impact", () => {
    const value = 0;
    const result = calculateImpactLevel(value);
    expect(result).toEqual(DegreeofImpact.NoImpact);
  });

  it("should return Very Low", () => {
    const value = 1;
    const result = calculateImpactLevel(value);
    expect(result).toEqual(DegreeofImpact.VeryLow);
  });

  it("should return Low", () => {
    const value = 2;
    const result = calculateImpactLevel(value);
    expect(result).toEqual(DegreeofImpact.Low);
  });

  it("should return Medium", () => {
    const value = 3;
    const result = calculateImpactLevel(value);
    expect(result).toEqual(DegreeofImpact.Medium);
  });

  it("should return High", () => {
    const value = 4;
    const result = calculateImpactLevel(value);
    expect(result).toEqual(DegreeofImpact.High);
  });

  it("should return Very High", () => {
    const value = 5;
    const result = calculateImpactLevel(value);
    expect(result).toEqual(DegreeofImpact.VeryHigh);
  });
});
