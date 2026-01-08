const { dump } = require('js-yaml')
const t = {
  type: 'object',
  properties: {
    success: {
      type: 'boolean',
    },
    data: {
      type: 'object',
      properties: {
        workstreams: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
              },
              required: ['id', 'name'],
            },
          ],
        },
        locations: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
                lvl2: {
                  type: 'array',
                  items: [
                    {
                      type: 'object',
                      properties: {
                        id: {
                          type: 'string',
                        },
                        name: {
                          type: 'string',
                        },
                        lvl3: {
                          type: 'array',
                          items: [
                            {
                              type: 'object',
                              properties: {
                                id: {
                                  type: 'string',
                                },
                                name: {
                                  type: 'string',
                                },
                              },
                              required: ['id', 'name'],
                            },
                          ],
                        },
                      },
                      required: ['id', 'name', 'lvl3'],
                    },
                  ],
                },
              },
              required: ['id', 'name', 'lvl2'],
            },
          ],
        },
        languages: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
              },
              required: ['id', 'name'],
            },
          ],
        },
        OrgLevels: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
                lvl2: {
                  type: 'array',
                  items: [
                    {
                      type: 'object',
                      properties: {
                        id: {
                          type: 'string',
                        },
                        name: {
                          type: 'string',
                        },
                        lvl3: {
                          type: 'array',
                          items: [
                            {
                              type: 'object',
                              properties: {
                                id: {
                                  type: 'string',
                                },
                                name: {
                                  type: 'string',
                                },
                                lvl4: {
                                  type: 'array',
                                  items: [
                                    {
                                      type: 'object',
                                      properties: {
                                        id: {
                                          type: 'string',
                                        },
                                        name: {
                                          type: 'string',
                                        },
                                      },
                                      required: ['id', 'name'],
                                    },
                                  ],
                                },
                              },
                              required: ['id', 'name', 'lvl4'],
                            },
                          ],
                        },
                      },
                      required: ['id', 'name', 'lvl3'],
                    },
                  ],
                },
              },
              required: ['id', 'name', 'lvl2'],
            },
          ],
        },
        Persona: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
              },
              required: ['id', 'name'],
            },
          ],
        },
        ProjectDependencies: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
              },
              required: ['id', 'name'],
            },
          ],
        },
        Channel: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
              },
              required: ['id', 'name'],
            },
          ],
        },
        ChangeImpacts: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
              },
              required: ['id', 'name'],
            },
          ],
        },
        ContentType: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
              },
              required: ['id', 'name'],
            },
          ],
        },
        BPH: {
          type: 'array',
          items: [
            {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                name: {
                  type: 'string',
                },
                bph2: {
                  type: 'array',
                  items: [
                    {
                      type: 'object',
                      properties: {
                        id: {
                          type: 'string',
                        },
                        name: {
                          type: 'string',
                        },
                        bph3: {
                          type: 'array',
                          items: [
                            {
                              type: 'object',
                              properties: {
                                id: {
                                  type: 'string',
                                },
                                name: {
                                  type: 'string',
                                },
                              },
                              required: ['id', 'name'],
                            },
                          ],
                        },
                      },
                      required: ['id', 'name', 'bph3'],
                    },
                  ],
                },
              },
              required: ['id', 'name', 'bph2'],
            },
          ],
        },
      },
      required: [
        'workstreams',
        'locations',
        'languages',
        'OrgLevels',
        'Persona',
        'ProjectDependencies',
        'Channel',
        'ChangeImpacts',
        'ContentType',
        'BPH',
      ],
    },
  },
  required: ['success', 'data'],
}
const test = dump(t, {
  lineWidth: 120,
  noCompatMode: true,
})

console.log(test)
