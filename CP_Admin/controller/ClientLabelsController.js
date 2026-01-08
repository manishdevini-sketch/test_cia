const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')
const Constant = require('../config/constant');
const { isEmpty } = require('lodash');


const checkRequiredLabels = (labelsObj) => {
    const requiredLabels = [
        Constant.ORG_LABEL.Level01,
        Constant.ORG_LABEL.Level02,
        Constant.ORG_LABEL.Level03,
    ];

    requiredLabels.forEach((label) => {
        if (!labelsObj[label]) {
            throw new Error('Missing Labels!');
        }
    });
};

const processLabels = (labels) => {
    const labelsObj = {};

    labels.forEach((element) => {
        const field = element.Field;
        const labelName = element.LabelName;

        switch (field) {
            case Constant.ORG_LABEL.Level01:
            case Constant.ORG_LABEL.Level02:
            case Constant.ORG_LABEL.Level03:
                labelsObj[field] = labelName;
                break;
            default:
                break;
        }
    });

    return labelsObj;
};


const getClientLabels = async (clientId) => {
    try {
        const baseQuery = `select Field,LabelName from clientlabelmap where ClientUId= '${clientId}' and RowStatusUId = '00100000-0000-0000-0000-000000000000'`
        const labels = await sequelize.query(baseQuery, {
            type: Sequelize.QueryTypes.SELECT,
        })

        if (isEmpty(labels)) {
            throw new Error('No Labels Found!')
        }

        const labelsObj = processLabels(labels);

        checkRequiredLabels(labelsObj);

        return labelsObj;
    } catch (error) {
        console.error(error)
        throw error
    }
}

module.exports = { getClientLabels }