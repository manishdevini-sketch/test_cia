const fs = require('fs');
const path = require('path');
const sequelize = require('../config/database');
const { Sequelize } = require('sequelize');
const { perceptionLevel, LevelRange, attributeWeights } = require("../config/constant");


/**
 * -----------------------------------------------------
 * Version 2 of the function to sort the recommendations
 * -----------------------------------------------------
 */
const getCIRecommendationsV2 = async (input, id, level) => {
    try {
        // Read the JSON file fresh each time the function is called
        const recommendationDataPath = path.join(__dirname, "../http-recommendation-ribbon-post_v2/data/recommendation.json");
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
                const matchingAttributes = await filterMatchingAttributesV2(item.attributes, result);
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
        const sortedData = await sortAndRankRecommendationsByScore(matchingObjects);
        const recommendationsData = await sortRecommendationsByCategory(sortedData);
        return await getTopRecommendations(recommendationsData);
    } catch (error) {
        console.log(error)
        throw error;
    }
};

/**
 * Function to handle recommendations and set cut-offs
 */
async function getTopRecommendations(recommendationsData) {
    const cutoffs = {
        "Explore the change assets": 3,
        "Scale up with accelerators": 5,
        "Activate change through action": 3,
    };
    return recommendationsData.map((category) => {
        const topRecommendations = category.recommendations.slice(0, cutoffs[category.title]);
        return {
            ...category,
            recommendations: topRecommendations,
        };
    });
}

async function filterMatchingAttributesV2(attributes, result) {
    const filteredAttributes = {};
    let recommendationTotalScore = 0;

    for (const attribute in attributes) {
        const value = attributes[attribute];
        if (value && value.some(val => result[attribute] === val) || (["SystemPlatform", "ToolsTemplate"].includes(attribute) && value.includes("All Cases"))) {
            filteredAttributes[attribute] = [result[attribute], LevelRange[result[attribute]]];
            recommendationTotalScore += LevelRange[result[attribute]];
        } else if (attribute === "ChangeImpacts" && value.includes("All Cases")) {
            filteredAttributes[attribute] = value.concat(LevelRange.ChangeImpactAllCases);
            recommendationTotalScore += LevelRange.ChangeImpactAllCases;
        }
    }

    return Object.keys(filteredAttributes).length ? { filteredAttributes, attributesNumericScore: recommendationTotalScore } : {};
};

async function sortAndRankRecommendationsByScore(data) {
    for (const section of data) {
        section.recommendations.sort((a, b) => b.attributesNumericScore - a.attributesNumericScore);
        let currentRank = 1;
        for (let i = 0; i < section.recommendations.length; i++) {
            const currentItem = section.recommendations[i];
            // Check if it's the first item or has a different score from the previous one
            if (i === 0 || currentItem.attributesNumericScore !== section.recommendations[i - 1].attributesNumericScore) {
                currentItem.rank = currentRank;  // Assign the current rank
            } else {
                // If the score is the same as the previous item, keep the same rank
                currentItem.rank = section.recommendations[i - 1].rank;
            }
            // Only increase rank if the score is different from the previous one
            if (currentItem.rank === currentRank) {
                currentRank++;
            }
        }
    }
    return data;
};

/**
 * Function to sort the recommendations
 */
async function sortRecommendationsByCategory(input) {
    for (const category of input) {
        await sortAndBreakTiesInCategoryRecommendations(category);
    }
    return input;
}

/**
 * Function to sort recommendations in a category
 */
