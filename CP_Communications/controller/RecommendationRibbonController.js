// const sequelize = require('../config/database');
// const { Sequelize } = require('sequelize');
const { RibbonLevel, AccentureEmailRegex } = require('../config/constant');
const { CustomError } = require('@cp/common');

//new changes for mssql
const { executeQuery } = require('../config/mssqldatabase');
const sql = require('mssql');


/**
 * method to get InfluenceLevel
 * @param id uuid (projectUId)
 */
async function getInfluenceLevel(id) {
  let influenceHighMediumPercentage = null;
  let influenceHighPercentage = null;
  let influenceLevel = null;

  // Changed to use executeQuery
  const influenceData = await executeQuery(
    'EXEC [usp_getrecommendationribboninfluence] @Id=@id',
    [{ name: 'id', type: sql.NVARCHAR, value: id }]
  );

  if (influenceData.length > 0) {
    influenceHighMediumPercentage = influenceData[0].InfluenceHighMediumPercentage;
    influenceHighPercentage = influenceData[0].InfluenceHighPercentage;

    if (influenceHighMediumPercentage < 40 && influenceHighPercentage < 10) {
      influenceLevel = RibbonLevel.Low;
    } else if (influenceHighMediumPercentage > 50 && influenceHighPercentage > 20) {
      influenceLevel = RibbonLevel.High;
    } else {
      influenceLevel = RibbonLevel.Medium;
    }
  }
  return influenceLevel;
}

/**
 * method to get PerceptionLevel
 * @param id uuid (projectUId)
 */
async function getPerceptionLevel(id) {
  let perceptionPositiveCountPercentage = null;
  let perceptionNegativeCountPercentage = null;
  let perceptionLevel = null;

  // Changed to use executeQuery
  const perceptionData = await executeQuery(
    'EXEC [usp_getrecommendationribbonperception] @Id=@id',
    [{ name: 'id', type: sql.NVARCHAR, value: id }]
  );
  console.log("perseption data -------",perceptionData)
  if (perceptionData.length > 0) {
    perceptionPositiveCountPercentage = perceptionData[0].PerceptionPositiveCountPercentage;
    perceptionNegativeCountPercentage = perceptionData[0].PerceptionNegativeCountPercentage;

    if (!(perceptionPositiveCountPercentage == null && perceptionNegativeCountPercentage == null)) {
      if (perceptionPositiveCountPercentage > 60 && perceptionNegativeCountPercentage < 20) {
        perceptionLevel = RibbonLevel.Positive;
      } else if (perceptionNegativeCountPercentage > 20) {
        perceptionLevel = RibbonLevel.Negative;
      } else {
        perceptionLevel = RibbonLevel.Neutral;
      }
    }
  }
  return perceptionLevel;
}

/**
 * method to get impact risk
 * @param id uuid (projectUId)
 */
async function getImpactRiskLevel(id) {
  let impactRiskLowPercentage = null;
  let impactRiskHighPercentage = null;
  let impactRiskLevel = null;

  // Changed to use executeQuery
  const impactriskData = await executeQuery(
    'EXEC [usp_getrecommendationribbonimpactrisk] @Id=@id',
    [{ name: 'id', type: sql.NVARCHAR, value: id }]
  );

  if (impactriskData.length > 0) {
    impactRiskLowPercentage = impactriskData[0].ImpactRiskLowPercentage;
    impactRiskHighPercentage = impactriskData[0].ImpactRiskHighPercentage;

    if (impactRiskLowPercentage > 60 && impactRiskHighPercentage < 15) {
      impactRiskLevel = RibbonLevel.Low;
    } else if (impactRiskHighPercentage > 15) {
      impactRiskLevel = RibbonLevel.High;
    } else if (impactRiskLowPercentage == null && impactRiskHighPercentage == null) {
      impactRiskLevel = null;
    } else {
      impactRiskLevel = RibbonLevel.Medium;
    }
  }
  return impactRiskLevel;
}

/**
 * method to get ci score
 * @param id uuid (projectUId)
 */
