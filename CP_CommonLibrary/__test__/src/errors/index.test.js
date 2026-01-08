const fs = require('fs')
const path = require('path')
const util = require('util')
const readdir = util.promisify(fs.readdir)

describe('Error Index', () => {
  it('should require classes', async () => {
    const pathFiles = path.join(__dirname, '..', '..', '..', 'src', 'errors')
    const files = await readdir(pathFiles)

    expect(files.length).toBe(10)
  })
})

