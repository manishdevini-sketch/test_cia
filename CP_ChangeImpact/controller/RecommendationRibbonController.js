const fs = require('fs');
const path = require('path');
const sequelize = require('../config/database');
const { Sequelize } = require('sequelize');
const { perceptionLevel, LevelRange } = require("../config/constant");


/**
 * -----------------------------------------------------
 * Version 1 of the function to sort the recommendations
 * -----------------------------------------------------
 */
const getCIRecommendations = async (input, id, level) => {
    try {
        // Read the JSON file fresh each time the function is called
        const recommendationDataPath = path.join(__dirname, "../http-recommendation-ribbon-post/data/recommendation.json");
        const recInputData = JSON.parse(fs.readFileSync(recommendationDataPath, 'utf-8'));

        // Get the transformed output
        const result = await transformInputToOutput(input);
        const perceptionLevel = await getPerceptionLevel(id, level);
        if (perceptionLevel !== null) {
            result.StakeholderPerception = perceptionLevel
        }
        // Initialize the matchingObjects object
        const matchingObjects = [
            {
                "title": "Explore the change assets",
                "recommendations": []
            },
            {
                "title": "Scale up with accelerators",
                "recommendations": []
            },
            {
                "title": "Activate change through action",
                "recommendations": []
            }
        ];
        for (const category of recInputData) {
            for (const item of category.recommendations) {
                const matchingAttributes = await filterMatchingAttributes(item.attributes, result);
                if (matchingAttributes.filteredAttributes && Object.keys(matchingAttributes.filteredAttributes).length > 0) {
                    item.attributes = matchingAttributes.filteredAttributes;
                    item.attributesNumericScore = matchingAttributes.attributesNumericScore;
                    matchingObjects.forEach(matchingCategory => {
                        if (matchingCategory.title.toLowerCase() === category.title.toLowerCase()) {
                            matchingCategory.recommendations.push(item);
                        }
                    });
                }
            }
        }
        const sortedData = await sortAndRankData(matchingObjects);
        return await sortRecommendations(sortedData);;
    } catch (error) {
        console.log(error)
        throw error;
    }
};

const filterMatchingAttributes = async (attributes, result) => {
    const filteredAttributes = {};
    let recommendationTotalScore = 0;
    // Iterate over each attribute in the 'attributes' object
    for (const attribute in attributes) {
        // Check if the attribute exists in the 'result' object and the value matches
        if (attributes[attribute] && (attributes[attribute].some(value => result[attribute] === value)) || ((attribute === "SystemPlatform" || attribute === "ToolsTemplate") && attributes[attribute].includes("All Cases"))) {
            filteredAttributes[attribute] = [result[attribute]]; // Keep the matching attribute with its value
            filteredAttributes[attribute].splice(1, 0, LevelRange[result[attribute]]);
            recommendationTotalScore += LevelRange[result[attribute]];
        } else if (attribute === "ChangeImpacts" && attributes[attribute].includes("All Cases")) {
            filteredAttributes[attribute] = attributes[attribute];
            filteredAttributes[attribute].splice(1, 0, LevelRange.ChangeImpactAllCases);
            recommendationTotalScore += LevelRange.ChangeImpactAllCases;
        }
    }
    let finalFilteredAttribute = {}
    if (Object.getOwnPropertyNames(filteredAttributes).length !== 0) {
        finalFilteredAttribute = {
            filteredAttributes,
            attributesNumericScore: recommendationTotalScore
        }
    }
    return finalFilteredAttribute;
}

const sortAndRankData = async (data) => {
    // Iterate through each section (asset, accelerator, activity)
    data.forEach(section => {
        // Sort the recommendations by attributesNumericScore in descending order
        section.recommendations.sort((a, b) => b.attributesNumericScore - a.attributesNumericScore);
        // Initialize rank variable
        let currentRank = 1;
        // Loop through recommendations and assign rank
        for (let i = 0; i < section.recommendations.length; i++) {
            const currentItem = section.recommendations[i];
            // If it's the first item or the score is different from the previous item
            if (i === 0 || currentItem.attributesNumericScore !== section.recommendations[i - 1].attributesNumericScore) {
                currentItem.rank = currentRank;  // Assign current rank
            } else {
                // If score is the same as the previous item, assign the same rank
                currentItem.rank = section.recommendations[i - 1].rank;
            }
            // Increase rank only when the score is different
            if (currentItem.rank === currentRank) {
                currentRank++;
            }
        }
    });
    return data;
}

/**
 * Function to sort the recommendations
 */