async function getCiScoreLevel(id) {
  const ciScoreLevel = {
    ciScorePptLevel: null,
    ciScoreProcessWeightedLevel: null,
    ciScoreTechnologyWeightedLevel: null,
  };

  // Changed to use executeQuery
  const ciscoreData = await executeQuery(
    'EXEC [usp_getrecommendationribbonciscore] @Id=@id',
    [{ name: 'id', type: sql.NVARCHAR, value: id }]
  );

  if (ciscoreData.length > 0) {
    const { CiScoreForPpt, CiScoreProcessWeightedAvg, CiScoreTechnologyWeightedAvg } = ciscoreData[0];

    ciScoreLevel.ciScorePptLevel = calculateRibbonLevel(CiScoreForPpt);
    ciScoreLevel.ciScoreProcessWeightedLevel = calculateRibbonLevel(CiScoreProcessWeightedAvg);
    ciScoreLevel.ciScoreTechnologyWeightedLevel = calculateRibbonLevel(CiScoreTechnologyWeightedAvg);
  }

  return ciScoreLevel;
}

function calculateRibbonLevel(score) {
  if (score >= 0.01 && score <= 2) {
    return RibbonLevel.VeryLow;
  } else if (score >= 2.01 && score <= 3) {
    return RibbonLevel.Low;
  } else if (score >= 3.01 && score <= 5) {
    return RibbonLevel.Medium;
  } else if (score >= 5.01 && score <= 7) {
    return RibbonLevel.High;
  } else if (score >= 7.01 && score <= 10) {
    return RibbonLevel.VeryHigh;
  } else {
    return null;
  }
}

/**
 * method to get ci score
 * *  @param id uuid (projectUId)
 * *  @param data widgetData
 */
