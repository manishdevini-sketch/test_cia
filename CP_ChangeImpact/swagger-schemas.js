const schemas = {
  'success-default': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: true,
      },
      message: {
        type: 'string',
        example: 'Success message!',
      },
    },
  },
  'no-token': {
    type: 'object',
    properties: {
      statusCode: {
        type: 'number',
        example: 401,
      },
      message: {
        type: 'string',
        example: 'Unauthorized. Access token is missing or invalid.',
      },
    },
  },
  'failed-token': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'Forbidden',
      },
    },
  },
  'bad-request': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'Invalid data provided.',
      },
    },
  },
  'not-found': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      message: {
        type: 'string',
        example: 'Requested data could not be found',
      },
    },
  },
  'server-error': {
    type: 'object',
    properties: {
      success: {
        type: 'boolean',
        example: false,
      },
      error: {
        type: 'string',
        example: 'An error occurred.',
      },
    },
  },
  'est-no-of-employees': {
        type: 'string',
        enum: [
            'TBD',
            '[1-10]',
            '[11-50]',
            '[51-100]',
            '[101-500]',
            '[501-2000]',
            '[2001-5000]',
            '5001+',
        ],
  },
  'risk-level': {
    type: 'string',
    enum: ['TBD', 'Low', 'Medium', 'High'],
  },
  impact: {
    type: 'string',
    enum: ['No Impact', 'Very Low', 'Low', 'Medium', 'High', 'Very High'],
  },
  perception: {
    type: 'string',
    enum: ['Positive', 'Negative', 'Neutral', 'TBD'],
  },
  peoplecategory: {
    type: 'object',
    properties: {
      impactedCICount: {
        type: 'number',
      },
      percentage: {
        type: 'number',
      },
      score: {
        type: 'number',
      },
      scale: {
        type: 'string',
      },
      ciList:
      {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            changeImpactId: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
          },
        },
      },
      stakeholderDetails: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
            impactedCICount: {
              type: 'number',
            },
            percentage: {
              type: 'number',
            },
            score: {
              type: 'number',
            },
            scale: {
              type: 'string',
            },
            perception: {
              type: 'string',
            },
          },
        }
      },
      cultureBehaviorChange:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      employeeExperience:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      ide:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      leadership:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      learningSkilling:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
    },
  },
  processcategory: {
    type: 'object',
    properties: {
      impactedCICount: {
        type: 'number',
      },
      percentage: {
        type: 'number',
      },
      score: {
        type: 'number',
      },
      scale: {
        type: 'string',
      },
      ciList:
      {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            changeImpactId: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
          },
        },
      },
      stakeholderDetails: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
            impactedCICount: {
              type: 'number',
            },
            percentage: {
              type: 'number',
            },
            score: {
              type: 'number',
            },
            scale: {
              type: 'string',
            },
            perception: {
              type: 'string',
            },
          },
        }
      },
      governance:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      opModel:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      orgDesign:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      processProcedure:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      rolesResponsibilities:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      sustainability:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      workingWays:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
    },
  },
  technologycategory: {
    type: 'object',
    properties: {
      impactedCICount: {
        type: 'number',
      },
      percentage: {
        type: 'number',
      },
      score: {
        type: 'number',
      },
      scale: {
        type: 'string',
      },
      ciList:
      {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            changeImpactId: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
          },
        },
      },
      stakeholderDetails: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
            },
            name: {
              type: 'string',
            },
            impactedCICount: {
              type: 'number',
            },
            percentage: {
              type: 'number',
            },
            score: {
              type: 'number',
            },
            scale: {
              type: 'string',
            },
            perception: {
              type: 'string',
            },
          },
        }
      },
      dataAnalytics:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      insightsReporting:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      security:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      systemPlatform:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
      toolsTemplate:{
        type: 'object',
        properties: {
        impactedCICount: {
          type: 'number',
        },
        percentage: {
          type: 'number',
        },
        score: {
          type: 'number',
        },
        scale: {
          type: 'string',
        },
        ciList:
        {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              changeImpactId: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
            },
          },
        },
        stakeholderDetails: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'string',
              },
              name: {
                type: 'string',
              },
              impactedCICount: {
                type: 'number',
              },
              percentage: {
                type: 'number',
              },
              score: {
                type: 'number',
              },
              scale: {
                type: 'string',
              },
              perception: {
                type: 'string',
              },
            },
          }
        },
      },
      },
    },
  },
  level01organization:{
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
        },
        name: {
          type: 'string',
        },
        totall4ciavg:{
          type:'number'
        },
        people:{
          type:'number'
        },
        process:{
          type:'number'
        },
        technology:{
          type:'number'
        },
        peopleSubcategories:{
          type:'object',
          properties: {
            employeeExperience:{
              type:'number'
            },
            leadership:{
              type:'number'
            },
            cultureAndBehaviorChange:{
              type:'number'
            },
            learningSkilling:{
              type:'number'
            },
            IDE:{
              type:'number'
            }
          }
        },
        processSubcategories:{
          type:'object',
          properties: {
            opModel:{
              type:'number'
            },
            processProcedures:{
              type:'number'
            },
            orgDesign:{
              type:'number'
            },
            rolesResponsibilities:{
              type:'number'
            },
            waysOfWorking:{
              type:'number'
            },
            governance:{
              type:'number'
            },
            sustainability:{
              type:'number'
            }
          }
        },
        technologySubcategories:{
          type:'object',
          properties: {
            dataAnalytics:{
              type:'number'
            },
            insightsReporting:{
              type:'number'
            },
            security:{
              type:'number'
            },
            systemsPlatforms:{
              type:'number'
            },
            toolsTemplates:{
              type:'number'
            }
          }
        },
        ciCount:{
          type:'number'
        }
    }
  }
  },
  level02organization:{
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
        },
        name: {
          type: 'string',
        },
        totall4ciavg:{
          type:'number'
        },
        people:{
          type:'number'
        },
        process:{
          type:'number'
        },
        technology:{
          type:'number'
        },
        peopleSubcategories:{
          type:'object',
          properties: {
            employeeExperience:{
              type:'number'
            },
            leadership:{
              type:'number'
            },
            cultureAndBehaviorChange:{
              type:'number'
            },
            learningSkilling:{
              type:'number'
            },
            IDE:{
              type:'number'
            }
          }
        },
        processSubcategories:{
          type:'object',
          properties: {
            opModel:{
              type:'number'
            },
            processProcedures:{
              type:'number'
            },
            orgDesign:{
              type:'number'
            },
            rolesResponsibilities:{
              type:'number'
            },
            waysOfWorking:{
              type:'number'
            },
            governance:{
              type:'number'
            },
            sustainability:{
              type:'number'
            }
          }
        },
        technologySubcategories:{
          type:'object',
          properties: {
            dataAnalytics:{
              type:'number'
            },
            insightsReporting:{
              type:'number'
            },
            security:{
              type:'number'
            },
            systemsPlatforms:{
              type:'number'
            },
            toolsTemplates:{
              type:'number'
            }
          }
        },
        ciCount:{
          type:'number'
        }
    }
  }
  },
  level03organization:{
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
        },
        name: {
          type: 'string',
        },
        totall4ciavg:{
          type:'number'
        },
        people:{
          type:'number'
        },
        process:{
          type:'number'
        },
        technology:{
          type:'number'
        },
        peopleSubcategories:{
          type:'object',
          properties: {
            employeeExperience:{
              type:'number'
            },
            leadership:{
              type:'number'
            },
            cultureAndBehaviorChange:{
              type:'number'
            },
            learningSkilling:{
              type:'number'
            },
            IDE:{
              type:'number'
            }
          }
        },
        processSubcategories:{
          type:'object',
          properties: {
            opModel:{
              type:'number'
            },
            processProcedures:{
              type:'number'
            },
            orgDesign:{
              type:'number'
            },
            rolesResponsibilities:{
              type:'number'
            },
            waysOfWorking:{
              type:'number'
            },
            governance:{
              type:'number'
            },
            sustainability:{
              type:'number'
            }
          }
        },
        technologySubcategories:{
          type:'object',
          properties: {
            dataAnalytics:{
              type:'number'
            },
            insightsReporting:{
              type:'number'
            },
            security:{
              type:'number'
            },
            systemsPlatforms:{
              type:'number'
            },
            toolsTemplates:{
              type:'number'
            }
          }
        },
        ciCount:{
          type:'number'
        }
    }
  }
  },
  level04organization:{
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
        },
        name: {
          type: 'string',
        },
        totall4ciavg:{
          type:'number'
        },
        people:{
          type:'number'
        },
        process:{
          type:'number'
        },
        technology:{
          type:'number'
        },
        peopleSubcategories:{
          type:'object',
          properties: {
            employeeExperience:{
              type:'number'
            },
            leadership:{
              type:'number'
            },
            cultureAndBehaviorChange:{
              type:'number'
            },
            learningSkilling:{
              type:'number'
            },
            IDE:{
              type:'number'
            }
          }
        },
        processSubcategories:{
          type:'object',
          properties: {
            opModel:{
              type:'number'
            },
            processProcedures:{
              type:'number'
            },
            orgDesign:{
              type:'number'
            },
            rolesResponsibilities:{
              type:'number'
            },
            waysOfWorking:{
              type:'number'
            },
            governance:{
              type:'number'
            },
            sustainability:{
              type:'number'
            }
          }
        },
        technologySubcategories:{
          type:'object',
          properties: {
            dataAnalytics:{
              type:'number'
            },
            insightsReporting:{
              type:'number'
            },
            security:{
              type:'number'
            },
            systemsPlatforms:{
              type:'number'
            },
            toolsTemplates:{
              type:'number'
            }
          }
        },
        ciCount:{
          type:'number'
        }
    }
  }
  },
  Personas:{
    type: 'array',
    items:{
      type: 'object',
      properties:{
        id:{
          type: 'string'
        },
        name:{
          type: 'string'
        },
        ciCount:{
          type: 'number'
        },
        totall4ciavg:{
          type: 'number'
        },
        people:{
          type: 'number'
        },
        process:{
          type: 'number'
        },
        technology:{
          type: 'number'
        },
        peoplesubcategories:{
          type: 'object',
          properties:{
            employeeExperience:{
              type: 'number'
            },
            leadership:{
              type: 'number'
            },
            cultureAndBehaviorChange:{
              type: 'number'
            },
            learningSkilling:{
              type: 'number'
            },
            IDE:{
              type: 'number'
            },
          }
        },
        processsubcategories:{
          type: 'object',
          properties:{
            opModel:{
              type: 'number'
            },
            processProcedures:{
              type: 'number'
            },
            orgDesign:{
              type: 'number'
            },
            rolesResponsibilities:{
              type: 'number'
            },
            waysOfWorking:{
              type: 'number'
            },
            governance:{
              type: 'number'
            },
            sustainability:{
              type: 'number'
            }
          }
        },
        technologysubcategories:{
          type: 'object',
          properties:{
            dataAnalytics:{
              type: 'number'
            },
            insightsReporting:{
              type: 'number'
            },
            security:{
              type: 'number'
            },
            systemsPlatforms:{
              type: 'number'
            },
            toolsTemplates:{
              type: 'number'
            }
          }
        }
      }
    }

  },
  changeImpactState: {
    type: 'string',
    enum: ['End state', 'Interim state'],
  },
  changeImpactStatus: { 
    type: 'string',
    enum: ['Draft', 'Ready for review', 'Pending approval', 'Approved', 'Descoped']
},
}
module.exports = schemas