async function sortAndBreakTiesInCategoryRecommendations(category) {
    let sameRankRecommendations = [];
    let indexArray = [];
    let currentRank;
    let isElseFlag = false;
    const recomLenght = category.recommendations.length;
    let lastRank = category.recommendations[0]?.rank;
    for (let i = 0; i < category.recommendations.length; i++) {
        const currentRecommendation = category.recommendations[i];
        if (currentRecommendation.rank === lastRank) {
            sameRankRecommendations.push(currentRecommendation);
            indexArray.push(i)

            if (i === recomLenght - 1) {
                const newRecommendations = await breakRecommendationTie(sameRankRecommendations, currentRank);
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
            const newRecommendations = await breakRecommendationTie(sameRankRecommendations, currentRank);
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
 * Function to break ties in recommendations with the same rank
 */
async function breakRecommendationTie(sameRankRecommendations, startingRank) {
    const recommendationsWithWeight = await addWeightToAttributes(sameRankRecommendations);
    const sortedRecommendations = await sortRecommendationsByTotalWeight(recommendationsWithWeight);
    // if (startingRank !== 1) {
    for (let i = 0; i < sortedRecommendations.length; i++) {
        sortedRecommendations[i].rank = startingRank + i;
    }
    // }
    return sortedRecommendations;
}

/**
 * Function to add weight to recommendation attributes and calculate total weight
 */
async function addWeightToAttributes(recommendations) {
    for (const recommendation of recommendations) {
        let totalWeight = 0;
        for (const attribute in recommendation.attributes) {
            const weight = attributeWeights[attribute] || 0;
            const attributeValue = recommendation.attributes[attribute];
            if (attributeValue.length === 2) {
                attributeValue.push(weight);
            }
            totalWeight += weight;
        }
        recommendation.totalWeight = totalWeight;
    }
    return recommendations;
}

/**
 * Function to sort recommendations by total weight and group them
 */
async function sortRecommendationsByTotalWeight(recommendations) {
    recommendations.sort((a, b) => b.totalWeight - a.totalWeight);
    const groupedData = await groupByTotalWeight(recommendations);
    return await processGroupedRecommendationsByWeight(groupedData);
}

/**
 * Function to group data based on totalWeight attribute
 */
async function groupByTotalWeight(data) {
    const result = [];
    let tempArray = [];
    let currentWeight = data[0]?.totalWeight;

    for (const item of data) {
        if (item.totalWeight === currentWeight) {
            tempArray.push(item);
        } else {
            result.push(tempArray);
            tempArray = [item];
            currentWeight = item.totalWeight;
        }
    }

    result.push(tempArray);
    return result;
}

// async function groupByTotalWeight(data) {
//     const result = [];
//     let tempArray = [];
//     let currentWeight = data[0]?.totalWeight;
//     for (let i = 0; i < data.length; i++) {
//         if (data[i].totalWeight === currentWeight) {
//             tempArray.push(data[i]);
//         } else {
//             result.push(tempArray);
//             tempArray = [data[i]];
//             currentWeight = data[i].totalWeight;
//         }
//     }
//     result.push(tempArray);
//     return result;
// }


/**
 * Function to process grouped data and sort recommendations by alphabet if they have the same weight
 */
async function processGroupedRecommendationsByWeight(groupedData) {
    const tempArray = [];

    for (const subArray of groupedData) {
        if (subArray.length === 1) {
            tempArray.push(subArray[0]);
        } else {
            await processSubArray(subArray, tempArray);
        }
    }

    return tempArray;
}

async function processSubArray(subArray, tempArray) {
    let allSameWeight = false;

    while (!allSameWeight) {
        const result = await getRecommendationWithHighestWeightAndFlag(subArray);

        if (!result.allSameWeight) {
            if (result.highestWeightRecommendation && result.remainingRecommendations.length === 1) {
                tempArray.push(result.highestWeightRecommendation);
                tempArray.push(result.remainingRecommendations[0]);
                allSameWeight = true;
            } else {
                tempArray.push(result.highestWeightRecommendation);
                subArray = result.remainingRecommendations;
            }
        } else {
            allSameWeight = result.allSameWeight;
            await processSameWeightRecommendations(result.remainingRecommendations, tempArray);
        }
    }
}

async function processSameWeightRecommendations(remainingRecommendations, tempArray) {
    const sortedRecommendations = await sortSameWeightRecommendationsByAlphabet(remainingRecommendations);
    tempArray.push(...sortedRecommendations);
}

/**
 * processGroupedRecommendationsByWeight, processSubArray, processSameWeightRecommendations
 * above 3 functions are divided above to make the resolve conginitive complexity issues
 */
// async function processGroupedRecommendationsByWeight(groupedData) {
//     const tempArray = [];
//     for (let subArray of groupedData) {
//         if (subArray.length === 1) {
//             tempArray.push(subArray[0]);
//         } else {
//             let allSameWeight = false;
//             while (!allSameWeight) {
//                 const result = await getRecommendationWithHighestWeightAndFlag(subArray);
//                 if (!result.allSameWeight) {
//                     if (result.highestWeightRecommendation && result.remainingRecommendations.length === 1) {
//                         allSameWeight = true;
//                         tempArray.push(result.highestWeightRecommendation);
//                         tempArray.push(result.remainingRecommendations[0]);
//                     } else {
//                         tempArray.push(result.highestWeightRecommendation);
//                         subArray = result.remainingRecommendations;
//                     }
//                 } else {
//                     allSameWeight = result.allSameWeight;
//                     const sortedRecommendations = await sortSameWeightRecommendationsByAlphabet(result.remainingRecommendations);
//                     tempArray.push(...sortedRecommendations);
//                 }
//             }
//         }
//     }
//     return tempArray;
// }

/**
 * Function to get the recommendation with the highest weight and flag if all recommendations have the same weight
 */
async function getRecommendationWithHighestWeightAndFlag(recommendations) {
    const maxWeight = Math.max(...recommendations.map(rec => Math.max(...Object.values(rec.attributes).map(attr => attr[2]))));
    const recommendationsWithMaxWeight = recommendations.filter(rec => {
        const recWeight = Math.max(...Object.values(rec.attributes).map(attr => attr[2]));
        return recWeight === maxWeight;
    });
    const allSameWeight = recommendationsWithMaxWeight.length === recommendations.length;
    let highestWeightRecommendation = null;

    if (!allSameWeight) {
        if (recommendationsWithMaxWeight.length > 1) {
            const sortedRecommendations = await sortSameWeightRecommendationsByAlphabet(recommendationsWithMaxWeight);
            highestWeightRecommendation = sortedRecommendations[0];
        } else {
            highestWeightRecommendation = recommendationsWithMaxWeight[0];
        }
    }
    const remainingRecommendations = allSameWeight ? recommendations : recommendations.filter(rec => rec !== highestWeightRecommendation);
    return {
        highestWeightRecommendation,
        remainingRecommendations,
        allSameWeight
    };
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
const sortSameWeightRecommendationsByAlphabet = async (data) => {
    const recommendations = data;
    recommendations.sort((a, b) => a.title.localeCompare(b.title));
    return recommendations;
}

// Export the functions
module.exports = { getCIRecommendationsV2 };