async function getRibbonDetails(id, widgetData) {
  const ribbonData = [];
  const influenceLevel = await getInfluenceLevel(id);
  const perceptionLevel = await getPerceptionLevel(id);
  const impactRiskLevel = await getImpactRiskLevel(id);
  const ciScoreLevel = await getCiScoreLevel(id);

  if (
    influenceLevel === RibbonLevel.High &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.Medium
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Active stakeholder engagement'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Adoption tools'));
  }
  if (
    (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh) &&
    impactRiskLevel === RibbonLevel.High
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Advisory panel'));
  }
  if (
    (influenceLevel === RibbonLevel.High &&
      perceptionLevel === RibbonLevel.Neutral) ||
    (influenceLevel === RibbonLevel.Low &&
      perceptionLevel === RibbonLevel.Negative) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.Medium) ||
    (influenceLevel === RibbonLevel.Medium &&
      perceptionLevel === RibbonLevel.Negative) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Change Champion Network'),
    );
  }
  if (
    (ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryLow &&
      influenceLevel === RibbonLevel.Low) ||
    (influenceLevel === RibbonLevel.Medium &&
      (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
        ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh))
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Awareness campaign'),
    );
  }
  if (
    (impactRiskLevel === RibbonLevel.High &&
      influenceLevel === RibbonLevel.High) ||
    (impactRiskLevel === RibbonLevel.Medium &&
      influenceLevel === RibbonLevel.High) ||
    (impactRiskLevel === RibbonLevel.Medium &&
      (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
        ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh)) ||
    (impactRiskLevel === RibbonLevel.High &&
      (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
        ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh)) ||
    (impactRiskLevel === RibbonLevel.High &&
      (ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.High ||
        ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.VeryHigh))
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Back-up planning'));
  }
  if (
    (perceptionLevel === RibbonLevel.Negative &&
      influenceLevel === RibbonLevel.Low) ||
    (perceptionLevel === RibbonLevel.Negative &&
      impactRiskLevel === RibbonLevel.High)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Capstone Celebration Experience'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Medium &&
    (ciScoreLevel.ciScorePptLevel === RibbonLevel.High ||
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Case for change workshop'),
    );
  }
  if (
    influenceLevel === RibbonLevel.High &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.High
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Change community'));
  }
  if (
    influenceLevel === RibbonLevel.High &&
    perceptionLevel === RibbonLevel.Positive
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Communication Ambassadors'),
    );
  }
  if (
    influenceLevel === RibbonLevel.High &&
    perceptionLevel === RibbonLevel.Neutral
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Connected Leadership Experience'),
    );
  }
  if (
    (impactRiskLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh) ||
    (impactRiskLevel === RibbonLevel.High &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Contingency planning'),
    );
  }
  if (
    (impactRiskLevel === RibbonLevel.High &&
      influenceLevel === RibbonLevel.High) ||
    (impactRiskLevel === RibbonLevel.High &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Crisis communication'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Medium &&
    (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Day-in-the-life'));
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.Low
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Dedicated change forums'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Medium &&
    (ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Demo sessions'));
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.High
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Digital Adoption Platforms'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      perceptionLevel === RibbonLevel.Neutral) ||
    (perceptionLevel === RibbonLevel.Neutral &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Engagement campaign'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      perceptionLevel === RibbonLevel.Neutral) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    ((ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.VeryHigh) &&
      impactRiskLevel === RibbonLevel.High) ||
    (perceptionLevel === RibbonLevel.Negative &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    (perceptionLevel === RibbonLevel.Neutral &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh) ||
    (perceptionLevel === RibbonLevel.Neutral &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Feedback gathering'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.Medium) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Feedback sharing'));
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      perceptionLevel === RibbonLevel.Negative) ||
    (ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh &&
      perceptionLevel === RibbonLevel.Negative)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Focus group'));
  }
  if (
    (influenceLevel === RibbonLevel.Low &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    (influenceLevel === RibbonLevel.Low &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Future experience visual'),
    );
  }
  if (
    impactRiskLevel === RibbonLevel.High &&
    (ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Future technology roadmap'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Gamified experience'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Medium &&
    (ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Hackathon'));
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    impactRiskLevel === RibbonLevel.High
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Helpline'));
  }
  if (
    (impactRiskLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    (impactRiskLevel === RibbonLevel.Medium &&
      (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
        ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh)) ||
    (impactRiskLevel === RibbonLevel.Medium &&
      (ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.High ||
        ciScoreLevel.ciScoreTechnologyWeightedLevel ===
          RibbonLevel.VeryHigh)) ||
    (impactRiskLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Impact risk monitoring'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      perceptionLevel === RibbonLevel.Negative) ||
    (ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh &&
      perceptionLevel === RibbonLevel.Neutral) ||
    (ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh &&
      perceptionLevel === RibbonLevel.Negative)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'In-person event'));
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryLow
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Internal communication channels'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      impactRiskLevel === RibbonLevel.Medium) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.Medium) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Job aid'));
  }
  if (
    (influenceLevel === RibbonLevel.High &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryLow) ||
    (influenceLevel === RibbonLevel.High &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.Low)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Key leadership updates'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Medium &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Leadership alignment'),
    );
  }
  if (
    influenceLevel === RibbonLevel.High &&
    (ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Leadership campaign'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Low &&
      perceptionLevel === RibbonLevel.Negative) ||
    (influenceLevel === RibbonLevel.Low &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.Medium) ||
    (perceptionLevel === RibbonLevel.Negative &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.Medium)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Leadership messaging'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      perceptionLevel === RibbonLevel.Neutral) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh) ||
    (ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh &&
      perceptionLevel === RibbonLevel.Neutral) ||
    (ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh &&
      perceptionLevel === RibbonLevel.Negative)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Learning Map Experience'));
  }
  if (
    influenceLevel === RibbonLevel.Medium &&
    impactRiskLevel === RibbonLevel.High
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Lessons learned'));
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.High
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Newsletter'));
  }
  if (
    (influenceLevel === RibbonLevel.Low &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    (influenceLevel === RibbonLevel.Low &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Office hours'));
  }
  if (
    influenceLevel === RibbonLevel.High &&
    perceptionLevel === RibbonLevel.Positive
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Peer-to-peer sharing'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Process map'));
  }
  if (
    influenceLevel === RibbonLevel.High &&
    (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Process mapping workshop'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Process walkthrough'),
    );
  }
  if (
    (impactRiskLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    (impactRiskLevel === RibbonLevel.High &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Progress review'));
  }
  if (
    (perceptionLevel === RibbonLevel.Neutral &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    (perceptionLevel === RibbonLevel.Neutral &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Recognition program'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryLow) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.Medium) ||
    (influenceLevel === RibbonLevel.High &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryLow) ||
    (influenceLevel === RibbonLevel.Low &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryLow)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Regular leadership connects'),
    );
  }
  if (
    (impactRiskLevel === RibbonLevel.Medium &&
      influenceLevel === RibbonLevel.High) ||
    (impactRiskLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Risk mitigation workshop'),
    );
  }
  if (
    (influenceLevel === RibbonLevel.Low &&
      perceptionLevel === RibbonLevel.Negative) ||
    (influenceLevel === RibbonLevel.Low &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.Medium) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    (perceptionLevel === RibbonLevel.Negative &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High) ||
    (perceptionLevel === RibbonLevel.Negative &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Roadshow'));
  }
  if (
    influenceLevel === RibbonLevel.Medium &&
    (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Simulation'));
  }
  if (
    influenceLevel === RibbonLevel.High &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.High
  ) {
    ribbonData.push(
      widgetData.find(
        (x) => x.title === 'Stakeholders shaping interventions',
      ),
    );
  }
  if (
    influenceLevel === RibbonLevel.Medium &&
    ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Storytelling'));
  }
  if (
    (impactRiskLevel === RibbonLevel.Medium &&
      influenceLevel === RibbonLevel.High) ||
    (impactRiskLevel === RibbonLevel.High &&
      influenceLevel === RibbonLevel.Medium) ||
    (impactRiskLevel === RibbonLevel.High &&
      influenceLevel === RibbonLevel.High) ||
    (impactRiskLevel === RibbonLevel.High &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.High)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Support mechanisms'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    (ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Technology tips and tricks'),
    );
  }
  if (
    influenceLevel === RibbonLevel.High &&
    (ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreProcessWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Testing'));
  }
  if (
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryLow) ||
    (influenceLevel === RibbonLevel.Medium &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.Low)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Toolkits'));
  }
  if (
    (influenceLevel === RibbonLevel.Low) &&
    (ciScoreLevel.ciScorePptLevel === RibbonLevel.Medium)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Townhall'));
  }
  if (
    (perceptionLevel === RibbonLevel.Negative &&
      influenceLevel === RibbonLevel.High) ||
    (influenceLevel === RibbonLevel.High &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh) ||
    (perceptionLevel === RibbonLevel.Negative &&
      ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Transformation Lab'),
    );
  }
  if (
    influenceLevel === RibbonLevel.Low &&
    (ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.High ||
      ciScoreLevel.ciScoreTechnologyWeightedLevel === RibbonLevel.VeryHigh)
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'Tutorial'));
  }
  if (
    (ciScoreLevel.ciScorePptLevel === RibbonLevel.VeryHigh &&
      influenceLevel === RibbonLevel.High) ||
    (perceptionLevel === RibbonLevel.Neutral &&
      influenceLevel === RibbonLevel.High) ||
    (perceptionLevel === RibbonLevel.Negative &&
      influenceLevel === RibbonLevel.High)
  ) {
    ribbonData.push(
      widgetData.find((x) => x.title === 'Watercooler Dialogue Experience'),
    );
  }
  if (
    ciScoreLevel.ciScorePptLevel === RibbonLevel.Low &&
    influenceLevel === RibbonLevel.Low
  ) {
    ribbonData.push(widgetData.find((x) => x.title === 'WIIFM messaging'));
  }
  return ribbonData;
}

