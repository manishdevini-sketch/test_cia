jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mssqldatabase", () => require("../../config/mockMSSQL"));
const sequelize = require("../../config/mockSequelize");
const mssqlDB = require("../../config/mssqldatabase");
const { redis } = require('../../redis');
const { filtermetadataV5RedisKey, filtermetadataV6RedisKey } = require('../../utils/redis-key');
const { API_ROLES, callStoredProcedureMsSQL } = require('@cp/common');

jest.mock("../../config/mssqldatabase", () => ({
    executeQuery: jest.fn(),
    getRequest: jest.fn().mockReturnValue({
        input: jest.fn(),
        execute: jest.fn()
    })
}));

jest.mock("../../config/mockSequelize", () => {
    const originalModule = jest.requireActual("../../config/mockSequelize");
    return {
        ...originalModule,
        query: jest.fn(),
        QueryTypes: {
            RAW: "raw",
        },
    };
});

jest.mock('@cp/common', () => {
    const originalModule = jest.requireActual("@cp/common");
    return {
        ...originalModule,
        callStoredProcedureMsSQL: jest.fn()
    };
})

jest.mock('../../redis', () => ({
    redis: {
        get: jest.fn(),
        set: jest.fn(),
    }
}));

jest.mock('../../utils/redis-key', () => ({
    filtermetadataV5RedisKey: jest.fn().mockReturnValue('some-redis-key'),
    filtermetadataV6RedisKey: jest.fn().mockReturnValue('some-redis-key-1'),
}));


const { getMasterDataV6, getMasterDataV7 } = require("../../controller/FilterMetaDataController");

const mockContext = {
    roles: [
        API_ROLES.Developer
    ],
    userInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',
}


