const mssql = jest.createMockFromModule("mssql");

const mockPool = {
  request: jest.fn(() => ({
    input: jest.fn().mockReturnThis(),
    query: jest.fn().mockResolvedValue({ recordset: [] }),
  })),
  close: jest.fn(),
};

mssql.connect = jest.fn().mockResolvedValue(mockPool);
mssql.ConnectionPool = jest.fn(() => mockPool);

console.log("Mock MSSQL loaded!"); 

module.exports = mssql;