async function sortRecommendations(input) {
    for (const category of input) {
        // Wait for the sorting of recommendations within the category
        await sortCategoryRecommendations(category);
    }
    return input;
}

/**
 * Function to sort recommendations in a category
 */
async function sortCategoryRecommendations(category) {
    let sameRankRecommendations = [];
    let indexArray = [];
    let currentRank;
    let isElseFlag = false;
    const recomLenght = category.recommendations.length;
    let lastRank = category.recommendations[0]?.rank; // Initialize with the rank of the first recommendation
    for (let i = 0; i < category.recommendations.length; i++) {
        const currentRecommendation = category.recommendations[i];
        if (currentRecommendation.rank === lastRank) {
            sameRankRecommendations.push(currentRecommendation);
            indexArray.push(i)

            if (i === recomLenght - 1) {
                const newRecommendations = await sortSameRankRecommendationsByAlpabetic(sameRankRecommendations, currentRank)
                let newRecommendationsIndex = 0;
                indexArray.forEach((index) => {
                    // Replace the recommendation at the specified index in recommendations
                    category.recommendations[index] = newRecommendations[newRecommendationsIndex];
                    newRecommendationsIndex++;
                });
            }
        } else {
            if (!isElseFlag) {
                currentRank = category.recommendations[i - 1].rank;
            }
            const newRecommendations = await sortSameRankRecommendationsByAlpabetic(sameRankRecommendations, currentRank)
            let newRecommendationsIndex = 0;
            indexArray.forEach((index) => {
                // Replace the recommendation at the specified index in recommendations
                category.recommendations[index] = newRecommendations[newRecommendationsIndex];
                newRecommendationsIndex++;
            });
            if (i > 0) {
                lastRank = category.recommendations[i]?.rank;
                currentRank = newRecommendations[newRecommendations.length - 1].rank + 1;
            }
            i--;
            isElseFlag = true;
            sameRankRecommendations = [];
            indexArray = [];
        }
    }
    return category;
}


/**
 * -------------------------------------
 *          Common functions 
 * -------------------------------------
 */

/**
 * Function to get the perception level
 */
async function getPerceptionLevel(id, level) {
    let perceptionPositiveCountPercentage = null;
    let perceptionNegativeCountPercentage = null;
    let perceptLevel = null;

    const perceptionData = await sequelize.query(
        'EXEC [usp_getrecommendationperception] @id=:id, @level=:level',
        {
            replacements: { id, level },
            type: Sequelize.QueryTypes.RAW,
        },
    );
    if (perceptionData[0].length > 0) {
        perceptionPositiveCountPercentage =
            perceptionData[0][0].PerceptionPositiveCountPercentage;
        perceptionNegativeCountPercentage =
            perceptionData[0][0].PerceptionNegativeCountPercentage;
        if (!(
            perceptionPositiveCountPercentage == null &&
            perceptionNegativeCountPercentage == null
        )) {
            if (
                perceptionPositiveCountPercentage > 60 &&
                perceptionNegativeCountPercentage < 20
            ) {
                perceptLevel = perceptionLevel.Positive;
            } else if (perceptionNegativeCountPercentage > 20) {
                perceptLevel = perceptionLevel.Negative;
            } else {
                perceptLevel = perceptionLevel.Neutral;
            }
        }
    }
    return perceptLevel;
}

/**
 * Function to transform input data to the required output
 */
async function transformInputToOutput(input) {
    const result = {};
    // Loop through categories in the input
    const categories = input;
    for (const categoryKey in categories) {
        const category = categories[categoryKey];
        for (const subCategoryKey in category) {
            if (subCategoryKey === "scale") {
                result[await capitalizeFirstLetter(categoryKey)] = categories[categoryKey].scale;
            } else {
                const subCategory = category[subCategoryKey];
                // Check if subCategory is an object and not null or an array
                if (typeof subCategory === 'object' && subCategory !== null && !Array.isArray(subCategory) && subCategory.scale) {
                    result[await capitalizeFirstLetter(subCategoryKey)] = subCategory.scale;
                }
            }
        }
    }
    return result;
}

/**
 * Capitalize the first letter of a string (to match the output format)
 */
async function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

/**
 * Function to sort the recommendations
 */
async function sortSameRankRecommendationsByAlpabetic(data, currentRank) {
    const recommendations = data;
    recommendations.sort((a, b) => a.title.localeCompare(b.title));
    recommendations.forEach((item, index) => {
        item.rank = currentRank;
        currentRank++;
    });
    return recommendations;
}


// Export the functions
module.exports = { getCIRecommendations };