describe('getMasterDataV6', () => {
    beforeEach(() => {
        // Clear mocks before each test
        redis.get.mockClear();
        redis.set.mockClear();
        sequelize.query.mockClear();
        filtermetadataV5RedisKey.mockClear();
    });

    // it('should fetch and transform master data correctly when data exists', async () => {
    //     const id = 1;
    //     const clientId = 1001;
    //     const level = 2;
    //     const ctx = {};  // You can add any context that might be passed if needed

    //     // Mock the query responses
    //     sequelize.query.mockResolvedValueOnce([
    //         [{ id: 1, name: 'Workstream 1', level: 1 }] // Workstream data
    //     ]);
    //     sequelize.query.mockResolvedValueOnce([
    //         [{ id: 2, name: 'Stakeholder 1', level: 1 }] // Stakeholder data
    //     ]);
    //     sequelize.query.mockResolvedValueOnce([
    //         [{ id: 3, name: 'Location 1', level: 1 }] // Location data
    //     ]);
    //     sequelize.query.mockResolvedValueOnce([
    //         [{ BusinessProcessHierarchyUId: 4, name: 'BPH 1', Level: 1 }] // BPH data
    //     ]);

    //     const result = await getMasterDataV6(id, clientId, level, ctx);

    //     // Expected output
    //     const expectedResult = {
    //         levels: [
    //             { id: 2, name: 'Stakeholder 1', level: 1 }
    //         ],
    //         locations: [
    //             { id: 3, name: 'Location 1', level: 1 }
    //         ],
    //         workstreams: [
    //             { id: 1, name: 'Workstream 1' }
    //         ],
    //         businessProcessHierarchy: [
    //             { id: 4, name: 'BPH 1', level: 1 }
    //         ]
    //     };

    //     expect(result).toEqual(expectedResult);
    //     expect(sequelize.query).toHaveBeenCalledTimes(4); // Ensure 4 queries were made
    // });

    it('should return data from Redis if available', async () => {
        const id = 1;
        const clientId = 1001;
        const level = 2;
        const ctx = {}; // Optional context, not used in the current code

        // Simulate Redis cache hit
        const cachedData = JSON.stringify({
            levels: [{ id: 1, name: 'Level 1', level: 1 }],
            locations: [{ id: 2, name: 'Location 1', level: 1 }],
            workstreams: [{ id: 3, name: 'Workstream 1' }],
            businessProcessHierarchy: [{ id: 4, name: 'BPH 1', level: 1 }]
        });

        redis.get.mockResolvedValueOnce(cachedData);

        const result = await getMasterDataV6(id, clientId, level, ctx);

        expect(redis.get).toHaveBeenCalledWith('some-redis-key', { "returnBuffers": true });
        expect(result).toEqual({
            levels: [{ id: 1, name: 'Level 1', level: 1 }],
            locations: [{ id: 2, name: 'Location 1', level: 1 }],
            workstreams: [{ id: 3, name: 'Workstream 1' }],
            businessProcessHierarchy: [{ id: 4, name: 'BPH 1', level: 1 }]
        });
        expect(redis.set).not.toHaveBeenCalled(); // Redis set shouldn't be called if data is in the cache
    });


    it('should handle empty results gracefully', async () => {
        const id = 1;
        const clientId = 1001;
        const level = 2;
        const ctx = {};

        // Mock the query responses to return empty data
        sequelize.query.mockResolvedValueOnce([[]]); // Empty workstream data
        sequelize.query.mockResolvedValueOnce([[]]); // Empty stakeholder data
        sequelize.query.mockResolvedValueOnce([[]]); // Empty location data
        sequelize.query.mockResolvedValueOnce([[]]); // Empty BPH data

        const result = await getMasterDataV6(id, clientId, level, ctx);

        // Expected empty results
        const expectedResult = {
            levels: [],
            locations: [],
            workstreams: [],
            businessProcessHierarchy: []
        };

        expect(result).toEqual(expectedResult);
    });

    it('should throw an error if there is a query failure', async () => {
        const id = 1;
        const clientId = 1001;
        const level = 2;
        const ctx = {};

        // Simulate a query failure by rejecting the promise
        sequelize.query.mockRejectedValueOnce(new Error('Database error'));

        await expect(getMasterDataV6(id, clientId, level, ctx)).rejects.toThrow('Unable to fetch master data');
    });

    it('should handle invalid input data format gracefully', async () => {
        const id = 1;
        const clientId = 1001;
        const level = 2;
        const ctx = {};

        // Mock invalid data format
        sequelize.query.mockResolvedValueOnce([{ invalidField: 'value' }]); // Invalid workstream data
        sequelize.query.mockResolvedValueOnce([{ invalidField: 'value' }]); // Invalid stakeholder data
        sequelize.query.mockResolvedValueOnce([{ invalidField: 'value' }]); // Invalid location data
        sequelize.query.mockResolvedValueOnce([{ invalidField: 'value' }]); // Invalid BPH data

        const result = await getMasterDataV6(id, clientId, level, ctx);

        // Expected empty results
        const expectedResult = {
            levels: [],
            locations: [],
            workstreams: [],
            businessProcessHierarchy: []
        };

        expect(result).toEqual(expectedResult);
    });

    it('should fetch data from database and store in Redis if not found in cache', async () => {
        const id = 1;
        const clientId = 1001;
        const level = 2;
        const ctx = {};

        // Simulate Redis cache miss
        redis.get.mockResolvedValueOnce(null);

        // Mock the Sequelize queries
        sequelize.query.mockResolvedValueOnce([[
            { id: 1, name: 'Workstream 1', level: 1 }
        ]]); // Mock workstream data
        sequelize.query.mockResolvedValueOnce([[
            { id: 2, name: 'Stakeholder 1', level: 1 }
        ]]); // Mock stakeholder data
        sequelize.query.mockResolvedValueOnce([[
            { id: 3, name: 'Location 1', level: 1 }
        ]]); // Mock location data
        sequelize.query.mockResolvedValueOnce([[
            { BusinessProcessHierarchyUId: 4, name: 'BPH 1', Level: 1 }
        ]]); // Mock BPH data

        const result = await getMasterDataV6(id, clientId, level, ctx);

        expect(redis.get).toHaveBeenCalledWith('some-redis-key');
        expect(redis.set).toHaveBeenCalledWith('some-redis-key', JSON.stringify({
            levels: [{ id: 2, name: 'Stakeholder 1', level: 1 }],
            locations: [{ id: 3, name: 'Location 1', level: 1 }],
            workstreams: [{ id: 1, name: 'Workstream 1' }],
            businessProcessHierarchy: [{ id: 4, name: 'BPH 1', level: 1 }]
        }));
        expect(sequelize.query).toHaveBeenCalledTimes(4); // Ensure all 4 queries were executed
        expect(result).toEqual({
            levels: [{ id: 2, name: 'Stakeholder 1', level: 1 }],
            locations: [{ id: 3, name: 'Location 1', level: 1 }],
            workstreams: [{ id: 1, name: 'Workstream 1' }],
            businessProcessHierarchy: [{ id: 4, name: 'BPH 1', level: 1 }]
        });
    });
});