/**
 * method to getCommunicationRecommendationRibbonWidgetData
 *  @param id uuid (projectUId)
 *  @param email string (emailId)
 */
const getCommunicationRecommendationRibbonWidgetData = async (id, email) => {
  try {
    const isExisting = await executeQuery(
      'SELECT * FROM Project WHERE ProjectUId=@projectId AND RowStatusUId=@rowStatus',
      [
        { name: 'projectId', type: sql.NVARCHAR, value: id },
        { name: 'rowStatus', type: sql.NVARCHAR, value: '00100000-0000-0000-0000-000000000000' },
      ]
    );

    const isAccentureEmail = AccentureEmailRegex.test(email);

    if (isExisting?.length > 0) {
      const widgetData = await executeQuery(
        `SELECT CommunicationRecommendationRibbonUId as communicationRecommendationRibbonId, 
        title, description, whyUseIt, 
        CASE WHEN @isAccentureEmail = 1 THEN link ELSE NULL END AS link
        FROM CommunicationRecommendationRibbon 
        WHERE RowStatusUId = @rowStatus 
        ORDER BY Title`,
        [
          { name: 'isAccentureEmail', type: sql.BIT, value: isAccentureEmail ? 1 : 0 },
          { name: 'rowStatus', type: sql.NVARCHAR, value: '00100000-0000-0000-0000-000000000000' },
        ]
      );

      if (widgetData?.length > 0) {
        const ribbonData = await getRibbonDetails(id, widgetData);
        if (ribbonData.length > 0) {
          return ribbonData;
        } else {
          return null;
        }
      } else {
        return null; // Return null instead of throwing an error
      }
    } else {
      throw new CustomError('Id does not exist in DB', 404, 'Not Found');
    }
  } catch (error) {
    console.log(error);
    throw error;
  }
};

module.exports = { getCommunicationRecommendationRibbonWidgetData };