describe('getMasterDataV7', () => {
    beforeEach(() => {
        redis.get.mockClear();
        redis.set.mockClear();
        mssqlDB.getRequest.mockClear();
        callStoredProcedureMsSQL.mockClear();
        filtermetadataV6RedisKey.mockClear();
    });

    const id = 1;
    const clientId = 2;
    const level = 3;
    let pageType = 'changeimpact';
    const ctx = mockContext;

    const mockRedisKey = 'some-redis-key-1';

    const mockCachedData = {
        allMasterData: {
            level: [{
                id: "187DB56B-E962-4238-B1A8-00B2601E76CF",
                level: 4,
                name: "Business Process Teams -> Finance Team -> Accounting -> UI Testing"
            }],
            locations: [{
                id: "8F656469-2D81-47B1-AD05-00231E6B49A5",
                level: 3,
                name: "Location 1.1 -> Location2.5 -> Location 3.50"
            }],
            workstreams: [{
                id: "242E4902-7ACE-4110-BB11-02163274147F",
                name: "WS on 3/3"
            }],
            businessProcessHierarchy: [{
                id: "AC792B62-E896-4758-9905-551BFED254AB",
                name: "traineeanddevelop -> traineeanddevelop",
                level: 2
            }]
        },
        workstreamJSON: [{
            level04uid: "571D91BA-4428-49AE-89AD-9EB780DE861E",
            l04name: "new sg",
            projectworkstreammapuid: "E6B8CEDF-380D-4F44-9B5A-0783B7D15986",
            workstreamname: "new ws to test filter"
        }],
        bphJSON: [{
            level04uid: "571D91BA-4428-49AE-89AD-9EB780DE861E",
            l04name: "new sg",
            bphid: "7A91A4C4-1B0A-456C-92CE-00DC707A9927",
            bphname: "payment processing",
            bphlevel: 2,
            clientuid: "1B81D570-E4F0-432F-AC86-DE29CF03E36A"
        }],
        locationJSON: [{
            level04uid: "187DB56B-E962-4238-B1A8-00B2601E76CF",
            l04name: "UI Testing",
            location1uid: "8F656469-2D81-47B1-AD05-00231E6B49A5",
            locationlevel1: "Location 3.50",
            location2uid: "97964DBC-26C8-4195-A697-7915D604E789",
            locationlevel2: "Location 3.50 -> Location2.5",
            location3uid: "8AD9AEA0-C7FB-490B-8F09-AD17960765C0",
            locationlevel3: "Location 3.50 -> Location2.5 -> Location 1.1"
        }]
    };

    it('should return data from Redis if available (cache hit)', async () => {
        redis.get.mockResolvedValueOnce(JSON.stringify(mockCachedData));

        const result = await getMasterDataV7(id, clientId, level, pageType, ctx);

        expect(redis.get).toHaveBeenCalledWith(mockRedisKey, { returnBuffers: true });
        expect(result).toEqual(mockCachedData);
        expect(callStoredProcedureMsSQL).not.toHaveBeenCalled();
    });

    it('should fetch data via stored procedures and store in Redis on cache miss', async () => {
        redis.get.mockResolvedValueOnce(null);

        const allMasterData = {
            recordsets: [
                mockCachedData.allMasterData.level,
                mockCachedData.allMasterData.locations,
                mockCachedData.allMasterData.workstreams,
                mockCachedData.allMasterData.businessProcessHierarchy
            ]
        };
        const workstreamData = { recordsets: [mockCachedData.workstreamJSON] };
        const bphData = { recordsets: [mockCachedData.bphJSON] };
        const locationData = { recordsets: [mockCachedData.locationJSON] };

        callStoredProcedureMsSQL
            .mockResolvedValueOnce(allMasterData)
            .mockResolvedValueOnce(workstreamData)
            .mockResolvedValueOnce(bphData)
            .mockResolvedValueOnce(locationData);

        mssqlDB.getRequest.mockReturnValue({ input: jest.fn(), execute: jest.fn() });

        const result = await getMasterDataV7(id, clientId, level, pageType, ctx);

        expect(callStoredProcedureMsSQL).toHaveBeenCalledTimes(4);
        expect(redis.set).toHaveBeenCalledWith(mockRedisKey, JSON.stringify(mockCachedData));
        expect(result).toEqual(mockCachedData);
    });

    it('should handle stored procedure errors and throw combined error', async () => {
        redis.get.mockResolvedValueOnce(null);

        const mockRequest = { input: jest.fn(), execute: jest.fn() };
        mssqlDB.getRequest.mockResolvedValue(mockRequest);

        callStoredProcedureMsSQL.mockRejectedValueOnce(new Error('SP failure 1'))
            .mockRejectedValueOnce(new Error('SP failure 2'))
            .mockRejectedValueOnce(new Error('SP failure 3'))
            .mockRejectedValueOnce(new Error('SP failure 4'));

        await expect(getMasterDataV7(id, clientId, level, pageType, ctx)).rejects.toThrow(
            'Unable to fetch filter meta data'
        );

        expect(callStoredProcedureMsSQL).toHaveBeenCalledTimes(4);
    });

    it('should return nulls for all fields when stored procedure results are empty or invalid', async () => {

        redis.get.mockResolvedValueOnce(null);

        const mockRequest = { input: jest.fn(), execute: jest.fn() };
        mssqlDB.getRequest.mockResolvedValue(mockRequest);

        callStoredProcedureMsSQL
            .mockResolvedValueOnce({ recordsets: [] })
            .mockResolvedValueOnce({ recordsets: [] })
            .mockResolvedValueOnce({ recordsets: [] })
            .mockResolvedValueOnce({ recordsets: [] })

        const result = await getMasterDataV7(id, clientId, level, pageType, ctx);

        expect(result).toEqual({
            allMasterData: {
                level: null,
                locations: null,
                workstreams: null,
                businessProcessHierarchy: null,
            },
            workstreamJSON: null,
            bphJSON: null,
            locationJSON: null,
        });

        expect(redis.set).toHaveBeenCalledWith(
            'some-redis-key-1',
            JSON.stringify({
                allMasterData: {
                    level: null,
                    locations: null,
                    workstreams: null,
                    businessProcessHierarchy: null,
                },
                workstreamJSON: null,
                bphJSON: null,
                locationJSON: null,
            })
        );
    });

});
